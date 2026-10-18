import { Bell, BriefcaseBusiness, Building2, ChevronDown, LayoutGrid, LogOut, Menu, Settings, ShieldAlert, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate, useRouterState } from "@tanstack/react-router";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const navigation = [
  { label: "Portfolio", to: "/", icon: LayoutGrid },
  { label: "Alerts", to: "/alerts", icon: ShieldAlert },
  { label: "Companies", to: "/companies", icon: Building2 },
  { label: "Settings", to: "/settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const { user, ready, isAuthenticated, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const initials = (user?.fullName ?? "").split(" ").filter(Boolean).map((n: string) => n[0]).slice(0, 2).join("").toUpperCase() || "?";
  const firmName = user?.firm_name || "Venture Vision";
  if (!ready) return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Loading Venture Vision…</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex h-screen w-[248px] -translate-x-full flex-col overflow-y-auto bg-sidebar px-4 py-5 text-sidebar-foreground transition-transform lg:translate-x-0", mobileOpen && "translate-x-0")}>
        <div className="flex items-center justify-between px-3">
          <Link to="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"><BriefcaseBusiness className="h-[18px] w-[18px]" /></span>
            <span><span className="block text-[15px] font-semibold tracking-tight">Venture Vision</span><span className="block text-[10px] uppercase tracking-[0.16em] text-sidebar-foreground/45">Portfolio intelligence</span></span>
          </Link>
          <Button variant="ghost" size="icon" className="text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground lg:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X /></Button>
        </div>

        <div className="mt-10 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/35">Workspace</div>
        <nav className="mt-3 space-y-1" aria-label="Primary navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.to === "/" ? pathname === "/" || pathname.startsWith("/company/") : pathname.startsWith(item.to);
            return <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-sidebar-foreground/58 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground", active && "bg-sidebar-accent text-sidebar-foreground shadow-sm")}><Icon className={cn("h-[17px] w-[17px]", active ? "text-sidebar-primary" : "text-sidebar-foreground/45")} />{item.label}{item.label === "Alerts" && <span className="ml-auto rounded-full bg-sidebar-primary/15 px-1.5 py-0.5 text-[10px] text-sidebar-primary-foreground/85">2</span>}</Link>;
          })}
        </nav>

        <div className="mt-auto rounded-lg border border-sidebar-border bg-sidebar-accent/35 p-3">
          <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-risk-low" /><span className="text-xs font-medium">Monitoring active</span></div>
          <p className="mt-2 text-[11px] leading-4 text-sidebar-foreground/45">Signals last refreshed 8 minutes ago.</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="mt-4 h-auto w-full justify-start gap-3 border-t border-sidebar-border px-2 pt-4 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground">
              <Avatar className="h-8 w-8 bg-sidebar-primary/20"><AvatarFallback className="bg-sidebar-primary/20 text-xs text-sidebar-primary-foreground">{initials}</AvatarFallback></Avatar>
              <div className="min-w-0 flex-1 text-left"><p className="truncate text-xs font-medium">{user?.fullName}</p><p className="truncate text-[10px] text-sidebar-foreground/40">{user?.role} · {firmName}</p></div>
              <ChevronDown className="h-3.5 w-3.5 text-sidebar-foreground/35" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-52">
            <DropdownMenuItem><UserRound />View Profile</DropdownMenuItem>
            <DropdownMenuItem asChild><Link to="/settings"><Settings />Workspace Settings</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-risk-high focus:text-risk-high" onSelect={() => { signOut(); navigate({ to: "/login", replace: true }); }}><LogOut />Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </aside>
      {mobileOpen && <button aria-label="Close navigation overlay" className="fixed inset-0 z-30 bg-foreground/20 lg:hidden" onClick={() => setMobileOpen(false)} />}

    <main className="min-h-screen min-w-0 lg:ml-[248px]">
      <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-border/70 bg-background/95 px-5 backdrop-blur lg:px-9">
       <div className="flex items-center gap-3"><Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu /></Button><div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex"><span className="font-medium text-foreground">{firmName}</span><span className="text-border">/</span><span>Investment workspace</span></div><span className="text-sm font-semibold sm:hidden">Venture Vision</span></div>
       <div className="flex items-center gap-4"><Button variant="ghost" size="icon" className="relative text-muted-foreground" aria-label="View notifications"><Bell className="h-[18px] w-[18px]" /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-risk-high ring-2 ring-background" /></Button><div className="hidden h-5 w-px bg-border sm:block" />
       <Avatar className="h-8 w-8 bg-primary/10">
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">{initials}</AvatarFallback>
       </Avatar>
        </div>
      </header>
   <div className="px-5 py-7 lg:px-9 lg:py-8">{children}</div>
  </main>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div>{eyebrow && <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>}<h1 className="text-[26px] font-semibold tracking-[-0.03em] text-foreground lg:text-[30px]">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>}</div>{action}</div>;
}