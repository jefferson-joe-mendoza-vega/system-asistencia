// modules/empleados/empleados.repository.js
import { EmpleadoModel } from './empleados.model.js'

export class EmpleadosRepository {
  /** @param {import('@supabase/supabase-js').SupabaseClient} db */
  constructor(db) { this.db = db }

  async findAll({ page = 1, limit = 20, activo } = {}) {
    let query = this.db.from(EmpleadoModel.TABLE).select('*')
    if (activo !== undefined) query = query.eq('activo', activo)
    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)
    if (error) throw error
    return data
  }

  async findById(id) {
    const { data, error } = await this.db.from(EmpleadoModel.TABLE).select('*').eq('id', id).single()
    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  async findByEmail(email) {
    const { data } = await this.db.from(EmpleadoModel.TABLE).select('*').eq('email', email).maybeSingle()
    return data
  }

  async create(payload) {
    const { data, error } = await this.db.from(EmpleadoModel.TABLE).insert(payload).select().single()
    if (error) throw error
    return data
  }

  async update(id, payload) {
    const { data, error } = await this.db.from(EmpleadoModel.TABLE).update(payload).eq('id', id).select().single()
    if (error) throw error
    return data
  }

  async delete(id) {
    const { error } = await this.db.from(EmpleadoModel.TABLE).delete().eq('id', id)
    if (error) throw error
  }
}
