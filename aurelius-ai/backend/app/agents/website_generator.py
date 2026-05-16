"""Website generator agent — creates a minimal startup landing page and commits it to GitHub."""
from __future__ import annotations

from typing import Any

from app.agents.base import BaseAgent
from app.llm import complete
from app.tracing.omium import log_tool_call


class WebsiteGeneratorAgent(BaseAgent):
    agent_type = "website_generator"

    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        idea = state.get("user_input", "")
        span_id = state.get("span_id", "")
        github_result = state.get("github", {})
        prd = state.get("prd", "")
        marketing = state.get("marketing", {})

        tagline = ""
        if isinstance(marketing, dict):
            tagline = marketing.get("tagline", marketing.get("positioning", ""))
        if not tagline:
            tagline = f"The smartest way to {idea[:60]}"

        html_prompt = (
            f"Create a stunning production-ready single-page HTML landing page.\n"
            f"Startup idea: {idea}\n"
            f"Tagline: {tagline}\n"
            f"Requirements: Complete self-contained HTML with embedded CSS and JS. "
            f"Dark mode design (#050810 background, #638cff accent). "
            f"Sections: Hero, Features, How it Works, CTA. "
            f"Glassmorphism aesthetic, responsive, mobile-first. "
            f"Use emoji as icons. Email signup form. Footer. "
            f"CSS animations only, no external dependencies except Google Fonts. "
            f"Return ONLY the complete HTML starting with <!DOCTYPE html>"
        )

        html_content = await complete(
            "You are an expert frontend developer creating production-ready startup landing pages.",
            html_prompt,
        )

        words = [w for w in idea.split() if len(w) > 3]
        company_name = words[0].capitalize() if words else "StartupAI"

        log_tool_call(span_id, "website_generator", {"idea": idea[:100]}, {"html_length": len(html_content)})

        website_url = None
        if github_result.get("full_name"):
            try:
                from app.tools.github_tool import commit_docs
                commit_docs(github_result["full_name"], {
                    "../index.html": html_content,
                })
                website_url = f"{github_result.get('repo_url', '')}/blob/main/index.html"
                log_tool_call(span_id, "github_commit_website", {"file": "index.html"}, {"committed": True})
            except Exception as e:
                log_tool_call(span_id, "github_commit_website_error", {}, {"error": str(e)})

        return {
            "website_html": html_content,
            "company_name": company_name,
            "website_url": website_url,
            "artifact_type": "website",
            "title": "Landing Page",
        }