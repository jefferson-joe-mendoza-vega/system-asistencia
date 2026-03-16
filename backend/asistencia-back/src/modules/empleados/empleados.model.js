// modules/empleados/empleados.model.js
// Representación de un Empleado en D1 (SQLite)

export const EmpleadoModel = {
  TABLE: 'empleados',

  /**
   * Columnas esperadas en la tabla:
   * - id          INTEGER PRIMARY KEY AUTOINCREMENT
   * - nombre      TEXT NOT NULL
   * - apellido    TEXT NOT NULL
   * - email       TEXT UNIQUE NOT NULL
   * - cargo       TEXT
   * - departamento TEXT
   * - activo      INTEGER DEFAULT 1  (1 = activo, 0 = inactivo)
   * - created_at  TEXT DEFAULT CURRENT_TIMESTAMP
   */
  columns: ['id', 'nombre', 'apellido', 'email', 'cargo', 'departamento', 'activo', 'created_at'],

  /**
   * Valida que el objeto tenga los campos mínimos requeridos.
   * @param {object} data
   * @returns {{ ok: boolean, errors: string[] }}
   */
  validate(data) {
    const errors = []
    if (!data.nombre)   errors.push('nombre es requerido')
    if (!data.apellido) errors.push('apellido es requerido')
    if (!data.email)    errors.push('email es requerido')
    return { ok: errors.length === 0, errors }
  }
}
