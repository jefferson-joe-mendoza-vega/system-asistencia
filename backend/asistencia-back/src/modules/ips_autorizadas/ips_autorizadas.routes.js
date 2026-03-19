/**
 * Routes IPs Autorizadas
 * Definición de endpoints
 */

import { Router } from 'itty-router'
import { IPsAutorizadasController } from './ips_autorizadas.controller.js'

const r = Router({ base: '/api/ips-autorizadas' })

const ctrl = req => new IPsAutorizadasController(req.supabase)

// GET /api/ips-autorizadas - Obtener todas las IPs
r.get('/', req => ctrl(req).obtenerTodas(req))

// POST /api/ips-autorizadas - Crear nueva IP
r.post('/', req => ctrl(req).crear(req))

// GET /api/ips-autorizadas/:id - Obtener IP por ID
r.get('/:id', req => ctrl(req).obtenerPorId(req))

// PUT /api/ips-autorizadas/:id - Actualizar IP
r.put('/:id', req => ctrl(req).actualizar(req))

// DELETE /api/ips-autorizadas/:id - Eliminar IP
r.delete('/:id', req => ctrl(req).eliminar(req))

export const ipsAutorizadasRoutes = r

