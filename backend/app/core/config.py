from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Settings:
    app_name: str = "NutriPharm API"
    api_prefix: str = "/api/v1"
    cors_origins: tuple[str, ...] = ("http://localhost:3000",)
    app_env: str = "production"
    catalog_backend: str = "memory"
    database_url: str | None = None

    @classmethod
    def from_environment(cls) -> Settings:
        prefix = os.getenv("API_V1_PREFIX", "/api/v1").strip()
        if not prefix.startswith("/"):
            prefix = f"/{prefix}"
        prefix = prefix.rstrip("/") or "/api/v1"
        origins = tuple(
            origin.strip()
            for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
            if origin.strip()
        )
        return cls(
            app_name=os.getenv("APP_NAME", "NutriPharm API").strip() or "NutriPharm API",
            api_prefix=prefix,
            cors_origins=origins,
            app_env=os.getenv("APP_ENV", "production").strip().casefold(),
            catalog_backend=os.getenv("CATALOG_BACKEND", "memory").strip().casefold(),
            database_url=os.getenv("DATABASE_URL", "").strip() or None,
        )
