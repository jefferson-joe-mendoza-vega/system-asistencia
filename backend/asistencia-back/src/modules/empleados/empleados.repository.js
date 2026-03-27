// modules/empleados/empleados.repository.js
import { EmpleadoModel } from './empleados.model.js'

export class EmpleadosRepository {
  /** @param {import('@supabase/supabase-js').SupabaseClient} db */
  constructor(db) { this.db = db }

  async findAll({ page = 1, limit = 50, activo } = {}) {
    let q = this.db.from(EmpleadoModel.TABLE).select('*')
    if (activo !== undefined) q = q.eq('activo', activo)
    const { data, error } = await q
      .order('nombre', { ascending: true })
      .range((page - 1) * limit, page * limit - 1)
    console.log('[findAll] query params:', { page, limit, activo }, 'error:', error, 'data length:', data?.length)
    if (error) throw error
    return data
  }

  async findById(id) {
    const { data, error } = await this.db
      .from(EmpleadoModel.TABLE).select('*').eq('id', id).single()
    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  async create({ id, nombre, activo = true }) {
    const { data, error } = await this.db
      .from(EmpleadoModel.TABLE)
      .insert({ id, nombre, activo })
      .select().single()
    if (error) throw error
    return data
  }

  async update(id, payload) {
    // Solo permite actualizar nombre y activo (los campos que existen)
    const allowed = {}
    if (payload.nombre  !== undefined) allowed.nombre  = payload.nombre
    if (payload.activo  !== undefined) allowed.activo  = payload.activo
    const { data, error } = await this.db
      .from(EmpleadoModel.TABLE).update(allowed).eq('id', id).select().single()
    if (error) throw error
    return data
  }

  async delete(id) {
    // Delete related attendance records first (cascade delete manually)
    const { error: attendanceError } = await this.db
      .from('eventos_asistencia')
      .delete()
      .eq('empleado_id', id)
    
    if (attendanceError) throw attendanceError

    // Then delete the employee
    const { error } = await this.db.from(EmpleadoModel.TABLE).delete().eq('id', id)
    if (error) throw error
  }
}
