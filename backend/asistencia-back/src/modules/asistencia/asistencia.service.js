// modules/asistencia/asistencia.service.js
import { AsistenciaRepository } from './asistencia.repository.js'
import { EventoModel }           from './asistencia.model.js'
import { AppError }              from '../../core/errors/AppError.js'

export class AsistenciaService {
  constructor(db) {
    this.repo = new AsistenciaRepository(db)
  }

  // ── Eventos ───────────────────────────────────────────────────────────────

  async listarEventos(filtros) {
    return this.repo.findEventos(filtros)
  }

  async obtenerEvento(id) {
    const ev = await this.repo.findEventoById(id)
    if (!ev) throw new AppError('Evento de asistencia no encontrado', 404)
    return ev
  }

  /**
   * Registra un evento de entrada o salida.
   * Llamado desde el módulo del escáner facial tras reconocer al empleado.
   * @param {object} data
   */
  async registrarEvento(data) {
    const { ok, errors } = EventoModel.validate(data)
    if (!ok) throw new AppError(errors.join(', '), 400)
    return this.repo.registrarEvento(data)
  }

  /**
   * Identifica un empleado por su embedding facial
   * @param {object} data - { embedding: [...] }
   */
  async identificarEmpleado(data) {
    if (!data.embedding || !Array.isArray(data.embedding) || data.embedding.length !== 128) {
      throw new AppError('Embedding inválido: debe ser un array de 128 valores', 400)
    }
    return this.repo.buscarEmpleadoPorEmbedding(data.embedding)
  }

  /**
   * Registra o actualiza el embedding de un empleado
   * @param {object} data - { empleado_id, nombre, embedding: [...] }
   */
  async registrarEmbedding(data) {
    const { empleado_id, nombre, embedding } = data
    if (!empleado_id || !nombre || !Array.isArray(embedding) || embedding.length !== 128) {
      throw new AppError('Datos inválidos: empleado_id, nombre y embedding (128 valores) requeridos', 400)
    }
    return this.repo.registrarOActualizarEmbedding(empleado_id, nombre, embedding)
  }

  // ── Resumen ───────────────────────────────────────────────────────────────

  /**
   * Devuelve el resumen diario de asistencia.
   * Esta tabla la puede poblar una Supabase Edge Function o el propio worker.
   */
  async listarResumen(filtros) {
    return this.repo.findResumen(filtros)
  }
}
