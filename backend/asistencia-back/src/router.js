/**
 * router.js — Mapa de URLs
 * Inyecta el cliente Supabase desde env → cada handler .
 */
import { Router }            from 'itty-router'
import { withCors }          from './core/middleware/cors.middleware.js'
import { withError }         from './core/middleware/error.middleware.js'
import { getSupabase }       from './infrastructure/database/connection.js'

import { empleadosRoutes }   from './modules/empleados/index.js'
import { asistenciaRoutes }  from './modules/asistencia/index.js'
import { horarioRoutes }     from './modules/horario/index.js'
import { reportesRoutes }    from './modules/reportes/index.js'

export const router = Router()

// ── Middleware global: CORS ──────────────────────────────────────────────────
router.all('*', withCors)

// ── Inyectar supabase en el request para que los handlers lo lean ────────────
router.all('*', (request, env) => {
  request.supabase = getSupabase(env)
})

// ── Módulos ──────────────────────────────────────────────────────────────────
router.all('/api/empleados/*',  empleadosRoutes.handle)
router.all('/api/asistencia/*', asistenciaRoutes.handle)
router.all('/api/horario/*',    horarioRoutes.handle)
router.all('/api/reportes/*',   reportesRoutes.handle)

// ── Health check ─────────────────────────────────────────────────────────────
router.get('/api/health', () =>
  new Response(JSON.stringify({ ok: true, ts: new Date().toISOString() }), {
    headers: { 'Content-Type': 'application/json' }
  })
)

// ── 404 fallback ─────────────────────────────────────────────────────────────
router.all('*', () =>
  new Response(JSON.stringify({ ok: false, message: 'Ruta no encontrada' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' }
  })
)

router.all('*', withError)
