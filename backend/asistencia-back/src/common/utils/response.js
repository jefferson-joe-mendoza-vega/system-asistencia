// common/utils/response.js
// Helpers para construir respuestas JSON consistentes

const JSON_HEADERS = { 'Content-Type': 'application/json' }

/**
 * Respuesta exitosa
 * @param {any}    data
 * @param {number} status
 */
export function ok(data, status = 200) {
  return new Response(JSON.stringify({ ok: true, data }), { status, headers: JSON_HEADERS })
}

/**
 * Respuesta de error
 * @param {string} message
 * @param {number} status
 */
export function fail(message, status = 400) {
  return new Response(JSON.stringify({ ok: false, message }), { status, headers: JSON_HEADERS })
}
