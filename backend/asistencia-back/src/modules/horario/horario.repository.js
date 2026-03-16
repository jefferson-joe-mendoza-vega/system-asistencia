// modules/horario/horario.repository.js
import { TurnoModel, HorarioEmpleadoModel, PausaTurnoModel } from './horario.model.js'

export class HorarioRepository {
  constructor(db) { this.db = db }

  // ── TURNOS ────────────────────────────────────────────────────────────────

  async findAllTurnos() {
    const { data, error } = await this.db
      .from(TurnoModel.TABLE)
      .select('*, pausas_turno(*)')
      .order('hora_inicio')
    if (error) throw error
    return data
  }

  async findTurnoById(id) {
    const { data, error } = await this.db
      .from(TurnoModel.TABLE)
      .select('*, pausas_turno(*)')
      .eq('id', id).single()
    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  async createTurno(payload) {
    const { data, error } = await this.db
      .from(TurnoModel.TABLE).insert(payload).select().single()
    if (error) throw error
    return data
  }

  async updateTurno(id, payload) {
    const { data, error } = await this.db
      .from(TurnoModel.TABLE).update(payload).eq('id', id).select().single()
    if (error) throw error
    return data
  }

  async deleteTurno(id) {
    const { error } = await this.db.from(TurnoModel.TABLE).delete().eq('id', id)
    if (error) throw error
  }

  // ── HORARIOS EMPLEADO ─────────────────────────────────────────────────────

  /** Devuelve los horarios asignados a un empleado (con datos del turno incluidos) */
  async findHorariosByEmpleado(empleado_id) {
    const { data, error } = await this.db
      .from(HorarioEmpleadoModel.TABLE)
      .select('*, turnos(nombre, hora_inicio, hora_fin, tolerancia_minutos)')
      .eq('empleado_id', empleado_id)
      .order('fecha', { ascending: false })
    if (error) throw error
    return data
  }

  /** Devuelve todos los horarios de un rango de fechas */
  async findHorariosByFecha(desde, hasta) {
    const { data, error } = await this.db
      .from(HorarioEmpleadoModel.TABLE)
      .select('*, empleados(nombre), turnos(nombre, hora_inicio, hora_fin)')
      .gte('fecha', desde).lte('fecha', hasta)
      .order('fecha')
    if (error) throw error
    return data
  }

  async createHorarioEmpleado(payload) {
    const { data, error } = await this.db
      .from(HorarioEmpleadoModel.TABLE).insert(payload).select().single()
    if (error) throw error
    return data
  }

  async updateHorarioEmpleado(id, payload) {
    const { data, error } = await this.db
      .from(HorarioEmpleadoModel.TABLE).update(payload).eq('id', id).select().single()
    if (error) throw error
    return data
  }

  async deleteHorarioEmpleado(id) {
    const { error } = await this.db.from(HorarioEmpleadoModel.TABLE).delete().eq('id', id)
    if (error) throw error
  }

  // ── PAUSAS DE TURNO ───────────────────────────────────────────────────────

  async findPausasByTurno(turno_id) {
    const { data, error } = await this.db
      .from(PausaTurnoModel.TABLE).select('*').eq('turno_id', turno_id).order('hora_inicio')
    if (error) throw error
    return data
  }

  async createPausa(payload) {
    const { data, error } = await this.db
      .from(PausaTurnoModel.TABLE).insert(payload).select().single()
    if (error) throw error
    return data
  }

  async deletePausa(id) {
    const { error } = await this.db.from(PausaTurnoModel.TABLE).delete().eq('id', id)
    if (error) throw error
  }
}
