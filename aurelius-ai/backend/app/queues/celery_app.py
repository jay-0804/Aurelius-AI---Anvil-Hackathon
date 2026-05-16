"""
Celery is NOT required for Aurelius AI.
Workflows run via FastAPI BackgroundTasks (no Redis, no Docker).
This module exists only for optional Celery-based scaling.
"""
from __future__ import annotations

try:
    from celery import Celery
    from app.config import get_settings

    settings = get_settings()
    _broker = getattr(settings, "celery_broker_url", "redis://localhost:6379/0")
    _backend = getattr(settings, "celery_result_backend", "redis://localhost:6379/0")

    celery_app = Celery(
        "aurelius_ai",
        broker=_broker,
        backend=_backend,
    )

    celery_app.conf.update(
        task_serializer="json",
        accept_content=["json"],
        result_serializer="json",
        timezone="UTC",
        enable_utc=True,
        task_track_started=True,
        task_acks_late=True,
        worker_prefetch_multiplier=1,
        beat_schedule={
            "market-monitor-daily": {
                "task": "app.queues.tasks.scheduled_market_check",
                "schedule": 86400.0,
            },
        },
    )

    celery_app.autodiscover_tasks(["app.queues"])
except ImportError:
    celery_app = None  # type: ignore[assignment]
