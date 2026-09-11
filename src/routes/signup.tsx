import { BriefcaseBusiness, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";

const roles = ["Partner", "Principal", "Associate", "Analyst", "Portfolio Manager", "Other"];
const emailPattern = /^[^\s@]+@northstarvc\.com$/i;

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Join Northstar Ventures — Venture Vision" }, { name: "description", content: "Accept your Northstar Ventures invitation to join Venture Vision." }, { property: "og:title", content: "Join Northstar Ventures — Venture Vision" }, { property: "og:description", content: "Accept your Northstar Ventures invitation to join Venture Vision." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: SignupPage,
});

function SignupPage() {
  const { isAuthenticated, ready, signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  if (!ready) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (fullName.trim().length < 2) return setError("Enter your full name");
    if (!emailPattern.test(email.trim())) return setError("Please use your firm email address");
    if (!role) return setError("Select your role or title");
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirmPassword) return setError("Passwords do not match");
    setError("");
    await signUp({ fullName: fullName.trim(), email: email.trim(), role }, password);
    navigate({ to: "/", replace: true });
  };

  return <div className="min-h-screen bg-sidebar px-4 py-8 text-sidebar-foreground"><div className="mx-auto w-full max-w-[520px]"><div className="mb-6 text-center"><div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><BriefcaseBusiness className="h-5 w-5" /></div><p className="mt-3 text-lg font-semibold">Venture Vision</p></div><div className="mb-5 flex items-start gap-3 rounded-lg border border-sidebar-primary/30 bg-sidebar-primary/10 p-4 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sidebar-primary" /><span>You've been invited to join Northstar Ventures workspace</span></div><div className="rounded-xl border border-sidebar-border bg-background p-6 text-foreground shadow-xl sm:p-8"><h1 className="text-xl font-semibold tracking-tight">Create your account</h1><p className="mt-1 text-sm text-muted-foreground">Set up your invite-only access to the investment workspace.</p><form className="mt-6 space-y-4" onSubmit={handleSubmit}><div><Label htmlFor="signup-name">Full name</Label><Input id="signup-name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-1.5" autoComplete="name" /></div><div><Label htmlFor="signup-email">Work email</Label><Input id="signup-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@northstarvc.com" className="mt-1.5" autoComplete="email" /></div><div><Label>Role / Title</Label><Select value={role} onValueChange={setRole}><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select your role" /></SelectTrigger><SelectContent>{roles.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div><div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="signup-password">Password</Label><Input id="signup-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5" autoComplete="new-password" /></div><div><Label htmlFor="signup-confirm">Confirm password</Label><Input id="signup-confirm" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-1.5" autoComplete="new-password" /></div></div>{error && <p className="text-xs font-medium text-risk-high" role="alert">{error}</p>}<Button type="submit" className="mt-2 w-full">Create account</Button></form><div className="mt-5 rounded-lg bg-secondary px-3 py-2.5 text-center text-xs text-muted-foreground">Your workspace domain: <span className="font-medium text-foreground">northstarvc.com</span> — Only @northstarvc.com emails are accepted</div></div><p className="mt-5 text-center text-xs text-sidebar-foreground/50">Already have access? <button type="button" className="font-medium text-sidebar-foreground hover:underline" onClick={() => navigate({ to: "/login" })}>Sign in</button></p></div></div>;
}