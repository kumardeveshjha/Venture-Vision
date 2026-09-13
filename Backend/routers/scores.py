from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.db import get_db
from database.models import Company, RiskScore
from routers.auth import get_current_user
from database.models import User

router = APIRouter(prefix="/scores", tags=["Risk Scores"])

# ── GET /scores/{company_id} ──────────────────────────
@router.get("/{company_id}")
def get_company_score(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns current risk score + SHAP explanation
    Powers the risk gauge and SHAP bar chart
    on the Company Detail / Investigation page
    """
    company = db.query(Company).filter(
        Company.id == company_id
    ).first()

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Company with id {company_id} not found."
        )

    latest_score = db.query(RiskScore).filter(
        RiskScore.company_id == company_id
    ).order_by(RiskScore.date.desc()).first()

    if not latest_score:
        return {
            "company_id": company_id,
            "company_name": company.name,
            "score": 0,
            "risk_level": "Unknown",
            "message": "No risk score computed yet."
        }

    # Count how many companies have higher risk
    # Used for "Portfolio rank: Top X% risk" display
    all_scores = db.query(RiskScore).order_by(
        RiskScore.date.desc()
    ).all()

    # Get unique latest score per company
    seen = set()
    unique_scores = []
    for s in all_scores:
        if s.company_id not in seen:
            seen.add(s.company_id)
            unique_scores.append(s.score)

    total_companies = len(unique_scores)
    higher_risk_count = sum(
        1 for s in unique_scores if s > latest_score.score
    )
    percentile = int((higher_risk_count / total_companies) * 100) \
        if total_companies > 0 else 0

    return {
        "company_id": company_id,
        "company_name": company.name,
        "score": latest_score.score,
        "risk_level": latest_score.risk_level,
        "score_delta": latest_score.score_delta,
        "date": latest_score.date,
        "portfolio_rank": f"Top {100 - percentile}% risk",
        "signals_tracked": 5,
        "shap_values": {
            "hiring": {
                "value": latest_score.shap_hiring,
                "label": "Hiring Velocity",
                "direction": "risk" if latest_score.shap_hiring \
                    and latest_score.shap_hiring > 0 else "safe"
            },
            "github": {
                "value": latest_score.shap_github,
                "label": "GitHub Activity",
                "direction": "risk" if latest_score.shap_github \
                    and latest_score.shap_github > 0 else "safe"
            },
            "news": {
                "value": latest_score.shap_news,
                "label": "News Sentiment",
                "direction": "risk" if latest_score.shap_news \
                    and latest_score.shap_news > 0 else "safe"
            },
            "funding": {
                "value": latest_score.shap_funding,
                "label": "Funding Recency",
                "direction": "risk" if latest_score.shap_funding \
                    and latest_score.shap_funding > 0 else "safe"
            },
            "search": {
                "value": latest_score.shap_search,
                "label": "Search Interest",
                "direction": "risk" if latest_score.shap_search \
                    and latest_score.shap_search > 0 else "safe"
            },
        }
    }

# ── GET /scores/{company_id}/history ─────────────────
@router.get("/{company_id}/history")
def get_score_history(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns 90 days of risk score history
    Powers the "Risk score history" line chart
    on the Company Detail page
    """
    scores = db.query(RiskScore).filter(
        RiskScore.company_id == company_id
    ).order_by(RiskScore.date.asc()).limit(90).all()

    return {
        "company_id": company_id,
        "history": [
            {
                "date": s.date.strftime("%Y-%m-%d"),
                "score": s.score,
                "risk_level": s.risk_level
            }
            for s in scores
        ]
    }