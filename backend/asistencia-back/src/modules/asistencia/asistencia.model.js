// modules/asistencia/asistencia.model.js
// Refleja las tablas reales: eventos_asistencia + resumen_asistencia

export const EventoModel = {
  TABLE: 'eventos_asistencia',

  /**
   * Columnas reales:
   * - id             uuid   PRIMARY KEY
   * - empleado_id    uuid   FK → empleados.id
   * - tipo_evento    varchar ('entrada' | 'salida')
   * - fecha_hora     timestamp
   * - confianza      float   (porcentaje de confianza del reconocimiento facial 0-1)
   * - dispositivo_id varchar (ID único del dispositivo)
   * - creado_en      timestamp
   * - ip_publica     varchar (IP pública del usuario)
   * - latitud        float
   * - longitud       float
   * - precision_gps  float
   */
  TIPOS: ['entrada', 'salida'],

  validate(data) {
    const errors = []
    if (!data.empleado_id)  errors.push('empleado_id es requerido')
    if (!data.tipo_evento)  errors.push('tipo_evento es requerido')
    if (data.tipo_evento && !this.TIPOS.includes(data.tipo_evento)) {
      errors.push(`tipo_evento debe ser: ${this.TIPOS.join(' | ')}`)
    }
    return { ok: errors.length === 0, errors }
  }
}

export const ResumenModel = {
  TABLE: 'resumen_asistencia',

  /**
   * Columnas reales:
   * - id               uuid
   * - empleado_id      uuid   FK → empleados.id
   * - fecha            date
   * - horas_trabajadas numeric
   * - minutos_tarde    integer
   * - estado           varchar ('presente' | 'tarde' | 'ausente' | 'justificado')
   */
  ESTADOS: ['presente', 'tarde', 'ausente', 'justificado']
}
