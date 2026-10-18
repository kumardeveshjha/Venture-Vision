import { ArrowLeft, CalendarDays, ExternalLink, Globe2, MessageSquareText, Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputFooter, PromptInputSubmit, PromptInputTextarea } from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { AppShell, SectionHeading } from "@/components/venture-vision/app-shell";
import { RiskBadge, RiskGauge, Sparkline, riskColorClass } from "@/components/venture-vision/risk-ui";
import { useCompany } from "@/lib/useVentureData";

export const Route = createFileRoute("/company/$id")({
  head: ({ params }) => ({ meta: [{ title: `${params.id} risk profile — Venture Vision` }, { name: "description", content: "Investigate portfolio risk signals, history, and AI-grounded analysis." }, { property: "og:title", content: `${params.id} risk profile — Venture Vision` }, { property: "og:description", content: "Investigate portfolio risk signals, history, and AI-grounded analysis." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: CompanyRoute,
});

function CompanyRoute() {
  const { id } = Route.useParams();
  const { company, loading } = useCompany(Number(id));

  return (
    <AppShell>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-sm text-muted-foreground">
            Loading company...
          </p>
        </div>
      ) : company ? (
        <CompanyDetail company={company} />
      ) : (
        <div className="py-20 text-center">
          <h1 className="text-xl font-semibold">Company not found</h1>
          <Button asChild variant="link">
            <Link to="/">Return to portfolio</Link>
          </Button>
        </div>
      )}
    </AppShell>
  );
}

function CompanyDetail({ company }: { company: NonNullable<ReturnType<typeof getCompany>> }) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [thinking, setThinking] = useState(false);
  const signalChart = company.signals.map((signal) => ({ name: signal.name.split(" ")[0], contribution: signal.contribution }));
  const history = company.history.map((score, index) => ({ day: index + 1, score }));
  const ask = (question: string) => {
    setMessages((current) => [...current, { role: "user", text: question }]);
    setThinking(true);
    // TODO: Replace with FastAPI backend call for AI Analyst response.
    window.setTimeout(() => {
      const response = question.toLowerCase().includes("month")
        ? `${company.name}'s score is currently ${company.score}, compared with ${company.history.at(-31) ?? company.score - 6} around 30 days ago. The biggest change is ${company.signals[0]?.name.toLowerCase()}, contributing +${Math.max(0, company.signals[0]?.contribution ?? 0)} risk points.`
        : question.toLowerCase().includes("warning")
          ? `The clearest warning signs are ${company.signals.slice(0, 2).map((signal) => signal.name.toLowerCase()).join(" and ")}. Together they explain most of the current movement, while ${company.signals.at(-1)?.name.toLowerCase()} is acting as a partial offset.`
          : `Risk moved to ${company.score} primarily because ${company.signals[0]?.name.toLowerCase()} is adding ${Math.max(0, company.signals[0]?.contribution ?? 0)} points and ${company.signals[2]?.name.toLowerCase()} is adding ${Math.max(0, company.signals[2]?.contribution ?? 0)}. I would validate the underlying activity with the deal team this week.`;
      setMessages((current) => [...current, { role: "assistant", text: response }]);
      setThinking(false);
    }, 650);
  };
  return <div className="mx-auto max-w-[1440px]
    "><div className="mb-6"><Button asChild variant="ghost" size="sm" className="-ml-3 gap-2 text-muted-foreground"><Link to="/"><ArrowLeft />Back to portfolio</Link></Button></div><SectionHeading eyebrow="Company investigation" title={company.name} description="Signal-level context behind this company’s portfolio risk score." action={<div className="flex items-center gap-2"><RiskBadge score={company.score} /><Button variant="outline" size="sm" asChild><a href={`https://${company.website}`} target="_blank" rel="noreferrer">Open website<ExternalLink /></a></Button></div>} />
    <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2 border-y border-border/70 py-4 text-xs text-muted-foreground"><span className="inline-flex items-center gap-2"><Globe2 className="h-3.5 w-3.5 text-primary" />{company.website}</span><span className="inline-flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5 text-primary" />Founded {company.founded}</span><span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" />{company.stage}</span><span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-risk-low" />Last updated {company.updated}</span></div>
    <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]"><Card className="border-border/70 bg-card p-5 shadow-none"><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Current exposure</p><div className="mt-4"><RiskGauge score={company.score} /></div><div className="mt-7 grid grid-cols-2 gap-3 border-t border-border/70 pt-4"><div><p className="text-[10px] text-muted-foreground">Portfolio rank</p><p className="mt-1 text-sm font-semibold">{company.score >= 70 ? "Top 25% risk" : "Middle of pack"}</p></div><div><p className="text-[10px] text-muted-foreground">Signals tracked</p><p className="mt-1 text-sm font-semibold">{company.signals.length}</p></div></div></Card><Card className="min-w-0 border-border/70 bg-card p-5 shadow-none"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold">Risk score history</p><p className="mt-1 text-xs text-muted-foreground">Last 90 days · daily signal synthesis</p></div><div className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className="h-2 w-2 rounded-full bg-primary" />Risk score</div></div><div className="mt-6 h-[250px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={history} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}><defs><linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.18} /><stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }} tickFormatter={(value) => value % 15 === 0 ? `${value}d` : ""} /><YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }} /><Tooltip contentStyle={{ border: "1px solid var(--color-border)", borderRadius: 8, background: "var(--color-card)", fontSize: 11 }} labelFormatter={(value) => `Day ${value}`} /><Area type="monotone" dataKey="score" stroke="var(--color-primary)" strokeWidth={2} fill="url(#riskFill)" /></AreaChart></ResponsiveContainer></div></Card></div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]"><Card className="border-border/70 bg-card p-5 shadow-none"><div><p className="text-sm font-semibold">What’s driving this score?</p><p className="mt-1 text-xs text-muted-foreground">Signal contribution to the current risk score.</p></div><div className="mt-5 h-[245px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={signalChart} layout="vertical" margin={{ top: 0, right: 24, left: 12, bottom: 0 }}><CartesianGrid horizontal={false} stroke="var(--color-border)" /><XAxis type="number" domain={[-8, 20]} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }} /><YAxis type="category" dataKey="name" width={92} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }} /><Tooltip cursor={{ fill: "var(--color-muted)" }} contentStyle={{ border: "1px solid var(--color-border)", borderRadius: 8, background: "var(--color-card)", fontSize: 11 }} formatter={(value) => [`${value} pts`, "Contribution"]} /><Bar dataKey="contribution" radius={[0, 4, 4, 0]} barSize={20}>{signalChart.map((signal) => <Cell key={signal.name} fill={signal.contribution > 0 ? "var(--color-risk-high)" : "var(--color-risk-low)"} fillOpacity={0.8} />)}</Bar></BarChart></ResponsiveContainer></div></Card><Card className="border-border/70 bg-card p-5 shadow-none"><div className="flex items-center gap-2"><MessageSquareText className="h-4 w-4 text-primary" /><div><p className="text-sm font-semibold">Signal summary</p><p className="mt-1 text-xs text-muted-foreground">Five model inputs currently in view.</p></div></div><div className="mt-5 space-y-3">{company.signals.map((signal) => <div key={signal.name} className="flex items-center justify-between border-b border-border/60 pb-3 last:border-0 last:pb-0"><span className="text-xs text-muted-foreground">{signal.name}</span><span className={signal.contribution > 0 ? "text-xs font-semibold text-risk-high" : "text-xs font-semibold text-risk-low-strong"}>{signal.contribution > 0 ? "+" : ""}{signal.contribution} pts</span></div>)}</div></Card></div>
    <div className="mt-5"><p className="text-sm font-semibold">Signal details</p><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{company.signals.map((signal) => <SignalCard key={signal.name} signal={signal} />)}</div></div>
    <Card className="mt-5 border-primary/20 bg-primary/[0.025] p-5 shadow-none"><div className="flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Sparkles className="h-4 w-4" /></div><div><p className="text-sm font-semibold">Ask the AI Analyst</p><p className="mt-1 text-xs text-muted-foreground">Ask a question about {company.name} and get an explanation grounded in the signals above.</p></div></div><div className="mt-5 flex flex-wrap gap-2">{["Why did risk increase this week?", "What are the biggest warning signs?", "How does this compare to last month?"].map((question) => <button key={question} type="button" onClick={() => ask(question)} className="rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary">{question}</button>)}</div><div className="mt-5 space-y-4">{messages.map((message, index) => <Message key={`${message.role}-${index}`} from={message.role}><MessageContent className={message.role === "user" ? "max-w-[85%]" : "max-w-full"}><MessageResponse>{message.text}</MessageResponse></MessageContent></Message>)}{thinking && <div className="flex items-center gap-2 text-xs text-muted-foreground"><Sparkles className="h-3.5 w-3.5 text-primary" /><Shimmer>Reviewing portfolio signals...</Shimmer></div>}</div><PromptInput className="mt-5 border-border bg-background" onSubmit={({ text }) => { if (text.trim()) ask(text.trim()); }}><PromptInputTextarea placeholder={`Ask about ${company.name}...`} /><PromptInputFooter className="justify-end"><PromptInputSubmit status={thinking ? "submitted" : "ready"}><Send className="h-3.5 w-3.5" /></PromptInputSubmit></PromptInputFooter></PromptInput></Card>
  </div>;
}

function SignalCard({ signal }: { signal: NonNullable<ReturnType<typeof getCompany>>["signals"][number] }) {
  return <Card className="border-border/70 bg-card p-4 shadow-none"><div className="flex items-start justify-between gap-2"><span className="text-[11px] font-medium leading-4 text-muted-foreground">{signal.name}</span><span className={signal.contribution > 0 ? "text-risk-high" : "text-risk-low-strong"}>{signal.contribution > 0 ? "+" : ""}{signal.contribution}</span></div><p className="mt-3 text-base font-semibold">{signal.value}</p><div className="mt-3"><Sparkline data={signal.trend} level={signal.contribution > 0 ? "high" : "low"} /></div><p className={`mt-3 text-[10px] font-medium ${riskColorClass(signal.contribution > 0 ? "high" : "low")}`}>{signal.contribution > 0 ? "Increasing risk" : "Reducing risk"}</p></Card>;
}