from __future__ import annotations

from collections.abc import AsyncGenerator
import json
from pathlib import Path
from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.config import get_settings
from app.db_init import init_database

settings = get_settings()
_BACKEND_ROOT = Path(__file__).resolve().parent.parent


def _resolve_sqlite_path(url: str) -> str:
    """Turn relative ./data/aurelius.db into absolute path under backend/."""
    prefix = "sqlite+aiosqlite:///"
    if not url.startswith(prefix):
        prefix = "sqlite:///"
        if not url.startswith(prefix):
            return url
    rel = url.split("///", 1)[-1]
    if rel.startswith(":") or Path(rel).is_absolute():
        path = Path(rel)
    else:
        path = (_BACKEND_ROOT / rel).resolve()
    path.parent.mkdir(parents=True, exist_ok=True)
    return f"sqlite+aiosqlite:///{path.as_posix()}"


def _engine_url() -> str:
    url = settings.database_url
    if "sqlite" in url:
        if "+aiosqlite" not in url:
            url = url.replace("sqlite://", "sqlite+aiosqlite://", 1)
        return _resolve_sqlite_path(url)
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+asyncpg://", 1)
    return url


def _is_sqlite() -> bool:
    return "sqlite" in _engine_url()


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _parse_json(val, default=None):
    if val is None:
        return default if default is not None else {}
    if isinstance(val, (dict, list)):
        return val
    try:
        return json.loads(val)
    except (json.JSONDecodeError, TypeError):
        return default if default is not None else {}

engine = create_async_engine(_engine_url(), echo=False)
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with SessionLocal() as session:
        yield session


class WorkflowRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_workflow(self, user_input: str, constraints: dict | None = None) -> dict:
        wid = str(uuid4())
        now = _now()
        await self.session.execute(
            text(
                """
                INSERT INTO workflows (id, status, user_input, constraints, graph_state, created_at, updated_at)
                VALUES (:id, 'pending', :user_input, :constraints, '{}', :created_at, :updated_at)
                """
            ),
            {
                "id": wid,
                "user_input": user_input,
                "constraints": json.dumps(constraints or {}),
                "created_at": now,
                "updated_at": now,
            },
        )
        await self.session.commit()
        return {"id": wid, "status": "pending", "user_input": user_input}

    async def update_status(self, workflow_id: str, status: str, graph_state: dict | None = None) -> None:
        now = _now()
        if graph_state is not None:
            await self.session.execute(
                text(
                    "UPDATE workflows SET status = :status, graph_state = :graph_state, updated_at = :updated_at WHERE id = :id"
                ),
                {"id": workflow_id, "status": status, "graph_state": json.dumps(graph_state), "updated_at": now},
            )
        else:
            await self.session.execute(
                text("UPDATE workflows SET status = :status, updated_at = :updated_at WHERE id = :id"),
                {"id": workflow_id, "status": status, "updated_at": now},
            )
        await self.session.commit()

    async def get_workflow(self, workflow_id: str) -> dict | None:
        result = await self.session.execute(
            text("SELECT id, status, user_input, constraints, graph_state, created_at, updated_at FROM workflows WHERE id = :id"),
            {"id": workflow_id},
        )
        row = result.mappings().first()
        if not row:
            return None
        return {
            "id": str(row["id"]),
            "status": row["status"],
            "user_input": row["user_input"],
            "constraints": _parse_json(row["constraints"]),
            "graph_state": _parse_json(row["graph_state"]),
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }

    async def list_workflows(self, limit: int = 20) -> list[dict]:
        result = await self.session.execute(
            text("SELECT id, status, user_input, created_at FROM workflows ORDER BY created_at DESC LIMIT :limit"),
            {"limit": limit},
        )
        return [
            {"id": str(r["id"]), "status": r["status"], "user_input": r["user_input"], "created_at": r["created_at"]}
            for r in result.mappings()
        ]

    async def create_task(self, workflow_id: str, agent_type: str, depends_on: list[str] | None = None) -> dict:
        tid = str(uuid4())
        now = _now()
        await self.session.execute(
            text(
                """
                INSERT INTO tasks (id, workflow_id, agent_type, status, result, depends_on, created_at, updated_at)
                VALUES (:id, :workflow_id, :agent_type, 'pending', '{}', :depends_on, :created_at, :updated_at)
                """
            ),
            {
                "id": tid,
                "workflow_id": workflow_id,
                "agent_type": agent_type,
                "depends_on": json.dumps(depends_on or []),
                "created_at": now,
                "updated_at": now,
            },
        )
        await self.session.commit()
        return {"id": tid, "workflow_id": workflow_id, "agent_type": agent_type, "status": "pending"}

    async def update_task(
        self, task_id: str, status: str, result: dict | None = None, retry_count: int | None = None
    ) -> None:
        now = _now()
        params: dict = {"id": task_id, "status": status, "updated_at": now}
        if result is not None and retry_count is not None:
            q = "UPDATE tasks SET status = :status, result = :result, retry_count = :retry_count, updated_at = :updated_at WHERE id = :id"
            params["result"] = json.dumps(result)
            params["retry_count"] = retry_count
        elif result is not None:
            q = "UPDATE tasks SET status = :status, result = :result, updated_at = :updated_at WHERE id = :id"
            params["result"] = json.dumps(result)
        else:
            q = "UPDATE tasks SET status = :status, updated_at = :updated_at WHERE id = :id"
        await self.session.execute(text(q), params)
        await self.session.commit()

    async def get_tasks(self, workflow_id: str) -> list[dict]:
        result = await self.session.execute(
            text(
                "SELECT id, workflow_id, agent_type, status, result, retry_count FROM tasks WHERE workflow_id = :workflow_id ORDER BY created_at"
            ),
            {"workflow_id": workflow_id},
        )
        return [
            {
                "id": str(r["id"]),
                "workflow_id": str(r["workflow_id"]),
                "agent_type": r["agent_type"],
                "status": r["status"],
                "result": _parse_json(r["result"]),
                "retry_count": r["retry_count"],
            }
            for r in result.mappings()
        ]

    async def log_event(self, workflow_id: str, event_type: str, payload: dict | None = None) -> dict:
        eid = str(uuid4())
        await self.session.execute(
            text(
                "INSERT INTO events (id, workflow_id, event_type, payload, timestamp) VALUES (:id, :workflow_id, :event_type, :payload, :timestamp)"
            ),
            {
                "id": eid,
                "workflow_id": workflow_id,
                "event_type": event_type,
                "payload": json.dumps(payload or {}),
                "timestamp": _now(),
            },
        )
        await self.session.commit()
        return {"id": eid, "workflow_id": workflow_id, "event_type": event_type, "payload": payload or {}}

    async def get_events(self, workflow_id: str, limit: int = 100) -> list[dict]:
        result = await self.session.execute(
            text(
                "SELECT id, event_type, payload, timestamp FROM events WHERE workflow_id = :workflow_id ORDER BY timestamp DESC LIMIT :limit"
            ),
            {"workflow_id": workflow_id, "limit": limit},
        )
        return [
            {
                "id": str(r["id"]),
                "event_type": r["event_type"],
                "payload": _parse_json(r["payload"]),
                "timestamp": r["timestamp"],
            }
            for r in result.mappings()
        ]

    async def save_artifact(
        self, workflow_id: str, artifact_type: str, content: str, title: str | None = None, metadata: dict | None = None
    ) -> dict:
        aid = str(uuid4())
        await self.session.execute(
            text(
                """
                INSERT INTO artifacts (id, workflow_id, artifact_type, title, content, metadata, created_at)
                VALUES (:id, :workflow_id, :artifact_type, :title, :content, :metadata, :created_at)
                """
            ),
            {
                "id": aid,
                "workflow_id": workflow_id,
                "artifact_type": artifact_type,
                "title": title,
                "content": content,
                "metadata": json.dumps(metadata or {}),
                "created_at": _now(),
            },
        )
        await self.session.commit()
        return {"id": aid, "artifact_type": artifact_type, "title": title}

    async def get_artifacts(self, workflow_id: str) -> list[dict]:
        result = await self.session.execute(
            text(
                "SELECT id, artifact_type, title, content, metadata, created_at FROM artifacts WHERE workflow_id = :workflow_id ORDER BY created_at"
            ),
            {"workflow_id": workflow_id},
        )
        return [
            {
                "id": str(r["id"]),
                "artifact_type": r["artifact_type"],
                "title": r["title"],
                "content": r["content"],
                "metadata": _parse_json(r["metadata"]),
                "created_at": r["created_at"],
            }
            for r in result.mappings()
        ]
