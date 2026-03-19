import DatosFacialesRepository from './datos_faciales.repository.js';

export default class DatosFacialesService {
  constructor(supabase) {
    this.repository = new DatosFacialesRepository(supabase);
  }

  async crearRostro(idEmpleado, { urlImagen, embedding }) {
    if (!idEmpleado || !urlImagen || !embedding) {
      throw new Error('Se requieren idEmpleado, urlImagen y embedding');
    }

    if (!Array.isArray(embedding) || embedding.length === 0) {
      throw new Error('El embedding debe ser un array de números');
    }

    return this.repository.create({
      id_empleado: idEmpleado,
      url_imagen: urlImagen,
      vector_embedding: embedding
    });
  }

  async obtenerRostros(idEmpleado) {
    return this.repository.findByEmpleado(idEmpleado);
  }

  async eliminarRostro(idEmpleado, rostroId) {
    return this.repository.delete(rostroId);
  }
}
