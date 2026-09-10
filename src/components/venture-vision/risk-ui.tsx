import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getRiskLevel, riskLabel, type RiskLevel } from "@/lib/venture-vision-data";

export function RiskBadge({ score, compact = false }: { score: number; compact?: boolean }) {
  const level = getRiskLevel(score);
  return <Badge className={cn("border-0 font-semibold", compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]", level === "high" && "bg-risk-high/10 text-risk-high", level === "medium" && "bg-risk-medium/12 text-risk-medium-strong", level === "low" && "bg-risk-low/10 text-risk-low-strong")}>{riskLabel(level)}</Badge>;
}

export function RiskScore({ score, className }: { score: number; className?: string }) {
  const level = getRiskLevel(score);
  return <span className={cn("font-semibold tabular-nums", level === "high" && "text-risk-high", level === "medium" && "text-risk-medium-strong", level === "low" && "text-risk-low-strong", className)}>{score}</span>;
}

export function Trend({ current, previous }: { current: number; previous: number }) {
  const change = current - previous;
  const Icon = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus;
  return <span className={cn("inline-flex items-center gap-0.5 text-[11px] font-medium", change > 0 ? "text-risk-high" : change < 0 ? "text-risk-low-strong" : "text-muted-foreground")}><Icon className="h-3 w-3" />{Math.abs(change)} pts</span>;
}

export function Sparkline({ data, level, className }: { data: number[]; level?: RiskLevel; className?: string }) {
  const color = level === "high" ? "var(--color-risk-high)" : level === "medium" ? "var(--color-risk-medium)" : "var(--color-risk-low)";
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = Math.max(1, max - min);
  const points = data.map((value, index) => `${(index / Math.max(1, data.length - 1)) * 100},${32 - ((value - min) / range) * 26}`).join(" ");
  return <svg className={cn("h-9 w-full overflow-visible", className)} viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></svg>;
}

export function RiskGauge({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 86;
  const offset = circumference - (score / 100) * circumference;
  const level = getRiskLevel(score);
  const stroke = level === "high" ? "var(--color-risk-high)" : level === "medium" ? "var(--color-risk-medium)" : "var(--color-risk-low)";
  return <div className="relative mx-auto h-[210px] w-[210px]"><svg viewBox="0 0 210 210" className="h-full w-full -rotate-90"><circle cx="105" cy="105" r="86" fill="none" stroke="var(--color-muted)" strokeWidth="13" /><circle cx="105" cy="105" r="86" fill="none" stroke={stroke} strokeWidth="13" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} /></svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-[48px] font-semibold tracking-[-0.06em] text-foreground">{score}</span><span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Risk score</span></div><div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 gap-1.5 text-[10px] font-medium text-muted-foreground"><span className="rounded bg-risk-low/10 px-1.5 py-1 text-risk-low-strong">0–39</span><span className="rounded bg-risk-medium/12 px-1.5 py-1 text-risk-medium-strong">40–69</span><span className="rounded bg-risk-high/10 px-1.5 py-1 text-risk-high">70–100</span></div></div>;
}

export const riskColorClass = (level: RiskLevel) => level === "high" ? "text-risk-high" : level === "medium" ? "text-risk-medium-strong" : "text-risk-low-strong";