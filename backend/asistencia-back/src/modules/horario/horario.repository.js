// modules/horario/horario.repository.js
import { HorarioModel } from './horario.model.js'

export class HorarioRepository {
  constructor(db) { this.db = db }

  async findByEmpleado(empleado_id) {
    const { data, error } = await this.db
      .from(HorarioModel.TABLE).select('*')
      .eq('empleado_id', empleado_id).eq('activo', true)
      .order('dia_semana')
    if (error) throw error
    return data
  }

  async findById(id) {
    const { data, error } = await this.db.from(HorarioModel.TABLE).select('*').eq('id', id).single()
    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  async create(payload) {
    const { data, error } = await this.db.from(HorarioModel.TABLE).insert(payload).select().single()
    if (error) throw error
    return data
  }

  async update(id, payload) {
    const { data, error } = await this.db.from(HorarioModel.TABLE).update(payload).eq('id', id).select().single()
    if (error) throw error
    return data
  }

  async delete(id) {
    const { error } = await this.db.from(HorarioModel.TABLE).delete().eq('id', id)
    if (error) throw error
  }
}
