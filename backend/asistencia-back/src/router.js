/**
 * router.js — Mapa de URLs
 * Inyecta el cliente Supabase desde env → cada handler .
 */
import { Router }                  from 'itty-router'

import authRoutes                  from './modules/auth/index.js'
import { empleadosRoutes }         from './modules/empleados/index.js'
import { asistenciaRoutes }        from './modules/asistencia/index.js'
import { horarioRoutes }           from './modules/horario/index.js'
import { reportesRoutes }          from './modules/reportes/index.js'
import { ipsAutorizadasRoutes }    from './modules/ips_autorizadas/index.js'

export const router = Router()

// ── Autenticación ────────────────────────────────────────────────────────────
router.all('/api/auth',            (req, env) => authRoutes.fetch(req, env))
router.all('/api/auth/*',          (req, env) => authRoutes.fetch(req, env))

// ── Módulos ──────────────────────────────────────────────────────────────────
router.all('/api/empleados',           req => empleadosRoutes.fetch(req))
router.all('/api/empleados/*',         req => empleadosRoutes.fetch(req))
router.all('/api/asistencia',          req => asistenciaRoutes.fetch(req))
router.all('/api/asistencia/*',        req => asistenciaRoutes.fetch(req))
router.all('/api/horario',             req => horarioRoutes.fetch(req))
router.all('/api/horario/*',           req => horarioRoutes.fetch(req))
router.all('/api/reportes',            req => reportesRoutes.fetch(req))
router.all('/api/reportes/*',          req => reportesRoutes.fetch(req))
router.all('/api/ips-autorizadas',     req => ipsAutorizadasRoutes.fetch(req))
router.all('/api/ips-autorizadas/*',   req => ipsAutorizadasRoutes.fetch(req))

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
