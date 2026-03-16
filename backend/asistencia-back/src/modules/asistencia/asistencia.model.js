// modules/asistencia/asistencia.model.js
// Representación de un registro de Asistencia en D1

export const AsistenciaModel = {
  TABLE: 'asistencia',

  /**
   * Columnas esperadas en la tabla:
   * - id              INTEGER PRIMARY KEY AUTOINCREMENT
   * - empleado_id     INTEGER NOT NULL (FK → empleados.id)
   * - fecha           TEXT NOT NULL (ISO 8601: YYYY-MM-DD)
   * - hora_entrada    TEXT           (HH:MM:SS)
   * - hora_salida     TEXT
   * - estado          TEXT DEFAULT 'presente' ('presente','tarde','ausente','justificado')
   * - nota            TEXT
   * - lat_entrada     REAL
   * - lng_entrada     REAL
   * - created_at      TEXT DEFAULT CURRENT_TIMESTAMP
   */
  columns: ['id', 'empleado_id', 'fecha', 'hora_entrada', 'hora_salida', 'estado', 'nota', 'lat_entrada', 'lng_entrada', 'created_at'],

  ESTADOS: ['presente', 'tarde', 'ausente', 'justificado'],

  validate(data) {
    const errors = []
    if (!data.empleado_id) errors.push('empleado_id es requerido')
    if (!data.fecha)       errors.push('fecha es requerida')
    if (data.estado && !this.ESTADOS.includes(data.estado)) {
      errors.push(`estado inválido. Valores permitidos: ${this.ESTADOS.join(', ')}`)
    }
    return { ok: errors.length === 0, errors }
  }
}
