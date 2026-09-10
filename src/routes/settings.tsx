import { Plus, Trash2, UsersRound } from "lucide-react";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell, SectionHeading } from "@/components/venture-vision/app-shell";
import { companies as initialCompanies, type Company } from "@/lib/venture-vision-data";

export const Route = createFileRoute("/settings")({ head: () => ({ meta: [{ title: "Portfolio settings — Venture Vision" }, { name: "description", content: "Manage the Venture Vision portfolio company list and monitoring setup." }, { property: "og:title", content: "Portfolio settings — Venture Vision" }, { property: "og:description", content: "Manage the Venture Vision portfolio company list and monitoring setup." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: SettingsPage });

function SettingsPage() {
  const [portfolio, setPortfolio] = useState(initialCompanies);
  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  const [website, setWebsite] = useState("");
  const [stage, setStage] = useState("");
  const addCompany = () => {
    if (!name.trim() || !sector || !stage) return;
    // TODO: Replace with FastAPI backend call to create a portfolio company.
    const newCompany: Company = { id: name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"), name: name.trim(), sector, website: website.replace(/^https?:\/\//, "") || "website pending", founded: new Date().getFullYear(), stage: stage as Company["stage"], score: 0, updated: "Just now", updatedDaysAgo: 0, topSignal: "Awaiting first signal refresh", sparkline: [0, 0, 0], history: [0, 0, 0], signals: [] };
    setPortfolio((current) => [newCompany, ...current]); setName(""); setSector(""); setWebsite(""); setStage("");
  };
  const removeCompany = (id: string) => {
    // TODO: Replace with FastAPI backend call to remove a portfolio company.
    setPortfolio((current) => current.filter((company) => company.id !== id));
  };
  return <AppShell><div className="mx-auto max-w-[1100px]"><SectionHeading eyebrow="Workspace settings" title="Portfolio management" description="Keep the companies and monitoring scope for this investment workspace up to date." /><div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]"><Card className="h-fit border-border/70 bg-card p-5 shadow-none"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/8 text-primary"><Plus className="h-4 w-4" /></div><div><p className="text-sm font-semibold">Add portfolio company</p><p className="mt-1 text-xs text-muted-foreground">Start tracking a new investment.</p></div></div><div className="mt-6 space-y-4"><div><Label htmlFor="company-name">Company name</Label><Input id="company-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Northstar AI" className="mt-1.5" /></div><div><Label>Sector</Label><Select value={sector} onValueChange={setSector}><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select sector" /></SelectTrigger><SelectContent>{["FinTech", "HealthTech", "SaaS", "E-commerce AI", "CleanTech", "Data Infrastructure", "HR Tech", "Cybersecurity"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div><div><Label htmlFor="website">Website URL <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="website" value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="company.com" className="mt-1.5" /></div><div><Label>Funding stage</Label><Select value={stage} onValueChange={setStage}><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select stage" /></SelectTrigger><SelectContent>{["Seed", "Series A", "Series B"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div><Button className="mt-2 w-full" onClick={addCompany} disabled={!name.trim() || !sector || !stage}>Add company</Button></div></Card><Card className="border-border/70 bg-card p-5 shadow-none"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground"><UsersRound className="h-4 w-4" /></div><div><p className="text-sm font-semibold">Tracked companies</p><p className="mt-1 text-xs text-muted-foreground">{portfolio.length} companies in this workspace</p></div></div></div><div className="mt-5 divide-y divide-border/70">{portfolio.map((company) => <div key={company.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><div className="flex h-8 w-8 items-center justify-center rounded bg-primary/8 text-[10px] font-semibold text-primary">{company.name.slice(0, 2).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{company.name}</p><p className="mt-0.5 truncate text-[11px] text-muted-foreground">{company.sector} · {company.stage}</p></div><button type="button" aria-label={`Remove ${company.name}`} onClick={() => removeCompany(company.id)} className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-risk-high/10 hover:text-risk-high"><Trash2 className="h-4 w-4" /></button></div>)}</div></Card></div></div></AppShell>;
}