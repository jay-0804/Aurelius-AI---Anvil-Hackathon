from __future__ import annotations

from typing import Any

from app.agents.base import BaseAgent
from app.llm import complete_json


class MarketingAgent(BaseAgent):
    agent_type = "marketing"

    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        idea = state.get("user_input", "")
        research = state.get("research_report", {})

        launch_copy = await complete_json(
            "You are a growth marketer. Return JSON for launch assets.",
            f"""Idea: {idea}
Audience insights: {research.get('opportunity', '')}

Keys: headline, subhead, tweets (array of 3), linkedin (string), seo_keywords (array), landing_hero, landing_cta""",
        )
        return {"marketing": launch_copy, "artifact_type": "marketing", "title": "Launch Assets"}
