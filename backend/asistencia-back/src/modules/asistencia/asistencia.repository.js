// modules/asistencia/asistencia.repository.js
import { EventoModel, ResumenModel } from './asistencia.model.js'

export class AsistenciaRepository {
  constructor(db) { this.db = db }

  // ── EVENTOS ────────────────────────────────────────────────────────────────

  async findEventos({ empleado_id, tipo_evento, desde, hasta, limit = 100, page = 1 } = {}) {
    let q = this.db
      .from(EventoModel.TABLE)
      .select('*, empleados(nombre)')
      .order('fecha_hora', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    if (empleado_id)  q = q.eq('empleado_id',  empleado_id)
    if (tipo_evento)  q = q.eq('tipo_evento',  tipo_evento)
    if (desde)        q = q.gte('fecha_hora',  desde)
    if (hasta)        q = q.lte('fecha_hora',  hasta)

    const { data, error } = await q
    if (error) throw error
    return data
  }

  async findEventoById(id) {
    const { data, error } = await this.db
      .from(EventoModel.TABLE).select('*').eq('id', id).single()
    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  /**
   * Registra un evento de entrada o salida.
   * Llamado desde el escáner facial con el resultado del reconocimiento.
   */
  async registrarEvento({ empleado_id, tipo_evento, confianza, dispositivo_id, latitud, longitud, precision_gps }) {
    const { data, error } = await this.db
      .from(EventoModel.TABLE)
      .insert({
        empleado_id,
        tipo_evento,
        fecha_hora:    new Date().toISOString(),
        confianza:     confianza     ?? null,
        dispositivo_id: dispositivo_id ?? 'worker_device',
        latitud:       latitud       ?? null,
        longitud:      longitud      ?? null,
        precision_gps: precision_gps ?? null,
      })
      .select().single()
    if (error) throw error
    return data
  }

  // ── RESUMEN ────────────────────────────────────────────────────────────────

  async findResumen({ empleado_id, desde, hasta, estado, limit = 100, page = 1 } = {}) {
    let q = this.db
      .from(ResumenModel.TABLE)
      .select('*, empleados(nombre)')
      .order('fecha', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    if (empleado_id) q = q.eq('empleado_id', empleado_id)
    if (estado)      q = q.eq('estado',      estado)
    if (desde)       q = q.gte('fecha',      desde)
    if (hasta)       q = q.lte('fecha',      hasta)

    const { data, error } = await q
    if (error) throw error
    return data
  }

  async findResumenByEmpleadoFecha(empleado_id, fecha) {
    const { data } = await this.db
      .from(ResumenModel.TABLE).select('*')
      .eq('empleado_id', empleado_id).eq('fecha', fecha).maybeSingle()
    return data
  }
}
