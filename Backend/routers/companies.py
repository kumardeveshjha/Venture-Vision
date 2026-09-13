from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database.db import get_db
from database.models import Company, RiskScore, Alert
from schemas.schemas import CompanyCreate, CompanyResponse
from routers.auth import get_current_user
from database.models import User
from datetime import datetime

router = APIRouter(prefix="/companies", tags=["Companies"])

# ── GET /companies ────────────────────────────────────
@router.get("/")
def get_all_companies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns all active portfolio companies
    Powers the main Portfolio Overview page
    Includes latest risk score for each company
    """
    companies = db.query(Company).filter(
        Company.is_active == True
    ).all()

    result = []
    for company in companies:
        # Get the latest risk score for this company
        latest_score = db.query(RiskScore).filter(
            RiskScore.company_id == company.id
        ).order_by(RiskScore.date.desc()).first()

        result.append({
            "id": company.id,
            "name": company.name,
            "sector": company.sector,
            "website": company.website,
            "funding_stage": company.funding_stage,
            "founded_year": company.founded_year,
            "risk_score": latest_score.score if latest_score else 0,
            "risk_level": latest_score.risk_level if latest_score else "Unknown",
            "score_delta": latest_score.score_delta if latest_score else 0,
            "shap_hiring": latest_score.shap_hiring if latest_score else 0,
            "shap_github": latest_score.shap_github if latest_score else 0,
            "shap_news": latest_score.shap_news if latest_score else 0,
            "shap_funding": latest_score.shap_funding if latest_score else 0,
            "shap_search": latest_score.shap_search if latest_score else 0,
            "created_at": company.created_at,
        })

    return result

# ── GET /companies/{id} ───────────────────────────────
@router.get("/{company_id}")
def get_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns full detail for one company
    Powers the Company Detail / Investigation page
    Includes full risk score history and SHAP values
    """
    company = db.query(Company).filter(
        Company.id == company_id,
        Company.is_active == True
    ).first()

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Company with id {company_id} not found."
        )

    # Get latest risk score
    latest_score = db.query(RiskScore).filter(
        RiskScore.company_id == company_id
    ).order_by(RiskScore.date.desc()).first()

    # Get risk score history (last 90 days)
    score_history = db.query(RiskScore).filter(
        RiskScore.company_id == company_id
    ).order_by(RiskScore.date.asc()).limit(90).all()

    # Get recent alerts
    recent_alerts = db.query(Alert).filter(
        Alert.company_id == company_id
    ).order_by(Alert.created_at.desc()).limit(5).all()

    return {
        "id": company.id,
        "name": company.name,
        "sector": company.sector,
        "website": company.website,
        "funding_stage": company.funding_stage,
        "founded_year": company.founded_year,
        "description": company.description,
        "risk_score": latest_score.score if latest_score else 0,
        "risk_level": latest_score.risk_level if latest_score else "Unknown",
        "score_delta": latest_score.score_delta if latest_score else 0,
        "shap_values": {
            "hiring": latest_score.shap_hiring if latest_score else 0,
            "github": latest_score.shap_github if latest_score else 0,
            "news": latest_score.shap_news if latest_score else 0,
            "funding": latest_score.shap_funding if latest_score else 0,
            "search": latest_score.shap_search if latest_score else 0,
        },
        "score_history": [
            {
                "date": s.date,
                "score": s.score
            } for s in score_history
        ],
        "recent_alerts": [
            {
                "id": a.id,
                "title": a.title,
                "severity": a.severity,
                "created_at": a.created_at
            } for a in recent_alerts
        ]
    }

# ── POST /companies ───────────────────────────────────
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_company(
    company_data: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Adds a new portfolio company
    Powers the "Add company" form in Companies page
    Only logged-in users can add companies
    """
    # Check if company with same name already exists
    existing = db.query(Company).filter(
        Company.name == company_data.name
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A company named '{company_data.name}' already exists."
        )

    new_company = Company(
        name=company_data.name,
        sector=company_data.sector,
        website=company_data.website,
        funding_stage=company_data.funding_stage,
        founded_year=company_data.founded_year,
        description=company_data.description,
    )

    db.add(new_company)
    db.commit()
    db.refresh(new_company)

    return {
        "message": f"'{new_company.name}' added to portfolio successfully.",
        "company_id": new_company.id,
        "name": new_company.name
    }

# ── PUT /companies/{id} ───────────────────────────────
@router.put("/{company_id}")
def update_company(
    company_id: int,
    company_data: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Updates an existing portfolio company's details
    Powers the edit company functionality
    """
    company = db.query(Company).filter(
        Company.id == company_id
    ).first()

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Company with id {company_id} not found."
        )

    company.name = company_data.name
    company.sector = company_data.sector
    company.website = company_data.website
    company.funding_stage = company_data.funding_stage
    company.founded_year = company_data.founded_year
    company.description = company_data.description

    db.commit()
    db.refresh(company)

    return {"message": f"'{company.name}' updated successfully."}

# ── DELETE /companies/{id} ────────────────────────────
@router.delete("/{company_id}")
def delete_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Soft deletes a company (marks as inactive)
    Powers the delete/trash icon in Companies page
    Data is preserved for historical analysis
    """
    company = db.query(Company).filter(
        Company.id == company_id
    ).first()

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Company with id {company_id} not found."
        )

    company.is_active = False
    db.commit()

    return {"message": f"'{company.name}' removed from portfolio."}