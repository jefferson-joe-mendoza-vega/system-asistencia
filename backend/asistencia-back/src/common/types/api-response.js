// common/types/api-response.js
/**
 * Documentación del formato de respuesta estándar de la API
 * (En JS puro usamos JSDoc en lugar de TypeScript)
 *
 * @typedef {Object} ApiResponse
 * @property {boolean} ok      - true si la petición fue exitosa
 * @property {any}     data    - Datos de la respuesta (solo si ok=true)
 * @property {string}  message - Mensaje de error (solo si ok=false)
 */

// Ejemplo de uso en controladores:
// return ok(data)  → { ok: true, data: [...] }
// return fail(msg) → { ok: false, message: "..." }
