import { createClient } from '@supabase/supabase-js'
import { config } from './env.js'

if (!config.supabaseUrl || config.supabaseUrl.includes('your-project')) {
  console.warn('[db] Supabase credentials are still placeholders. Set them in .env to enable database features.')
}

export const supabase = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
})

// Lightweight connectivity check used at startup.
// Fails soft: logs a warning so the health endpoint still works for smoke
// testing, but DB-backed routes will return 500. Set real credentials in
// .env and the warning clears automatically.
export const connectDB = async () => {
  const { error } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
  if (error) {
    console.warn('[db] Supabase not configured or unreachable — DB routes will fail until .env is set up.')
    return false
  }
  console.log('[db] Connected to Supabase')
  return true
}