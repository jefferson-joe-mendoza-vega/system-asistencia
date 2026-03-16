// modules/reportes/reportes.service.js
import { AppError } from '../../core/errors/AppError.js'

export class ReportesService {
  constructor(db) { this.db = db }

  async porRango(desde, hasta, empleado_id = null) {
    if (!desde || !hasta) throw new AppError('Parámetros desde y hasta son requeridos', 400)

    let query = this.db
      .from('asistencia')
      .select('*, empleados(nombre, apellido, cargo, departamento)')
      .gte('fecha', desde).lte('fecha', hasta)
      .order('fecha', { ascending: false })

    if (empleado_id) query = query.eq('empleado_id', empleado_id)

    const { data, error } = await query
    if (error) throw error
    return data
  }

  async resumenGeneral(mes, anio) {
    const desde = `${anio}-${String(mes).padStart(2,'0')}-01`
    const hasta  = `${anio}-${String(mes).padStart(2,'0')}-31`

    const { data, error } = await this.db
      .from('asistencia')
      .select('empleado_id, estado, empleados(nombre, apellido)')
      .gte('fecha', desde).lte('fecha', hasta)
    if (error) throw error

    // Agrupamos en JS por empleado
    const map = {}
    for (const row of data) {
      const key = row.empleado_id
      if (!map[key]) {
        map[key] = {
          empleado_id: key,
          nombre: row.empleados?.nombre,
          apellido: row.empleados?.apellido,
          presentes: 0, tardanzas: 0, ausencias: 0, justificados: 0, total_dias: 0
        }
      }
      map[key].total_dias++
      if (row.estado === 'presente')    map[key].presentes++
      if (row.estado === 'tarde')       map[key].tardanzas++
      if (row.estado === 'ausente')     map[key].ausencias++
      if (row.estado === 'justificado') map[key].justificados++
    }
    return Object.values(map).sort((a, b) => b.ausencias - a.ausencias)
  }
}
