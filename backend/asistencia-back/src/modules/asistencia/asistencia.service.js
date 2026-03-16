// modules/asistencia/asistencia.service.js
import { AsistenciaRepository } from './asistencia.repository.js'
import { AsistenciaModel }      from './asistencia.model.js'
import { AppError }             from '../../core/errors/AppError.js'
import { formatDate, formatTime } from '../../common/utils/date.js'

export class AsistenciaService {
  constructor(db) {
    this.repo = new AsistenciaRepository(db)
  }

  async listar(filtros) {
    return this.repo.findAll(filtros)
  }

  async obtener(id) {
    const registro = await this.repo.findById(id)
    if (!registro) throw new AppError('Registro de asistencia no encontrado', 404)
    return registro
  }

  /** Registrar entrada — llamado desde el módulo de escáner facial */
  async registrarEntrada(data) {
    const { ok, errors } = AsistenciaModel.validate(data)
    if (!ok) throw new AppError(errors.join(', '), 400)

    const hoy = formatDate(new Date())
    const existente = await this.repo.findByEmpleadoYFecha(data.empleado_id, data.fecha ?? hoy)
    if (existente?.hora_entrada) throw new AppError('Ya se registró entrada para hoy', 409)

    return this.repo.registrarEntrada({
      ...data,
      fecha:        data.fecha       ?? hoy,
      hora_entrada: data.hora_entrada ?? formatTime(new Date())
    })
  }

  /** Registrar salida */
  async registrarSalida(empleado_id) {
    const hoy     = formatDate(new Date())
    const registro = await this.repo.findByEmpleadoYFecha(empleado_id, hoy)
    if (!registro) throw new AppError('No hay entrada registrada para hoy', 404)
    if (registro.hora_salida) throw new AppError('Ya se registró la salida de hoy', 409)
    return this.repo.registrarSalida(registro.id, formatTime(new Date()))
  }

  async resumenMensual(empleado_id, mes, anio) {
    return this.repo.getResumenEmpleado(empleado_id, mes, anio)
  }
}
