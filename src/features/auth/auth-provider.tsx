import type { Session } from '@supabase/supabase-js'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext, type AuthContextValue } from '@/features/auth/auth-context'
import { isSupabaseConfigured } from '@/config/env'
import { getSupabaseClient } from '@/lib/supabase/client'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured)
  const client = getSupabaseClient()

  useEffect(() => {
    if (!client) return

    void client.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setIsLoading(false)
    })

    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setIsLoading(false)
    })

    return () => listener.subscription.unsubscribe()
  }, [client])

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user: session?.user ?? null,
    isLoading,
    isConfigured: isSupabaseConfigured,
    async signInWithEmail(email, redirectPath) {
      if (!client) throw new Error('Supabase no está configurado.')
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: new URL(redirectPath, window.location.origin).href },
      })
      if (error) throw error
    },
    async signOut() {
      if (!client) return
      const { error } = await client.auth.signOut()
      if (error) throw error
    },
  }), [client, isLoading, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

