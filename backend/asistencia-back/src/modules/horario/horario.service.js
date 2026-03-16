// modules/horario/horario.service.js
import { HorarioRepository } from './horario.repository.js'
import { HorarioModel }      from './horario.model.js'
import { AppError }          from '../../core/errors/AppError.js'

export class HorarioService {
  constructor(db) {
    this.repo = new HorarioRepository(db)
  }

  async obtenerPorEmpleado(empleado_id) {
    return this.repo.findByEmpleado(empleado_id)
  }

  async crear(data) {
    const { ok, errors } = HorarioModel.validate(data)
    if (!ok) throw new AppError(errors.join(', '), 400)
    return this.repo.create(data)
  }

  async actualizar(id, data) {
    const existe = await this.repo.findById(id)
    if (!existe) throw new AppError('Horario no encontrado', 404)
    return this.repo.update(id, data)
  }

  async eliminar(id) {
    const existe = await this.repo.findById(id)
    if (!existe) throw new AppError('Horario no encontrado', 404)
    return this.repo.delete(id)
  }
}
