from __future__ import annotations

from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

from app.config import get_settings
from app.database import _engine_url

RECOMMENDED_KEYS = [
    ("INTERNAL_WEBHOOK_TOKEN", "internal_webhook_token", "Secure internal webhooks"),
    ("OMIUM_API_KEY", "omium_api_key", "Free observability — optional"),
    ("SLACK_BOT_TOKEN", "slack_bot_token", "Slack alerts"),
    ("SLACK_CHANNEL_ID", "slack_channel_id", "Slack channel"),
    ("NOTION_TOKEN", "notion_token", "Notion sync"),
    ("NOTION_DATABASE_ID", "notion_database_id", "Notion database"),
]


def _val(settings, attr: str) -> bool:
    v = getattr(settings, attr, "")
    return bool(v and str(v).strip())


def _llm_configured(settings) -> tuple[bool, str]:
    provider = (settings.llm_provider or "groq").lower()
    if provider == "groq":
        return _val(settings, "groq_api_key"), "GROQ_API_KEY"
    if provider == "gemini":
        return _val(settings, "google_api_key"), "GOOGLE_API_KEY"
    if provider == "ollama":
        return True, "OLLAMA (local)"
    if provider == "openai":
        return _val(settings, "openai_api_key"), "OPENAI_API_KEY"
    return False, "LLM_PROVIDER"


def check_env_keys() -> dict:
    settings = get_settings()
    llm_ok, llm_key = _llm_configured(settings)

    required = [
        {"env": llm_key, "configured": llm_ok, "purpose": f"Free LLM ({settings.llm_provider}) — $0"},
        {"env": "TAVILY_API_KEY", "configured": _val(settings, "tavily_api_key"), "purpose": "Free web search — $0"},
        {"env": "GITHUB_TOKEN", "configured": _val(settings, "github_token"), "purpose": "Free GitHub API — $0"},
        {"env": "WEBHOOK_SECRET", "configured": _val(settings, "webhook_secret"), "purpose": "You generate — $0"},
    ]

    recommended = [
        {"env": e, "configured": _val(settings, a), "purpose": p}
        for e, a, p in RECOMMENDED_KEYS
    ]

    missing = [r["env"] for r in required if not r["configured"]]

    return {
        "llm_provider": settings.llm_provider,
        "ready": len(missing) == 0,
        "missing_required": missing,
        "required": required,
        "recommended": recommended,
        "cost": "$0 — no Docker required",
        "infrastructure": {
            "database": settings.database_url.split(":///")[-1] if "///" in settings.database_url else settings.database_url,
            "storage": "SQLite file (auto-created on first run)",
            "docker_required": False,
            "redis_required": False,
            "celery_required": False,
        },
    }


def assert_production_ready() -> None:
    status = check_env_keys()
    if status["ready"]:
        return
    raise RuntimeError(f"Missing keys: {', '.join(status['missing_required'])}. See GPT_SETUP_MASTER.md")


async def check_database() -> dict:
    try:
        engine = create_async_engine(_engine_url(), echo=False)
        async with engine.begin() as conn:
            await conn.execute(text("SELECT 1"))
        await engine.dispose()
        return {"ok": True, "type": "sqlite" if "sqlite" in _engine_url() else "postgres"}
    except Exception as exc:
        return {"ok": False, "error": str(exc)}


async def full_readiness() -> dict:
    keys = check_env_keys()
    db = await check_database()
    return {**keys, "database": db, "ready": keys["ready"] and db["ok"]}
