// modules/horario/horario.routes.js
import { Router }            from 'itty-router'
import { HorarioController } from './horario.controller.js'

const r = Router({ base: '/api/horario' })
const ctrl = req => new HorarioController(req.supabase)

// ── Turnos ────────────────────────────────────────────────────────────────
r.get('/turnos',          req => ctrl(req).listarTurnos(req))
r.get('/turnos/:id',      (req, env, ctx, params) => ctrl(req).obtenerTurno(req, { params }))
r.post('/turnos',         req => ctrl(req).crearTurno(req))
r.put('/turnos/:id',      (req, env, ctx, params) => ctrl(req).actualizarTurno(req, { params }))
r.delete('/turnos/:id',   (req, env, ctx, params) => ctrl(req).eliminarTurno(req, { params }))

// Pausas de un turno
r.get('/turnos/:turno_id/pausas',   (req, env, ctx, params) => ctrl(req).pausasDeTurno(req, { params }))
r.post('/pausas',                   req => ctrl(req).crearPausa(req))
r.delete('/pausas/:id',             (req, env, ctx, params) => ctrl(req).eliminarPausa(req, { params }))

// ── Horarios de Empleado ──────────────────────────────────────────────────
r.get('/empleado/:empleado_id',     (req, env, ctx, params) => ctrl(req).horariosPorEmpleado(req, { params }))
r.get('/por-fecha',                 req => ctrl(req).horariosPorFecha(req))
r.post('/',                         req => ctrl(req).asignarHorario(req))
r.put('/:id',                       (req, env, ctx, params) => ctrl(req).actualizarHorario(req, { params }))
r.delete('/:id',                    (req, env, ctx, params) => ctrl(req).eliminarHorario(req, { params }))

export const horarioRoutes = r
