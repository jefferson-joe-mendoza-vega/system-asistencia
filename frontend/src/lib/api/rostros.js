import { API_BASE_URL } from '../config/api.js';

const IMGBB_API_KEY = 'e4784f1108754feecfe1e02c8d8be9ad';
const IMGBB_UPLOAD_URL = 'https://api.imgbb.com/1/upload';

/**
 * Sube una imagen a ImgBB y retorna la URL
 * @param {File | Blob} imageFile - Archivo de imagen
 * @returns {Promise<string>} URL de la imagen subida
 */
export async function uploadImageToImgbb(imageFile) {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('key', IMGBB_API_KEY);

  const response = await fetch(IMGBB_UPLOAD_URL, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    throw new Error('Error subiendo imagen a ImgBB');
  }

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error?.message || 'Error ImgBB');
  }

  return data.data.url;
}

/**
 * Convierte un Blob de imagen a File
 * @param {Blob} blob - Blob de imagen
 * @param {string} filename - Nombre del archivo
 * @returns {File}
 */
export function blobToFile(blob, filename = 'face.jpg') {
  return new File([blob], filename, { type: blob.type });
}

/**
 * Guarda un rostro en la BD del backend
 * @param {string} empleadoId - UUID del empleado
 * @param {string} urlImagen - URL de la imagen en ImgBB
 * @param {Array<number>} embedding - Vector de 128 dimensiones
 * @returns {Promise<Object>} Datos del rostro guardado
 */
export async function guardarRostro(empleadoId, urlImagen, embedding) {
  const response = await fetch(`${API_BASE_URL}/api/empleados/${empleadoId}/rostros`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      urlImagen,
      embedding
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Error guardando rostro');
  }

  const data = await response.json();
  if (!data.ok) {
    throw new Error(data.message || 'Error guardando rostro');
  }

  return data.data;
}

/**
 * Obtiene los rostros registrados de un empleado
 * @param {string} empleadoId - UUID del empleado
 * @returns {Promise<Array>} Lista de rostros
 */
export async function obtenerRostros(empleadoId) {
  const response = await fetch(`${API_BASE_URL}/api/empleados/${empleadoId}/rostros`);

  if (!response.ok) {
    throw new Error('Error obteniendo rostros');
  }

  const data = await response.json();
  if (!data.ok) {
    throw new Error(data.message || 'Error obteniendo rostros');
  }

  return data.data || [];
}

/**
 * Elimina un rostro registrado
 * @param {string} empleadoId - UUID del empleado
 * @param {string} rostroId - UUID del rostro
 * @returns {Promise<void>}
 */
export async function eliminarRostro(empleadoId, rostroId) {
  const response = await fetch(`${API_BASE_URL}/api/empleados/${empleadoId}/rostros/${rostroId}`, {
    method: 'DELETE'
  });

  if (!response.ok) {
    throw new Error('Error eliminando rostro');
  }

  const data = await response.json();
  if (!data.ok) {
    throw new Error(data.message || 'Error eliminando rostro');
  }
}

/**
 * Extrae embedding facial de un video o elemento de imagen
 * SOLO extrae embedding, NO sube imagen
 * @param {HTMLVideoElement | HTMLImageElement} mediaElement - Elemento video o imagen
 * @param {number} maxRetries - Número máximo de intentos (default 3)
 * @returns {Promise<Array<number> | null>} Array de 128 valores o null si no detecta rostro
 */
export async function extraerEmbeddingDelRostro(mediaElement, maxRetries = 3) {
  try {
    // Verificar que face-api esté disponible
    if (!window.faceapi || !window.faceapi.detectSingleFace) {
      console.error('❌ face-api.js no está disponible en window');
      return null;
    }

    // Reintentar hasta maxRetries veces con pequeño delay
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // Intentar extraer embedding - si los modelos no están listos, fallará gracefully
        const detection = await window.faceapi
          .detectSingleFace(mediaElement)
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (detection && detection.descriptor && detection.descriptor.length === 128) {
          console.log('✓ Embedding extraído exitosamente - 128 dimensiones (intento ' + attempt + ')');
          return Array.from(detection.descriptor);
        }

        if (attempt < maxRetries) {
          console.warn(`⚠️ Intento ${attempt}/${maxRetries}: No se detectó rostro, reintentando...`);
          // Esperar 400ms antes de reintentar
          await new Promise(resolve => setTimeout(resolve, 400));
        }
      } catch (detectionError) {
        if (attempt < maxRetries) {
          console.warn(`⚠️ Intento ${attempt}/${maxRetries}: Error en detección, reintentando...`, detectionError.message);
          await new Promise(resolve => setTimeout(resolve, 400));
        }
      }
    }

    console.warn('⚠ No se detectó rostro después de ' + maxRetries + ' intentos');
    return null;
  } catch (error) {
    console.warn('⚠️ Error en extraerEmbeddingDelRostro:', error.message);
    return null;
  }
}
