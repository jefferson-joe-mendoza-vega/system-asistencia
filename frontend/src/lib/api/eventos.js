import { API_BASE_URL } from '../config/api.js';

/**
 * Obtiene la hora actual en timezone de Perú (UTC-5)
 * @returns {object} { hora, fecha, iso }
 */
export function obtenerHoraPerú() {
  const now = new Date();
  
  // Obtener hora legible en Perú
  const hora = now.toLocaleTimeString('es-PE', {
    timeZone: 'America/Lima',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
  
  // Obtener fecha legible en Perú
  const fecha = now.toLocaleDateString('es-PE', {
    timeZone: 'America/Lima'
  });
  
  // Para ISO string, usar UTC offset de Perú
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  
  const parts = formatter.formatToParts(now);
  const partsMap = {};
  parts.forEach(part => {
    partsMap[part.type] = part.value;
  });
  
  // Construir ISO string manualmente
  const iso = `${partsMap.year}-${partsMap.month}-${partsMap.day}T${partsMap.hour}:${partsMap.minute}:${partsMap.second}`;
  
  return { hora, fecha, iso };
}

/**
 * Obtiene la IP pública del usuario
 * @returns {Promise<string>} IP pública
 */
export async function obtenerIPPublica() {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    if (!response.ok) throw new Error('No se pudo obtener IP');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.error('Error obteniendo IP pública:', error);
    return 'unknown';
  }
}

/**
 * Verifica si la IP está autorizada consultando ips_autorizadas
 * @param {string} ip - IP a verificar
 * @returns {Promise<{autorizada: boolean, nombre?: string}>}
 */
export async function verificarIPAutorizada(ip) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ips-autorizadas`);
    if (!response.ok) {
      console.error('Error consultando IPs autorizadas');
      return { autorizada: false, nombre: null };
    }

    const result = await response.json();
    const ipsAutorizadas = result.data || [];

    // Buscar si la IP está en la lista
    const ipEncontrada = ipsAutorizadas.find(reg => reg.ip === ip && reg.activo);
    
    if (ipEncontrada) {
      return { autorizada: true, nombre: ipEncontrada.nombre };
    }

    return { autorizada: false, nombre: null };
  } catch (error) {
    console.error('Error verificando IP:', error);
    return { autorizada: false, nombre: null };
  }
}

/**
 * Obtiene o genera un ID único del dispositivo
 * Se almacena en localStorage para persistencia
 * @returns {string} Device ID
 */
export function obtenerDispositivoID() {
  const DEVICE_ID_KEY = 'facial_device_id';
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  
  if (!deviceId) {
    // Generar ID único basado en timestamp + random
    deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  
  return deviceId;
}

/**
 * Registra un evento de entrada/salida (chamada desde el escáner)
 * @param {object} payload - { empleado_id, tipo_evento, confianza?, dispositivo_id?, ip_publica? }
 * @returns {Promise<Object>} Evento registrado
 */
export async function registrarEventoAsistencia(payload) {
  try {
    // Obtener IP y dispositivo_id si no están en el payload
    if (!payload.ip_publica) {
      payload.ip_publica = await obtenerIPPublica();
    }
    if (!payload.dispositivo_id) {
      payload.dispositivo_id = obtenerDispositivoID();
    }

    const response = await fetch(`${API_BASE_URL}/api/asistencia/eventos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error registrando evento');
    }

    const data = await response.json();
    if (!data.ok) {
      throw new Error(data.message || 'Error registrando evento');
    }

    return data.data;
  } catch (error) {
    console.error('Error en registrarEventoAsistencia:', error);
    throw error;
  }
}
