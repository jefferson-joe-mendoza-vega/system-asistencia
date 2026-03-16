// modules/reportes/reportes.routes.js
import { Router }             from 'itty-router'
import { ReportesController } from './reportes.controller.js'

const r = Router({ base: '/api/reportes' })

const ctrl = req => new ReportesController(req.supabase)

r.get('/rango',   req => ctrl(req).porRango(req))
r.get('/resumen', req => ctrl(req).resumenGeneral(req))

export const reportesRoutes = r
