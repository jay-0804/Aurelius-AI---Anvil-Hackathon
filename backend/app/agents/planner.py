from __future__ import annotations

from typing import Any

from app.agents.base import BaseAgent
from app.llm import complete_json

AGENT_NODES = [
    {"id": "research", "agent": "research", "label": "Research Agent"},
    {"id": "pm", "agent": "product_manager", "label": "Product Manager"},
    {"id": "architect", "agent": "technical_architect", "label": "Technical Architect"},
    {"id": "marketing", "agent": "marketing", "label": "Marketing Agent"},
    {"id": "execution", "agent": "execution", "label": "Execution Agent", "depends_on": ["research", "pm", "architect"]},
    {"id": "website", "agent": "website_generator", "label": "Website Generator", "depends_on": ["execution", "marketing"]},
    {"id": "monitoring", "agent": "monitoring", "label": "Monitoring Agent", "depends_on": ["execution"]},
]


class PlannerAgent(BaseAgent):
    agent_type = "planner"

    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        idea = state.get("user_input", "")
        decomposition = await complete_json(
            "You are an autonomous workflow planner. Decompose the startup idea into execution phases.",
            f"Idea: {idea}\nConstraints: {state.get('constraints', {})}\n"
            "Return JSON: phases (array of {{name, agents, rationale}}), risks (array), estimated_hours (number)",
        )
        plan = {
            "idea": idea,
            "nodes": AGENT_NODES,
            "decomposition": decomposition,
            "edges": [
                {"from": "planner", "to": "research"},
                {"from": "planner", "to": "pm"},
                {"from": "planner", "to": "architect"},
                {"from": "planner", "to": "marketing"},
                {"from": "research", "to": "execution"},
                {"from": "pm", "to": "execution"},
                {"from": "architect", "to": "execution"},
                {"from": "execution", "to": "website"},
                {"from": "marketing", "to": "website"},
                {"from": "execution", "to": "monitoring"},
            ],
        }
        return {"plan": plan, "task_graph": AGENT_NODES}
