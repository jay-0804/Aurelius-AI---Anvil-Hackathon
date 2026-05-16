from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.config import get_settings
from app.database import engine
from app.db_init import init_database
from app.services.config_check import check_env_keys, full_readiness
from app.webhooks.handlers import router as webhook_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_database(engine)
    status = check_env_keys()
    if not status["ready"]:
        print("\n[Aurelius AI] Missing API keys (no Docker needed):")
        for key in status["missing_required"]:
            print(f"   - {key}")
        print("   See GPT_SETUP_MASTER.md\n")
    else:
        print("\n[Aurelius AI] Ready - SQLite initialized (no Docker)\n")
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Aurelius AI",
        description="Aurelius AI — Scriptorium (research & synthesis) and Atelier (idea-to-execution builder)",
        version="2.0.0",
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_url, "http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(api_router)
    app.include_router(webhook_router)

    @app.get("/health")
    async def health():
        return {"status": "ok", "service": "aurelius-ai", "docker_required": False}

    @app.get("/health/ready")
    async def health_ready():
        return await full_readiness()

    return app


app = create_app()
