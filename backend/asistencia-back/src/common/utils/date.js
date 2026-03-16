// common/utils/date.js
// Utilidades de fecha para Cloudflare Workers (sin dependencias externas)

/** Retorna fecha en formato YYYY-MM-DD */
export function formatDate(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

/** Retorna hora en formato HH:MM:SS */
export function formatTime(date = new Date()) {
  return date.toISOString().slice(11, 19)
}

/** Retorna { mes, anio } del Date actual */
export function mesAnioActual() {
  const now = new Date()
  return { mes: now.getMonth() + 1, anio: now.getFullYear() }
}
