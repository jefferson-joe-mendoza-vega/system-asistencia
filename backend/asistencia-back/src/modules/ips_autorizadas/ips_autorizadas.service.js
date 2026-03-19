/**
 * Service IPs Autorizadas
 * Lógica de negocio
 */

import { validarIP } from './ips_autorizadas.model.js'
import { IPsAutorizadasRepository } from './ips_autorizadas.repository.js'
import { AppError } from '../../core/errors/AppError.js'

export class IPsAutorizadasService {
  constructor(db) {
    this.repo = new IPsAutorizadasRepository(db)
  }

  async obtenerTodas() {
    return await this.repo.obtenerTodas()
  }

  async obtenerPorId(id) {
    if (!id) throw new AppError('ID no proporcionado', 400)
    return await this.repo.obtenerPorId(id)
  }

  async verificarIPAutorizada(ip) {
    if (!ip) return false
    const resultado = await this.repo.obtenerPorIPString(ip)
    return !!resultado
  }

  async crear(ip, nombre) {
    if (!ip) throw new AppError('IP no proporcionada', 400)
    
    // Validar formato de IP
    const validacion = validarIP(ip)
    if (!validacion.valida) {
      throw new AppError(validacion.error, 400)
    }
    
    // Verificar que no exista ya
    const existente = await this.repo.obtenerPorIPString(ip)
    if (existente) {
      throw new AppError('Esta IP ya está registrada', 409)
    }
    
    // Defaultear nombre si está vacío
    const nombreFinal = (nombre && nombre.trim()) ? nombre.trim() : 'Sin nombre'
    
    return await this.repo.crear(ip, nombreFinal)
  }

  async actualizar(id, datos) {
    if (!id) throw new AppError('ID no proporcionado', 400)
    
    // Si se intenta actualizar la IP, validarla
    if (datos.ip) {
      const validacion = validarIP(datos.ip)
      if (!validacion.valida) {
        throw new AppError(validacion.error, 400)
      }
    }
    
    return await this.repo.actualizar(id, datos)
  }

  async eliminar(id) {
    if (!id) throw new AppError('ID no proporcionado', 400)
    return await this.repo.eliminar(id)
  }
}
