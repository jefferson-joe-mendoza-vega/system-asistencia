// modules/reportes/reportes.service.js
import { AppError } from '../../core/errors/AppError.js'

export class ReportesService {
  constructor(db) { this.db = db }

  /** Eventos de asistencia filtrados por rango de fechas */
  async eventosPorRango(desde, hasta, empleado_id = null) {
    if (!desde || !hasta) throw new AppError('Parámetros desde y hasta son requeridos', 400)

    let q = this.db
      .from('eventos_asistencia')
      .select('*, empleados(nombre)')
      .gte('fecha_hora', desde).lte('fecha_hora', hasta)
      .order('fecha_hora', { ascending: false })

    if (empleado_id) q = q.eq('empleado_id', empleado_id)

    const { data, error } = await q
    if (error) throw error
    return data
  }

  /**
   * Resumen mensual agrupado por empleado.
   * Lee de resumen_asistencia (ya calculado) en lugar de calcular live.
   */
  async resumenMensual(desde, hasta) {
    if (!desde || !hasta) throw new AppError('Parámetros desde y hasta son requeridos', 400)

    const { data, error } = await this.db
      .from('resumen_asistencia')
      .select('*, empleados(nombre)')
      .gte('fecha', desde).lte('fecha', hasta)
      .order('empleado_id')

    if (error) throw error

    // Agrupa en JS por empleado
    const map = {}
    for (const r of data) {
      const k = r.empleado_id
      if (!map[k]) map[k] = {
        empleado_id: k,
        nombre: r.empleados?.nombre,
        total_horas: 0, total_tarde: 0, dias: 0,
        estados: {}
      }
      map[k].dias++
      map[k].total_horas += Number(r.horas_trabajadas ?? 0)
      map[k].total_tarde += Number(r.minutos_tarde    ?? 0)
      map[k].estados[r.estado] = (map[k].estados[r.estado] ?? 0) + 1
    }
    return Object.values(map)
  }
}
