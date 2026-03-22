// src/routes.js — Mapa de todas las rutas de la app

import Inicio    from './routes/inicio/index.svelte'
import Escaner   from './routes/escaner/index.svelte'
import Historial from './routes/historial/index.svelte'
import Horario   from './routes/horario/index.svelte'
import Login     from './routes/login/index.svelte'

// Panel Admin
import AdminDashboard      from './routes/admin/index.svelte'
import AdminEmpleados      from './routes/admin/empleados/index.svelte'
import AdminAsistencia     from './routes/admin/asistencia/index.svelte'
import AdminHorarios       from './routes/admin/horarios/index.svelte'
import AdminReportes       from './routes/admin/reportes/index.svelte'
import AdminConfiguraciones from './routes/admin/configuraciones/index.svelte'

export const rutas = {
  // Autenticación
  '/login':     Login,

  // App de empleados
  '/':          Inicio,
  '/escaner':   Escaner,
  '/historial': Historial,
  '/horario':   Horario,

  // Panel administrativo
  '/admin':                    AdminDashboard,
  '/admin/empleados':          AdminEmpleados,
  '/admin/asistencia':         AdminAsistencia,
  '/admin/horarios':           AdminHorarios,
  '/admin/reportes':           AdminReportes,
  '/admin/configuraciones':    AdminConfiguraciones,
}
