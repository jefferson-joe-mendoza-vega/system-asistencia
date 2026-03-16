// modules/horario/horario.controller.js
import { HorarioService } from './horario.service.js'
import { ok }             from '../../common/utils/response.js'

export class HorarioController {
  constructor(db) { this.svc = new HorarioService(db) }

  async obtenerPorEmpleado(request, { params }) {
    return ok(await this.svc.obtenerPorEmpleado(Number(params.empleado_id)))
  }

  async crear(request) {
    const body = await request.json()
    return ok(await this.svc.crear(body), 201)
  }

  async actualizar(request, { params }) {
    const body = await request.json()
    return ok(await this.svc.actualizar(Number(params.id), body))
  }

  async eliminar(request, { params }) {
    await this.svc.eliminar(Number(params.id))
    return ok({ message: 'Horario eliminado' })
  }
}
