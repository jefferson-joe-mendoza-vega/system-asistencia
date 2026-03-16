// src/routes.js
// Define aquí todas las rutas de la app
// Formato: { '/ruta': Componente }

import Inicio    from './routes/inicio/index.svelte'
import Escaner   from './routes/escaner/index.svelte'
import Historial from './routes/historial/index.svelte'
import Horario   from './routes/horario/index.svelte'

export const rutas = {
  '/':          Inicio,
  '/escaner':   Escaner,
  '/historial': Historial,
  '/horario':   Horario,
}
