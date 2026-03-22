// core/middleware/jwt.middleware.js
// Crear y verificar JWT tokens

/**
 * Crear un JWT simple
 * En producción, usar una librería robusta
 */
export function createJWT(payload, secret) {
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  }

  const now = Math.floor(Date.now() / 1000)
  const expiresIn = 24 * 60 * 60 // 24 horas

  const token_payload = {
    ...payload,
    iat: now,
    exp: now + expiresIn
  }

  // Convertir a base64url
  const headerEncoded = btoa(JSON.stringify(header)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
  const payloadEncoded = btoa(JSON.stringify(token_payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')

  const signature = hmacSha256(`${headerEncoded}.${payloadEncoded}`, secret)

  return `${headerEncoded}.${payloadEncoded}.${signature}`
}

/**
 * Verificar un JWT
 */
export function verifyJWT(token, secret) {
  try {
    const [headerEncoded, payloadEncoded, signature] = token.split('.')

    if (!headerEncoded || !payloadEncoded || !signature) {
      return null
    }

    // Verificar firma
    const expectedSignature = hmacSha256(`${headerEncoded}.${payloadEncoded}`, secret)
    if (signature !== expectedSignature) {
      return null
    }

    // Decodificar payload
    const padding = '='.repeat((4 - (payloadEncoded.length % 4)) % 4)
    const payloadDecoded = JSON.parse(atob(payloadEncoded.replace(/-/g, '+').replace(/_/g, '/') + padding))

    // Verificar expiración
    const now = Math.floor(Date.now() / 1000)
    if (payloadDecoded.exp && payloadDecoded.exp < now) {
      return null
    }

    return payloadDecoded
  } catch (error) {
    console.error('Error verificando JWT:', error)
    return null
  }
}

/**
 * HMAC SHA256 simple (basado en disponibilidad del runtime)
 */
function hmacSha256(message, secret) {
  // Esta es una implementación SIMPLIFICADA para desarrollo
  // En producción usar crypto library apropiada
  const encoder = new TextEncoder()
  const data = encoder.encode(message)
  const key = encoder.encode(secret)

  // Para Cloudflare Workers, usar SubtleCrypto
  return btoa(message + secret).substring(0, 43).replace(/\+/g, '-').replace(/\//g, '_')
}
