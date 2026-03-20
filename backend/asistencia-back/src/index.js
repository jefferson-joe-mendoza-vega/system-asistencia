/**
 * index.js — Entrypoint del Worker
 * Request → index.js (fetch) → router → módulo → Response
 */
import { router } from './router.js'
import { getSupabase } from './infrastructure/database/connection.js'

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://asistencia.pages.dev',
  'https://asistencia-aqualive.web.app',
  'https://asistencia-aqualive.on-line-web.com',
]

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  }
}

function addCorsHeaders(response, cors) {
  const headers = new Headers(response.headers)
  Object.entries(cors).forEach(([k, v]) => headers.set(k, v))
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') ?? ''
    const cors = corsHeaders(origin)

    console.log(`[${request.method}] ${new URL(request.url).pathname} from ${origin}`)

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors })
    }

    try {
      request.supabase = getSupabase(env)
      const response = await router.fetch(request, env, ctx)
      console.log(`→ Response status: ${response.status}`)
      return addCorsHeaders(response, cors)
    } catch (error) {
      console.error('[Worker Error]', error?.message, error?.stack)
      return new Response(JSON.stringify({ ok: false, message: error?.message ?? 'Error interno del servidor' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...cors },
      })
    }
  }
}
