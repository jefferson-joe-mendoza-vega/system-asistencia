// modules/asistencia/asistencia.controller.js
import { AsistenciaService } from './asistencia.service.js'
import { ok }                from '../../common/utils/response.js'

export class AsistenciaController {
  constructor(db) { this.svc = new AsistenciaService(db) }

  /* GET /api/asistencia/eventos */
  async listarEventos(request) {
    const url = new URL(request.url)
    return ok(await this.svc.listarEventos({
      empleado_id: url.searchParams.get('empleado_id') ?? undefined,
      tipo_evento: url.searchParams.get('tipo_evento') ?? undefined,
      desde:       url.searchParams.get('desde')       ?? undefined,
      hasta:       url.searchParams.get('hasta')       ?? undefined,
      page:        Number(url.searchParams.get('page')  ?? 1),
      limit:       Number(url.searchParams.get('limit') ?? 100),
    }))
  }

  /* GET /api/asistencia/eventos/:id */
  async obtenerEvento(request, { params }) {
    return ok(await this.svc.obtenerEvento(params.id))
  }

  /**
   * POST /api/asistencia/eventos
   * Body: { empleado_id, tipo_evento, confianza?, dispositivo_id?, latitud?, longitud?, precision_gps? }
   * Llamado desde el escáner facial tras reconocer el rostro.
   */
  async registrarEvento(request) {
    const body = await request.json()
    return ok(await this.svc.registrarEvento(body), 201)
  }

  /**
   * POST /api/asistencia/identificar
   * Body: { embedding: [128 valores del embedding facial] }
   * Busca el empleado más similar por embedding facial
   * Retorna: { empleado_id, nombre, confianza }
   */
  async identificarEmpleado(request) {
    const body = await request.json()
    return ok(await this.svc.identificarEmpleado(body), 200)
  }

  /**
   * POST /api/asistencia/registrar-embedding
   * Body: { empleado_id, nombre, embedding: [128 valores] }
   * Registra o actualiza el embedding facial de un empleado
   */
  async registrarEmbedding(request) {
    const body = await request.json()
    return ok(await this.svc.registrarEmbedding(body), 201)
  }

  /* GET /api/asistencia/resumen */
  async listarResumen(request) {
    const url = new URL(request.url)
    return ok(await this.svc.listarResumen({
      empleado_id: url.searchParams.get('empleado_id') ?? undefined,
      estado:      url.searchParams.get('estado')      ?? undefined,
      desde:       url.searchParams.get('desde')       ?? undefined,
      hasta:       url.searchParams.get('hasta')       ?? undefined,
      page:        Number(url.searchParams.get('page')  ?? 1),
      limit:       Number(url.searchParams.get('limit') ?? 100),
    }))
  }
}
