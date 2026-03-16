// modules/asistencia/asistencia.repository.js
import { AsistenciaModel } from './asistencia.model.js'

export class AsistenciaRepository {
  constructor(db) { this.db = db }

  async findAll({ empleado_id, fecha, estado, limit = 50, page = 1 } = {}) {
    let query = this.db
      .from(AsistenciaModel.TABLE)
      .select('*, empleados(nombre, apellido)')
      .order('fecha', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    if (empleado_id) query = query.eq('empleado_id', empleado_id)
    if (fecha)       query = query.eq('fecha', fecha)
    if (estado)      query = query.eq('estado', estado)

    const { data, error } = await query
    if (error) throw error
    return data
  }

  async findById(id) {
    const { data, error } = await this.db.from(AsistenciaModel.TABLE).select('*').eq('id', id).single()
    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  async findByEmpleadoYFecha(empleado_id, fecha) {
    const { data } = await this.db
      .from(AsistenciaModel.TABLE).select('*')
      .eq('empleado_id', empleado_id).eq('fecha', fecha).maybeSingle()
    return data
  }

  async registrarEntrada(payload) {
    const { data, error } = await this.db.from(AsistenciaModel.TABLE).insert(payload).select().single()
    if (error) throw error
    return data
  }

  async registrarSalida(id, hora_salida) {
    const { data, error } = await this.db
      .from(AsistenciaModel.TABLE).update({ hora_salida }).eq('id', id).select().single()
    if (error) throw error
    return data
  }

  async update(id, payload) {
    const { data, error } = await this.db
      .from(AsistenciaModel.TABLE).update(payload).eq('id', id).select().single()
    if (error) throw error
    return data
  }

  async getResumenEmpleado(empleado_id, mes, anio) {
    // Filtramos por mes/año usando between en Supabase
    const desde = `${anio}-${String(mes).padStart(2,'0')}-01`
    const hasta  = `${anio}-${String(mes).padStart(2,'0')}-31`
    const { data, error } = await this.db
      .from(AsistenciaModel.TABLE).select('estado')
      .eq('empleado_id', empleado_id)
      .gte('fecha', desde).lte('fecha', hasta)
    if (error) throw error

    // Agrupamos en JS (Supabase no tiene GROUP BY directo en client)
    return data.reduce((acc, r) => {
      acc[r.estado] = (acc[r.estado] ?? 0) + 1
      return acc
    }, {})
  }
}
