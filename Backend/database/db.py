from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import os

load_dotenv()

# ── Database URL ──────────────────────────────────────
# Reads from .env file
# SQLite: creates a file called venture_vision.db 
# in your backend folder automatically
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./venture_vision.db")

# ── Engine ────────────────────────────────────────────
# The engine is the actual connection to the database
# connect_args is SQLite-specific — allows multiple 
# requests to use the database at the same time
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}  # SQLite only
)

# ── Session ───────────────────────────────────────────
# A session is like a conversation with the database
# Every API request opens a session, does its work, 
# then closes it cleanly
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# ── Base ──────────────────────────────────────────────
# All your database table models will inherit from Base
# This is how SQLAlchemy knows which classes = tables
Base = declarative_base()

# ── Dependency ────────────────────────────────────────
def get_db():
    """
    This function is used by every API endpoint
    It opens a database session, gives it to the endpoint,
    then closes it automatically when done — even if an 
    error occurs. Like a self-closing door.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()