import { BriefcaseBusiness, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { createFileRoute, Navigate, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Venture Vision" }, { name: "description", content: "Sign in to the Venture Vision portfolio intelligence workspace." }, { property: "og:title", content: "Sign in — Venture Vision" }, { property: "og:description", content: "Sign in to the Venture Vision portfolio intelligence workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { isAuthenticated, ready, signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  if (!ready) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !email.includes("@")) return setError("Enter a valid work email address");
    if (password.length < 8) return setError("Password must be at least 8 characters");
    setError("");
    await signIn(email, password);
    navigate({ to: "/", replace: true });
  };

  return <div className="flex min-h-screen items-center justify-center bg-sidebar px-4 py-10 text-sidebar-foreground"><div className="w-full max-w-[440px]"><div className="mb-8 text-center"><div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"><BriefcaseBusiness className="h-5 w-5" /></div><p className="mt-4 text-lg font-semibold tracking-tight">Venture Vision</p><p className="mt-1 text-sm text-sidebar-foreground/55">Portfolio intelligence for venture capital teams</p></div><div className="rounded-xl border border-sidebar-border bg-background p-6 text-foreground shadow-xl sm:p-8"><div className="mb-6"><h1 className="text-xl font-semibold tracking-tight">Welcome back</h1><p className="mt-1 text-sm text-muted-foreground">Sign in to your Northstar Ventures workspace.</p></div><form className="space-y-4" onSubmit={handleSubmit}><div><Label htmlFor="login-email">Work email</Label><div className="relative mt-1.5"><Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@yourfirm.com" className="pl-9" autoComplete="email" /></div></div><div><div className="flex items-center justify-between"><Label htmlFor="login-password">Password</Label><button type="button" className="text-xs font-medium text-primary hover:underline" onClick={() => setForgotSent(true)}>Forgot password?</button></div><div className="relative mt-1.5"><LockKeyhole className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="pl-9" autoComplete="current-password" /></div></div>{error && <p className="text-xs font-medium text-risk-high" role="alert">{error}</p>}{forgotSent && <p className="text-xs text-muted-foreground" role="status">Contact your workspace administrator to reset access.</p>}<Button type="submit" className="w-full">Sign in</Button></form><div className="mt-6 border-t border-border pt-5 text-center text-xs text-muted-foreground">New to Venture Vision? <span className="font-medium text-foreground">Contact your admin</span></div></div><p className="mt-6 text-center text-xs text-sidebar-foreground/40">Invite-only access for Northstar Ventures</p><Link to="/signup" className="sr-only">Accept an invite</Link></div></div>;
}