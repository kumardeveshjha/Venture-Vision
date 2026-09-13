import { useEffect, useState } from 'react'
import { companiesAPI, alertsAPI } from './api'
import type { Company, Alert, RiskLevel } from './venture-vision-data'

// ── Helper: convert backend risk_level to frontend type
const toRiskLevel = (level: string): RiskLevel => {
  if (level === 'High') return 'high'
  if (level === 'Medium') return 'medium'
  return 'low'
}

// ── Helper: convert backend company to frontend shape
// Maps backend field names to what Lovable components expect
const mapCompany = (c: any): Company => ({
  id: String(c.id),
  name: c.name,
  sector: c.sector,
  website: c.website || '',
  founded: c.founded_year || 2020,
  stage: c.funding_stage || 'Seed',
  score: Math.round(c.risk_score || 0),
  updated: 'Just now',
  updatedDaysAgo: 0,
  topSignal: getTopSignal(c),
  sparkline: generateSparkline(c.risk_score || 50),
  history: generateHistory(c.risk_score || 50),
  signals: [
    {
      name: 'Hiring Velocity',
      value: `${c.shap_hiring > 0 ? '+' : ''}${c.shap_hiring || 0} pts`,
      contribution: c.shap_hiring || 0,
      detail: 'Hiring velocity signal from backend ML model.',
      trend: generateTrend(c.shap_hiring || 0),
    },
    {
      name: 'GitHub Activity',
      value: `${c.shap_github > 0 ? '+' : ''}${c.shap_github || 0} pts`,
      contribution: c.shap_github || 0,
      detail: 'GitHub activity signal from backend ML model.',
      trend: generateTrend(c.shap_github || 0),
    },
    {
      name: 'News Sentiment',
      value: `${c.shap_news > 0 ? '+' : ''}${c.shap_news || 0} pts`,
      contribution: c.shap_news || 0,
      detail: 'News sentiment signal from backend ML model.',
      trend: generateTrend(c.shap_news || 0),
    },
    {
      name: 'Funding Recency',
      value: `${c.shap_funding > 0 ? '+' : ''}${c.shap_funding || 0} pts`,
      contribution: c.shap_funding || 0,
      detail: 'Funding recency signal from backend ML model.',
      trend: generateTrend(c.shap_funding || 0),
    },
    {
      name: 'Search Interest',
      value: `${c.shap_search > 0 ? '+' : ''}${c.shap_search || 0} pts`,
      contribution: c.shap_search || 0,
      detail: 'Search interest signal from backend ML model.',
      trend: generateTrend(c.shap_search || 0),
    },
  ],
})

// ── Helper: get top signal label from SHAP values
function getTopSignal(c: any): string {
  const signals = [
    { name: 'Hiring velocity', value: Math.abs(c.shap_hiring || 0) },
    { name: 'GitHub activity', value: Math.abs(c.shap_github || 0) },
    { name: 'News sentiment', value: Math.abs(c.shap_news || 0) },
    { name: 'Funding recency', value: Math.abs(c.shap_funding || 0) },
    { name: 'Search interest', value: Math.abs(c.shap_search || 0) },
  ]
  const top = signals.sort((a, b) => b.value - a.value)[0]
  return `${top.name} is the top risk driver`
}

// ── Helpers: generate chart data from score
function generateSparkline(score: number): number[] {
  const base = score * 0.7
  return Array.from({ length: 29 }, (_, i) =>
    Math.min(100, Math.max(0, base + (i * score) / 90 +
      (Math.random() - 0.5) * 5))
  )
}

function generateHistory(score: number): number[] {
  const base = score * 0.5
  return Array.from({ length: 90 }, (_, i) =>
    Math.min(100, Math.max(0, base + (i * score) / 180 +
      (Math.random() - 0.5) * 8))
  )
}

function generateTrend(contribution: number): number[] {
  const base = 50 + contribution * 2
  return Array.from({ length: 8 }, () =>
    Math.min(100, Math.max(0, base + (Math.random() - 0.5) * 10))
  )
}

// ── Helper: map backend alert to frontend shape
const mapAlert = (a: any): Alert => ({
  id: String(a.id),
  companyId: String(a.company_id),
  company: a.company_name || 'Unknown',
  type: a.alert_type,
  severity: a.severity as 'Critical' | 'Warning' | 'Info',
  timestamp: formatTimestamp(a.created_at),
  unread: !a.is_read,
  detail: a.description || '',
})

function formatTimestamp(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 60) return `${diffMins} min ago`
  const diffHrs = Math.floor(diffMins / 60)
  if (diffHrs < 24) return `${diffHrs} hr${diffHrs > 1 ? 's' : ''} ago`
  return 'Yesterday'
}

// ── Main Hook: useCompanies ───────────────────────────
// Use this in any component instead of importing
// from venture-vision-data.ts directly
// Example: const { companies, loading } = useCompanies()
export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    companiesAPI.getAll()
      .then((data) => {
        setCompanies(data.map(mapCompany))
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to fetch companies:', err)
        setError('Failed to load portfolio data')
        setLoading(false)
      })
  }, [])

  return { companies, loading, error }
}

// ── Main Hook: useAlerts ──────────────────────────────
export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    alertsAPI.getAll()
      .then((data) => {
        setAlerts(data.map(mapAlert))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return { alerts, loading }
}

// ── Main Hook: useCompany ─────────────────────────────
export function useCompany(id: number) {
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    companiesAPI.getById(id)
      .then((data) => {
        setCompany(mapCompany(data))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  return { company, loading }
}