from __future__ import annotations

from typing import Any

from app.agents.base import BaseAgent
from app.llm import complete, complete_json


class TechnicalArchitectAgent(BaseAgent):
    agent_type = "technical_architect"

    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        idea = state.get("user_input", "")
        prd_excerpt = (state.get("prd") or "")[:3000]
        research = state.get("research_report") or {}
        if isinstance(research, dict) and research.get("parse_fallback"):
            research = {"summary": str(research.get("raw_response", ""))[:2000]}

        architecture = await complete(
            "You are a principal engineer. Write technical architecture markdown: stack, diagram (mermaid), "
            "services, API design, security, deployment, scaling.",
            f"Idea: {idea}\nPRD excerpt:\n{prd_excerpt}\nResearch:\n{research.get('summary', '')}",
        )

        sql_schema = await complete(
            "Output only valid PostgreSQL DDL for the MVP schema. No markdown fences.",
            f"Product: {idea}. Tables: users, projects, core domain entities. Use UUID primary keys.",
            temperature=0.1,
        )

        api_spec = await complete_json(
            "Output OpenAPI 3.0 as JSON with info, paths, and components.schemas for core resources.",
            f"Product: {idea}. Include auth and main CRUD endpoints.",
        )

        return {
            "architecture_doc": architecture,
            "sql_schema": sql_schema.strip(),
            "api_spec": api_spec,
            "artifact_type": "architecture",
            "title": "Technical Architecture",
        }
