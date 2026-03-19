import { apiRequest } from './http.js'

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

export async function obtenerEmpleados() {
  return apiRequest('/api/empleados', {
    method: 'GET',
  })
}

export async function obtenerEmpleado(id) {
  return apiRequest(`/api/empleados/${id}`, {
    method: 'GET',
  })
}

export async function crearEmpleado({ nombre, activo }) {
  return apiRequest('/api/empleados', {
    method: 'POST',
    body: JSON.stringify({ 
      id: generateUUID(),
      nombre, 
      activo 
    }),
  })
}

export async function actualizarEmpleado(id, { nombre, activo }) {
  return apiRequest(`/api/empleados/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ nombre, activo }),
  })
}

export async function eliminarEmpleado(id) {
  return apiRequest(`/api/empleados/${id}`, {
    method: 'DELETE',
  })
}

export async function obtenerRostrosEmpleado(id) {
  return apiRequest(`/api/empleados/${id}/rostros`, {
    method: 'GET',
  })
}
