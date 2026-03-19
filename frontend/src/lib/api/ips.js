/**
 * src/lib/api/ips.js
 * Cliente API para gestionar IPs autorizadas
 */

import { apiRequest } from './http.js'

// Obtener todas las IPs autorizadas
export const obtenerIPsAutorizadas = async () => {
  try {
    return await apiRequest('/api/ips-autorizadas', { method: 'GET' })
  } catch (err) {
    console.error('Error al obtener IPs:', err)
    throw err
  }
}

// Crear nueva IP autorizada
export const crearIPAutorizada = async (ip, nombre) => {
  try {
    const body = { ip, nombre }
    return await apiRequest('/api/ips-autorizadas', { method: 'POST', body: JSON.stringify(body) })
  } catch (err) {
    console.error('Error al crear IP:', err)
    throw err
  }
}

// Obtener IP por ID
export const obtenerIPPorId = async (id) => {
  try {
    return await apiRequest(`/api/ips-autorizadas/${id}`, { method: 'GET' })
  } catch (err) {
    console.error('Error al obtener IP:', err)
    throw err
  }
}

// Actualizar IP
export const actualizarIP = async (id, datos) => {
  try {
    return await apiRequest(`/api/ips-autorizadas/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
  } catch (err) {
    console.error('Error al actualizar IP:', err)
    throw err
  }
}

// Eliminar IP
export const eliminarIP = async (id) => {
  try {
    return await apiRequest(`/api/ips-autorizadas/${id}`, { method: 'DELETE' })
  } catch (err) {
    console.error('Error al eliminar IP:', err)
    throw err
  }
}
