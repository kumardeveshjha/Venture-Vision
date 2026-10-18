import { BriefcaseBusiness, Building2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";
import { authAPI } from "@/lib/api";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Venture Vision" }, { name: "description", content: "Sign in to the Venture Vision portfolio intelligence workspace." }, { property: "og:title", content: "Sign in — Venture Vision" }, { property: "og:description", content: "Sign in to the Venture Vision portfolio intelligence workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: LoginPage,
});

const ROLES = ["Managing Partner", "Partner", "Principal", "Associate", "Analyst"];

function getErrorMessage(err: any, fallback: string) {
  const detail = err?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  if (err?.code === "ERR_NETWORK") return "Cannot reach the server. Check that the backend is running.";
  return fallback;
}

function LoginPage() {
  const { isAuthenticated, ready, signIn } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [firmName, setFirmName] = useState("");
  const [role, setRole] = useState("Associate");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  if (!ready) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  const isSignup = mode === "signup";

  const switchMode = (next: "signin" | "signup") => {
    setMode(next);
    setError("");
    setForgotSent(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSignup && !fullName.trim()) return setError("Enter your full name");
    if (!email.trim() || !email.includes("@")) return setError("Enter a valid work email address");
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (isSignup && !firmName.trim()) return setError("Enter your firm name");
    setError("");
    setLoading(true);
    try {
      if (isSignup) {
        await authAPI.register({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
          role,
          firm_name: firmName.trim(),
        });
      }
      await signIn(email.trim(), password);
      navigate({ to: "/", replace: true });
    } catch (err) {
      setError(getErrorMessage(err, isSignup ? "Could not create your account." : "Sign in failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-sidebar px-4 py-10 text-sidebar-foreground">
      <div className="w-full max-w-[440px]">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"><BriefcaseBusiness className="h-5 w-5" /></div>
          <p className="mt-4 text-lg font-semibold tracking-tight">Venture Vision</p>
          <p className="mt-1 text-sm text-sidebar-foreground/55">Portfolio intelligence for venture capital teams</p>
        </div>

        <div className="rounded-xl border border-sidebar-border bg-background p-6 text-foreground shadow-xl sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-tight">{isSignup ? "Create your account" : "Welcome back"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{isSignup ? "Use your firm email to join your team's workspace." : "Sign in to your workspace."}</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {isSignup && (
              <>
                <div>
                  <Label htmlFor="signup-name">Full name</Label>
                  <div className="relative mt-1.5">
                    <UserRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input id="signup-name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Priya Sharma" className="pl-9" autoComplete="name" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="signup-firm">Firm name</Label>
                  <div className="relative mt-1.5">
                    <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input id="signup-firm" value={firmName} onChange={(e) => setFirmName(e.target.value)} placeholder="Venture VC" className="pl-9" autoComplete="organization" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="signup-role">Position</Label>
                  <select id="signup-role" value={role} onChange={(e) => setRole(e.target.value)} className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </>
            )}

            <div>
              <Label htmlFor="login-email">Work email</Label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@yourfirm.com" className="pl-9" autoComplete="email" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                {!isSignup && <button type="button" className="text-xs font-medium text-primary hover:underline" onClick={() => setForgotSent(true)}>Forgot password?</button>}
              </div>
              <div className="relative mt-1.5">
                <LockKeyhole className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9" autoComplete={isSignup ? "new-password" : "current-password"} />
              </div>
            </div>

            {error && <p className="text-xs font-medium text-risk-high" role="alert">{error}</p>}
            {forgotSent && <p className="text-xs text-muted-foreground" role="status">Contact your workspace administrator to reset access.</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
            </Button>
          </form>

          <div className="mt-6 border-t border-border pt-5 text-center text-xs text-muted-foreground">
            {isSignup ? "Already have an account? " : "New to Venture Vision? "}
            <button type="button" className="font-medium text-foreground hover:underline" onClick={() => switchMode(isSignup ? "signin" : "signup")}>
              {isSignup ? "Sign in" : "Create an account"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-sidebar-foreground/40">Access is limited to approved firm email addresses</p>
      </div>
    </div>
  );
}