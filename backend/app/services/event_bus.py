"""In-memory pub/sub for WebSocket live updates. Production: Redis pub/sub."""
from __future__ import annotations

import asyncio
import json
from typing import Any

_subscribers: dict[str, list[asyncio.Queue]] = {}


def subscribe(workflow_id: str) -> asyncio.Queue:
    q: asyncio.Queue = asyncio.Queue(maxsize=500)
    _subscribers.setdefault(workflow_id, []).append(q)
    return q


def unsubscribe(workflow_id: str, queue: asyncio.Queue) -> None:
    subs = _subscribers.get(workflow_id, [])
    if queue in subs:
        subs.remove(queue)


async def publish(workflow_id: str, event_type: str, payload: dict[str, Any] | None = None) -> None:
    message = {"type": event_type, "workflow_id": workflow_id, "payload": payload or {}}
    for q in list(_subscribers.get(workflow_id, [])):
        try:
            q.put_nowait(message)
        except asyncio.QueueFull:
            pass


async def broadcast_global(event_type: str, payload: dict[str, Any] | None = None) -> None:
    for wid in list(_subscribers.keys()):
        await publish(wid, event_type, payload)
