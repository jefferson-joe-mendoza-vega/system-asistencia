// modules/asistencia/asistencia.routes.js
import { Router }               from 'itty-router'
import { AsistenciaController } from './asistencia.controller.js'

const r = Router({ base: '/api/asistencia' })
const ctrl = req => new AsistenciaController(req.supabase)

// Eventos (tabla eventos_asistencia)
r.get('/eventos',    req => ctrl(req).listarEventos(req))
r.get('/eventos/:id',(req, env, ctx, params) => ctrl(req).obtenerEvento(req, { params }))
r.post('/eventos',   req => ctrl(req).registrarEvento(req))

// Identificación facial (NEW)
r.post('/identificar', req => ctrl(req).identificarEmpleado(req))
r.post('/registrar-embedding', req => ctrl(req).registrarEmbedding(req))

// Resumen diario (tabla resumen_asistencia)
r.get('/resumen',    req => ctrl(req).listarResumen(req))

export const asistenciaRoutes = r
