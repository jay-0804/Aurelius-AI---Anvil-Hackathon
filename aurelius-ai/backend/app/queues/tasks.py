from __future__ import annotations

import asyncio

from app.queues.celery_app import celery_app


def _run_async(coro):
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


@celery_app.task(bind=True, max_retries=3, default_retry_delay=30)
def run_workflow_task(self, workflow_id: str, user_input: str, constraints: dict | None = None):
    from app.workflows.orchestrator import run_workflow

    try:
        return _run_async(run_workflow(workflow_id, user_input, constraints))
    except Exception as exc:
        raise self.retry(exc=exc)


@celery_app.task
def process_webhook_task(workflow_id: str, payload: dict):
    from app.workflows.orchestrator import resume_after_webhook

    return _run_async(resume_after_webhook(workflow_id, payload))


@celery_app.task
def scheduled_market_check():
    return {"status": "scheduled", "message": "Market monitoring tick"}
