// modules/horario/horario.model.js

export const HorarioModel = {
  TABLE: 'horarios',

  /**
   * Columnas esperadas en la tabla:
   * - id           INTEGER PRIMARY KEY AUTOINCREMENT
   * - empleado_id  INTEGER NOT NULL (FK → empleados.id)
   * - dia_semana   TEXT NOT NULL ('lunes','martes','miercoles','jueves','viernes','sabado','domingo')
   * - hora_inicio  TEXT NOT NULL   (HH:MM)
   * - hora_fin     TEXT NOT NULL   (HH:MM)
   * - activo       INTEGER DEFAULT 1
   */
  DIAS: ['lunes','martes','miercoles','jueves','viernes','sabado','domingo'],

  validate(data) {
    const errors = []
    if (!data.empleado_id) errors.push('empleado_id es requerido')
    if (!data.dia_semana)  errors.push('dia_semana es requerido')
    if (!data.hora_inicio) errors.push('hora_inicio es requerida')
    if (!data.hora_fin)    errors.push('hora_fin es requerida')
    if (data.dia_semana && !this.DIAS.includes(data.dia_semana)) {
      errors.push(`dia_semana inválido. Valores: ${this.DIAS.join(', ')}`)
    }
    return { ok: errors.length === 0, errors }
  }
}
