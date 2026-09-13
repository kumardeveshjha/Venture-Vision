import { AlertTriangle, ArrowUpRight, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppShell, SectionHeading } from "@/components/venture-vision/app-shell";
import { useAlerts } from "@/lib/useVentureData";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/alerts")({ head: () => ({ meta: [{ title: "Risk alerts — Venture Vision" }, { name: "description", content: "Review the latest portfolio risk alerts and company signals." }, { property: "og:title", content: "Risk alerts — Venture Vision" }, { property: "og:description", content: "Review the latest portfolio risk alerts and company signals." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: AlertsPage });

function AlertsPage() {
  const { alerts, loading } = useAlerts();
  const [filter, setFilter] = useState("All alerts");
  const filters = ["All alerts", "Critical", "Warning", "Unread"];

  const visible = useMemo(
    () => alerts.filter((alert) =>
      filter === "All alerts" || filter === "Unread"
        ? filter === "All alerts" || alert.unread
        : alert.severity === filter
    ),
    [filter, alerts]
  );

  const criticalCount = alerts.filter(
    (alert) => alert.severity === "Critical"
  ).length;

  if (loading) return (
    <AppShell>
      <div className="flex items-center justify-center h-64">
        <p className="text-sm text-muted-foreground">Loading alerts...</p>
      </div>
    </AppShell>
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-[1100px]">
        <SectionHeading
          eyebrow="Portfolio monitoring"
          title="Risk alerts"
          description="Recent changes that may need a closer look from the investment team."
          action={
            <div className="flex items-center gap-2 rounded-lg border border-risk-high/15 bg-risk-high/5 px-3 py-2 text-xs font-medium text-risk-high">
              <span className="h-2 w-2 rounded-full bg-risk-high" />
              {criticalCount} critical alerts
            </div>
          }
        />
        <div className="flex items-center gap-1 overflow-x-auto border-b border-border/70 pb-3">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground",
                filter === item && "bg-secondary text-foreground"
              )}
            >
              {item}
              {item === "Unread" && (
                <span className="ml-2 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">
                  {alerts.filter((alert) => alert.unread).length}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="mt-5 space-y-3">
          {visible.map((alert) => (
            <AlertRow key={alert.id} alert={alert} />
          ))}
        </div>
        {visible.length === 0 && (
          <div className="mt-5 border border-dashed border-border p-12 text-center">
            <CheckCircle2 className="mx-auto h-6 w-6 text-risk-low" />
            <p className="mt-3 text-sm font-medium">You're all caught up</p>
            <p className="mt-1 text-xs text-muted-foreground">
              No alerts match this filter.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function AlertRow({ alert }: { alert: (typeof alerts)[number] }) {
  const Icon = alert.severity === "Critical" ? ShieldAlert : alert.severity === "Warning" ? AlertTriangle : Info;
  return <Card className={cn("border-border/70 bg-card p-4 shadow-none", alert.unread && "border-l-2 border-l-primary")}><div className="flex flex-col gap-4 sm:flex-row sm:items-center"><div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", alert.severity === "Critical" ? "bg-risk-high/10 text-risk-high" : alert.severity === "Warning" ? "bg-risk-medium/12 text-risk-medium-strong" : "bg-primary/8 text-primary")}><Icon className="h-4 w-4" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold">{alert.company}</p><Badge className={cn("border-0 px-2 py-0.5 text-[10px]", alert.severity === "Critical" ? "bg-risk-high/10 text-risk-high" : alert.severity === "Warning" ? "bg-risk-medium/12 text-risk-medium-strong" : "bg-primary/8 text-primary")}>{alert.severity}</Badge>{alert.unread && <span className="text-[10px] font-medium text-primary">New</span>}</div><p className="mt-1 text-xs font-medium text-foreground/80">{alert.type}</p><p className="mt-1 text-xs text-muted-foreground">{alert.detail}</p></div><div className="flex items-center justify-between gap-5 sm:justify-end"><span className="text-[11px] text-muted-foreground">{alert.timestamp}</span><Button asChild variant="link" size="sm" className="h-auto gap-1 px-0 text-xs"><Link to="/company/$id" params={{ id: alert.companyId }}>View company<ArrowUpRight /></Link></Button></div></div></Card>;
}