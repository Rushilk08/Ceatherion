from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    port: int = 5001
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    gemini_fallback_models: list[str] = Field(
        default_factory=lambda: ["gemini-3.8-flash", "gemini-3.7-flash"]
    )
    gemini_retry_attempts: int = Field(default=3, ge=1)
    gemini_retry_backoff_seconds: float = Field(default=2.0, ge=0)
    main_backend_url: str = "http://localhost:5000"
    main_backend_ai_endpoint: str = "/api/ai/complaint-analysis-result"
    max_image_size_mb: int = 10
    duplicate_distance_meters: float = 100.0
    duplicate_time_window_hours: float = 72.0
    p_hash_high_similarity: int = 5
    p_hash_review_threshold: int = 10
    jurisdiction_bounds: dict[str, dict[str, float]] = {}
    route_timeout_seconds: float = 10.0
    route_retries: int = 2


@lru_cache
def get_settings() -> Settings:
    return Settings()
