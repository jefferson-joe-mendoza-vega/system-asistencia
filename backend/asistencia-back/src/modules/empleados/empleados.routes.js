// modules/empleados/empleados.routes.js
import { Router }              from 'itty-router'
import { EmpleadosController } from './empleados.controller.js'
import { withValidation }      from '../../core/middleware/validation.middleware.js'

const r = Router({ base: '/api/empleados' })

const ctrl = req => new EmpleadosController(req.supabase)

r.get('/',       req          => ctrl(req).listar(req))
r.get('/:id',    (req, env, ctx, params) => ctrl(req).obtener(req, { params }))
r.post('/',      withValidation, req => ctrl(req).crear(req))
r.put('/:id',    withValidation, (req, env, ctx, params) => ctrl(req).actualizar(req, { params }))
r.delete('/:id', (req, env, ctx, params) => ctrl(req).eliminar(req, { params }))

export const empleadosRoutes = r
