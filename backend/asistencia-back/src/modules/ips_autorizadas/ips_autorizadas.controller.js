/**
 * Controller IPs Autorizadas
 * Manejadores de solicitudes HTTP
 */

import { ok, fail } from '../../common/utils/response.js'
import { IPsAutorizadasService } from './ips_autorizadas.service.js'
import { HTTP } from '../../common/constants/http-status.js'

export class IPsAutorizadasController {
  constructor(db) { this.svc = new IPsAutorizadasService(db) }

  async obtenerTodas(request) {
    try {
      const ips = await this.svc.obtenerTodas()
      return ok(ips, HTTP.OK)
    } catch (err) {
      console.error('Error en obtenerTodas:', err)
      return fail(err.message || 'Error al obtener las IPs', HTTP.SERVER_ERR)
    }
  }

  async obtenerPorId(request) {
    try {
      const url = new URL(request.url)
      const pathSegments = url.pathname.split('/').filter(Boolean)
      const id = pathSegments[2] // /api/ips-autorizadas/:id

      const ip = await this.svc.obtenerPorId(id)
      if (!ip) return fail('IP no encontrada', HTTP.NOT_FOUND)
      return ok(ip)
    } catch (err) {
      console.error('Error en obtenerPorId:', err)
      return fail(err.message, err.statusCode || HTTP.SERVER_ERR)
    }
  }

  async crear(request) {
    try {
      const body = await request.json()
      const { ip, nombre } = body

      const nuevaIP = await this.svc.crear(ip, nombre)
      return ok(nuevaIP, HTTP.CREATED)
    } catch (err) {
      console.error('Error en crear:', err)
      return fail(err.message, err.statusCode || HTTP.BAD_REQ)
    }
  }

  async actualizar(request) {
    try {
      const url = new URL(request.url)
      const pathSegments = url.pathname.split('/').filter(Boolean)
      const id = pathSegments[2] // /api/ips-autorizadas/:id

      const body = await request.json()
      const ipActualizada = await this.svc.actualizar(id, body)
      return ok(ipActualizada)
    } catch (err) {
      console.error('Error en actualizar:', err)
      return fail(err.message, err.statusCode || HTTP.BAD_REQ)
    }
  }

  async eliminar(request) {
    try {
      const url = new URL(request.url)
      const pathSegments = url.pathname.split('/').filter(Boolean)
      const id = pathSegments[2] // /api/ips-autorizadas/:id

      const ipEliminada = await this.svc.eliminar(id)
      return ok(ipEliminada)
    } catch (err) {
      console.error('Error en eliminar:', err)
      return fail(err.message, err.statusCode || HTTP.SERVER_ERR)
    }
  }
}
