from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime

# ── Auth Schemas ──────────────────────────────────────

class UserRegister(BaseModel):
    """Shape of data needed to create a new account"""
    full_name: str
    email: str                    # Must be firm domain email
    password: str
    role: Optional[str] = "Analyst"
    firm_name: Optional[str] = "Northstar Ventures"

class UserLogin(BaseModel):
    """Shape of data needed to log in"""
    email: str
    password: str

class TokenResponse(BaseModel):
    """Shape of what login returns to frontend"""
    access_token: str
    token_type: str = "bearer"
    user: dict                    # Basic user info

class UserProfile(BaseModel):
    """Shape of user profile data returned to frontend"""
    id: int
    full_name: str
    email: str
    role: str
    firm_name: str
    firm_domain: str
    phone: Optional[str]
    linkedin_url: Optional[str]
    bio: Optional[str]
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    """Shape of data to update profile"""
    full_name: Optional[str]
    role: Optional[str]
    phone: Optional[str]
    linkedin_url: Optional[str]
    bio: Optional[str]
    firm_name: Optional[str]

# ── Company Schemas ───────────────────────────────────

class CompanyCreate(BaseModel):
    """Shape of data to add a new portfolio company"""
    name: str
    sector: str
    website: Optional[str]
    funding_stage: Optional[str]
    founded_year: Optional[int]
    description: Optional[str]

class CompanyResponse(BaseModel):
    """Shape of company data returned to frontend"""
    id: int
    name: str
    sector: str
    website: Optional[str]
    funding_stage: Optional[str]
    founded_year: Optional[int]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# ── Signal Schemas ────────────────────────────────────

class SignalResponse(BaseModel):
    """Shape of signal data returned to frontend"""
    date: datetime
    hiring_velocity: Optional[float]
    github_activity: Optional[float]
    news_sentiment: Optional[float]
    funding_recency: Optional[float]
    search_interest: Optional[float]

    class Config:
        from_attributes = True

# ── Risk Score Schemas ────────────────────────────────

class RiskScoreResponse(BaseModel):
    """Shape of risk score + SHAP data returned to frontend"""
    score: float
    risk_level: str
    score_delta: Optional[float]
    shap_hiring: Optional[float]
    shap_github: Optional[float]
    shap_news: Optional[float]
    shap_funding: Optional[float]
    shap_search: Optional[float]
    date: datetime

    class Config:
        from_attributes = True

# ── Alert Schemas ─────────────────────────────────────

class AlertResponse(BaseModel):
    """Shape of alert data returned to frontend"""
    id: int
    company_id: int
    alert_type: str
    severity: str
    title: str
    description: Optional[str]
    is_read: bool
    created_at: datetime
    company_name: Optional[str]

    class Config:
        from_attributes = True

# ── Contact Schemas ───────────────────────────────────

class ContactCreate(BaseModel):
    """Shape of data to add a founder or C-Suite contact"""
    company_id: int
    full_name: str
    title: str
    email: Optional[str]
    linkedin_url: Optional[str]
    notes: Optional[str]

class ContactResponse(BaseModel):
    """Shape of contact data returned to frontend"""
    id: int
    company_id: int
    full_name: str
    title: str
    email: Optional[str]
    linkedin_url: Optional[str]
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# ── Agent Schemas ─────────────────────────────────────

class AgentQuery(BaseModel):
    """Shape of data sent to AI agent"""
    company_id: int
    query: str                    # e.g. "Why did risk increase this week?"

class AgentResponse(BaseModel):
    """Shape of AI agent answer returned to frontend"""
    answer: str
    company_name: str
    sources_used: List[str]       # Which tools the agent called