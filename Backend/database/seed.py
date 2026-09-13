import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database.db import SessionLocal, engine
from database.models import Base, Company, SignalSnapshot, RiskScore, Alert, User, Contact
from core.security import hash_password
from datetime import datetime, timedelta
import random

# ── Create all tables ─────────────────────────────────
# This reads your models.py and creates the actual
# tables in the database if they don't exist yet
Base.metadata.create_all(bind=engine)

def seed():
    db = SessionLocal()

    try:
        # ── Skip if already seeded ────────────────────
        if db.query(Company).count() > 0:
            print("✅ Database already seeded. Skipping.")
            return

        print("🌱 Seeding database...")

        # ── Create Admin User ─────────────────────────
        # This is the default login account
        # Email: admin@venturevc.com
        # Password: admin1234
        admin = User(
            full_name="Alex Morgan",
            email="admin@venturevc.com",
            hashed_password=hash_password("admin1234"),
            role="Partner",
            firm_name="Northstar Ventures",
            firm_domain="venturevc.com",
            is_admin=True,
            is_active=True,
        )
        db.add(admin)
        db.commit()
        print("✅ Admin user created — email: admin@venturevc.com | password: admin1234")

        # ── Portfolio Companies ───────────────────────
        companies_data = [
            {
                "name": "NovaPay",
                "sector": "FinTech",
                "website": "novapay.io",
                "funding_stage": "Series B",
                "founded_year": 2020,
                "description": "Digital payments infrastructure for emerging markets",
                "base_risk": 78,
                "risk_level": "High",
                "delta": -22,
                "shap": (12, 8, 15, 6, -3),
                "signals": (-40, -28, -0.34, 487, 18),
                "alert": ("Critical", "Hiring Freeze Detected",
                          "New role creation slowed 40% month over month.")
            },
            {
                "name": "HealthSync",
                "sector": "HealthTech",
                "website": "healthsync.io",
                "funding_stage": "Series A",
                "founded_year": 2019,
                "description": "AI-powered patient data synchronisation platform",
                "base_risk": 45,
                "risk_level": "Medium",
                "delta": -4,
                "shap": (5, 3, 8, 4, -2),
                "signals": (-12, -8, -0.18, 210, 5),
                "alert": ("Warning", "News Sentiment Softened",
                          "News sentiment moved below the watch threshold.")
            },
            {
                "name": "CloudBase",
                "sector": "SaaS",
                "website": "cloudbase.dev",
                "funding_stage": "Seed",
                "founded_year": 2021,
                "description": "Developer-first cloud infrastructure tooling",
                "base_risk": 23,
                "risk_level": "Low",
                "delta": 16,
                "shap": (-3, -5, -4, 2, -1),
                "signals": (18, 22, 0.42, 95, 31),
                "alert": None
            },
            {
                "name": "RetailAI",
                "sector": "E-commerce AI",
                "website": "retailai.com",
                "funding_stage": "Series B",
                "founded_year": 2018,
                "description": "ML-powered inventory and demand forecasting",
                "base_risk": 82,
                "risk_level": "High",
                "delta": -18,
                "shap": (14, 9, 18, 7, -2),
                "signals": (-52, -35, -0.61, 520, -8),
                "alert": ("Critical", "Risk Score Spike",
                          "Risk score increased 18 points in the last 7 days.")
            },
            {
                "name": "GreenFleet",
                "sector": "CleanTech",
                "website": "greenfleet.io",
                "funding_stage": "Series A",
                "founded_year": 2020,
                "description": "Electric fleet management and optimisation platform",
                "base_risk": 61,
                "risk_level": "Medium",
                "delta": -25,
                "shap": (8, 5, 10, 12, -1),
                "signals": (-25, -18, -0.22, 380, 2),
                "alert": ("Warning", "Funding Runway Watch",
                          "Days since last funding crossed the portfolio median.")
            },
            {
                "name": "DataMesh",
                "sector": "Data Infrastructure",
                "website": "datamesh.io",
                "funding_stage": "Seed",
                "founded_year": 2022,
                "description": "Decentralised data mesh architecture platform",
                "base_risk": 19,
                "risk_level": "Low",
                "delta": 8,
                "shap": (-4, -6, -3, 1, -2),
                "signals": (25, 38, 0.55, 60, 42),
                "alert": None
            },
            {
                "name": "TalentOS",
                "sector": "HR Tech",
                "website": "talentos.io",
                "funding_stage": "Series A",
                "founded_year": 2019,
                "description": "AI-driven talent acquisition and retention platform",
                "base_risk": 71,
                "risk_level": "High",
                "delta": -29,
                "shap": (11, 7, 13, 8, -1),
                "signals": (-38, -22, -0.44, 445, -12),
                "alert": ("Warning", "Negative Press Coverage",
                          "News sentiment moved below the watch threshold.")
            },
            {
                "name": "SecureNet",
                "sector": "Cybersecurity",
                "website": "securenet.io",
                "funding_stage": "Series B",
                "founded_year": 2017,
                "description": "Zero-trust network security for enterprise",
                "base_risk": 38,
                "risk_level": "Low",
                "delta": -3,
                "shap": (3, 2, 4, 5, -2),
                "signals": (-5, -3, 0.12, 180, 8),
                "alert": None
            },
        ]

        for c in companies_data:
            # ── Create Company ────────────────────────
            company = Company(
                name=c["name"],
                sector=c["sector"],
                website=c["website"],
                funding_stage=c["funding_stage"],
                founded_year=c["founded_year"],
                description=c["description"],
            )
            db.add(company)
            db.commit()
            db.refresh(company)

            # ── Create 90 days of signals ─────────────
            # Generates realistic time-series data
            # Each day's value varies slightly from previous
            base_signals = list(c["signals"])

            for day in range(90):
                date = datetime.utcnow() - timedelta(days=90 - day)

                # Add small random variation per day
                # Makes charts look realistic not flat
                variation = [
                    random.uniform(-2, 2),   # hiring
                    random.uniform(-3, 3),   # github
                    random.uniform(-0.05, 0.05),  # news
                    random.uniform(-5, 5),   # funding
                    random.uniform(-3, 3),   # search
                ]

                snapshot = SignalSnapshot(
                    company_id=company.id,
                    date=date,
                    hiring_velocity=base_signals[0] + variation[0],
                    github_activity=base_signals[1] + variation[1],
                    news_sentiment=base_signals[2] + variation[2],
                    funding_recency=base_signals[3] + (day * 1.0),
                    search_interest=base_signals[4] + variation[4],
                    hiring_growth_rate=base_signals[0] * 0.8,
                    github_volatility=abs(variation[1]) * 2,
                    cross_signal_divergence=random.uniform(0, 1),
                )
                db.add(snapshot)

            # ── Create 90 days of risk scores ─────────
            base_score = c["base_risk"]
            shap = c["shap"]

            for day in range(90):
                date = datetime.utcnow() - timedelta(days=90 - day)
                # Score gradually approaches current value
                progress = day / 90
                day_score = base_score * progress + \
                    (base_score * 0.5) * (1 - progress)
                day_score = max(0, min(100, day_score + \
                    random.uniform(-3, 3)))

                score_entry = RiskScore(
                    company_id=company.id,
                    date=date,
                    score=round(day_score, 1),
                    risk_level=c["risk_level"],
                    score_delta=c["delta"] if day == 89 else \
                        random.uniform(-5, 5),
                    shap_hiring=shap[0],
                    shap_github=shap[1],
                    shap_news=shap[2],
                    shap_funding=shap[3],
                    shap_search=shap[4],
                )
                db.add(score_entry)

            # ── Create Alert if defined ───────────────
            if c["alert"]:
                severity, title, description = c["alert"]
                alert = Alert(
                    company_id=company.id,
                    alert_type=title,
                    severity=severity,
                    title=title,
                    description=description,
                    is_read=False,
                    created_at=datetime.utcnow() - \
                        timedelta(minutes=random.randint(10, 300)),
                )
                db.add(alert)

            db.commit()
            print(f"  ✅ {c['name']} seeded — Risk: {c['base_risk']} ({c['risk_level']})")

        # ── Create Sample Contacts ────────────────────
        # Powers the Founders & C-Suite tab
        nova_pay = db.query(Company).filter(
            Company.name == "NovaPay"
        ).first()
        retail_ai = db.query(Company).filter(
            Company.name == "RetailAI"
        ).first()
        health_sync = db.query(Company).filter(
            Company.name == "HealthSync"
        ).first()

        contacts = [
            Contact(
                company_id=nova_pay.id,
                full_name="Alex Chen",
                title="CEO",
                email="alex@novapay.io",
                linkedin_url="linkedin.com/in/alexchen",
                notes="Discussed Q3 runway",
                last_contact_date=datetime.utcnow() - timedelta(days=2),
            ),
            Contact(
                company_id=nova_pay.id,
                full_name="Sarah Kim",
                title="CTO",
                email="sarah@novapay.io",
                linkedin_url="linkedin.com/in/sarahkim",
                notes="",
                last_contact_date=datetime.utcnow() - timedelta(days=7),
            ),
            Contact(
                company_id=retail_ai.id,
                full_name="Marcus Webb",
                title="CEO",
                email="marcus@retailai.com",
                linkedin_url="linkedin.com/in/marcuswebb",
                notes="Concerned about burn rate",
                last_contact_date=datetime.utcnow() - timedelta(days=21),
            ),
            Contact(
                company_id=health_sync.id,
                full_name="Priya Patel",
                title="CFO",
                email="priya@healthsync.io",
                linkedin_url="linkedin.com/in/priyapatel",
                notes="",
                last_contact_date=datetime.utcnow() - timedelta(days=5),
            ),
        ]

        for contact in contacts:
            db.add(contact)

        db.commit()
        print("  ✅ Sample contacts seeded")
        print("\n🎉 Database seeded successfully!")
        print("\n📋 Login credentials:")
        print("   Email:    admin@venturevc.com")
        print("   Password: admin1234")

    except Exception as e:
        print(f"❌ Seeding failed: {e}")
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed()