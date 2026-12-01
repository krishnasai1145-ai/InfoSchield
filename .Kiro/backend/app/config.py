from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # App
    app_name: str = "InfoShield"
    app_version: str = "1.0.0"
    app_env: str = "development"
    log_level: str = "INFO"

    # Security
    secret_key: str = "CHANGE-ME-IN-PRODUCTION-USE-STRONG-RANDOM-KEY"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # Database
    database_url: str = "sqlite+aiosqlite:///./infoshield.db"

    # External APIs
    gemini_api_key: str = ""
    virustotal_api_key: str = ""
    abuseipdb_api_key: str = ""
    shodan_api_key: str = ""

    # CORS
    frontend_url: str = "http://localhost:5173"

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()
