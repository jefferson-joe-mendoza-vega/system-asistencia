// modules/auth/auth.model.js
// Modelo para validación de usuarios

export const AuthModel = {
  TABLE: 'usuarios',

  /**
   * Columnas reales:
   * - id         uuid  PRIMARY KEY
   * - username   varchar NOT NULL UNIQUE
   * - password   varchar NOT NULL
   * - email      varchar
   * - rol        varchar DEFAULT 'admin'
   * - activo     boolean DEFAULT true
   * - creado_en  timestamp DEFAULT now()
   */
  
  validateLogin(data) {
    const errors = []
    if (!data.username || data.username.trim() === '') errors.push('username es requerido')
    if (!data.password || data.password.trim() === '') errors.push('password es requerido')
    return { ok: errors.length === 0, errors }
  },

  validateSignup(data) {
    const errors = []
    if (!data.username || data.username.trim() === '') errors.push('username es requerido')
    if (!data.password || data.password.trim() === '') errors.push('password es requerido')
    if (data.username && data.username.length < 3) errors.push('username debe tener al menos 3 caracteres')
    if (data.password && data.password.length < 6) errors.push('password debe tener al menos 6 caracteres')
    return { ok: errors.length === 0, errors }
  }
}
