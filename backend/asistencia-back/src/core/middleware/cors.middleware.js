// core/middleware/cors.middleware.js
const ALLOWED_ORIGINS = [
  'http://localhost:5173',   // Vite dev
  'https://asistencia-aqualive.web.app', // Firebase Hosting producción
  'https://asistencia-aqualive.on-line-web.com' // Dominio personalizado
]

export function withCors(request) {
  const origin = request.headers.get('Origin') ?? ''
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]

  // Preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin':  allowed,
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age':       '86400',
      }
    })
  }

  // Adjunta el origen para que el handler lo lea si lo necesita
  request._allowedOrigin = allowed
}
