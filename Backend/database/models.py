from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database.db import Base

# ── Users Table ───────────────────────────────────────
# Stores every VC firm employee who has an account
# This replaces the hardcoded "Alex Morgan" in your frontend
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="Analyst")        # Partner, Principal, Analyst etc
    firm_name = Column(String, default="Northstar Ventures")
    firm_domain = Column(String, default="venturevc.com")
    phone = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# ── Companies Table ───────────────────────────────────
# Every portfolio company being monitored
# This is the core entity of the entire product
class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    sector = Column(String, nullable=False)          # FinTech, HealthTech, SaaS etc
    website = Column(String, nullable=True)
    funding_stage = Column(String, nullable=True)    # Seed, Series A, Series B etc
    founded_year = Column(Integer, nullable=True)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships — one company has many signals, scores, alerts
    signals = relationship("SignalSnapshot", back_populates="company")
    risk_scores = relationship("RiskScore", back_populates="company")
    alerts = relationship("Alert", back_populates="company")
    contacts = relationship("Contact", back_populates="company")

# ── Signal Snapshots Table ────────────────────────────
# Stores the 5 signal values per company per day
# This is the raw time-series data that feeds the ML model
class SignalSnapshot(Base):
    __tablename__ = "signal_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    date = Column(DateTime, default=datetime.utcnow)

    # The 5 core signals
    hiring_velocity = Column(Float, nullable=True)      # % change in job postings MoM
    github_activity = Column(Float, nullable=True)      # commit count or activity score
    news_sentiment = Column(Float, nullable=True)       # -1.0 to +1.0 sentiment score
    funding_recency = Column(Float, nullable=True)      # days since last funding round
    search_interest = Column(Float, nullable=True)      # Google Trends score 0-100

    # Engineered features (calculated from raw signals)
    hiring_growth_rate = Column(Float, nullable=True)
    github_volatility = Column(Float, nullable=True)
    cross_signal_divergence = Column(Float, nullable=True)

    company = relationship("Company", back_populates="signals")

# ── Risk Scores Table ─────────────────────────────────
# Stores the ML model output per company per day
# The 0-100 score + SHAP explanation values
class RiskScore(Base):
    __tablename__ = "risk_scores"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    date = Column(DateTime, default=datetime.utcnow)

    # The main risk score
    score = Column(Float, nullable=False)              # 0-100 (higher = more risk)
    risk_level = Column(String, nullable=False)        # Low / Medium / High

    # SHAP values — how much each signal contributed to the score
    # Positive = increases risk, Negative = reduces risk
    shap_hiring = Column(Float, nullable=True)
    shap_github = Column(Float, nullable=True)
    shap_news = Column(Float, nullable=True)
    shap_funding = Column(Float, nullable=True)
    shap_search = Column(Float, nullable=True)

    # Score change from previous period
    score_delta = Column(Float, nullable=True)         # e.g. +22 means risk went up 22pts

    company = relationship("Company", back_populates="risk_scores")

# ── Alerts Table ──────────────────────────────────────
# Auto-generated warnings when something significant changes
# e.g. "NovaPay: Hiring Freeze Detected"
class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    alert_type = Column(String, nullable=False)        # Risk Score Spike, Hiring Freeze etc
    severity = Column(String, nullable=False)          # Critical / Warning / Info
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="alerts")

# ── Contacts Table ────────────────────────────────────
# Founders and C-Suite contacts per company
# This powers your "Founders & C-Suite" tab in Companies page
class Contact(Base):
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    full_name = Column(String, nullable=False)
    title = Column(String, nullable=False)             # CEO, CTO, CFO, Co-Founder etc
    email = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True)
    last_contact_date = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="contacts")