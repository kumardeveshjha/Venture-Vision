from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database.db import get_db
from database.models import Company, SignalSnapshot
from routers.auth import get_current_user
from database.models import User

router = APIRouter(prefix="/signals", tags=["Signals"])

# ── GET /signals/{company_id} ─────────────────────────
@router.get("/{company_id}")
def get_company_signals(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns 90 days of signal history for one company
    Powers the signal trend charts on Company Detail page
    Each data point has all 5 signal values for that day
    """
    # Verify company exists
    company = db.query(Company).filter(
        Company.id == company_id
    ).first()

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Company with id {company_id} not found."
        )

    # Get last 90 days of signals
    signals = db.query(SignalSnapshot).filter(
        SignalSnapshot.company_id == company_id
    ).order_by(SignalSnapshot.date.asc()).limit(90).all()

    if not signals:
        return {
            "company_id": company_id,
            "company_name": company.name,
            "signals": [],
            "message": "No signal data available yet."
        }

    # Get the latest signal for current values
    latest = signals[-1]

    return {
        "company_id": company_id,
        "company_name": company.name,
        "current_values": {
            "hiring_velocity": {
                "value": latest.hiring_velocity,
                "label": f"{latest.hiring_velocity:+.0f}% MoM" if latest.hiring_velocity else "N/A",
                "trend": "increasing_risk" if latest.hiring_velocity and latest.hiring_velocity < 0 else "reducing_risk"
            },
            "github_activity": {
                "value": latest.github_activity,
                "label": f"{latest.github_activity:+.0f}% MoM" if latest.github_activity else "N/A",
                "trend": "increasing_risk" if latest.github_activity and latest.github_activity < 0 else "reducing_risk"
            },
            "news_sentiment": {
                "value": latest.news_sentiment,
                "label": f"{latest.news_sentiment:.2f}" if latest.news_sentiment else "N/A",
                "trend": "increasing_risk" if latest.news_sentiment and latest.news_sentiment < 0 else "reducing_risk"
            },
            "funding_recency": {
                "value": latest.funding_recency,
                "label": f"{int(latest.funding_recency)} days" if latest.funding_recency else "N/A",
                "trend": "increasing_risk" if latest.funding_recency and latest.funding_recency > 365 else "reducing_risk"
            },
            "search_interest": {
                "value": latest.search_interest,
                "label": f"{latest.search_interest:+.0f}%" if latest.search_interest else "N/A",
                "trend": "reducing_risk" if latest.search_interest and latest.search_interest > 0 else "increasing_risk"
            },
        },
        "history": [
            {
                "date": s.date.strftime("%Y-%m-%d"),
                "hiring_velocity": s.hiring_velocity,
                "github_activity": s.github_activity,
                "news_sentiment": s.news_sentiment,
                "funding_recency": s.funding_recency,
                "search_interest": s.search_interest,
            }
            for s in signals
        ]
    }

# ── GET /signals/{company_id}/latest ─────────────────
@router.get("/{company_id}/latest")
def get_latest_signals(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns only the most recent signal snapshot
    Used for the signal summary cards on Company Detail page
    Faster than fetching 90 days when only current values needed
    """
    latest = db.query(SignalSnapshot).filter(
        SignalSnapshot.company_id == company_id
    ).order_by(SignalSnapshot.date.desc()).first()

    if not latest:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No signal data found for this company."
        )

    return {
        "date": latest.date,
        "hiring_velocity": latest.hiring_velocity,
        "github_activity": latest.github_activity,
        "news_sentiment": latest.news_sentiment,
        "funding_recency": latest.funding_recency,
        "search_interest": latest.search_interest,
        "hiring_growth_rate": latest.hiring_growth_rate,
        "github_volatility": latest.github_volatility,
        "cross_signal_divergence": latest.cross_signal_divergence,
    }