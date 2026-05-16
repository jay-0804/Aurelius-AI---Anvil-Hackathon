from __future__ import annotations

import httpx

from app.config import get_settings


def notify_workflow_complete(workflow_id: str, idea: str, repo_url: str | None = None) -> dict | None:
    settings = get_settings()
    if not settings.slack_bot_token or not settings.slack_channel_id:
        return None

    blocks = [
        {"type": "header", "text": {"type": "plain_text", "text": "Aurelius AI — Workflow Complete"}},
        {"type": "section", "text": {"type": "mrkdwn", "text": f"*Idea:* {idea[:500]}"}},
        {"type": "section", "text": {"type": "mrkdwn", "text": f"*Workflow ID:* `{workflow_id}`"}},
    ]
    if repo_url:
        blocks.append(
            {"type": "section", "text": {"type": "mrkdwn", "text": f"*GitHub:* <{repo_url}|Open repository>"}}
        )

    with httpx.Client(timeout=15.0) as client:
        resp = client.post(
            "https://slack.com/api/chat.postMessage",
            headers={"Authorization": f"Bearer {settings.slack_bot_token}"},
            json={"channel": settings.slack_channel_id, "blocks": blocks, "text": f"Aurelius AI completed: {idea[:100]}"},
        )
        data = resp.json()
        if not data.get("ok"):
            return {"ok": False, "error": data.get("error", "unknown")}
        return {"ok": True, "ts": data.get("ts")}
