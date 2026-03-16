<script>
  import AdminSidebar   from '../components/AdminSidebar.svelte'
  import AdminBottomNav from '../components/AdminBottomNav.svelte'
  import AdminHeader    from '../components/AdminHeader.svelte'

  const empleados = [
    { id: 1, nombre: 'Ana García',   apellido: '',      cargo: 'Desarrolladora',   depto: 'TI',        activo: true,  email: 'ana@empresa.com'  },
    { id: 2, nombre: 'Carlos Ruiz',  apellido: '',      cargo: 'Diseñador UI',      depto: 'TI',        activo: true,  email: 'carlos@empresa.com'},
    { id: 3, nombre: 'María López',  apellido: '',      cargo: 'Contadora',         depto: 'Finanzas',  activo: true,  email: 'maria@empresa.com' },
    { id: 4, nombre: 'Pedro Soto',   apellido: '',      cargo: 'Vendedor',          depto: 'Ventas',    activo: false, email: 'pedro@empresa.com' },
    { id: 5, nombre: 'Laura Díaz',   apellido: '',      cargo: 'RR.HH.',            depto: 'Recursos',  activo: true,  email: 'laura@empresa.com' },
    { id: 6, nombre: 'Juan Morales', apellido: '',      cargo: 'Soporte técnico',   depto: 'TI',        activo: true,  email: 'juan@empresa.com'  },
  ]

  let busqueda = $state('')
  let filtrados = $derived(
    empleados.filter(e =>
      e.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      e.cargo.toLowerCase().includes(busqueda.toLowerCase()) ||
      e.depto.toLowerCase().includes(busqueda.toLowerCase())
    )
  )

  const iniciales = (nombre) => nombre.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()
</script>

<AdminSidebar active="/admin/empleados" />

<div id="main-wrapper" class="bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  <AdminHeader title="Empleados" subtitle="Gestión del personal registrado" />

  <div id="pc" class="p-5 pb-24 lg:pb-8 space-y-5" style="display:block !important">

    <!-- Toolbar -->
    <div class="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
      <div class="relative flex-1 max-w-xs">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
        <input bind:value={busqueda} placeholder="Buscar empleado..."
          class="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
      </div>
      <button class="flex items-center gap-2 px-4 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 active:scale-95 transition shadow-sm">
        <span class="material-symbols-outlined text-[18px]">person_add</span>
        Nuevo empleado
      </button>
    </div>

    <!-- Stats rápidas -->
    <div class="grid grid-cols-3 gap-3">
      <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-center">
        <p class="text-2xl font-bold text-primary">{empleados.length}</p>
        <p class="text-xs text-slate-400">Total</p>
      </div>
      <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-center">
        <p class="text-2xl font-bold text-green-600">{empleados.filter(e=>e.activo).length}</p>
        <p class="text-xs text-slate-400">Activos</p>
      </div>
      <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-4 text-center">
        <p class="text-2xl font-bold text-slate-400">{empleados.filter(e=>!e.activo).length}</p>
        <p class="text-xs text-slate-400">Inactivos</p>
      </div>
    </div>

    <!-- Tabla empleados -->
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <!-- Cabecera tabla (solo desktop) -->
      <div class="hidden lg:grid grid-cols-[2.5fr_1.5fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-slate-50 dark:bg-slate-700/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
        <span>Empleado</span>
        <span>Cargo</span>
        <span>Departamento</span>
        <span>Estado</span>
        <span>Acciones</span>
      </div>

      <div class="divide-y divide-slate-100 dark:divide-slate-700">
        {#each filtrados as emp}
          <div class="flex flex-col lg:grid lg:grid-cols-[2.5fr_1.5fr_1fr_1fr_auto] gap-2 lg:gap-4 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors items-start lg:items-center">

            <!-- Info empleado -->
            <div class="flex items-center gap-3">
              <div class="size-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                {iniciales(emp.nombre)}
              </div>
              <div>
                <p class="text-sm font-semibold">{emp.nombre}</p>
                <p class="text-xs text-slate-400">{emp.email}</p>
              </div>
            </div>

            <p class="text-sm text-slate-600 dark:text-slate-300">{emp.cargo}</p>
            <p class="text-sm text-slate-400">{emp.depto}</p>

            <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full w-fit
              {emp.activo ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}">
              <span class="size-1.5 rounded-full {emp.activo ? 'bg-green-500' : 'bg-slate-400'}"></span>
              {emp.activo ? 'Activo' : 'Inactivo'}
            </span>

            <div class="flex items-center gap-1">
              <button class="size-8 flex items-center justify-center rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500 transition-colors">
                <span class="material-symbols-outlined text-[18px]">edit</span>
              </button>
              <button class="size-8 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 transition-colors">
                <span class="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>

          </div>
        {/each}

        {#if filtrados.length === 0}
          <div class="py-12 text-center text-slate-400 text-sm">No se encontraron empleados</div>
        {/if}
      </div>
    </div>

  </div>
</div>

<AdminBottomNav active="/admin/empleados" />
