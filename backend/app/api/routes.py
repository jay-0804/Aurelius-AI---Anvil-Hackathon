from __future__ import annotations

import asyncio
from typing import Any

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import WorkflowRepository, get_db
from app.exceptions import ForgeConfigError, ForgeToolError
from app.scriptorium.research import run_research
from app.services.config_check import assert_production_ready, check_env_keys, full_readiness
from app.services.event_bus import publish, subscribe, unsubscribe
from app.tracing.omium import list_traces
from app.workflows.orchestrator import run_workflow

router = APIRouter(prefix="/api")

# Full agent order including website_generator
_AGENT_ORDER = [
    "planner",
    "research",
    "product_manager",
    "technical_architect",
    "marketing",
    "execution",
    "website_generator",
    "monitoring",
]


class WorkflowCreate(BaseModel):
    idea: str = Field(..., min_length=3, max_length=2000)
    constraints: dict[str, Any] = Field(default_factory=dict)
    async_mode: bool = True


@router.get("/config/status")
async def config_status():
    return await full_readiness()


@router.get("/config/keys")
async def config_keys():
    return check_env_keys()


# --------------------------------------------------------------------------
# Scriptorium — research & synthesis tool
# --------------------------------------------------------------------------

class ResearchRequest(BaseModel):
    topic: str = Field(..., min_length=3, max_length=2000)
    response_format: str = Field(default="Detailed Analysis")
    depth: int = Field(default=3, ge=1, le=5)
    citations: bool = True
    related_topics: bool = True
    time_filter: str = Field(default="Any Time")


@router.post("/scriptorium/research")
async def scriptorium_research(body: ResearchRequest):
    """Run the Scriptorium two-agent research pipeline and return a briefing."""
    try:
        result = await run_research(
            body.topic,
            response_format=body.response_format,
            depth=body.depth,
            citations=body.citations,
            related_topics=body.related_topics,
            time_filter=body.time_filter,
        )
        return result
    except ForgeConfigError as exc:
        raise HTTPException(503, str(exc)) from exc
    except ForgeToolError as exc:
        raise HTTPException(502, f"Research tool error: {exc}") from exc
    except Exception as exc:  # noqa: BLE001 — surface a clean message to the UI
        raise HTTPException(500, f"Scriptorium failed: {exc}") from exc


@router.post("/workflows")
async def create_workflow(body: WorkflowCreate, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    try:
        assert_production_ready()
    except RuntimeError as exc:
        raise HTTPException(503, str(exc)) from exc

    repo = WorkflowRepository(db)
    wf = await repo.create_workflow(body.idea, body.constraints)
    workflow_id = wf["id"]
    await repo.log_event(workflow_id, "workflow.created", {"idea": body.idea})
    background_tasks.add_task(_bg_run, workflow_id, body.idea, body.constraints)
    return {"workflow_id": workflow_id, "status": "queued", "message": "Autonomous pipeline started"}


async def _bg_run(workflow_id: str, idea: str, constraints: dict):
    try:
        await run_workflow(workflow_id, idea, constraints)
    except Exception as exc:
        import logging
        logging.getLogger("forge").exception("Workflow %s failed: %s", workflow_id, exc)


@router.get("/workflows")
async def list_workflows(db: AsyncSession = Depends(get_db)):
    repo = WorkflowRepository(db)
    return await repo.list_workflows()


@router.get("/workflows/{workflow_id}")
async def get_workflow(workflow_id: str, db: AsyncSession = Depends(get_db)):
    repo = WorkflowRepository(db)
    wf = await repo.get_workflow(workflow_id)
    if not wf:
        raise HTTPException(404, "Workflow not found")
    tasks = await repo.get_tasks(workflow_id)
    artifacts = await repo.get_artifacts(workflow_id)
    events = await repo.get_events(workflow_id)
    return {**wf, "tasks": tasks, "artifacts": artifacts, "events": events}


@router.get("/workflows/{workflow_id}/graph")
async def get_workflow_graph(workflow_id: str, db: AsyncSession = Depends(get_db)):
    from app.agents.planner import AGENT_NODES

    repo = WorkflowRepository(db)
    wf = await repo.get_workflow(workflow_id)
    if not wf:
        raise HTTPException(404, "Workflow not found")

    tasks = await repo.get_tasks(workflow_id)
    wf_status = wf.get("status", "pending")

    # Build a map: agent_type -> task status directly from DB
    task_status: dict[str, str] = {}
    for t in tasks:
        task_status[t["agent_type"]] = t["status"]

    # Determine which agent is currently running based on DB task records
    # If no task is explicitly "running" in DB, infer from order
    db_running = {agent for agent, st in task_status.items() if st == "running"}
    db_completed = {agent for agent, st in task_status.items() if st == "completed"}

    def get_status(agent: str) -> str:
        if agent in task_status:
            st = task_status[agent]
            # If the workflow is running and task is pending,
            # check if it should be inferred as running
            if wf_status == "running" and st == "pending":
                if not db_running:
                    # Infer: first agent in order not yet completed is running
                    for a in _AGENT_ORDER:
                        if a not in db_completed:
                            if a == agent:
                                return "running"
                            break
            return st
        # Task not in DB yet — still pending
        if wf_status == "completed":
            return "completed"
        return "pending"

    # Build planner node first
    nodes = [
        {
            "id": "planner",
            "label": "Planner Agent",
            "agent": "planner",
            "status": get_status("planner"),
        }
    ]

    # Build remaining agent nodes
    for n in AGENT_NODES:
        agent = n.get("agent", n["id"])
        nodes.append({
            "id": n["id"],
            "label": n["label"],
            "agent": agent,
            "status": get_status(agent),
        })

    return {"workflow_id": workflow_id, "nodes": nodes, "status": wf_status}


@router.get("/workflows/{workflow_id}/traces")
async def get_traces(workflow_id: str):
    return {"traces": list_traces(workflow_id)}


@router.websocket("/ws/workflows/{workflow_id}")
async def workflow_ws(websocket: WebSocket, workflow_id: str):
    await websocket.accept()
    queue = subscribe(workflow_id)
    try:
        await websocket.send_json({"type": "connected", "workflow_id": workflow_id})
        while True:
            try:
                msg = await asyncio.wait_for(queue.get(), timeout=30.0)
                await websocket.send_json(msg)
            except asyncio.TimeoutError:
                await websocket.send_json({"type": "ping"})
    except WebSocketDisconnect:
        pass
    finally:
        unsubscribe(workflow_id, queue)
