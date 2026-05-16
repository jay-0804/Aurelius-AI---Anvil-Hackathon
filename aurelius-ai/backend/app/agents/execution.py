from __future__ import annotations

import json
import re
from typing import Any

from app.agents.base import BaseAgent
from app.llm import complete
from app.tools.github_tool import commit_docs, commit_readme, create_repo_and_issues
from app.tracing.omium import log_tool_call


class ExecutionAgent(BaseAgent):
    agent_type = "execution"

    async def run(self, workflow_id: str, state: dict[str, Any]) -> dict[str, Any]:
        idea = state.get("user_input", "")
        span_id = state.get("span_id", "")
        slug = re.sub(r"[^a-z0-9-]", "", idea.lower().replace(" ", "-"))[:30] or "aurelius-startup"
        repo_name = f"aurelius-{slug}"

        github_result = create_repo_and_issues(idea, repo_name)
        log_tool_call(span_id, "github_create_repo", {"repo_name": repo_name}, github_result)

        readme = await complete(
            "Write a professional README.md for a new GitHub repo. Include title, description, "
            "getting started, tech stack, and license MIT.",
            f"Project: {idea}\nRepo: {github_result['repo_url']}",
        )

        full_name = github_result["full_name"]
        commit_readme(full_name, readme)

        docs: dict[str, str] = {}
        if state.get("prd"):
            docs["PRD.md"] = state["prd"]
        if state.get("architecture_doc"):
            docs["ARCHITECTURE.md"] = state["architecture_doc"]
        if state.get("sql_schema"):
            docs["schema.sql"] = state["sql_schema"]
        if state.get("research_report"):
            docs["RESEARCH.md"] = json.dumps(state["research_report"], indent=2)

        if docs:
            commits = commit_docs(full_name, docs)
            github_result["docs_committed"] = commits
            log_tool_call(span_id, "github_commit_docs", {"files": list(docs.keys())}, commits)

        github_result["readme"] = readme
        return {
            "github": github_result,
            "artifact_type": "github_repo",
            "title": "GitHub Repository",
        }
