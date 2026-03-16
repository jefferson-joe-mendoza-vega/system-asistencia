// modules/empleados/empleados.service.js
import { EmpleadosRepository } from './empleados.repository.js'
import { EmpleadoModel }       from './empleados.model.js'
import { AppError }            from '../../core/errors/AppError.js'

export class EmpleadosService {
  constructor(db) {
    this.repo = new EmpleadosRepository(db)
  }

  async listar(query) {
    return this.repo.findAll(query)
  }

  async obtener(id) {
    const empleado = await this.repo.findById(id)
    if (!empleado) throw new AppError('Empleado no encontrado', 404)
    return empleado
  }

  async crear(data) {
    const { ok, errors } = EmpleadoModel.validate(data)
    if (!ok) throw new AppError(errors.join(', '), 400)

    const existe = await this.repo.findByEmail(data.email)
    if (existe) throw new AppError('Ya existe un empleado con ese email', 409)

    return this.repo.create(data)
  }

  async actualizar(id, data) {
    await this.obtener(id) // verifica que existe
    return this.repo.update(id, data)
  }

  async eliminar(id) {
    await this.obtener(id)
    return this.repo.delete(id)
  }
}
