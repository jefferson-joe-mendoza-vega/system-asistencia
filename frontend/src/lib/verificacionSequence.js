/**
 * Gestión de Secuencia de Verificación
 * Mantiene y valida el flujo de verificación: hora → ubicación → escaneo → dispositivo
 */

const SEQUENCE_KEY = 'verificacion_secuencia'
const SEQUENCE_STEPS = {
  HORA: 'hora',
  UBICACION: 'ubicacion',
  ESCANEO: 'escaneo',
  DISPOSITIVO: 'dispositivo'
}

/**
 * Obtiene la secuencia actual del localStorage
 * @returns {Object|null}
 */
export function obtenerSecuencia() {
  try {
    const data = localStorage.getItem(SEQUENCE_KEY)
    return data ? JSON.parse(data) : null
  } catch (error) {
    console.error('Error al obtener secuencia:', error)
    return null
  }
}

/**
 * Inicializa una nueva secuencia de verificación
 * @param {string} tipo - 'entrada' o 'salida'
 * @returns {Object}
 */
export function iniciarSecuencia(tipo) {
  const secuencia = {
    id: `seq_${Date.now()}`,
    tipo,
    iniciada: new Date().toISOString(),
    pasos: {
      [SEQUENCE_STEPS.HORA]: {
        completado: false,
        datos: null,
        timestamp: null
      },
      [SEQUENCE_STEPS.UBICACION]: {
        completado: false,
        datos: null,
        timestamp: null
      },
      [SEQUENCE_STEPS.ESCANEO]: {
        completado: false,
        datos: null,
        timestamp: null
      },
      [SEQUENCE_STEPS.DISPOSITIVO]: {
        completado: false,
        datos: null,
        timestamp: null
      }
    }
  }

  try {
    localStorage.setItem(SEQUENCE_KEY, JSON.stringify(secuencia))
    console.log('Secuencia iniciada:', secuencia.id)
    return secuencia
  } catch (error) {
    console.error('Error al iniciar secuencia:', error)
    return null
  }
}

/**
 * Completa un paso en la secuencia
 * @param {string} paso - HORA, UBICACION, ESCANEO, o DISPOSITIVO
 * @param {Object} datos - Datos a guardar para este paso
 * @returns {boolean}
 */
export function completarPaso(paso, datos = null) {
  try {
    const secuencia = obtenerSecuencia()
    if (!secuencia) {
      console.warn('No hay secuencia activa')
      return false
    }

    if (!secuencia.pasos[paso]) {
      console.warn(`Paso desconocido: ${paso}`)
      return false
    }

    secuencia.pasos[paso] = {
      completado: true,
      datos: datos,
      timestamp: new Date().toISOString()
    }

    localStorage.setItem(SEQUENCE_KEY, JSON.stringify(secuencia))
    console.log(`Paso completado: ${paso}`)
    return true
  } catch (error) {
    console.error('Error al completar paso:', error)
    return false
  }
}

/**
 * Verifica si la secuencia está completa
 * @returns {boolean}
 */
export function esSecuenciaCompleta() {
  try {
    const secuencia = obtenerSecuencia()
    if (!secuencia) return false

    return Object.values(secuencia.pasos).every(paso => paso.completado)
  } catch (error) {
    console.error('Error al verificar secuencia:', error)
    return false
  }
}

/**
 * Verifica si un paso específico está completado
 * @param {string} paso
 * @returns {boolean}
 */
export function estaPasoCompletado(paso) {
  try {
    const secuencia = obtenerSecuencia()
    if (!secuencia || !secuencia.pasos[paso]) return false
    return secuencia.pasos[paso].completado
  } catch (error) {
    console.error('Error al verificar paso:', error)
    return false
  }
}

/**
 * Obtiene todos los pasos completados
 * @returns {string[]}
 */
export function obtenerPasosCompletados() {
  try {
    const secuencia = obtenerSecuencia()
    if (!secuencia) return []

    return Object.entries(secuencia.pasos)
      .filter(([_, paso]) => paso.completado)
      .map(([nombre, _]) => nombre)
  } catch (error) {
    console.error('Error al obtener pasos completados:', error)
    return []
  }
}

/**
 * Obtener progreso de la secuencia en porcentaje
 * @returns {number}
 */
export function obtenerProgreso() {
  try {
    const secuencia = obtenerSecuencia()
    if (!secuencia) return 0

    const total = Object.keys(secuencia.pasos).length
    const completados = Object.values(secuencia.pasos).filter(p => p.completado).length
    return Math.round((completados / total) * 100)
  } catch (error) {
    console.error('Error al obtener progreso:', error)
    return 0
  }
}

/**
 * Limpia la secuencia actual
 */
export function limpiarSecuencia() {
  try {
    localStorage.removeItem(SEQUENCE_KEY)
    console.log('Secuencia limpiada')
  } catch (error) {
    console.error('Error al limpiar secuencia:', error)
  }
}

/**
 * Valida que la secuencia sea válida y completa
 * Si está incompleta después de cierto tiempo, la limpia
 * @returns {{valida: boolean, pasos: string[], faltantes: string[]}}
 */
export function validarSecuencia() {
  try {
    const secuencia = obtenerSecuencia()
    
    if (!secuencia) {
      return {
        valida: false,
        pasos: [],
        faltantes: Object.keys(SEQUENCE_STEPS)
      }
    }

    // Si pasaron más de 15 minutos, limpiar
    const tiempoTranscurrido = Date.now() - new Date(secuencia.iniciada).getTime()
    if (tiempoTranscurrido > 15 * 60 * 1000) {
      console.warn('Secuencia expirada (>15 min), limpiando')
      limpiarSecuencia()
      return {
        valida: false,
        pasos: [],
        faltantes: Object.keys(SEQUENCE_STEPS)
      }
    }

    const completados = Object.entries(secuencia.pasos)
      .filter(([_, paso]) => paso.completado)
      .map(([nombre, _]) => nombre)

    const faltantes = Object.entries(secuencia.pasos)
      .filter(([_, paso]) => !paso.completado)
      .map(([nombre, _]) => nombre)

    const valida = faltantes.length === 0

    return {
      valida,
      pasos: completados,
      faltantes
    }
  } catch (error) {
    console.error('Error al validar secuencia:', error)
    limpiarSecuencia()
    return {
      valida: false,
      pasos: [],
      faltantes: Object.keys(SEQUENCE_STEPS)
    }
  }
}

export { SEQUENCE_STEPS }
