// common/utils/pagination.js

/**
 * Parsea los parámetros de paginación de una URL
 * @param {URL} url
 * @returns {{ page: number, limit: number, offset: number }}
 */
export function parsePagination(url, defaultLimit = 20) {
  const page  = Math.max(1, Number(url.searchParams.get('page')  ?? 1))
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') ?? defaultLimit)))
  return { page, limit, offset: (page - 1) * limit }
}
