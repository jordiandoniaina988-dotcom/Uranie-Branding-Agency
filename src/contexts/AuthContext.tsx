import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
type Role = 'admin' | 'editor' | 'viewer' | null
interface Ctx { session: Session | null; role: Role; loading: boolean; isStaff: boolean
  signIn: (e: string, p: string) => Promise<string | null>; signOut: () => Promise<void> }
const AuthCtx = createContext<Ctx>(null!)
export const useAuth = () => useContext(AuthCtx)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [role, setRole] = useState<Role>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session)).catch(() => setLoading(false))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session) { setRole(null); setLoading(false); return }
    setLoading(true)
    supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle()
      .then(({ data }) => setRole((data?.role as Role) ?? null)).then(() => setLoading(false), () => setLoading(false))
  }, [session])
  const signIn: Ctx['signIn'] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? error.message : null
  }
  const signOut = async () => { await supabase.auth.signOut() }
  return <AuthCtx.Provider value={{ session, role, loading, isStaff: role === 'admin' || role === 'editor', signIn, signOut }}>{children}</AuthCtx.Provider>
}
