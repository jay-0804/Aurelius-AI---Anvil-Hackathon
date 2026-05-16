from __future__ import annotations

from app.config import get_settings
from app.exceptions import ForgeConfigError, ForgeToolError


def search_market(query: str, max_results: int = 8) -> list[dict]:
    settings = get_settings()
    if not settings.tavily_api_key:
        raise ForgeConfigError("TAVILY_API_KEY is required. Get one at https://tavily.com")

    try:
        from tavily import TavilyClient

        client = TavilyClient(api_key=settings.tavily_api_key)
        response = client.search(query=query, max_results=max_results, include_answer=True)
    except Exception as exc:
        raise ForgeToolError(f"Tavily search failed: {exc}") from exc

    results = []
    for r in response.get("results", []):
        results.append(
            {
                "title": r.get("title", ""),
                "url": r.get("url", ""),
                "content": r.get("content", ""),
                "score": r.get("score", 0),
            }
        )
    if response.get("answer"):
        results.insert(0, {"title": "AI Summary", "url": "", "content": response["answer"], "score": 1.0})
    if not results:
        raise ForgeToolError(f"No Tavily results for query: {query}")
    return results
