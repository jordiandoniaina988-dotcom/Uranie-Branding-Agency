import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
export const isConfigured = Boolean(url && key)
// Clé publishable uniquement. Jamais de service_role dans le frontend.
export const supabase = createClient(url ?? 'http://localhost', key ?? 'missing')
