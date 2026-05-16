from __future__ import annotations

from typing import Any

from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph

from app.agents import AGENT_REGISTRY
from app.database import SessionLocal, WorkflowRepository
from app.services.event_bus import publish
from app.tracing.omium import trace_span
from app.workflows.state import ForgeState

_checkpointer = MemorySaver()
_graph = None
_task_map: dict[str, dict[str, str]] = {}


async def _run_agent(agent_key: str, state: ForgeState, task_id: str | None = None) -> dict[str, Any]:
    agent_cls = AGENT_REGISTRY[agent_key]
    agent = agent_cls()
    workflow_id = state["workflow_id"]
    async with SessionLocal() as session:
        repo = WorkflowRepository(session)
        if task_id:
            await repo.update_task(task_id, "running")
    payload = {
        "user_input": state.get("user_input", ""),
        "research_report": state.get("research_report"),
        "prd": state.get("prd"),
        "architecture_doc": state.get("architecture_doc"),
        "sql_schema": state.get("sql_schema"),
        "api_spec": state.get("api_spec"),
        "marketing": state.get("marketing"),
        "github": state.get("github"),
        "constraints": state.get("constraints", {}),
        "webhook_event": state.get("webhook_event"),
    }
    try:
        result = await agent.execute(workflow_id, payload)
        async with SessionLocal() as session:
            repo = WorkflowRepository(session)
            if task_id:
                await repo.update_task(task_id, "completed", result=result)
        return {**result, "completed_agents": [agent.agent_type]}
    except Exception as exc:
        async with SessionLocal() as session:
            repo = WorkflowRepository(session)
            if task_id:
                await repo.update_task(task_id, "failed", result={"error": str(exc)})
            await repo.log_event(workflow_id, "agent.failed", {"agent": agent_key, "error": str(exc)})
        await publish(workflow_id, "agent.failed", {"agent": agent_key, "error": str(exc)})
        raise


def _tid(state: ForgeState, agent: str) -> str | None:
    return (state.get("task_ids") or {}).get(agent)


def _node(agent_key: str, publish_name: str | None = None):
    name = publish_name or agent_key

    async def fn(state: ForgeState) -> dict[str, Any]:
        await publish(state["workflow_id"], "agent.start", {"agent": name})
        result = await _run_agent(agent_key, state, _tid(state, agent_key))
        await publish(state["workflow_id"], "agent.complete", {"agent": name})
        out = {k: v for k, v in result.items() if k != "completed_agents"}
        out["completed_agents"] = [agent_key]
        return out

    return fn


async def planner_node(state: ForgeState) -> dict[str, Any]:
    await publish(state["workflow_id"], "agent.start", {"agent": "planner"})
    result = await _run_agent("planner", state, _tid(state, "planner"))
    await publish(state["workflow_id"], "agent.complete", {"agent": "planner"})
    return {"plan": result.get("plan"), "status": "planning_complete", "completed_agents": ["planner"]}


def build_graph():
    g = StateGraph(ForgeState)
    g.add_node("planner", planner_node)
    g.add_node("research", _node("research"))
    g.add_node("pm", _node("product_manager", "product_manager"))
    g.add_node("architect", _node("technical_architect", "technical_architect"))
    g.add_node("marketing", _node("marketing"))
    g.add_node("execution", _node("execution"))
    g.add_node("website", _node("website_generator", "website_generator"))
    g.add_node("monitoring", _node("monitoring"))

    g.add_edge(START, "planner")
    g.add_edge("planner", "research")
    g.add_edge("research", "pm")
    g.add_edge("pm", "architect")
    g.add_edge("architect", "marketing")
    g.add_edge("marketing", "execution")
    g.add_edge("execution", "website")
    g.add_edge("website", "monitoring")
    g.add_edge("monitoring", END)
    return g.compile(checkpointer=_checkpointer)


def get_graph():
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph


async def persist_artifacts(workflow_id: str, final_state: dict[str, Any]) -> None:
    import json

    async with SessionLocal() as session:
        repo = WorkflowRepository(session)
        if final_state.get("research_report"):
            await repo.save_artifact(
                workflow_id,
                "research_report",
                json.dumps(final_state["research_report"], indent=2),
                title="Research Report",
            )
        if final_state.get("prd"):
            await repo.save_artifact(workflow_id, "prd", final_state["prd"], title="PRD")
        if final_state.get("architecture_doc"):
            await repo.save_artifact(
                workflow_id, "architecture", final_state["architecture_doc"], title="Architecture"
            )
        if final_state.get("sql_schema"):
            await repo.save_artifact(workflow_id, "sql_schema", final_state["sql_schema"], title="SQL Schema")
        if final_state.get("marketing"):
            await repo.save_artifact(
                workflow_id, "marketing", json.dumps(final_state["marketing"], indent=2), title="Marketing"
            )
        if final_state.get("github"):
            await repo.save_artifact(
                workflow_id, "github_repo", json.dumps(final_state["github"], indent=2), title="GitHub Repo"
            )
        if final_state.get("website_html"):
            url_info = ""
            if final_state.get("website_url"):
                url_info = f"\n\n**Preview URL:** {final_state['website_url']}"
            await repo.save_artifact(
                workflow_id,
                "website",
                final_state["website_html"] + url_info,
                title="Landing Page",
            )


async def _ensure_tasks(workflow_id: str) -> dict[str, str]:
    if workflow_id in _task_map:
        return _task_map[workflow_id]
    from app.agents.planner import AGENT_NODES

    mapping: dict[str, str] = {}
    async with SessionLocal() as session:
        repo = WorkflowRepository(session)
        t = await repo.create_task(workflow_id, "planner")
        mapping["planner"] = t["id"]
        for node in AGENT_NODES:
            agent = node.get("agent", node["id"])
            t = await repo.create_task(workflow_id, agent)
            mapping[agent] = t["id"]
    _task_map[workflow_id] = mapping
    return mapping


async def run_workflow(workflow_id: str, user_input: str, constraints: dict | None = None) -> dict[str, Any]:
    from app.services.config_check import assert_production_ready

    assert_production_ready()
    graph = get_graph()
    config = {"configurable": {"thread_id": workflow_id}}
    tasks = await _ensure_tasks(workflow_id)

    with trace_span("workflow.run", workflow_id=workflow_id, metadata={"idea": user_input[:200]}):
        try:
            async with SessionLocal() as session:
                repo = WorkflowRepository(session)
                await repo.update_status(workflow_id, "running")
                await repo.log_event(workflow_id, "workflow.started", {"user_input": user_input})

            await publish(workflow_id, "workflow.started", {"user_input": user_input})

            initial: ForgeState = {
                "workflow_id": workflow_id,
                "user_input": user_input,
                "constraints": constraints or {},
                "status": "running",
                "completed_agents": [],
                "task_ids": tasks,
            }

            final = await graph.ainvoke(initial, config)
            await persist_artifacts(workflow_id, final)

            async with SessionLocal() as session:
                repo = WorkflowRepository(session)
                await repo.update_status(
                    workflow_id, "completed", graph_state={"completed_agents": final.get("completed_agents", [])}
                )
                await repo.log_event(workflow_id, "workflow.completed", {})

            await publish(workflow_id, "workflow.complete", {"status": "completed"})
            return final
        except Exception as exc:
            async with SessionLocal() as session:
                repo = WorkflowRepository(session)
                await repo.update_status(workflow_id, "failed")
                await repo.log_event(workflow_id, "workflow.failed", {"error": str(exc)})
            await publish(workflow_id, "workflow.failed", {"error": str(exc)})
            raise


async def resume_after_webhook(workflow_id: str, event: dict[str, Any]) -> dict[str, Any]:
    async with SessionLocal() as session:
        repo = WorkflowRepository(session)
        await repo.log_event(workflow_id, "webhook.received", event)
        await repo.update_status(workflow_id, "resuming")

    await publish(workflow_id, "webhook.received", event)

    with trace_span("workflow.resume", workflow_id=workflow_id, metadata=event):
        async with SessionLocal() as session:
            repo = WorkflowRepository(session)
            wf = await repo.get_workflow(workflow_id)
        if not wf:
            return {"error": "workflow not found"}

        agent_state: dict[str, Any] = {"user_input": wf.get("user_input", ""), "webhook_event": event}
        async with SessionLocal() as session:
            for a in await WorkflowRepository(session).get_artifacts(workflow_id):
                if a["artifact_type"] == "prd":
                    agent_state["prd"] = a["content"]
                if a["artifact_type"] == "github_repo":
                    import json
                    agent_state["github"] = json.loads(a["content"])

        result = await AGENT_REGISTRY["monitoring"]().execute(workflow_id, agent_state)

        async with SessionLocal() as session:
            repo = WorkflowRepository(session)
            await repo.update_status(workflow_id, "completed")
            await repo.log_event(workflow_id, "webhook.processed", result)

        await publish(workflow_id, "workflow.resumed", result)
        return result
