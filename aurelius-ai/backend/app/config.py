from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND = Path(__file__).resolve().parent.parent
_ROOT = _BACKEND.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(
            str(_BACKEND / ".env"),
            str(_ROOT / ".env"),
            ".env",
        ),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    llm_provider: str = "groq"
    groq_api_key: str = ""
    groq_model: str = "llama-3.3-70b-versatile"
    google_api_key: str = ""
    gemini_model: str = "gemini-2.0-flash"
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3.2"
    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"

    tavily_api_key: str = ""
    github_token: str = ""
    webhook_secret: str = ""
    omium_api_key: str = ""
    omium_api_url: str = "https://api.omium.ai"
    omium_optional: bool = Field(default=True, validation_alias="OMIUM_OPTIONAL")

    database_url: str = "sqlite+aiosqlite:///./data/aurelius.db"

    github_org: str = ""
    github_default_private: bool = False
    slack_bot_token: str = ""
    slack_channel_id: str = ""
    notion_token: str = ""
    notion_database_id: str = ""
    internal_webhook_token: str = ""

    backend_url: str = "http://localhost:8000"
    frontend_url: str = "http://localhost:3000"
    strict_config: bool = Field(default=True, validation_alias="STRICT_CONFIG")


@lru_cache
def get_settings() -> Settings:
    return Settings()
