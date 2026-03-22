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

  /**
   * Obtiene el último evento registrado del empleado (de hoy o más reciente)
   * @param {string} empleado_id - ID del empleado
   * @returns {object|null} Último evento o null si no hay
   */
  async obtenerÚltimoEvento(empleado_id) {
    const { data, error } = await this.db
      .from(EventoModel.TABLE)
      .select('*')
      .eq('empleado_id', empleado_id)
      .order('fecha_hora', { ascending: false })
      .limit(1)
      .single()
    
    if (error && error.code === 'PGRST116') {
      // No hay registros
      return null
    }
    if (error) throw error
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
   * Busca el empleado más similar por embedding facial
   * Calcula similitud de coseno en JavaScript
   */
  async buscarEmpleadoPorEmbedding(embedding) {
    // 1️⃣ Obtener todos los embeddings de empleados desde datos_faciales
    const { data: registros, error: fetchError } = await this.db
      .from('datos_faciales')
      .select('empleado_id, face_embedding')
    
    if (fetchError) {
      console.error('❌ Error obtener embeddings:', fetchError)
      throw fetchError
    }

    // Filtrar registros sin embedding (en lugar de hacerlo en BD)
    const registrosConEmbedding = (registros || []).filter(r => r.face_embedding !== null)

    if (registrosConEmbedding.length === 0) {
      return { empleado_id: null, nombre: null, confianza: 0, razon: 'No hay empleados registrados' }
    }

    // 2️⃣ Función para calcular similitud de coseno
    const cosineSimilarity = (a, b) => {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
        return 0
      }
      let dotProduct = 0, magA = 0, magB = 0
      for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i]
        magA += a[i] * a[i]
        magB += b[i] * b[i]
      }
      magA = Math.sqrt(magA)
      magB = Math.sqrt(magB)
      if (magA === 0 || magB === 0) return 0
      return dotProduct / (magA * magB)
    }

    // 3️⃣ Calcular similitud con cada embedding y encontrar el mejor
    let mejorEmpleadoId = null
    let mejorConfianza = -1
    const umbralMinimo = 0.7

    for (const reg of registrosConEmbedding) {
      let storedEmbedding = reg.face_embedding
      
      // Si es string (JSON), parsear
      if (typeof storedEmbedding === 'string') {
        try {
          storedEmbedding = JSON.parse(storedEmbedding)
        } catch (e) {
          console.warn(`⚠️ No se pudo parsear embedding de ${reg.empleado_id}`)
          continue
        }
      }

      // Si es array, calcular similitud
      if (Array.isArray(storedEmbedding) && storedEmbedding.length === 128) {
        const similitud = cosineSimilarity(embedding, storedEmbedding)
        
        if (similitud > mejorConfianza) {
          mejorConfianza = similitud
          mejorEmpleadoId = reg.empleado_id
        }
      }
    }

    // 4️⃣ Si no encontramos coincidencia, retornar error
    if (!mejorEmpleadoId || mejorConfianza < umbralMinimo) {
      return { 
        empleado_id: null, 
        nombre: null, 
        confianza: mejorConfianza, 
        razon: `Confianza insuficiente: ${(Math.max(0, mejorConfianza) * 100).toFixed(1)}%` 
      }
    }

    // 5️⃣ Obtener datos del empleado
    const { data: emp, error: empError } = await this.db
      .from('empleados')
      .select('id, nombre')
      .eq('id', mejorEmpleadoId)
      .single()
    
    if (empError || !emp) {
      return { 
        empleado_id: mejorEmpleadoId, 
        nombre: 'Desconocido', 
        confianza: mejorConfianza 
      }
    }

    console.log(`✅ Empleado identificado: ${emp.nombre} (similitud: ${(mejorConfianza * 100).toFixed(1)}%)`)
    return { 
      empleado_id: emp.id, 
      nombre: emp.nombre, 
      confianza: mejorConfianza 
    }
  }

  // ── RESUMEN ────────────────────────────────────────────────────────────────

  /**
   * Registra o actualiza el embedding de un empleado en datos_faciales
   */
  async registrarOActualizarEmbedding(empleado_id, nombre, embedding) {
    // 1️⃣ Verificar que el empleado existe
    const { data: emp, error: empError } = await this.db
      .from('empleados')
      .select('id, nombre')
      .eq('id', empleado_id)
      .single()
    
    if (empError || !emp) {
      throw new Error(`Empleado ${empleado_id} no existe`)
    }

    // 2️⃣ Insertar o actualizar en datos_faciales
    const { data, error } = await this.db
      .from('datos_faciales')
      .upsert({ 
        empleado_id, 
        face_embedding: embedding,
        face_image: null // Opcional: guardar URL de imagen si es necesario
      }, { onConflict: 'empleado_id' })
      .select()
      .single()
    
    if (error) {
      console.error('❌ Error registrando embedding:', error)
      throw error
    }
    
    console.log(`✅ Embedding registrado para ${emp.nombre}`)
    return data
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
