"""Create tables on startup — SQLite (default, no Docker) or Postgres."""

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine


SQLITE_SCHEMA = """
CREATE TABLE IF NOT EXISTS workflows (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'pending',
    user_input TEXT NOT NULL,
    constraints TEXT DEFAULT '{}',
    graph_state TEXT DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    agent_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    result TEXT DEFAULT '{}',
    retry_count INTEGER NOT NULL DEFAULT 0,
    depends_on TEXT DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id)
);

CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload TEXT DEFAULT '{}',
    timestamp TEXT NOT NULL,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id)
);

CREATE TABLE IF NOT EXISTS artifacts (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    artifact_type TEXT NOT NULL,
    title TEXT,
    content TEXT,
    metadata TEXT DEFAULT '{}',
    created_at TEXT NOT NULL,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id)
);

CREATE INDEX IF NOT EXISTS idx_tasks_workflow ON tasks(workflow_id);
CREATE INDEX IF NOT EXISTS idx_events_workflow ON events(workflow_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_workflow ON artifacts(workflow_id);
"""


async def init_database(engine: AsyncEngine) -> None:
    url = str(engine.url)
    async with engine.begin() as conn:
        if "sqlite" in url:
            for stmt in SQLITE_SCHEMA.strip().split(";"):
                s = stmt.strip()
                if s:
                    await conn.execute(text(s))
        else:
            # Postgres: run simplified schema without uuid-ossp if tables missing
            await conn.execute(
                text(
                    """
                    CREATE TABLE IF NOT EXISTS workflows (
                        id UUID PRIMARY KEY,
                        status TEXT NOT NULL DEFAULT 'pending',
                        user_input TEXT NOT NULL,
                        constraints JSONB DEFAULT '{}',
                        graph_state JSONB DEFAULT '{}',
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    )
                    """
                )
            )
