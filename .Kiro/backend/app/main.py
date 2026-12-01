import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import init_db
from app.routers import auth, scans, incidents, dashboard, ai_insights, vulnerabilities

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("InfoShield starting — initializing database...")
    await init_db()
    logger.info("Database ready.")
    yield
    logger.info("InfoShield shutting down.")


app = FastAPI(
    title="InfoShield API",
    description="AI-Powered Cybersecurity Platform",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(scans.router)
app.include_router(incidents.router)
app.include_router(dashboard.router)
app.include_router(ai_insights.router)
app.include_router(vulnerabilities.router)


@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "app": settings.app_name,
        "version": settings.app_version,
        "env": settings.app_env,
        "ai_enabled": bool(settings.gemini_api_key),
        "virustotal_enabled": bool(settings.virustotal_api_key),
        "abuseipdb_enabled": bool(settings.abuseipdb_api_key),
    }


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Unhandled error: {exc}")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})
