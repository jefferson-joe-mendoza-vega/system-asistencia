// modules/asistencia/asistencia.routes.js
import { Router }               from 'itty-router'
import { AsistenciaController } from './asistencia.controller.js'

const r = Router({ base: '/api/asistencia' })

const ctrl = req => new AsistenciaController(req.supabase)

r.get('/',            req => ctrl(req).listar(req))
r.get('/:id',         (req, env, ctx, params) => ctrl(req).obtener(req, { params }))
r.post('/entrada',    req => ctrl(req).registrarEntrada(req))
r.post('/salida',     req => ctrl(req).registrarSalida(req))
r.get('/resumen/:id', (req, env, ctx, params) => ctrl(req).resumenMensual(req, { params }))

export const asistenciaRoutes = r
