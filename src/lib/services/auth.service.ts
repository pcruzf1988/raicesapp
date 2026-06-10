import { createClient } from '@/lib/supabase/client'

export type AuthResult = { ok: true } | { ok: false; error: string }

// The services layer is the only place that touches Supabase auth. UI calls
// services; a future React Native app can reuse the same surface.
export const authService = {
  async signInWithGoogle(): Promise<AuthResult> {
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })
    return error ? { ok: false, error: error.message } : { ok: true }
  },

  async signInWithEmail(email: string, password: string): Promise<AuthResult> {
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? { ok: false, error: error.message } : { ok: true }
  },

  async registerWithEmail(email: string, password: string): Promise<AuthResult> {
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })
    return error ? { ok: false, error: error.message } : { ok: true }
  },

  async signOut(): Promise<void> {
    const supabase = createClient()
    await supabase.auth.signOut()
  },
}
