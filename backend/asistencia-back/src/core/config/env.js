// core/config/env.js
// Centraliza el acceso a variables de entorno del Worker (env binding)
// Uso: const config = getConfig(env)

export function getConfig(env) {
  return {
    db:          env.DB,              // D1 Database binding
    environment: env.ENVIRONMENT ?? 'development',
    appName:     env.APP_NAME    ?? 'AsistApp API',
  }
}
