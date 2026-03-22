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
   * Antes de registrar, valida que el tipo de evento sea diferente al último registrado.
   * Entrada → Salida → Entrada (ciclo válido)
   * @param {object} data - { empleado_id, tipo_evento, confianza, dispositivo_id, ip_publica }
   */
  async registrarEvento(data) {
    const { ok, errors } = EventoModel.validate(data)
    if (!ok) throw new AppError(errors.join(', '), 400)

    // Validar que no sea el mismo tipo de evento que el anterior
    const últimoEvento = await this.repo.obtenerÚltimoEvento(data.empleado_id)
    
    if (últimoEvento) {
      const tipoAnterior = últimoEvento.tipo_evento.toLowerCase()
      const tipoNuevo = data.tipo_evento.toLowerCase()
      
      if (tipoAnterior === tipoNuevo) {
        throw new AppError(
          `Ya registraste una ${tipoNuevo} recientemente. Necesitas registrar una ${tipoNuevo === 'entrada' ? 'salida' : 'entrada'} primero.`,
          400
        )
      }
    }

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
