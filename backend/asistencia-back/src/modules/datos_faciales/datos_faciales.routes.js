import { Router } from 'itty-router';
import DatosFacialesController from './datos_faciales.controller.js';

const r = Router({ base: '/api/empleados' });

r.post('/:id/rostros', async (request) => {
  const ctrl = new DatosFacialesController(request.supabase);
  return ctrl.crearRostro(request);
});

r.get('/:id/rostros', async (request) => {
  const ctrl = new DatosFacialesController(request.supabase);
  return ctrl.obtenerRostros(request);
});

r.delete('/:id/rostros/:rostroId', async (request) => {
  const ctrl = new DatosFacialesController(request.supabase);
  return ctrl.eliminarRostro(request);
});

export default r;
