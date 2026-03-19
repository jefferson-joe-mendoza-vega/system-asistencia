// core/middleware/validation.middleware.js
// Middleware ligero para verificar que el body sea JSON válido
export async function withValidation(request, env, ctx, params, handler) {
  const ct = request.headers.get('Content-Type') ?? ''
  if (!ct.includes('application/json')) {
    return new Response(
      JSON.stringify({ ok: false, message: 'Content-Type debe ser application/json' }),
      { status: 415, headers: { 'Content-Type': 'application/json' } }
    )
  }
  try {
    // Parsea y re-adjunta para que los controllers puedan leerlo
    const body = await request.json()
    request._body = body
    request.json = async () => body
  } catch {
    return new Response(
      JSON.stringify({ ok: false, message: 'JSON inválido en el cuerpo de la solicitud' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    )
  }
  // Continúa al siguiente handler
  return handler(request, env, ctx, params)
}
