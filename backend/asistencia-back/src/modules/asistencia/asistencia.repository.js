// modules/asistencia/asistencia.repository.js
import { EventoModel, ResumenModel } from './asistencia.model.js'

export class AsistenciaRepository {
  constructor(db) { this.db = db }

  // ── EVENTOS ────────────────────────────────────────────────────────────────

  async findEventos({ empleado_id, tipo_evento, desde, hasta, limit = 100, page = 1 } = {}) {
    let q = this.db
      .from(EventoModel.TABLE)
      .select('*, empleados(nombre)')
      .order('fecha_hora', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    if (empleado_id)  q = q.eq('empleado_id',  empleado_id)
    if (tipo_evento)  q = q.eq('tipo_evento',  tipo_evento)
    if (desde)        q = q.gte('fecha_hora',  desde)
    if (hasta)        q = q.lte('fecha_hora',  hasta)

    const { data, error } = await q
    if (error) throw error
    return data
  }

  async findEventoById(id) {
    const { data, error } = await this.db
      .from(EventoModel.TABLE).select('*').eq('id', id).single()
    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  /**
   * Registra un evento de entrada o salida.
   * Llamado desde el escáner facial con el resultado del reconocimiento.
   * Solo registra los campos que existen en la tabla.
   */
  async registrarEvento({ empleado_id, tipo_evento, confianza, dispositivo_id, ip_publica }) {
    // Generar UUID para el ID manualmente
    const id = this.generateUUID();
    
    const { data, error } = await this.db
      .from(EventoModel.TABLE)
      .insert({
        id,  // Incluir ID generado
        empleado_id,
        tipo_evento,
        fecha_hora:    new Date().toISOString(),
        confianza:     confianza ?? 0.85,  // Valor por defecto
        dispositivo_id: dispositivo_id ?? 'unknown_device',
        ip_publica:    ip_publica ?? null,
      })
      .select().single()
    
    if (error) {
      console.error('❌ Error registrando evento:', error)
      throw error
    }
    
    console.log('✅ Evento registrado exitosamente:', data.id)
    return data
  }

  // Generar UUID v4 en JavaScript
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Busca el empleado más similar usando pgvector
   * Llama a la función SQL: identificar_empleado(embedding, umbral)
   */
  async buscarEmpleadoPorEmbedding(embedding) {
    const { data, error } = await this.db.rpc('identificar_empleado', {
      embedding_input: embedding,
      umbral_minimo: 0.85  // Umbral de confianza
    })

    if (error) {
      console.error('❌ Error identificando empleado:', error)
      throw error
    }

    if (!data || data.length === 0) {
      return { empleado_id: null, nombre: null, confianza: 0, razon: 'Rostro no reconocido o confianza baja' }
    }

    const { empleado_id, nombre, confianza } = data[0]
    console.log(`✅ Empleado identificado: ${nombre} (confianza: ${(confianza * 100).toFixed(1)}%)`)
    return { empleado_id, nombre, confianza }
  }

  // ── RESUMEN ────────────────────────────────────────────────────────────────

  async findResumen({ empleado_id, desde, hasta, estado, limit = 100, page = 1 } = {}) {
    let q = this.db
      .from(ResumenModel.TABLE)
      .select('*, empleados(nombre)')
      .order('fecha', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    if (empleado_id) q = q.eq('empleado_id', empleado_id)
    if (estado)      q = q.eq('estado',      estado)
    if (desde)       q = q.gte('fecha',      desde)
    if (hasta)       q = q.lte('fecha',      hasta)

    const { data, error } = await q
    if (error) throw error
    return data
  }

  async findResumenByEmpleadoFecha(empleado_id, fecha) {
    const { data } = await this.db
      .from(ResumenModel.TABLE).select('*')
      .eq('empleado_id', empleado_id).eq('fecha', fecha).maybeSingle()
    return data
  }
}
