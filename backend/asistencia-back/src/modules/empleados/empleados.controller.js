// modules/empleados/empleados.controller.js
import { EmpleadosService } from './empleados.service.js'
import { ok, fail }         from '../../common/utils/response.js'

export class EmpleadosController {
  constructor(db) { this.svc = new EmpleadosService(db) }

  async listar(request) {
    const url    = new URL(request.url)
    const page   = Number(url.searchParams.get('page')  ?? 1)
    const limit  = Number(url.searchParams.get('limit') ?? 20)
    const activo = url.searchParams.get('activo')
    const data   = await this.svc.listar({ page, limit, activo: activo !== null ? activo === 'true' : undefined })
    return ok(data)
  }

  async obtener(request, { params }) {
    const data = await this.svc.obtener(Number(params.id))
    return ok(data)
  }

  async crear(request) {
    const body = await request.json()
    const data = await this.svc.crear(body)
    return ok(data, 201)
  }

  async actualizar(request, { params }) {
    const body = await request.json()
    const data = await this.svc.actualizar(Number(params.id), body)
    return ok(data)
  }

  async eliminar(request, { params }) {
    await this.svc.eliminar(Number(params.id))
    return ok({ message: 'Empleado eliminado' })
  }
}
