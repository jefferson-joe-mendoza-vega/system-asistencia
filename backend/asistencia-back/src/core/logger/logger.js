// core/logger/logger.js
// Logger simple para Cloudflare Workers (usa console nativo)
// En Workers no existe acceso a filesystem, todo va a wrangler tail

export const logger = {
  info:  (...args) => console.log('[INFO]',  ...args),
  warn:  (...args) => console.warn('[WARN]', ...args),
  error: (...args) => console.error('[ERR]', ...args),
  debug: (...args) => {
    // Solo loguea en desarrollo
    if (typeof ENVIRONMENT !== 'undefined' && ENVIRONMENT === 'production') return
    console.log('[DEBUG]', ...args)
  }
}
