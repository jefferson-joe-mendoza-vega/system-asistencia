// modules/empleados/empleados.routes.js
import { Router }                    from 'itty-router'
import { EmpleadosController }       from './empleados.controller.js'
import DatosFacialesController       from '../datos_faciales/datos_faciales.controller.js'

const r = Router({ base: '/api/empleados' })

const ctrl = req => new EmpleadosController(req.supabase)
const datosFacialesCtrl = req => new DatosFacialesController(req.supabase)

// ── Datos Faciales ───────────────────────────────────────────────────────────
// ANTES: Rutas más específicas (más segmentos) primero
r.post('/:id/rostros',              req => datosFacialesCtrl(req).crearRostro(req))
r.get('/:id/rostros',               req => datosFacialesCtrl(req).obtenerRostros(req))
r.delete('/:id/rostros/:rostroId',  req => datosFacialesCtrl(req).eliminarRostro(req))

// ── Empleados ────────────────────────────────────────────────────────────────
// DESPUÉS: Rutas menos específicas
r.get('/',       req          => ctrl(req).listar(req))
r.post('/',      req          => ctrl(req).crear(req))
r.get('/:id',    (req, env, ctx, params) => ctrl(req).obtener(req, { params }))
r.put('/:id',    (req, env, ctx, params) => ctrl(req).actualizar(req, { params }))
r.delete('/:id', (req, env, ctx, params) => ctrl(req).eliminar(req, { params }))

export const empleadosRoutes = r
