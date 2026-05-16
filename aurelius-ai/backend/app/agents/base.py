from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from app.tracing.omium import log_tool_call, trace_span


class BaseAgent(ABC):
    agent_type: str = "base"

    @abstractmethod
    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        ...

    async def execute(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        with trace_span(
            f"agent.{self.agent_type}",
            workflow_id=workflow_id,
            agent=self.agent_type,
            parent_id=state.get("trace_parent"),
        ) as span_id:
            result = await self.run(workflow_id, {**state, "span_id": span_id})
            return result
