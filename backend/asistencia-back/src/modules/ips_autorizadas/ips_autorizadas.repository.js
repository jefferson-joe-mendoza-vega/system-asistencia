/**
 * Repository IPs Autorizadas
 * Operaciones CRUD en la base de datos
 */

export class IPsAutorizadasRepository {
  constructor(db) {
    this.db = db
  }

  async obtenerTodas() {
    const { data, error } = await this.db
      .from('ips_autorizadas')
      .select('*')
      .order('creado_en', { ascending: false })

    if (error) throw error
    return data || []
  }

  async obtenerPorId(id) {
    const { data, error } = await this.db
      .from('ips_autorizadas')
      .select('*')
      .eq('id', id)
      .single()

    if (error && error.code !== 'PGRST116') throw error
    return data || null
  }

  async obtenerPorIPString(ip) {
    const { data, error } = await this.db
      .from('ips_autorizadas')
      .select('*')
      .eq('ip', ip)
      .eq('activo', true)
      .single()

    if (error && error.code !== 'PGRST116') throw error
    return data || null
  }

  async crear(ip, nombre) {
    const { data, error } = await this.db
      .from('ips_autorizadas')
      .insert([{ ip, nombre: nombre || 'Sin nombre', activo: true }])
      .select()
      .single()

    if (error) throw error
    return data
  }

  async actualizar(id, datos) {
    const { data, error } = await this.db
      .from('ips_autorizadas')
      .update(datos)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async eliminar(id) {
    const { data, error } = await this.db
      .from('ips_autorizadas')
      .delete()
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }
}
