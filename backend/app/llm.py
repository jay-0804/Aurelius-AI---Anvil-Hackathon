from __future__ import annotations

import json
import re
from typing import Any

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import HumanMessage, SystemMessage

from app.config import get_settings
from app.exceptions import ForgeConfigError


def get_llm(temperature: float = 0.3) -> BaseChatModel:
    settings = get_settings()
    provider = (settings.llm_provider or "groq").lower()

    if provider == "groq":
        if not settings.groq_api_key:
            raise ForgeConfigError("GROQ_API_KEY is required. See RUN.md")
        from langchain_groq import ChatGroq

        return ChatGroq(model=settings.groq_model, api_key=settings.groq_api_key, temperature=temperature)

    if provider == "gemini":
        if not settings.google_api_key:
            raise ForgeConfigError("GOOGLE_API_KEY is required when LLM_PROVIDER=gemini")
        from langchain_google_genai import ChatGoogleGenerativeAI

        return ChatGoogleGenerativeAI(
            model=settings.gemini_model, google_api_key=settings.google_api_key, temperature=temperature
        )

    if provider == "ollama":
        from langchain_ollama import ChatOllama

        return ChatOllama(model=settings.ollama_model, base_url=settings.ollama_base_url, temperature=temperature)

    if provider == "openai":
        if not settings.openai_api_key:
            raise ForgeConfigError("OPENAI_API_KEY is required when LLM_PROVIDER=openai")
        from langchain_openai import ChatOpenAI

        return ChatOpenAI(model=settings.openai_model, api_key=settings.openai_api_key, temperature=temperature)

    raise ForgeConfigError(f"Unknown LLM_PROVIDER: {provider}")


async def complete(system: str, user: str, *, temperature: float = 0.3) -> str:
    llm = get_llm(temperature=temperature)
    resp = await llm.ainvoke([SystemMessage(content=system), HumanMessage(content=user)])
    return resp.content if isinstance(resp.content, str) else str(resp.content)


def _extract_json(raw: str) -> dict[str, Any]:
    raw = raw.strip()
    if raw.startswith("```"):
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)
    start = raw.find("{")
    end = raw.rfind("}")
    if start >= 0 and end > start:
        raw = raw[start : end + 1]
    return json.loads(raw)


async def complete_json(system: str, user: str) -> dict[str, Any]:
    raw = await complete(
        system + "\nYou must respond with a single valid JSON object only.",
        user,
        temperature=0.2,
    )
    try:
        return _extract_json(raw)
    except json.JSONDecodeError:
        return {"raw_response": raw, "parse_fallback": True}
