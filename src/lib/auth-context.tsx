import { createContext, useContext, useEffect, useMemo, useState } from "react";

type AuthUser = {
  fullName: string;
  email: string;
  role: string;
};

type AuthContextValue = {
  user: AuthUser;
  isAuthenticated: boolean;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (user: AuthUser, password: string) => Promise<void>;
  signOut: () => void;
};

const defaultUser: AuthUser = { fullName: "Alex Morgan", email: "alex@northstarvc.com", role: "Partner" };
const authKey = "venture-vision-authenticated";
const userKey = "venture-vision-user";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser>(defaultUser);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const storedUser = window.localStorage.getItem(userKey);
    setUser(storedUser ? (JSON.parse(storedUser) as AuthUser) : defaultUser);
    setIsAuthenticated(window.localStorage.getItem(authKey) === "true");
    setReady(true);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated,
    ready,
    signIn: async (email) => {
      const nextUser = { ...defaultUser, email: email.trim() || defaultUser.email };
      setUser(nextUser);
      setIsAuthenticated(true);
      window.localStorage.setItem(authKey, "true");
      window.localStorage.setItem(userKey, JSON.stringify(nextUser));
    },
    signUp: async (nextUser) => {
      setUser(nextUser);
      setIsAuthenticated(true);
      window.localStorage.setItem(authKey, "true");
      window.localStorage.setItem(userKey, JSON.stringify(nextUser));
    },
    signOut: () => {
      setIsAuthenticated(false);
      window.localStorage.removeItem(authKey);
      window.localStorage.removeItem(userKey);
    },
  }), [isAuthenticated, ready, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}