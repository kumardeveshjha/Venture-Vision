from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.db import get_db
from database.models import Alert, Company
from routers.auth import get_current_user
from database.models import User

router = APIRouter(prefix="/alerts", tags=["Alerts"])

# ── GET /alerts ───────────────────────────────────────
@router.get("/")
def get_all_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns all alerts sorted by severity and time
    Powers the Alerts page — Critical first, then Warning
    Includes company name for each alert
    """
    alerts = db.query(Alert).order_by(
        Alert.created_at.desc()
    ).all()

    result = []
    for alert in alerts:
        company = db.query(Company).filter(
            Company.id == alert.company_id
        ).first()

        result.append({
            "id": alert.id,
            "company_id": alert.company_id,
            "company_name": company.name if company else "Unknown",
            "alert_type": alert.alert_type,
            "severity": alert.severity,
            "title": alert.title,
            "description": alert.description,
            "is_read": alert.is_read,
            "created_at": alert.created_at,
        })

    return result

# ── GET /alerts/unread-count ──────────────────────────
@router.get("/unread-count")
def get_unread_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns count of unread alerts
    Powers the red badge number on the Alerts
    nav item and bell icon in the header
    """
    count = db.query(Alert).filter(
        Alert.is_read == False
    ).count()

    critical_count = db.query(Alert).filter(
        Alert.is_read == False,
        Alert.severity == "Critical"
    ).count()

    return {
        "total_unread": count,
        "critical_unread": critical_count
    }

# ── PUT /alerts/{id}/read ─────────────────────────────
@router.put("/{alert_id}/read")
def mark_alert_read(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Marks a single alert as read
    Called when user clicks on an alert
    """
    alert = db.query(Alert).filter(
        Alert.id == alert_id
    ).first()

    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Alert with id {alert_id} not found."
        )

    alert.is_read = True
    db.commit()

    return {"message": "Alert marked as read."}

# ── PUT /alerts/mark-all-read ─────────────────────────
@router.put("/mark-all-read")
def mark_all_alerts_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Marks ALL alerts as read at once
    Powers the "Mark all read" button on Alerts page
    """
    db.query(Alert).filter(
        Alert.is_read == False
    ).update({"is_read": True})
    db.commit()

    return {"message": "All alerts marked as read."}

# ── GET /alerts/company/{company_id} ──────────────────
@router.get("/company/{company_id}")
def get_company_alerts(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns all alerts for one specific company
    Powers the recent alerts section on Company Detail page
    """
    alerts = db.query(Alert).filter(
        Alert.company_id == company_id
    ).order_by(Alert.created_at.desc()).all()

    return [
        {
            "id": a.id,
            "alert_type": a.alert_type,
            "severity": a.severity,
            "title": a.title,
            "description": a.description,
            "is_read": a.is_read,
            "created_at": a.created_at,
        }
        for a in alerts
    ]