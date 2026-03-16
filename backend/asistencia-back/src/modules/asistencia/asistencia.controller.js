// modules/asistencia/asistencia.controller.js
import { AsistenciaService } from './asistencia.service.js'
import { ok }                from '../../common/utils/response.js'

export class AsistenciaController {
  constructor(db) { this.svc = new AsistenciaService(db) }

  async listar(request) {
    const url    = new URL(request.url)
    const filtros = {
      empleado_id: url.searchParams.get('empleado_id') ?? undefined,
      fecha:       url.searchParams.get('fecha')       ?? undefined,
      estado:      url.searchParams.get('estado')      ?? undefined,
      page:        Number(url.searchParams.get('page')  ?? 1),
      limit:       Number(url.searchParams.get('limit') ?? 50),
    }
    return ok(await this.svc.listar(filtros))
  }

  async obtener(request, { params }) {
    return ok(await this.svc.obtener(Number(params.id)))
  }

  async registrarEntrada(request) {
    const body = await request.json()
    return ok(await this.svc.registrarEntrada(body), 201)
  }

  async registrarSalida(request) {
    const { empleado_id } = await request.json()
    return ok(await this.svc.registrarSalida(Number(empleado_id)))
  }

  async resumenMensual(request, { params }) {
    const url  = new URL(request.url)
    const mes  = url.searchParams.get('mes')  ?? new Date().getMonth() + 1
    const anio = url.searchParams.get('anio') ?? new Date().getFullYear()
    return ok(await this.svc.resumenMensual(Number(params.id), mes, anio))
  }
}
