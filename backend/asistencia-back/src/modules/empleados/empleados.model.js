// modules/empleados/empleados.model.js
// Refleja la tabla real de Supabase

export const EmpleadoModel = {
  TABLE: 'empleados',

  /**
   * Columnas reales:
   * - id         uuid  PRIMARY KEY (generado por Supabase)
   * - nombre     varchar NOT NULL
   * - activo     boolean DEFAULT true
   * - creado_en  timestamp DEFAULT now()
   */
  validate(data) {
    const errors = []
    if (!data.nombre || data.nombre.trim() === '') errors.push('nombre es requerido')
    return { ok: errors.length === 0, errors }
  }
}
