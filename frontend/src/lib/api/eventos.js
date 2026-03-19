import { API_BASE_URL } from '../config/api.js';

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
