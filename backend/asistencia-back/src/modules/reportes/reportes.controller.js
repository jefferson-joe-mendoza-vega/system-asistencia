// modules/reportes/reportes.controller.js
import { ReportesService } from './reportes.service.js'
import { ok }              from '../../common/utils/response.js'

export class ReportesController {
  constructor(db) { this.svc = new ReportesService(db) }

  async porRango(request) {
    const url  = new URL(request.url)
    const data = await this.svc.porRango(
      url.searchParams.get('desde'),
      url.searchParams.get('hasta'),
      url.searchParams.get('empleado_id') ?? null
    )
    return ok(data)
  }

  async resumenGeneral(request) {
    const url  = new URL(request.url)
    const mes  = url.searchParams.get('mes')  ?? new Date().getMonth() + 1
    const anio = url.searchParams.get('anio') ?? new Date().getFullYear()
    return ok(await this.svc.resumenGeneral(mes, anio))
  }
}
