from __future__ import annotations

from typing import Any

from app.agents.base import BaseAgent
from app.llm import complete_json
from app.tools.tavily_tool import search_market
from app.tracing.omium import log_tool_call


class ResearchAgent(BaseAgent):
    agent_type = "research"

    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        idea = state.get("user_input", "")
        span_id = state.get("span_id", "")
        query = f"{idea} market size competitors pricing business model 2025"
        results = search_market(query)
        log_tool_call(span_id, "tavily_search", {"query": query}, {"count": len(results)})

        sources_text = "\n\n".join(
            f"- {r['title']}: {r['content'][:400]}" for r in results[:6]
        )
        report = await complete_json(
            "You are a startup research analyst. Synthesize web research into structured JSON.",
            f"""Startup idea: {idea}

Web research:
{sources_text}

Return JSON with keys:
- summary (string, 2-3 paragraphs)
- competitor_matrix (array of {{name, positioning, pricing, strengths, weaknesses}})
- trends (array of strings)
- opportunity (string)
- risks (array of strings)
""",
        )
        report["sources"] = results
        return {"research_report": report, "artifact_type": "research_report"}
