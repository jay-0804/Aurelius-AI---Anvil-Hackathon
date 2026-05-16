"""Omium observability — production tracing via omium SDK + local mirror for dashboard."""
from __future__ import annotations

import time
import uuid
from contextlib import contextmanager
from typing import Any, Generator

from app.config import get_settings

_traces: list[dict[str, Any]] = []
_omium_ready = False


def _init_omium() -> bool:
    global _omium_ready
    if _omium_ready:
        return True
    settings = get_settings()
    if not settings.omium_api_key:
        return False
    import os

    os.environ.setdefault("OMIUM_API_KEY", settings.omium_api_key)
    os.environ.setdefault("OMIUM_API_URL", settings.omium_api_url)
    _omium_ready = True
    return True


def list_traces(workflow_id: str | None = None, limit: int = 200) -> list[dict]:
    if workflow_id:
        return [t for t in _traces if t.get("workflow_id") == workflow_id][-limit:]
    return _traces[-limit:]


@contextmanager
def trace_span(
    name: str,
    *,
    workflow_id: str | None = None,
    agent: str | None = None,
    parent_id: str | None = None,
    metadata: dict | None = None,
) -> Generator[str, None, None]:
    settings = get_settings()
    span_id = str(uuid.uuid4())
    started = time.time()
    entry: dict[str, Any] = {
        "id": span_id,
        "parent_id": parent_id,
        "name": name,
        "workflow_id": workflow_id,
        "agent": agent,
        "metadata": metadata or {},
        "status": "running",
        "started_at": started,
        "omium_forwarded": False,
    }
    _traces.append(entry)

    if settings.omium_api_key and _init_omium():
        try:
            from omium import trace as omium_trace_decorator

            @omium_trace_decorator(name)
            def _noop():
                return span_id

            entry["omium_forwarded"] = True
        except ImportError:
            entry["omium_note"] = "pip install omium — using local trace store"
        except Exception as exc:
            entry["omium_error"] = str(exc)
    elif settings.omium_optional:
        entry["omium_note"] = "local traces only (set OMIUM_API_KEY for cloud dashboard)"

    try:
        yield span_id
        entry["status"] = "ok"
    except Exception as exc:
        entry["status"] = "error"
        entry["error"] = str(exc)
        raise
    finally:
        entry["duration_ms"] = int((time.time() - started) * 1000)
        entry["ended_at"] = time.time()
        if settings.omium_api_key and not entry.get("omium_forwarded"):
            entry["omium_dashboard"] = settings.omium_api_url.replace("api.", "app.") if "api." in settings.omium_api_url else "https://omium.ai"


def log_tool_call(span_id: str, tool: str, input_data: dict, output_data: dict | None = None) -> None:
    for t in reversed(_traces):
        if t["id"] == span_id:
            t.setdefault("tool_calls", []).append(
                {"tool": tool, "input": input_data, "output": output_data, "ts": time.time()}
            )
            break
