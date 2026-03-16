// modules/horario/horario.model.js
// Refleja las tablas reales: turnos + horarios_empleado + pausas_turno

export const TurnoModel = {
  TABLE: 'turnos',
  /**
   * - id                  uuid
   * - nombre              varchar
   * - hora_inicio         time  (HH:MM:SS)
   * - hora_fin            time
   * - tolerancia_minutos  integer
   * - creado_en           timestamp
   */
  validate(data) {
    const errors = []
    if (!data.nombre)      errors.push('nombre es requerido')
    if (!data.hora_inicio) errors.push('hora_inicio es requerida')
    if (!data.hora_fin)    errors.push('hora_fin es requerida')
    return { ok: errors.length === 0, errors }
  }
}

export const HorarioEmpleadoModel = {
  TABLE: 'horarios_empleado',
  /**
   * - id           uuid
   * - empleado_id  uuid  FK → empleados.id
   * - turno_id     uuid  FK → turnos.id
   * - fecha        date
   * - estado       varchar ('programado' | 'completado' | 'ausente')
   */
  validate(data) {
    const errors = []
    if (!data.empleado_id) errors.push('empleado_id es requerido')
    if (!data.turno_id)    errors.push('turno_id es requerido')
    if (!data.fecha)       errors.push('fecha es requerida')
    return { ok: errors.length === 0, errors }
  }
}

export const PausaTurnoModel = {
  TABLE: 'pausas_turno',
  /**
   * - id           uuid
   * - turno_id     uuid  FK → turnos.id
   * - nombre       varchar
   * - hora_inicio  time
   * - hora_fin     time
   * - es_pagado    boolean
   */
  validate(data) {
    const errors = []
    if (!data.turno_id)    errors.push('turno_id es requerido')
    if (!data.nombre)      errors.push('nombre es requerido')
    if (!data.hora_inicio) errors.push('hora_inicio es requerida')
    if (!data.hora_fin)    errors.push('hora_fin es requerida')
    return { ok: errors.length === 0, errors }
  }
}
