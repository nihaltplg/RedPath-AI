import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    database_url: str
    cors_origins: tuple[str, ...]
    trusted_hosts: tuple[str, ...] = ("127.0.0.1", "localhost")

    @classmethod
    def from_env(cls):
        origins = os.getenv("REDPATH_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        allowed = tuple(origin.strip() for origin in origins.split(",") if origin.strip())
        if "*" in allowed:
            raise ValueError("CORS requires explicit origins")
        return cls(os.getenv("REDPATH_DATABASE_URL", "sqlite:///./redpath.db"), allowed)
