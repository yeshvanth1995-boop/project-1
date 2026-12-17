from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    APP_NAME: str = "Google Maps AI"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    DATABASE_URL: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/google_maps_ai"

    JWT_SECRET_KEY: str = "change-this-to-a-secure-random-string-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"
    GOOGLE_MAPS_API_KEY: str = ""
    GOOGLE_MAPS_MCP_URL: str = ""

    model_config = SettingsConfigDict(
        env_file=("../.env", ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def is_ai_demo_mode(self) -> bool:
        return not bool(self.GEMINI_API_KEY.strip())

    @property
    def is_maps_demo_mode(self) -> bool:
        return not bool(self.GOOGLE_MAPS_API_KEY.strip())

    @property
    def is_mcp_configured(self) -> bool:
        return bool(self.GOOGLE_MAPS_MCP_URL.strip())

    @property
    def is_demo_mode(self) -> bool:
        return self.is_ai_demo_mode or self.is_maps_demo_mode


@lru_cache
def get_settings() -> Settings:
    return Settings()
