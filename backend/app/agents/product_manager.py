from __future__ import annotations

from typing import Any

from app.agents.base import BaseAgent
from app.llm import complete


class ProductManagerAgent(BaseAgent):
    agent_type = "product_manager"

    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        idea = state.get("user_input", "")
        research = state.get("research_report", {})

        prd = await complete(
            "You are a senior product manager. Write a complete, submission-quality PRD in markdown. "
            "Include: vision, problem, solution, target users, MVP features, metrics, roadmap, user stories.",
            f"Idea: {idea}\n\nResearch summary:\n{research.get('summary', '')}\n\n"
            f"Competitors: {research.get('competitor_matrix', [])}\n"
            f"Opportunity: {research.get('opportunity', '')}",
        )
        return {"prd": prd, "artifact_type": "prd", "title": "Product Requirements Document"}
