// modules/horario/horario.service.js
import { HorarioRepository }                    from './horario.repository.js'
import { TurnoModel, HorarioEmpleadoModel, PausaTurnoModel } from './horario.model.js'
import { AppError }                             from '../../core/errors/AppError.js'

export class HorarioService {
  constructor(db) { this.repo = new HorarioRepository(db) }

  // ── Turnos ────────────────────────────────────────────────────────────────
  async listarTurnos() { return this.repo.findAllTurnos() }

  async obtenerTurno(id) {
    const t = await this.repo.findTurnoById(id)
    if (!t) throw new AppError('Turno no encontrado', 404)
    return t
  }

  async crearTurno(data) {
    const { ok, errors } = TurnoModel.validate(data)
    if (!ok) throw new AppError(errors.join(', '), 400)
    return this.repo.createTurno(data)
  }

  async actualizarTurno(id, data) {
    await this.obtenerTurno(id)
    return this.repo.updateTurno(id, data)
  }

  async eliminarTurno(id) {
    await this.obtenerTurno(id)
    return this.repo.deleteTurno(id)
  }

  // ── Horarios de Empleado ──────────────────────────────────────────────────
  async horariosPorEmpleado(empleado_id) {
    return this.repo.findHorariosByEmpleado(empleado_id)
  }

  async horariosPorFecha(desde, hasta) {
    if (!desde || !hasta) throw new AppError('Parámetros desde y hasta son requeridos', 400)
    return this.repo.findHorariosByFecha(desde, hasta)
  }

  async asignarHorario(data) {
    const { ok, errors } = HorarioEmpleadoModel.validate(data)
    if (!ok) throw new AppError(errors.join(', '), 400)
    return this.repo.createHorarioEmpleado(data)
  }

  async actualizarHorario(id, data) {
    return this.repo.updateHorarioEmpleado(id, data)
  }

  async eliminarHorario(id) {
    return this.repo.deleteHorarioEmpleado(id)
  }

  // ── Pausas ────────────────────────────────────────────────────────────────
  async pausasDeTurno(turno_id) { return this.repo.findPausasByTurno(turno_id) }

  async crearPausa(data) {
    const { ok, errors } = PausaTurnoModel.validate(data)
    if (!ok) throw new AppError(errors.join(', '), 400)
    return this.repo.createPausa(data)
  }

  async eliminarPausa(id) { return this.repo.deletePausa(id) }
}
