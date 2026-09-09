export type RiskLevel = "high" | "medium" | "low";
export type FundingStage = "Seed" | "Series A" | "Series B";

export type Signal = {
  name: string;
  value: string;
  contribution: number;
  detail: string;
  trend: number[];
};

export type Company = {
  id: string;
  name: string;
  sector: string;
  website: string;
  founded: number;
  stage: FundingStage;
  score: number;
  updated: string;
  updatedDaysAgo: number;
  topSignal: string;
  sparkline: number[];
  history: number[];
  signals: Signal[];
};

export type Alert = {
  id: string;
  companyId: string;
  company: string;
  type: string;
  severity: "Critical" | "Warning" | "Info";
  timestamp: string;
  unread: boolean;
  detail: string;
};

const series = (start: number, increments: number[], floor = 0, ceiling = 100) =>
  increments.reduce<number[]>((values, increment) => {
    const last = values.at(-1) ?? start;
    return [...values, Math.min(ceiling, Math.max(floor, last + increment))];
  }, [start]);

const repeatTrend = (value: number, drift: number) =>
  series(value, [drift, -1, drift + 1, drift, -2, drift + 1, 0, drift], 0, 100);

// TODO: Replace with FastAPI backend call for live portfolio intelligence.
export const companies: Company[] = [
  {
    id: "novapay",
    name: "NovaPay",
    sector: "FinTech",
    website: "novapay.io",
    founded: 2020,
    stage: "Series B",
    score: 78,
    updated: "12 min ago",
    updatedDaysAgo: 0,
    topSignal: "Hiring velocity dropped 40%",
    sparkline: series(61, [2, 1, 3, -1, 4, 2, 3, 1, 3, 2, 1, 3, 2, 3, 4, -1, 2, 3, 2, 4, 1, 3, 2, 4, 2, 3, 4, 2, 3]),
    history: series(54, [2, -1, 3, 1, 2, -2, 4, 1, 2, 3, -1, 4, 2, 3, 1, 5, -2, 3, 2, 4, 1, 3, 2, 2, 4, -1, 3, 2, 4, 1, 3, 2, 4, 3, 1, 2, 3, -2, 4, 2, 3, 1, 4, 2, 3, 2, 4, 1, 3, 2, 4, 3, 2, 4, 1, 2, 3, 2, 4, 2, 3, 1, 4, 2, 3, 2, 4, 1, 3, 2, 3, 4, 2, 3, 2, 4, 1, 3, 2, 4, 2, 3, 1, 4, 2, 3, 3, 2, 4, 1, 3], 0, 100),
    signals: [
      { name: "Hiring Velocity", value: "-40% MoM", contribution: 12, detail: "New role openings have fallen from 15 to 9 in the last 30 days.", trend: repeatTrend(72, -7) },
      { name: "GitHub Activity", value: "-28% MoM", contribution: 8, detail: "Commit volume and contributor activity softened across the core repos.", trend: repeatTrend(61, -5) },
      { name: "News Sentiment", value: "-0.34", contribution: 15, detail: "Recent coverage is trending negative around the payments market.", trend: repeatTrend(49, -4) },
      { name: "Funding Recency", value: "487 days", contribution: 6, detail: "The company is approaching the upper end of its expected runway cycle.", trend: repeatTrend(42, 2) },
      { name: "Search Interest", value: "+18%", contribution: -3, detail: "Branded search interest is showing a modest recovery this week.", trend: repeatTrend(38, 5) },
    ],
  },
  {
    id: "healthsync",
    name: "HealthSync",
    sector: "HealthTech",
    website: "healthsync.health",
    founded: 2019,
    stage: "Series A",
    score: 45,
    updated: "38 min ago",
    updatedDaysAgo: 0,
    topSignal: "News sentiment softened",
    sparkline: series(49, [-1, 2, -2, 1, 0, 2, -1, -2, 1, -1, 0, 2, -2, 1, -1, 2, -1, 1, 0, -2, 1, -1, 2, -1, 1, -2, 0, 1, -1]),
    history: series(42, [1, 0, 2, -2, 1, -1, 2, 0, -1, 1, -2, 2, -1, 1, 0, 2, -1, 1, -2, 1, 0, 2, -1, 1, -1, 2, 0, -1, 2, 0, 1, -1, 2, 0, -1, 1, 0, 2, -1, 1, 0, -2, 1, 0, 2, -1, 1, 0, 2, -1, 1, 0, -2, 1, 2, -1, 0, 1, -2, 2, -1, 1, 0, 2, -1, 1, 0, -2, 1, 2, -1, 1, 0, 2, -1, 0, 1, -2, 2, -1, 1, 0, 2, -1, 1, 0, 1, -2, 2, -1, 1], 0, 100),
    signals: [
      { name: "Hiring Velocity", value: "+8% MoM", contribution: 3, detail: "Hiring is stable with a small uptick in clinical operations roles.", trend: repeatTrend(53, 4) },
      { name: "GitHub Activity", value: "+12% MoM", contribution: -2, detail: "Product engineering activity is trending above its quarterly average.", trend: repeatTrend(67, 5) },
      { name: "News Sentiment", value: "-0.12", contribution: 7, detail: "Coverage remains mixed following two regulatory announcements.", trend: repeatTrend(56, -3) },
      { name: "Funding Recency", value: "278 days", contribution: 4, detail: "Funding cadence is within normal range for a Series A company.", trend: repeatTrend(32, 1) },
      { name: "Search Interest", value: "+6%", contribution: -1, detail: "Search demand is gently improving across the category.", trend: repeatTrend(44, 2) },
    ],
  },
  {
    id: "cloudbase",
    name: "CloudBase",
    sector: "SaaS",
    website: "cloudbase.dev",
    founded: 2021,
    stage: "Seed",
    score: 23,
    updated: "1 hr ago",
    updatedDaysAgo: 0,
    topSignal: "Funding runway remains healthy",
    sparkline: series(29, [-1, -2, 1, -1, -2, 0, -1, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, -2, 1, -1, -2, 0, -1]),
    history: series(34, [-1, 1, -2, 0, -1, -2, 1, -1, 0, -2, 1, -1, -2, 0, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, 0, -1, -2, 1, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2], 0, 100),
    signals: [
      { name: "Hiring Velocity", value: "+22% MoM", contribution: -4, detail: "The team added four key engineering hires this month.", trend: repeatTrend(76, 8) },
      { name: "GitHub Activity", value: "+35% MoM", contribution: -5, detail: "Commit cadence and external contributors are both accelerating.", trend: repeatTrend(82, 9) },
      { name: "News Sentiment", value: "+0.42", contribution: -2, detail: "Customer and ecosystem coverage is consistently positive.", trend: repeatTrend(78, 6) },
      { name: "Funding Recency", value: "94 days", contribution: -4, detail: "Recent funding provides a strong runway buffer.", trend: repeatTrend(18, -2) },
      { name: "Search Interest", value: "+31%", contribution: -3, detail: "Category demand and branded search are both expanding.", trend: repeatTrend(71, 7) },
    ],
  },
  {
    id: "retailai",
    name: "RetailAI",
    sector: "E-commerce AI",
    website: "retailai.co",
    founded: 2018,
    stage: "Series B",
    score: 82,
    updated: "2 hrs ago",
    updatedDaysAgo: 0,
    topSignal: "Negative press coverage",
    sparkline: series(66, [3, 2, -1, 4, 3, 2, 4, 1, 3, 4, -1, 3, 2, 4, 3, 2, 4, 1, 3, 2, 4, 3, 2, 4, 1, 3, 4, 2, 3]),
    history: series(57, [3, 2, 1, 4, -1, 3, 2, 5, 1, 3, 4, 2, 3, 1, 5, 2, 3, 4, 1, 3, 2, 4, 3, 1, 4, 2, 3, 5, 1, 3, 2, 4, 3, 1, 5, 2, 3, 4, 1, 3, 2, 4, 3, 1, 5, 2, 3, 4, 1, 3, 2, 5, 3, 1, 4, 2, 3, 5, 1, 3, 2, 4, 3, 1, 5, 2, 3, 4, 1, 3, 2, 4, 3, 1, 5, 2, 3, 4, 1, 3, 2, 5, 3, 1, 4, 2, 3, 4, 2, 3, 1, 4], 0, 100),
    signals: [
      { name: "Hiring Velocity", value: "-52% MoM", contribution: 16, detail: "Open role volume dropped sharply across sales and machine learning teams.", trend: repeatTrend(68, -9) },
      { name: "GitHub Activity", value: "-34% MoM", contribution: 9, detail: "Engineering throughput declined for the third consecutive period.", trend: repeatTrend(58, -7) },
      { name: "News Sentiment", value: "-0.48", contribution: 18, detail: "Three negative articles mention slower merchant adoption.", trend: repeatTrend(43, -8) },
      { name: "Funding Recency", value: "521 days", contribution: 8, detail: "Time since the last round is elevated for this growth stage.", trend: repeatTrend(51, 3) },
      { name: "Search Interest", value: "-21%", contribution: 6, detail: "Branded search is below its 12-month baseline.", trend: repeatTrend(35, -5) },
    ],
  },
  {
    id: "greenfleet",
    name: "GreenFleet",
    sector: "CleanTech",
    website: "greenfleet.energy",
    founded: 2020,
    stage: "Series A",
    score: 61,
    updated: "3 hrs ago",
    updatedDaysAgo: 0,
    topSignal: "Funding runway tightening",
    sparkline: series(54, [1, 2, -1, 2, 1, 0, 3, -1, 2, 1, 2, -1, 3, 1, 2, 0, 2, 1, -1, 3, 2, 1, -1, 2, 3, 0, 2, 1, 2]),
    history: series(47, [1, 2, -1, 3, 0, 2, 1, -1, 3, 1, 2, 0, 3, -1, 2, 1, 3, 0, 2, -1, 1, 3, 2, 0, 2, 1, -1, 3, 1, 2, 0, 3, -1, 2, 1, 3, 0, 2, -1, 1, 3, 2, 0, 2, 1, -1, 3, 1, 2, 0, 3, -1, 2, 1, 3, 0, 2, -1, 1, 3, 2, 0, 2, 1, -1, 3, 1, 2, 0, 3, -1, 2, 1, 3, 0, 2, -1, 1, 3, 2, 0, 2, 1, -1, 3, 1, 2, 0, 3, -1, 2], 0, 100),
    signals: [
      { name: "Hiring Velocity", value: "-15% MoM", contribution: 7, detail: "Hiring has slowed in operations while engineering remains steady.", trend: repeatTrend(59, -3) },
      { name: "GitHub Activity", value: "+4% MoM", contribution: -1, detail: "Engineering output is broadly stable quarter over quarter.", trend: repeatTrend(62, 1) },
      { name: "News Sentiment", value: "+0.08", contribution: -2, detail: "The company is receiving positive attention from climate investors.", trend: repeatTrend(64, 4) },
      { name: "Funding Recency", value: "402 days", contribution: 11, detail: "Runway timing is the most material near-term risk signal.", trend: repeatTrend(46, 4) },
      { name: "Search Interest", value: "+9%", contribution: -2, detail: "Search demand is trending upward with the new fleet launch.", trend: repeatTrend(57, 3) },
    ],
  },
  {
    id: "datamesh",
    name: "DataMesh",
    sector: "Data Infrastructure",
    website: "datamesh.cloud",
    founded: 2022,
    stage: "Seed",
    score: 19,
    updated: "4 hrs ago",
    updatedDaysAgo: 1,
    topSignal: "Engineering activity accelerating",
    sparkline: series(27, [-1, 0, -2, 1, -1, 0, -2, 1, -1, 0, -2, 1, -1, -2, 0, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, 0, -2]),
    history: series(29, [-1, -2, 1, -1, 0, -2, 1, -1, -2, 0, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1, -2, 0, -1, 1, -2, -1, 0, -2, 1, -1], 0, 100),
    signals: [
      { name: "Hiring Velocity", value: "+18% MoM", contribution: -4, detail: "A focused engineering hiring push is strengthening product delivery.", trend: repeatTrend(74, 7) },
      { name: "GitHub Activity", value: "+46% MoM", contribution: -6, detail: "Commit volume is at its highest point since launch.", trend: repeatTrend(88, 9) },
      { name: "News Sentiment", value: "+0.31", contribution: -2, detail: "Early customer stories are generating strong positive coverage.", trend: repeatTrend(72, 5) },
      { name: "Funding Recency", value: "121 days", contribution: -3, detail: "The latest round leaves ample room for the current plan.", trend: repeatTrend(24, -2) },
      { name: "Search Interest", value: "+26%", contribution: -4, detail: "Interest in the technical category is increasing quickly.", trend: repeatTrend(69, 6) },
    ],
  },
  {
    id: "talentos",
    name: "TalentOS",
    sector: "HR Tech",
    website: "talentos.work",
    founded: 2019,
    stage: "Series A",
    score: 71,
    updated: "5 hrs ago",
    updatedDaysAgo: 1,
    topSignal: "Customer search interest declined",
    sparkline: series(57, [2, 1, 3, -1, 2, 3, 1, 2, -1, 3, 2, 1, 3, -1, 2, 3, 1, 2, 3, -1, 2, 1, 3, 2, -1, 3, 1, 2, 3]),
    history: series(49, [2, 1, 3, -1, 2, 4, 1, 2, 3, -1, 2, 1, 4, 2, 3, -1, 2, 4, 1, 3, 2, -1, 4, 2, 3, 1, 4, -1, 2, 3, 1, 4, 2, -1, 3, 2, 4, 1, 3, -1, 2, 4, 1, 3, 2, -1, 4, 2, 3, 1, 4, -1, 2, 3, 2, 4, 1, 3, -1, 2, 4, 1, 3, 2, -1, 4, 2, 3, 1, 4, -1, 2, 3, 2, 4, 1, 3, -1, 2, 4, 1, 3, 2, -1, 4, 2, 3, 1, 4, -1, 2], 0, 100),
    signals: [
      { name: "Hiring Velocity", value: "-33% MoM", contribution: 10, detail: "Hiring has paused across go-to-market and customer success.", trend: repeatTrend(64, -6) },
      { name: "GitHub Activity", value: "-19% MoM", contribution: 5, detail: "Release cadence is slightly behind the previous quarter.", trend: repeatTrend(58, -4) },
      { name: "News Sentiment", value: "-0.19", contribution: 9, detail: "The HR software category is seeing cautious buyer coverage.", trend: repeatTrend(51, -4) },
      { name: "Funding Recency", value: "336 days", contribution: 3, detail: "Funding timing is manageable but worth monitoring alongside hiring.", trend: repeatTrend(38, 1) },
      { name: "Search Interest", value: "-14%", contribution: 8, detail: "Branded search demand is below its three-month baseline.", trend: repeatTrend(42, -5) },
    ],
  },
  {
    id: "securenet",
    name: "SecureNet",
    sector: "Cybersecurity",
    website: "securenet.ai",
    founded: 2021,
    stage: "Seed",
    score: 38,
    updated: "6 hrs ago",
    updatedDaysAgo: 1,
    topSignal: "Hiring velocity normalized",
    sparkline: series(43, [-1, 1, -2, 0, -1, 2, -1, 0, 1, -2, 0, 1, -1, 2, -1, 0, -2, 1, -1, 0, 2, -1, 1, -2, 0, 1, -1, 2, -1]),
    history: series(41, [-1, 1, -2, 0, -1, 2, -1, 0, 1, -2, 0, 1, -1, 2, -1, 0, -2, 1, -1, 0, 2, -1, 1, -2, 0, 1, -1, 2, -1, 0, 1, -2, 0, 1, -1, 2, -1, 0, -2, 1, -1, 0, 2, -1, 1, -2, 0, 1, -1, 2, -1, 0, -2, 1, -1, 0, 2, -1, 1, -2, 0, 1, -1, 2, -1, 0, -2, 1, -1, 0, 2, -1, 1, -2, 0, 1, -1, 2, -1, 0, -2, 1, -1, 0, 2, -1, 1, -2, 0, 1, -1, 2, -1, 0], 0, 100),
    signals: [
      { name: "Hiring Velocity", value: "+3% MoM", contribution: -2, detail: "Hiring has returned to a steady baseline after a short pause.", trend: repeatTrend(57, 2) },
      { name: "GitHub Activity", value: "+9% MoM", contribution: -2, detail: "The product team is maintaining reliable weekly delivery.", trend: repeatTrend(63, 3) },
      { name: "News Sentiment", value: "+0.18", contribution: -1, detail: "Security customer mentions are broadly favorable.", trend: repeatTrend(68, 3) },
      { name: "Funding Recency", value: "229 days", contribution: 2, detail: "The company is operating comfortably inside its funding plan.", trend: repeatTrend(29, 0) },
      { name: "Search Interest", value: "+4%", contribution: -1, detail: "Search interest is stable with a slight positive drift.", trend: repeatTrend(52, 1) },
    ],
  },
];

export const alerts: Alert[] = [
  { id: "a1", companyId: "retailai", company: "RetailAI", type: "Risk Score Spike", severity: "Critical", timestamp: "18 min ago", unread: true, detail: "Risk score increased 9 points in the last 7 days." },
  { id: "a2", companyId: "novapay", company: "NovaPay", type: "Hiring Freeze Detected", severity: "Critical", timestamp: "42 min ago", unread: true, detail: "New role creation slowed 40% month over month." },
  { id: "a3", companyId: "talentos", company: "TalentOS", type: "Negative Press Coverage", severity: "Warning", timestamp: "2 hrs ago", unread: true, detail: "News sentiment moved below the watch threshold." },
  { id: "a4", companyId: "greenfleet", company: "GreenFleet", type: "Funding Runway Watch", severity: "Warning", timestamp: "4 hrs ago", unread: false, detail: "Days since last funding crossed the portfolio median." },
  { id: "a5", companyId: "healthsync", company: "HealthSync", type: "Signal Divergence", severity: "Info", timestamp: "Yesterday", unread: false, detail: "Engineering activity improved while sentiment softened." },
  { id: "a6", companyId: "securenet", company: "SecureNet", type: "Risk Score Update", severity: "Info", timestamp: "Yesterday", unread: false, detail: "Risk score declined 3 points following stable hiring data." },
];

export const getCompany = (id: string) => companies.find((company) => company.id === id);

export const getRiskLevel = (score: number): RiskLevel => {
  if (score >= 70) return "high";
  if (score >= 40) return "medium";
  return "low";
};

export const riskLabel = (level: RiskLevel) =>
  level === "high" ? "High Risk" : level === "medium" ? "Medium Risk" : "Low Risk";

export const averageRisk = Math.round(companies.reduce((total, company) => total + company.score, 0) / companies.length);