// Lee desde .env - NO hardcodear aquí
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

if (!API_BASE_URL) {
  console.warn('⚠️ VITE_API_URL no configurada en .env')
}
