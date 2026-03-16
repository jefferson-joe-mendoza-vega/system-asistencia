<script>
  import AdminSidebar   from '../components/AdminSidebar.svelte'
  import AdminBottomNav from '../components/AdminBottomNav.svelte'
  import AdminHeader    from '../components/AdminHeader.svelte'

  const registros = [
    { nombre: 'Ana García',    estado: 'presente',    hora_e: '08:02', hora_s: '17:05', fecha: '2026-03-16', depto: 'TI' },
    { nombre: 'Carlos Ruiz',   estado: 'tarde',       hora_e: '09:18', hora_s: '18:00', fecha: '2026-03-16', depto: 'TI' },
    { nombre: 'María López',   estado: 'presente',    hora_e: '07:58', hora_s: '17:00', fecha: '2026-03-16', depto: 'Finanzas' },
    { nombre: 'Pedro Soto',    estado: 'ausente',     hora_e: '--:--', hora_s: '--:--', fecha: '2026-03-16', depto: 'Ventas' },
    { nombre: 'Laura Díaz',    estado: 'presente',    hora_e: '08:10', hora_s: '17:15', fecha: '2026-03-16', depto: 'Recursos' },
    { nombre: 'Juan Morales',  estado: 'justificado', hora_e: '--:--', hora_s: '--:--', fecha: '2026-03-16', depto: 'TI' },
  ]

  let filtroEstado = $state('todos')
  let busqueda     = $state('')

  let filtrados = $derived(
    registros.filter(r =>
      (filtroEstado === 'todos' || r.estado === filtroEstado) &&
      r.nombre.toLowerCase().includes(busqueda.toLowerCase())
    )
  )

  const badge = (e) => ({
    presente:    'bg-green-100 text-green-700',
    tarde:       'bg-amber-100 text-amber-700',
    ausente:     'bg-red-100 text-red-700',
    justificado: 'bg-violet-100 text-violet-700',
  }[e] ?? '')

  const estados = ['todos','presente','tarde','ausente','justificado']
</script>

<AdminSidebar active="/admin/asistencia" />

<div id="main-wrapper" class="bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  <AdminHeader title="Asistencia" subtitle="Registro global de todos los empleados" />

  <div id="pc" class="p-5 pb-24 lg:pb-8 space-y-5" style="display:block !important">

    <!-- Filtros -->
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1 max-w-xs">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
        <input bind:value={busqueda} placeholder="Buscar empleado..."
          class="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
      </div>
      
      <div class="flex gap-2 flex-wrap">
        {#each estados as e}
          <button onclick={() => filtroEstado = e}
            class="px-3 py-2 text-xs font-semibold rounded-xl border transition-all capitalize
              {filtroEstado === e
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-primary/40'}">
            {e}
          </button>
        {/each}
      </div>

      <input type="date" value="2026-03-16"
        class="px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30" />
    </div>

    <!-- Stats rápidas -->
    <div class="grid grid-cols-4 gap-3">
      {#each [['presente','Presentes','green'],['tarde','Tardanzas','amber'],['ausente','Ausencias','red'],['justificado','Justificados','violet']] as [est, label, color]}
        <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-center">
          <p class="text-xl font-bold text-{color}-600">{registros.filter(r=>r.estado===est).length}</p>
          <p class="text-[11px] text-slate-400">{label}</p>
        </div>
      {/each}
    </div>

    <!-- Tabla -->
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div class="hidden lg:grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-4 px-5 py-3 bg-slate-50 dark:bg-slate-700/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
        <span>Empleado</span><span>Fecha</span><span>Departamento</span>
        <span>Entrada</span><span>Salida</span><span>Estado</span>
      </div>
      <div class="divide-y divide-slate-100 dark:divide-slate-700">
        {#each filtrados as r}
          <div class="flex flex-col lg:grid lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-2 lg:gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors items-start lg:items-center">
            <div class="flex items-center gap-2.5">
              <div class="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                {r.nombre.split(' ').map(n=>n[0]).join('').slice(0,2)}
              </div>
              <p class="text-sm font-semibold">{r.nombre}</p>
            </div>
            <p class="text-sm text-slate-400">{r.fecha}</p>
            <p class="text-sm text-slate-500">{r.depto}</p>
            <p class="text-sm font-mono">{r.hora_e}</p>
            <p class="text-sm font-mono">{r.hora_s}</p>
            <span class="inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full capitalize {badge(r.estado)}">
              {r.estado}
            </span>
          </div>
        {/each}
        {#if filtrados.length === 0}
          <div class="py-12 text-center text-slate-400 text-sm">Sin registros para este filtro</div>
        {/if}
      </div>
    </div>

  </div>
</div>

<AdminBottomNav active="/admin/asistencia" />
