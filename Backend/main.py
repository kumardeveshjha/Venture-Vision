from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Load environment variables from .env file first
load_dotenv()

# Import all routers
from routers.auth import router as auth_router
from routers.companies import router as companies_router
from routers.signals import router as signals_router
from routers.scores import router as scores_router
from routers.alerts import router as alerts_router

# Import database setup
from database.db import engine
from database.models import Base

# ── Create all database tables ────────────────────────
# Reads models.py and creates tables if they don't exist
# Safe to run multiple times — won't duplicate tables
Base.metadata.create_all(bind=engine)

# ── Create FastAPI app ────────────────────────────────
app = FastAPI(
    title="Venture Vision API",
    description="AI-powered portfolio risk monitoring for VC firms",
    version="1.0.0",
    docs_url="/docs",       # Swagger UI at localhost:8000/docs
    redoc_url="/redoc"      # ReDoc UI at localhost:8000/redoc
)

# ── CORS Middleware ───────────────────────────────────
# CORS = Cross Origin Resource Sharing
# Allows your frontend (localhost:5173) to call
# your backend (localhost:8000)
# Without this — browser blocks all API calls
origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:3000"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],     # Allow GET, POST, PUT, DELETE
    allow_headers=["*"],     # Allow all headers including Authorization
)

# ── Register Routers ──────────────────────────────────
# Each router handles a specific section of the API
# Prefix = the URL path prefix for all routes in that router
app.include_router(auth_router)       # /auth/login, /auth/register
app.include_router(companies_router)  # /companies/
app.include_router(signals_router)    # /signals/
app.include_router(scores_router)     # /scores/
app.include_router(alerts_router)     # /alerts/

# ── Health Check ──────────────────────────────────────
# Simple endpoint to verify the server is running
# Visit localhost:8000/health to confirm it works
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "app": "Venture Vision API",
        "version": "1.0.0"
    }

# ── Root ──────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "Welcome to Venture Vision API",
        "docs": "/docs",
        "health": "/health"
    }

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)