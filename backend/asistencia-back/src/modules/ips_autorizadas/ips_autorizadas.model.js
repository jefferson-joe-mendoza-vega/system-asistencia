/**
 * Modelo IPs Autorizadas
 * Define la estructura de datos para IPs autorizadas
 */

export const crearIPAutorizada = (datos) => {
  return {
    id: datos.id,
    ip: datos.ip,
    nombre: datos.nombre || null,
    activo: datos.activo !== undefined ? datos.activo : true,
    creado_en: datos.creado_en || new Date().toISOString(),
  }
}

export const validarIP = (ip) => {
  // Validar formato IPv4
  const regexIPv4 = /^(\d{1,3}\.){3}\d{1,3}$/
  if (!regexIPv4.test(ip)) {
    return {
      valida: false,
      error: 'Formato de IP inválido. Usa: xxx.xxx.xxx.xxx',
    }
  }

  // Validar que cada octeto esté entre 0 y 255
  const octetos = ip.split('.').map(Number)
  if (octetos.some(n => n < 0 || n > 255)) {
    return {
      valida: false,
      error: 'Los octetos deben estar entre 0 y 255',
    }
  }

  return { valida: true }
}
