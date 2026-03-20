const DEFAULT_API_URL = 'https://asistencia-back.misystemsoft.workers.dev'

export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(/\/$/, '')
