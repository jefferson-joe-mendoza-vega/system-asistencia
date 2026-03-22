// modules/auth/auth.routes.js
// Rutas de autenticación

import { Router } from 'itty-router'
import { login, validateToken, changeCredentials } from './auth.controller.js'

const authRoutes = Router()

/**
 * POST /api/auth/login
 * Body: { username, password }
 * Response: { ok, token, user }
 */
authRoutes.post('/api/auth/login', (req, env) => login(req, env))

/**
 * POST /api/auth/validate
 * Headers: Authorization: Bearer <token>
 * Response: { ok, user }
 */
authRoutes.post('/api/auth/validate', (req, env) => validateToken(req, env))

/**
 * POST /api/auth/change-credentials
 * Headers: Authorization: Bearer <token>
 * Body: { currentPassword, newUsername?, newPassword? }
 * Response: { ok, message }
 */
authRoutes.post('/api/auth/change-credentials', (req, env) => changeCredentials(req, env))

/**
 * GET /api/auth/health
 */
authRoutes.get('/api/auth/health', () => ({
  status: 200,
  body: { ok: true, module: 'auth', message: 'Módulo de autenticación funcionando' }
}))

export default {
  fetch: async (req, env) => {
    const res = await authRoutes.fetch(req, env)
    const { status, body } = res instanceof Response ? 
      { status: res.status, body: await res.json() } : 
      res

    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
