<script>
  let { empleados = [], onEditar, onNuevo, onRostros, onEliminar } = $props();

  let busqueda = $state('');

  const empleadosFiltrados = $derived(
    empleados.filter(e => e.nombre.toLowerCase().includes(busqueda.toLowerCase()))
  );

  const badge = (activo) => activo
    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
</script>

<div class="space-y-5">
  <!-- Toolbar -->
  <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
    <div>
      <h2 class="font-bold text-lg">Directorio de Empleados</h2>
      <p class="text-sm text-slate-400">Gestiona al personal, sus horarios y biometría.</p>
    </div>
    <div class="flex gap-3 w-full sm:w-auto">
      <div class="relative flex-1 sm:w-64">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
        <input 
          type="text" 
          bind:value={busqueda} 
          placeholder="Buscar empleado..." 
          class="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
        />
      </div>
      <button onclick={onNuevo}
        class="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 active:scale-95 transition shadow-sm shrink-0">
        <span class="material-symbols-outlined text-[18px]">person_add</span>
        <span class="hidden sm:inline">Nuevo empleado</span>
      </button>
    </div>
  </div>

  <!-- Stats -->
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-4 flex items-center justify-between">
      <div>
        <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Total</p>
        <p class="text-2xl font-bold text-slate-800 dark:text-slate-100">{empleados.length}</p>
      </div>
      <div class="size-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-500 flex items-center justify-center">
        <span class="material-symbols-outlined text-[20px]">groups</span>
      </div>
    </div>
    <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-4 flex items-center justify-between">
      <div>
        <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Activos</p>
        <p class="text-2xl font-bold text-slate-800 dark:text-slate-100">{empleados.filter(e => e.activo).length}</p>
      </div>
      <div class="size-10 rounded-full bg-green-50 dark:bg-green-900/20 text-green-500 flex items-center justify-center">
        <span class="material-symbols-outlined text-[20px]">how_to_reg</span>
      </div>
    </div>
    <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-4 flex items-center justify-between">
      <div>
        <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Con Rostro</p>
        <p class="text-2xl font-bold text-slate-800 dark:text-slate-100">{empleados.filter(e => e.embeddings > 0).length}</p>
      </div>
      <div class="size-10 rounded-full bg-violet-50 dark:bg-violet-900/20 text-violet-500 flex items-center justify-center">
        <span class="material-symbols-outlined text-[20px]">face_retouching_natural</span>
      </div>
    </div>
  </div>

  <!-- Tabla -->
  <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
    <!-- Cabecera (desktop) -->
    <div class="hidden lg:grid grid-cols-[2fr_1fr_1fr_1.5fr_1fr_auto] gap-4 px-5 py-3 bg-slate-50 dark:bg-slate-700/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
      <span>Empleado</span>
      <span>Estado</span>
      <span>Rostros</span>
      <span>Turno asignado</span>
      <span>Registro</span>
      <span>Acciones</span>
    </div>

    <div class="divide-y divide-slate-100 dark:divide-slate-700/60">
      {#each empleadosFiltrados as emp}
        <div class="flex flex-col lg:grid lg:grid-cols-[2fr_1fr_1fr_1.5fr_1fr_auto] gap-3 lg:gap-4 px-5 py-4 hover:bg-slate-50/70 dark:hover:bg-slate-700/20 transition-colors">

          <!-- Empleado -->
          <div class="flex items-center gap-3">
            <div class="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0 relative">
              {emp.nombre.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
              {#if emp.embeddings > 0}
                <span class="absolute -bottom-0.5 -right-0.5 size-3.5 bg-green-500 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center">
                  <span class="material-symbols-outlined text-white" style="font-size:8px;font-variation-settings:'FILL' 1">check</span>
                </span>
              {/if}
            </div>
            <div>
              <p class="text-sm font-semibold">{emp.nombre}</p>
              <p class="text-xs text-slate-400 lg:hidden">{emp.turno ?? 'Sin turno'}</p>
            </div>
          </div>

          <!-- Estado -->
          <div class="flex items-center">
            <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full {badge(emp.activo)}">
              <span class="size-1.5 rounded-full {emp.activo ? 'bg-green-500' : 'bg-slate-400'}"></span>
              {emp.activo ? 'Activo' : 'Inactivo'}
            </span>
          </div>

          <!-- Rostros / Embeddings -->
          <div class="flex items-center gap-2">
            {#if emp.embeddings > 0}
              <div class="flex items-center gap-1.5">
                <!-- Miniaturas de fotos -->
                <div class="flex -space-x-2">
                  {#each Array(Math.min(emp.embeddings, 3)) as _, i}
                    {#if emp.fotos?.[i]}
                      <img src={emp.fotos[i]} alt="foto" class="size-7 rounded-full border-2 border-white dark:border-slate-800 object-cover">
                    {:else}
                      <div class="size-7 rounded-full border-2 border-white dark:border-slate-800 bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                        <span class="material-symbols-outlined text-violet-500" style="font-size:14px;font-variation-settings:'FILL' 1">face</span>
                      </div>
                    {/if}
                  {/each}
                </div>
                <span class="text-xs font-semibold text-violet-600 dark:text-violet-400">{emp.embeddings}</span>
              </div>
            {:else}
              <span class="text-xs text-slate-400 flex items-center gap-1">
                <span class="material-symbols-outlined text-[14px]">face_retouching_off</span>
                Sin rostro
              </span>
            {/if}
          </div>

          <!-- Turno (desktop) -->
          <div class="hidden lg:flex items-center">
            {#if emp.turno}
              <span class="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[16px] text-slate-400">schedule</span>
                {emp.turno}
              </span>
            {:else}
              <span class="text-xs text-slate-400">Sin turno</span>
            {/if}
          </div>

          <!-- Fecha Registro (desktop) -->
          <div class="hidden lg:flex items-center text-xs text-slate-500 dark:text-slate-400">
            {new Date(emp.creado_en).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
          </div>

          <!-- Acciones -->
          <div class="flex items-center gap-1">
            <button onclick={() => onRostros(emp)}
              title="Registrar rostro"
              class="size-8 flex items-center justify-center rounded-lg hover:bg-violet-50 dark:hover:bg-violet-900/20 text-violet-500 transition-colors">
              <span class="material-symbols-outlined text-[18px]">face_retouching_natural</span>
            </button>
            <button onclick={() => onEditar(emp)}
              title="Editar empleado"
              class="size-8 flex items-center justify-center rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500 transition-colors">
              <span class="material-symbols-outlined text-[18px]">edit</span>
            </button>
            <button onclick={() => onEliminar(emp)}
              title="Eliminar"
              class="size-8 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 transition-colors">
              <span class="material-symbols-outlined text-[18px]">delete</span>
            </button>
          </div>

        </div>
      {/each}

      {#if empleadosFiltrados.length === 0}
        <div class="py-16 text-center">
          <span class="material-symbols-outlined text-slate-300 dark:text-slate-600 text-[48px]">group_off</span>
          <p class="mt-3 text-slate-400 text-sm">
            {#if empleados.length === 0}
              No hay empleados registrados
            {:else}
              No se encontraron resultados para "{busqueda}"
            {/if}
          </p>
          {#if empleados.length === 0}
            <button onclick={onNuevo} class="mt-4 text-primary text-sm font-semibold hover:underline">+ Agregar el primero</button>
          {/if}
        </div>
      {/if}
    </div>
  </div>
</div>
