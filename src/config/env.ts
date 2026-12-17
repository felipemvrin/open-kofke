type PublicEnvironment = {
  supabaseUrl: string | null
  supabaseAnonKey: string | null
}

const optionalVariable = (value: unknown): string | null =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : null

export const env: PublicEnvironment = {
  supabaseUrl: optionalVariable(import.meta.env.VITE_SUPABASE_URL),
  supabaseAnonKey: optionalVariable(import.meta.env.VITE_SUPABASE_ANON_KEY),
}

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey)
