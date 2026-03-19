export default class DatosFacialesRepository {
  constructor(supabase) {
    this.db = supabase;
  }

  async create({ id_empleado, url_imagen, vector_embedding }) {
    // Generar UUID para el registro
    const id = crypto.randomUUID();

    const result = await this.db
      .from('datos_faciales')
      .insert({
        id,
        empleado_id: id_empleado,
        face_image: url_imagen,
        face_embedding: vector_embedding
      })
      .select()
      .single();

    if (result.error) throw result.error;
    return result.data;
  }

  async findByEmpleado(id_empleado) {
    const result = await this.db
      .from('datos_faciales')
      .select('*')
      .eq('empleado_id', id_empleado)
      .order('creado_en', { ascending: false });

    if (result.error) throw result.error;
    return result.data;
  }

  async delete(id) {
    const result = await this.db
      .from('datos_faciales')
      .delete()
      .eq('id', id);

    if (result.error) throw result.error;
    return result;
  }
}
