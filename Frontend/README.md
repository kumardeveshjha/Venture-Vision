# Venture Signal

Build a web application called "Venture Vision:": an AI-powered early-warning risk monitoring dashboard for Venture Capital fund managers

## Core Purpose
VC fund managers need to monitor their entire portfolio of 
startup companies for early signs of distress. The app shows 
a continuously updated risk score (0–100) per company, the 
signals driving that score, and allows analysts to investigate 
why a company's risk changed using an AI chat agent.

## Pages & Screens to Build

### 1. Portfolio Overview Page (Main Dashboard) — "/" route
- Header: "Portfolio Health Intelligence" with a notification 
  bell icon and user avatar
- Summary stats bar at top:
  - Total Companies (e.g. 24)
  - High Risk (score 70–100, shown in red)
  - Medium Risk (score 40–69, shown in amber/yellow)
  - Low Risk (score 0–39, shown in green)
  - Avg Portfolio Risk Score
- Search bar to filter companies by name
- Filter buttons: All | High Risk | Medium Risk | Low Risk | 
  Recently Changed
- Company risk card grid (or table toggle):
  Each card shows:
  - Company name + sector tag (e.g. "FinTech", "HealthTech")
  - Risk Score as a large number with color-coded badge 
    (red/amber/green)
  - Risk trend sparkline (last 30 days)
  - Top risk signal (e.g. "Hiring velocity dropped 40%")
  - Last updated timestamp
  - "Investigate →" button

### 2. Company Detail Page — "/company/[id]" route
- Back button to portfolio overview
- Company header: name, sector, website, founding year, 
  funding stage (Seed/Series A/B)
- Large risk score gauge/meter (0–100) with color zone 
  (green 0–39, amber 40–69, red 70–100)
- Risk score history line chart (last 90 days, with 
  hover tooltips)
- "What's driving this score?" section — SHAP signal 
  contribution bar chart showing top 5 signals:
  - Hiring Velocity (e.g. +12 risk points)
  - GitHub Activity (e.g. +8 risk points)
  - News Sentiment (e.g. +15 risk points)
  - Funding Recency (e.g. +6 risk points)
  - Search Interest (e.g. -3 risk points)
  Each bar color-coded: red = increasing risk, 
  green = reducing risk
- Signal Detail Cards (5 cards in a row):
  - Hiring Velocity: current value + trend chart
  - GitHub Commits: current value + trend chart
  - News Sentiment Score: current value + trend chart
  - Days Since Last Funding: current value
  - Google Trends Interest: current value + trend chart
- AI Investigation Panel (bottom of page):
  - Chat interface titled "Ask the AI Analyst"
  - Suggested questions as clickable chips:
    "Why did risk increase this week?"
    "What are the biggest warning signs?"
    "How does this compare to last month?"
  - Chat input box with send button
  - AI responses shown with a robot avatar, 
    grounded in signal data (mock responses for now)

### 3. Alerts Page — "/alerts" route
- List of recent risk alerts sorted by severity
- Each alert shows:
  - Company name
  - Alert type (e.g. "Risk Score Spike", 
    "Hiring Freeze Detected", "Negative Press Coverage")
  - Severity badge (Critical / Warning / Info)
  - Timestamp
  - "View Company" button
- Filter by: All | Critical | Warning | Unread

### 4. Settings / Portfolio Management — "/settings" route
- Add new portfolio company form:
  - Company Name
  - Sector (dropdown)
  - Website URL
  - Funding Stage (dropdown)
  - Add button
- List of existing companies with remove option
- Simple and clean form layout

## Design Requirements
- Color scheme: Dark navy sidebar (#0F172A), 
  white main content area, accent color deep blue (#3B82F6)
- Risk colors: Red (#EF4444) for high, 
  Amber (#F59E0B) for medium, Green (#22C55E) for low
- Font: Inter or similar clean sans-serif
- Use Recharts or similar for all charts and sparklines
- Sidebar navigation with icons for: 
  Portfolio (grid icon), Alerts (bell icon), 
  Settings (gear icon)
- Fully responsive — works on desktop and tablet
- Clean, professional SaaS dashboard aesthetic — 
  this is used by investment professionals, 
  not data scientists

## Data & State
- Use realistic mock/hardcoded data for now with 
  8–10 sample portfolio companies across different 
  sectors and risk levels. Include a mix of high, 
  medium, and low risk companies.
- All charts should render with this mock data
- The AI chat should return plausible mock responses 
  grounded in the signal data shown
- All API calls should be clearly stubbed with 
  a comment: // TODO: Replace with FastAPI backend call

## Sample Companies to Use as Mock Data
1. NovaPay (FinTech) — Risk: 78 — High
2. HealthSync (HealthTech) — Risk: 45 — Medium  
3. CloudBase (SaaS) — Risk: 23 — Low
4. RetailAI (E-commerce AI) — Risk: 82 — High
5. GreenFleet (CleanTech) — Risk: 61 — Medium
6. DataMesh (Data Infrastructure) — Risk: 19 — Low
7. TalentOS (HR Tech) — Risk: 71 — High
8. SecureNet (Cybersecurity) — Risk: 38 — Low

## Technical Notes
- Use React with TypeScript
- Use Tailwind CSS for styling
- Use Recharts for all data visualisation
- Use React Router for navigation
- Structure components cleanly — 
  one component per file, organised by feature folder
- Add // TODO: Connect to FastAPI comments wherever 
  real API calls will eventually go

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://early-warning-ai.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d665ce36-0482-4274-84d5-86ca426e91cd).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
