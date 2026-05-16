from __future__ import annotations

import asyncio
import hmac
import hashlib
from typing import Any

from fastapi import APIRouter, Header, HTTPException, Request

from app.config import get_settings
from app.exceptions import ForgeConfigError
from app.services.event_bus import publish
from app.workflows.orchestrator import resume_after_webhook

router = APIRouter(prefix="/webhooks")


def _verify_github_signature(signature: str | None, body: bytes) -> None:
    settings = get_settings()
    if not settings.webhook_secret:
        raise ForgeConfigError("WEBHOOK_SECRET is required for GitHub webhooks")
    if not signature:
        raise HTTPException(401, "Missing X-Hub-Signature-256 header")
    expected = "sha256=" + hmac.new(settings.webhook_secret.encode(), body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, signature):
        raise HTTPException(401, "Invalid webhook signature")


def _verify_internal_token(authorization: str | None) -> None:
    settings = get_settings()
    if not settings.internal_webhook_token:
        return
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing Bearer token")
    if not hmac.compare_digest(authorization[7:], settings.internal_webhook_token):
        raise HTTPException(401, "Invalid token")


@router.post("/github")
async def github_webhook(request: Request, x_hub_signature_256: str | None = Header(None)):
    body = await request.body()
    _verify_github_signature(x_hub_signature_256, body)
    payload = await request.json()
    workflow_id = request.query_params.get("workflow_id")
    event = {
        "source": "github",
        "action": payload.get("action", "unknown"),
        "repo": payload.get("repository", {}).get("full_name"),
        "sender": payload.get("sender", {}).get("login"),
    }
    if workflow_id:
        asyncio.create_task(resume_after_webhook(workflow_id, event))
        await publish(workflow_id, "webhook.github", event)
    return {"received": True, "event": event}


@router.post("/internal")
async def internal_webhook(request: Request, authorization: str | None = Header(None)):
    _verify_internal_token(authorization)
    payload: dict[str, Any] = await request.json()
    workflow_id = payload.get("workflow_id")
    if not workflow_id:
        raise HTTPException(400, "workflow_id required")
    asyncio.create_task(resume_after_webhook(workflow_id, payload))
    await publish(workflow_id, payload.get("event_type", "task.complete"), payload)
    return {"received": True, "workflow_id": workflow_id}
