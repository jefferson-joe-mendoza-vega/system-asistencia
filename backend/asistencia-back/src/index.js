/**
 * index.js — Entrypoint del Worker
 * Request → index.js (fetch) → router → módulo → Response
 */
import { router } from './router.js'

export default {
  async fetch(request, env, ctx) {
    return router.handle(request, env, ctx)
  }
}
