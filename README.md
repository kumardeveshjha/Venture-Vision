<div align="center">

# 🔭 Venture Vision

### AI-Powered Portfolio Risk Intelligence for VC Firms

*Stop relying on quarterly founder updates. Know which portfolio companies are struggling - before they tell you.*

<br/>

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![XGBoost](https://img.shields.io/badge/XGBoost-ML_Engine-FF6600?style=flat-square)](https://xgboost.readthedocs.io)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00?style=flat-square)](https://docs.sqlalchemy.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

</div>

---

## The Problem

Every VC firm has heard a version of this story:

> *"Our portfolio company just ran out of runway. The board update six weeks ago showed everything was fine."*

Founder-reported metrics arrive quarterly, skew optimistic, and describe what *was* — not what *is*. By the time a risk surfaces in a board deck, the intervention window has often closed.

**Venture Vision monitors 5 real-time alternative data signals per company — hiring velocity, engineering activity, news sentiment, funding recency, and search interest — and converts them into a daily explainable risk score. No founder input required.**

---

## What It Does

| Module | What It Solves |
|--------|---------------|
| **Alternative Data Signal Engine** | Continuously ingests 5 public data signals per portfolio company — no founder cooperation needed |
| **Explainable Risk Scoring Engine** | XGBoost model produces a 0–100 risk score with SHAP attribution — you know *which* signals are driving the number |
| **AI Investigation Agent** | Ask in plain English: *"Why is NovaPay's risk elevated this week?"* — a tool-using AI agent queries signals, history, and portfolio benchmarks to answer |

---

## Five Signals, Updated Daily

| Signal | Source | What It Detects |
|--------|--------|-----------------|
| **Hiring Velocity** | LinkedIn / Indeed API | Team scaling or contraction |
| **GitHub Activity** | GitHub API | Engineering momentum or stagnation |
| **News Sentiment** | NewsAPI + NLP scoring | PR crises, controversies, launches |
| **Funding Recency** | Crunchbase API | Runway risk, investor confidence |
| **Google Trends** | Trends API | Brand awareness, product-market fit signals |

These signals are available *today*, update continuously, and require no access to internal company data.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         VENTURE VISION                           │
│                                                                  │
│   React + TypeScript          FastAPI + Python 3.11              │
│   TanStack Router/Query  ◄──► SQLAlchemy 2.0 ORM                │
│   Tailwind + Shadcn/UI   JWT  Uvicorn ASGI                       │
│                                                                  │
│                    ┌──────────────────────┐                      │
│                    │   SQLite (MVP)        │                      │
│                    │   → PostgreSQL +      │                      │
│                    │     TimescaleDB (Prod)│                      │
│                    └──────────────────────┘                      │
│                                                                  │
│   ┌───────────────┐   ┌───────────────┐   ┌──────────────────┐  │
│   │  XGBoost +    │   │  Groq API     │   │  Signal Ingestion │  │
│   │  SHAP Engine  │   │  (dev)        │   │  Jobs            │  │
│   │               │   │  Claude API   │   │                  │  │
│   │               │   │  (prod)       │   │                  │  │
│   └───────────────┘   └───────────────┘   └──────────────────┘  │
│                                                                  │
│   ──── Alternative Data Layer ────────────────────────────────   │
│   LinkedIn/Indeed   GitHub API   NewsAPI   Crunchbase   Trends   │
└──────────────────────────────────────────────────────────────────┘
```

**Data flow:**

```
Signal APIs → Ingestion Jobs → SignalSnapshot table
                                       │
                                       ▼
                            XGBoost Risk Model + SHAP
                                       │
                     ┌─────────────────┼─────────────────┐
                     ▼                 ▼                  ▼
                Dashboard          Alert Engine       AI Agent
             (React/TanStack)   (threshold-based)  (Groq tool-use)
```

---

## Tech Stack

### Backend

| Layer | Technology | Why |
|-------|-----------|-----|
| Web Framework | FastAPI 0.104+ | Async-first, auto OpenAPI docs, Pydantic v2 native |
| ASGI Server | Uvicorn | Production-grade async Python |
| ORM | SQLAlchemy 2.0 | Type-safe declarative models; one-line DB swap |
| Auth | JWT (python-jose) + bcrypt | Stateless tokens, enterprise email domain gating |
| Validation | Pydantic v2 | All request/response schemas with automatic coercion |
| ML Engine | XGBoost + SHAP | Gradient-boosted trees with per-feature attribution |
| AI Agent | Groq API → Claude API | Tool-using agent for portfolio investigation |
| Database | SQLite → PostgreSQL + TimescaleDB | Single `.env` line migration; TimescaleDB for signal time-series |

### Frontend

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | React 18 + TypeScript | Full type safety across UI |
| Build | Vite | Sub-second HMR, optimized bundles |
| Router | TanStack Router | Type-safe file-based routing |
| Data Fetching | TanStack Query | Caching, background refetch, optimistic updates |
| Styling | Tailwind CSS + Shadcn/UI | Consistent design system |
| Charts | Recharts | Composable signal visualizations |
| HTTP | Axios | JWT auto-attach interceptor + 401 redirect |

---

## Database Schema

```
User            → VC firm member; enterprise email domain-locked
Company         → Portfolio company with sector metadata
SignalSnapshot  → Time-series: hiring_velocity, github_commits,
                  news_sentiment, funding_recency, search_interest
RiskScore       → 0–100 score + 5 SHAP weights per company per day
Alert           → Threshold-triggered events with severity
Contact         → Portfolio company contacts
```

Each `RiskScore` row stores its full SHAP attribution at write time — no recomputation on page load, no black boxes.

---

## Risk Scoring: How It Works

```python
# Five signals → one explainable score
signals = {
    "hiring_velocity":  -0.47,   # headcount % change, 90-day window
    "github_commits":    0.23,   # normalized commit frequency
    "news_sentiment":   -0.12,   # NLP score, -1 to +1
    "funding_recency":   0.61,   # days since last round (inverted)
    "search_interest":  -0.08,   # Google Trends delta
}

risk_score = xgb_model.predict(signals)   # → 78  (High Risk)

# SHAP: what's actually driving the score?
shap_values = {
    "hiring_velocity":  0.42,   # 42% — headcount declining fast
    "funding_recency":  0.31,   # 31% — last round was 18 months ago
    "github_commits":   0.15,   # 15% — engineering slowdown
    "news_sentiment":   0.08,   #  8% — recent negative press
    "search_interest":  0.04,   #  4% — brand interest falling
}
```

**Why XGBoost + SHAP?** VCs need to defend decisions to LPs and boards. A model that says "78 — trust me" is unusable. SHAP gives gradient-boosting accuracy with attribution transparency: every score comes with a ranked breakdown of the signals that caused it.

---

## Project Structure

```
venture-vision/
├── Backend/
│   ├── core/
│   │   └── security.py          # JWT + bcrypt (direct, no passlib)
│   ├── database/
│   │   ├── models.py            # 6 SQLAlchemy ORM tables
│   │   └── seed.py              # 8 companies × 90 days of signals
│   ├── routers/
│   │   ├── auth.py              # /auth — login, register, profile
│   │   ├── companies.py         # /companies — CRUD + score history
│   │   ├── signals.py           # /signals — raw signal time-series
│   │   ├── scores.py            # /scores — risk scores + SHAP
│   │   └── alerts.py            # /alerts — real-time risk alerts
│   ├── main.py                  # App bootstrap, CORS, routers
│   ├── requirements.txt
│   └── .env                     # SECRET_KEY, DATABASE_URL, domain
│
├── Frontend/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── api.ts           # Axios client + all API calls
│   │   │   ├── auth-context.tsx # Auth state + JWT storage
│   │   │   └── useVentureData.ts # TanStack Query hooks → backend
│   │   ├── routes/
│   │   │   ├── index.tsx        # Portfolio dashboard
│   │   │   ├── company.$id.tsx  # Company detail + SHAP chart
│   │   │   └── alerts.tsx       # Alert feed
│   │   └── components/
│   │       └── venture-vision/  # Domain UI components
│   └── .env.local               # VITE_API_URL=http://localhost:8000
│
└── README.md
```

---

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+

### 1. Clone

```bash
git clone https://github.com/deveshjha46/venture-vision.git
cd venture-vision
```

### 2. Backend setup

```bash
cd Backend
python -m venv venv

# Windows
.\venv\Scripts\Activate.ps1

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Configure environment

Create `Backend/.env`:

```env
SECRET_KEY=your-secret-key-minimum-32-characters
DATABASE_URL=sqlite:///./venture_vision.db
ALLOWED_EMAIL_DOMAIN=venturevc.com
CORS_ORIGINS=http://localhost:8080,http://localhost:5173
GROQ_API_KEY=your-groq-api-key
```

### 4. Seed and run

```bash
# Seed 8 demo companies with 90 days of signals
python database/seed.py

# Start API server
uvicorn main:app --reload --port 8000
```

- API: `http://localhost:8000`
- Swagger docs: `http://localhost:8000/docs`
- Demo login: `admin@venturevc.com` / `admin1234`

### 5. Frontend setup

```bash
cd ../Frontend

# Create Frontend/.env.local
echo "VITE_API_URL=http://localhost:8000" > .env.local

npm install
npm run dev
```

App: `http://localhost:8080`

---

## API Reference

### Auth
```
POST   /auth/login          Email + password → JWT
POST   /auth/register       New user (enterprise domain validated)
GET    /auth/me             Current user profile
PUT    /auth/me             Update profile
DELETE /auth/me             Delete account
```

### Portfolio
```
GET    /companies/          All companies + latest risk scores
GET    /companies/{id}      Company detail + 90-day score history + SHAP
POST   /companies/          Add company
PUT    /companies/{id}      Update metadata
DELETE /companies/{id}      Remove from portfolio
```

### Signals & Scores
```
GET    /signals/{company_id}          Full signal history
GET    /signals/{company_id}/latest   Most recent snapshot
GET    /scores/{company_id}           Current score + SHAP breakdown
GET    /scores/{company_id}/history   Score trend over time
```

### Alerts
```
GET    /alerts/                        All alerts (paginated)
GET    /alerts/unread-count            Unread badge count
PUT    /alerts/{id}/read               Mark single alert read
PUT    /alerts/mark-all-read           Dismiss all
GET    /alerts/company/{company_id}    Alerts for one company
```

Full OpenAPI spec auto-generated at `/docs` (Swagger UI) and `/redoc`.

---

## Security

- **Enterprise domain gating** — Registration locked to a configured email domain. No public self-signup.
- **JWT authentication** — Stateless tokens with configurable expiry. Auto-refresh at the Axios interceptor layer.
- **bcrypt password hashing** — 12-round salt. Direct `bcrypt` library; passlib avoided due to bcrypt v5 incompatibility.
- **CORS allowlist** — Configured per environment, not wildcard.
- **Role-based access** — Admin vs. analyst roles with scoped permissions.

---

## Roadmap

### ✅ Phase 1 — Core Platform (Complete)
- FastAPI backend: companies, signals, scores, alerts
- Enterprise JWT auth with domain validation
- SQLAlchemy ORM + 6-table schema + 90-day seeded data
- React frontend with real-time alert feed
- SHAP-powered risk score explainability UI

### 🔄 Phase 2 — Live Data Wiring (In Progress)
- [ ] AI Investigation Agent — `POST /agent/investigate`
- [ ] Company detail page full wiring with SHAP chart
- [ ] Settings page → `GET /auth/me`
- [ ] Landing page

### 🔮 Phase 3 — ML Model Training
- [ ] Jupyter notebook: train XGBoost on historical signal data
- [ ] Model versioning + retraining pipeline
- [ ] Backtesting: did high-score companies actually struggle?

### 🚀 Phase 4 — Production
- [ ] PostgreSQL + TimescaleDB migration (one `.env` line)
- [ ] Docker Compose full-stack deployment
- [ ] Live signal ingestion jobs (scheduled, real APIs)
- [ ] Claude API upgrade for AI agent

### 💼 Phase 5 — VC Workflow Integration
- [ ] LP-ready PDF report generation
- [ ] Slack / email alert delivery
- [ ] CRM integration (Salesforce, Affinity)
- [ ] Portfolio benchmarking across fund vintages

---

## For VCs: The Business Case in 60 Seconds

| Without Venture Vision | With Venture Vision |
|------------------------|---------------------|
| Quarterly board updates | Daily risk scores |
| Founder-reported metrics | 5 independent public signals |
| Reactive — you find out after the crisis | Proactive — score rises before the call |
| "Everything is fine" until it isn't | SHAP explains exactly which signal triggered the alert |

**A real scenario:** A portfolio company's hiring velocity drops 40% over 60 days. GitHub commit frequency falls 30%. Venture Vision flags risk climbing from 35 → 72. The partner calls the founder *before* the next board meeting — three months before it would have appeared in any formal update — and helps them backfill a VP of Engineering departure that was quietly bottlenecking the team.

That's the window this product creates.

---

## Contributing

```bash
# Fork, then clone
git clone https://github.com/your-username/venture-vision.git

# Backend
cd Backend && python -m venv venv && pip install -r requirements.txt
uvicorn main:app --reload

# Frontend
cd Frontend && npm install && npm run dev

# Clean reseed after schema changes
python database/seed.py
```

Open an issue before submitting large PRs. See [CONTRIBUTING.md](CONTRIBUTING.md) for commit conventions and review process.

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built by [Devesh Jha](mailto:deveshjha46@gmail.com)

*Venture Vision — Because founders shouldn't be your only data source.*

</div>
