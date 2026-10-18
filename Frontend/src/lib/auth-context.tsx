import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { authAPI } from './api'

// ── Types ─────────────────────────────────────────────
type AuthUser = {
  id: number
  fullName: string
  email: string
  role: string
  firm_name: string
  is_admin: boolean
}

type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  ready: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

// ── Provider ──────────────────────────────────────────
// Wraps the whole app — gives every component access
// to the logged-in user and auth functions
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [ready, setReady] = useState(false)

  // On app load — restore user from localStorage
  // so user stays logged in after page refresh
  useEffect(() => {
    const stored = authAPI.getCurrentUser()
    if (stored && authAPI.isLoggedIn()) {
      setUser({
        id: stored.id,
        fullName: stored.full_name,
        email: stored.email,
        role: stored.role,
        firm_name: stored.firm_name,
        is_admin: stored.is_admin,
      })
      setIsAuthenticated(true)
    }
    setReady(true)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated,
      ready,

      // signIn calls real backend POST /auth/login
      // Stores JWT token + user in localStorage
      signIn: async (email: string, password: string) => {
        const data = await authAPI.login(email, password)
        setUser({
          id: data.user.id,
          fullName: data.user.full_name,
          email: data.user.email,
          role: data.user.role,
          firm_name: data.user.firm_name,
          is_admin: data.user.is_admin,
        })
        
        setIsAuthenticated(true)
      },

      // signOut clears localStorage and redirects to login
      signOut: () => {
        authAPI.logout()
        setUser(null)
        setIsAuthenticated(false)
      },
    }),
    [isAuthenticated, ready, user]
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ── Hook ──────────────────────────────────────────────
// Use in any component: const { user, signOut } = useAuth()
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
