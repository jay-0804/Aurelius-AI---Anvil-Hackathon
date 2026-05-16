"""
Scriptorium — the research & synthesis tool of Aurelius AI.

Two-agent pipeline:
  1. Researcher  — gathers fresh evidence from the open web (Tavily).
  2. Writer      — distils the evidence into a structured, formatted briefing.

This reuses the shared LLM module and Tavily tool already present in the
backend, so Scriptorium and Atelier share a single set of API keys.
"""

from __future__ import annotations

import time
from typing import Any

from app.exceptions import ForgeConfigError, ForgeToolError
from app.llm import complete
from app.tools.tavily_tool import search_market

# Output formats the UI may request.
FORMAT_INSTRUCTIONS = {
    "Executive Summary": (
        "Write a tight executive summary of 4-6 sentences. Lead with the single most "
        "important takeaway. No headings."
    ),
    "Summary Only": (
        "Write a clear, flowing summary of 2-3 short paragraphs. No bullet points, no headings."
    ),
    "Bullet Points": (
        "Present the findings as 6-10 concise bullet points grouped under 2-3 short bold headings."
    ),
    "Detailed Analysis": (
        "Write a thorough, well-structured analysis using markdown headings (##), short "
        "paragraphs, and bullet lists where useful. Cover background, key findings, "
        "implications, and a brief outlook."
    ),
}


def _research_query(topic: str, depth: int, time_filter: str) -> str:
    """Build a search query, lightly shaped by the requested depth."""
    base = topic.strip()
    if depth >= 4:
        base += " latest research analysis evidence 2025"
    elif depth >= 2:
        base += " overview key facts 2025"
    if time_filter and time_filter != "Any Time":
        base += f" ({time_filter})"
    return base


def _gather_sources(topic: str, depth: int, time_filter: str) -> list[dict[str, Any]]:
    """Researcher agent — pull live results from the web."""
    # Depth scales how many sources we collect (3 → 12).
    max_results = max(3, min(12, depth * 3))
    query = _research_query(topic, depth, time_filter)
    try:
        results = search_market(query, max_results=max_results)
    except ForgeToolError:
        # Retry once with the raw topic — search APIs can be picky.
        results = search_market(topic, max_results=max_results)
    return results


async def _write_briefing(
    topic: str,
    sources: list[dict[str, Any]],
    response_format: str,
    citations: bool,
    related_topics: bool,
) -> str:
    """Writer agent — synthesise the evidence into a briefing."""
    fmt = FORMAT_INSTRUCTIONS.get(response_format, FORMAT_INSTRUCTIONS["Detailed Analysis"])

    evidence = "\n\n".join(
        f"[{i + 1}] {s.get('title', 'Untitled')}\n{s.get('content', '')[:600]}\nURL: {s.get('url', '')}"
        for i, s in enumerate(sources[:8])
    )

    extras = []
    if citations:
        extras.append(
            "Cite sources inline using bracketed numbers like [1], [2] that match the "
            "numbered evidence provided."
        )
    if related_topics:
        extras.append(
            "End with a short markdown section '### Related topics worth exploring' "
            "listing 3-4 follow-up questions."
        )
    extras_text = (" " + " ".join(extras)) if extras else ""

    system = (
        "You are the Writer agent of Scriptorium, a research desk. You receive raw web "
        "evidence gathered by a Researcher agent and turn it into a clear, accurate, "
        "well-organised briefing. Be factual and grounded strictly in the evidence; never "
        "invent sources or figures."
    )
    user = (
        f"Research topic / question:\n{topic}\n\n"
        f"Evidence gathered from the web:\n{evidence}\n\n"
        f"Instructions: {fmt}{extras_text}\n\n"
        "Write the briefing now."
    )

    return await complete(system, user, temperature=0.35)


async def run_research(
    topic: str,
    *,
    response_format: str = "Detailed Analysis",
    depth: int = 3,
    citations: bool = True,
    related_topics: bool = True,
    time_filter: str = "Any Time",
) -> dict[str, Any]:
    """
    Full Scriptorium pipeline. Returns the briefing, the sources used,
    and lightweight timing/metric data for the UI.
    """
    topic = (topic or "").strip()
    if len(topic) < 3:
        raise ForgeConfigError("Please provide a research topic of at least 3 characters.")

    started = time.time()

    # 1. Researcher
    sources = _gather_sources(topic, depth, time_filter)

    # 2. Writer
    briefing = await _write_briefing(
        topic, sources, response_format, citations, related_topics
    )

    elapsed = round(time.time() - started, 2)

    return {
        "topic": topic,
        "briefing": briefing,
        "sources": [
            {
                "index": i + 1,
                "title": s.get("title", "Untitled"),
                "url": s.get("url", ""),
                "snippet": (s.get("content", "") or "")[:280],
            }
            for i, s in enumerate(sources[:8])
        ],
        "metrics": {
            "elapsed_seconds": elapsed,
            "sources_found": len(sources),
            "word_count": len(briefing.split()),
            "format": response_format,
            "depth": depth,
        },
    }
