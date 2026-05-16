from __future__ import annotations

import httpx

from app.config import get_settings


def sync_artifact(title: str, content: str, artifact_type: str) -> dict | None:
    settings = get_settings()
    if not settings.notion_token or not settings.notion_database_id:
        return None

    body = content[:1900] if len(content) > 1900 else content
    payload = {
        "parent": {"database_id": settings.notion_database_id},
        "properties": {
            "Name": {"title": [{"text": {"content": title[:100]}}]},
            "Type": {"select": {"name": artifact_type[:50]}},
        },
        "children": [
            {
                "object": "block",
                "type": "paragraph",
                "paragraph": {"rich_text": [{"type": "text", "text": {"content": body}}]},
            }
        ],
    }

    with httpx.Client(timeout=20.0) as client:
        resp = client.post(
            "https://api.notion.com/v1/pages",
            headers={
                "Authorization": f"Bearer {settings.notion_token}",
                "Notion-Version": "2022-06-28",
                "Content-Type": "application/json",
            },
            json=payload,
        )
        if resp.status_code >= 400:
            return {"ok": False, "error": resp.text}
        return {"ok": True, "page_id": resp.json().get("id")}
