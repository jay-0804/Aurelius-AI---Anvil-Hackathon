from __future__ import annotations

from typing import Annotated, Any, TypedDict

from langgraph.graph.message import add_messages


class ForgeState(TypedDict, total=False):
    workflow_id: str
    user_input: str
    constraints: dict[str, Any]
    status: str
    plan: dict[str, Any]
    research_report: dict[str, Any]
    prd: str
    architecture_doc: str
    sql_schema: str
    api_spec: dict[str, Any]
    marketing: dict[str, Any]
    github: dict[str, Any]
    monitoring: dict[str, Any]
    completed_agents: Annotated[list[str], lambda a, b: list(set((a or []) + (b or [])))]
    errors: Annotated[list[str], lambda a, b: (a or []) + (b or [])]
    messages: Annotated[list, add_messages]
