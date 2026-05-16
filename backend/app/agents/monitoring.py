from __future__ import annotations

from typing import Any

from app.agents.base import BaseAgent
from app.tools.notion_tool import sync_artifact
from app.tools.slack_tool import notify_workflow_complete


class MonitoringAgent(BaseAgent):
    agent_type = "monitoring"

    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        idea = state.get("user_input", "")
        github = state.get("github") or {}
        repo_url = github.get("repo_url")
        webhook_event = state.get("webhook_event")

        slack_result = notify_workflow_complete(workflow_id, idea, repo_url)
        notion_results = []
        if state.get("prd"):
            r = sync_artifact("PRD", state["prd"], "prd")
            if r:
                notion_results.append(r)

        return {
            "monitoring": {
                "status": "active",
                "webhook_listening": True,
                "last_event": webhook_event,
                "slack": slack_result,
                "notion_syncs": notion_results,
                "scheduled_checks": ["market_pulse_24h", "github_issue_sync"],
            },
            "artifact_type": "monitoring",
        }
