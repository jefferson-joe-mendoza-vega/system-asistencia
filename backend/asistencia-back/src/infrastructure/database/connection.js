// infrastructure/database/connection.js
// Cliente de Supabase para Cloudflare Workers
// Las credenciales viven en env (wrangler secrets), nunca en el código.
import { createClient } from '@supabase/supabase-js'

/** @type {import('@supabase/supabase-js').SupabaseClient | null} */
let _client = null

/**
 * Retorna una instancia única del cliente Supabase.
 * Llámalo dentro del fetch handler pasándole el env del Worker.
 *
 * @param {object} env - Variables de entorno del Worker (wrangler)
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export function getSupabase(env) {
  if (_client) return _client
  _client = createClient(
    env.SUPABASE_URL,
    env.SUPABASE_SERVICE_KEY   // service_role key — solo se usa en el servidor
  )
  return _client
}
