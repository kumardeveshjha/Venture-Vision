import { ArrowUpRight, Grid2X2, List, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { averageRisk, companies, getRiskLevel, riskLabel, type RiskLevel } from "@/lib/venture-vision-data";
import { RiskBadge, RiskScore, Sparkline, Trend } from "@/components/venture-vision/risk-ui";
import { SectionHeading } from "@/components/venture-vision/app-shell";

type Filter = "all" | RiskLevel | "recent";

const filterItems: { label: string; value: Filter }[] = [{ label: "All companies", value: "all" }, { label: "High risk", value: "high" }, { label: "Medium risk", value: "medium" }, { label: "Low risk", value: "low" }, { label: "Recently changed", value: "recent" }];

export function PortfolioPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<"grid" | "table">("grid");
  const visibleCompanies = useMemo(() => companies.filter((company) => {
    const matchesQuery = company.name.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "all" || filter === "recent" ? filter === "all" || company.updatedDaysAgo <= 1 : getRiskLevel(company.score) === filter;
    return matchesQuery && matchesFilter;
  }), [filter, query]);
  const count = (level: RiskLevel) => companies.filter((company) => getRiskLevel(company.score) === level).length;

  return <div className="mx-auto max-w-[1440px]
    "><SectionHeading eyebrow="Portfolio monitoring" title="Portfolio Health Intelligence" description="A live view of the signals shaping risk across your venture portfolio." action={<Button className="hidden gap-2 sm:inline-flex"><SlidersHorizontal />Configure signals</Button>} />
    <div className="grid grid-cols-2 border-y border-border/70 bg-card sm:grid-cols-3 lg:grid-cols-5">
      <SummaryStat label="Total companies" value={companies.length} detail="Across 1 portfolio" />
      <SummaryStat label="High risk" value={count("high")} detail="Needs attention" tone="high" />
      <SummaryStat label="Medium risk" value={count("medium")} detail="Worth monitoring" tone="medium" />
      <SummaryStat label="Low risk" value={count("low")} detail="Tracking healthy" tone="low" />
      <SummaryStat label="Avg. portfolio risk" value={averageRisk} detail="↓ 3 pts this month" tone="primary" />
    </div>
    <div className="mt-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between"><div className="relative max-w-[360px] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search portfolio companies" className="h-10 border-border bg-card pl-9" /></div><div className="flex items-center justify-between gap-3 overflow-x-auto"><div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">{filterItems.map((item) => <button key={item.value} type="button" onClick={() => setFilter(item.value)} className={cn("whitespace-nowrap rounded-md px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground", filter === item.value && "bg-secondary text-foreground shadow-sm")}>{item.label}</button>)}</div><div className="hidden items-center gap-1 rounded-lg border border-border bg-card p-1 sm:flex"><Button variant={view === "grid" ? "secondary" : "ghost"} size="icon" aria-label="Grid view" onClick={() => setView("grid")}><Grid2X2 /></Button><Button variant={view === "table" ? "secondary" : "ghost"} size="icon" aria-label="Table view" onClick={() => setView("table")}><List /></Button></div></div></div>
    {view === "grid" ? <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visibleCompanies.map((company) => <CompanyCard key={company.id} company={company} />)}</div> : <CompanyTable companies={visibleCompanies} />}
    {visibleCompanies.length === 0 && <div className="mt-5 border border-dashed border-border p-12 text-center"><p className="text-sm font-medium">No companies match these filters</p><p className="mt-1 text-xs text-muted-foreground">Try a different search or risk category.</p></div>}
  </div>;
}

function SummaryStat({ label, value, detail, tone }: { label: string; value: number; detail: string; tone?: "high" | "medium" | "low" | "primary" }) {
  return <div className="border-r border-border/70 px-5 py-5 first:pl-0 sm:px-6 lg:py-5"><p className="text-[11px] font-medium text-muted-foreground">{label}</p><p className={cn("mt-2 text-[25px] font-semibold tracking-[-0.04em]", tone === "high" && "text-risk-high", tone === "medium" && "text-risk-medium-strong", tone === "low" && "text-risk-low-strong", tone === "primary" && "text-primary")}>{value}</p><p className="mt-1 text-[10px] text-muted-foreground">{detail}</p></div>;
}

function CompanyCard({ company }: { company: (typeof companies)[number] }) {
  const level = getRiskLevel(company.score);
  const previous = company.sparkline.at(-2) ?? company.score;
  return <Card className="group overflow-hidden border-border/70 bg-card shadow-none transition-shadow hover:shadow-md"><div className="p-5"><div className="flex items-start justify-between"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/8 text-xs font-semibold text-primary">{company.name.slice(0, 2).toUpperCase()}</div><div><p className="text-sm font-semibold">{company.name}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{company.sector}</p></div></div><RiskBadge score={company.score} compact /></div><div className="mt-6 flex items-end justify-between"><div><p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">Risk score</p><p className="mt-1"><RiskScore score={company.score} className="text-[32px] tracking-[-0.06em]" /><span className="ml-2"><Trend current={company.score} previous={previous} /></span></p></div><div className="w-[112px]"><Sparkline data={company.sparkline} level={level} /></div></div><div className="mt-5 border-t border-border/70 pt-4"><p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Top signal</p><p className="mt-1 truncate text-xs font-medium text-foreground">{company.topSignal}</p></div><div className="mt-5 flex items-center justify-between"><span className="text-[11px] text-muted-foreground">Updated {company.updated}</span><Button asChild variant="link" size="sm" className="h-auto gap-1 px-0 text-xs text-primary"><Link to="/company/$id" params={{ id: company.id }}>Investigate<ArrowUpRight className="h-3.5 w-3.5" /></Link></Button></div></div></Card>;
}

function CompanyTable({ companies: rows }: { companies: typeof companies }) {
  return <div className="mt-5 overflow-x-auto border border-border/70 bg-card"><table className="w-full min-w-[760px] text-left text-xs"><thead className="border-b border-border/70 bg-secondary/40 text-[10px] uppercase tracking-[0.14em] text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Company</th><th className="px-5 py-3 font-medium">Risk score</th><th className="px-5 py-3 font-medium">Trend</th><th className="px-5 py-3 font-medium">Top signal</th><th className="px-5 py-3 font-medium">Updated</th><th className="px-5 py-3" /></tr></thead><tbody>{rows.map((company) => <tr key={company.id} className="border-b border-border/60 last:border-0"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-8 w-8 items-center justify-center rounded bg-primary/8 text-[10px] font-semibold text-primary">{company.name.slice(0, 2).toUpperCase()}</div><div><p className="font-semibold">{company.name}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{company.sector}</p></div></div></td><td className="px-5 py-4"><div className="flex items-center gap-2"><RiskScore score={company.score} className="text-base" /><RiskBadge score={company.score} compact /></div></td><td className="w-28 px-5 py-4"><Sparkline data={company.sparkline} level={getRiskLevel(company.score)} /></td><td className="px-5 py-4 text-muted-foreground">{company.topSignal}</td><td className="px-5 py-4 text-muted-foreground">{company.updated}</td><td className="px-5 py-4"><Button asChild variant="link" size="sm" className="px-0"><Link to="/company/$id" params={{ id: company.id }}>View</Link></Button></td></tr>)}</tbody></table></div>;
}