// modules/horario/horario.routes.js
import { Router }            from 'itty-router'
import { HorarioController } from './horario.controller.js'

const r = Router({ base: '/api/horario' })

const ctrl = req => new HorarioController(req.supabase)

r.get('/empleado/:empleado_id', (req, env, ctx, params) => ctrl(req).obtenerPorEmpleado(req, { params }))
r.post('/',                     req => ctrl(req).crear(req))
r.put('/:id',                   (req, env, ctx, params) => ctrl(req).actualizar(req, { params }))
r.delete('/:id',                (req, env, ctx, params) => ctrl(req).eliminar(req, { params }))

export const horarioRoutes = r
