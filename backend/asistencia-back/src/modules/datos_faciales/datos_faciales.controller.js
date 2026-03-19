import DatosFacialesService from './datos_faciales.service.js';

export default class DatosFacialesController {
  constructor(supabase) {
    this.service = new DatosFacialesService(supabase);
  }

  async crearRostro(request) {
    try {
      // Extraer ID de la URL: /api/empleados/:id/rostros
      const url = new URL(request.url);
      const pathSegments = url.pathname.split('/').filter(Boolean); // ['api', 'empleados', id, 'rostros']
      const id = pathSegments[2]; // El ID está en la posición 2
      const body = await request.json();

      const rostro = await this.service.crearRostro(id, body);
      return new Response(
        JSON.stringify({ ok: true, data: rostro }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      console.error('[DatosFaciales] Error crear rostro:', error);
      return new Response(
        JSON.stringify({ ok: false, message: error.message }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  async obtenerRostros(request) {
    try {
      // Extraer ID de la URL: /api/empleados/:id/rostros
      const url = new URL(request.url);
      const pathSegments = url.pathname.split('/').filter(Boolean); // ['api', 'empleados', id, 'rostros']
      const id = pathSegments[2]; // El ID está en la posición 2

      const rostros = await this.service.obtenerRostros(id);
      return new Response(
        JSON.stringify({ ok: true, data: rostros }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      console.error('[DatosFaciales] Error obtener rostros:', error);
      return new Response(
        JSON.stringify({ ok: false, message: error.message }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  async eliminarRostro(request) {
    try {
      const url = new URL(request.url);
      const pathSegments = url.pathname.split('/').filter(Boolean); // ['api', 'empleados', id, 'rostros', rostroId]
      const rostroId = pathSegments[4]; // El rostroId está en la posición 4

      const result = await this.service.eliminarRostro(null, rostroId);
      return new Response(
        JSON.stringify({ ok: true, message: 'Rostro eliminado' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      console.error('[DatosFaciales] Error eliminar rostro:', error);
      return new Response(
        JSON.stringify({ ok: false, message: error.message }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }
}

