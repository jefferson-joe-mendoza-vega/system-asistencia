// core/middleware/error.middleware.js
import { AppError } from '../errors/AppError.js'
import { fail }     from '../../common/utils/response.js'

export async function withError(request, env, ctx, error) {
  if (!error) return

  if (error instanceof AppError) {
    return fail(error.message, error.statusCode)
  }

  console.error('[Worker Error]', error)
  return fail('Error interno del servidor', 500)
}
