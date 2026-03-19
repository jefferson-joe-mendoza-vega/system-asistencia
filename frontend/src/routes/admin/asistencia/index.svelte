<script>
  import AdminSidebar   from '../components/AdminSidebar.svelte'
  import AdminBottomNav from '../components/AdminBottomNav.svelte'
  import AdminHeader    from '../components/AdminHeader.svelte'

  // Base de datos de empleados
  const empleados = [
    { id: 1, nombre: 'Ana García', depto: 'TI' },
    { id: 2, nombre: 'Carlos Ruiz', depto: 'TI' },
    { id: 3, nombre: 'María López', depto: 'Finanzas' },
    { id: 4, nombre: 'Pedro Soto', depto: 'Ventas' },
    { id: 5, nombre: 'Laura Díaz', depto: 'Recursos' },
    { id: 6, nombre: 'Juan Morales', depto: 'TI' },
  ]

  // Historial de asistencia (más datos para mejor demostración)
  const historialAsistencia = {
    1: [
      { fecha: '2026-03-18', dia: 'Martes', entrada: '08:05', salida: '17:10', estado: 'presente' },
      { fecha: '2026-03-17', dia: 'Lunes', entrada: '07:58', salida: '17:00', estado: 'presente' },
      { fecha: '2026-03-16', dia: 'Domingo', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-15', dia: 'Sábado', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-14', dia: 'Viernes', entrada: '08:10', salida: '17:05', estado: 'presente' },
      { fecha: '2026-03-13', dia: 'Jueves', entrada: '09:15', salida: '17:30', estado: 'tarde' },
      { fecha: '2026-03-12', dia: 'Miércoles', entrada: '--:--', salida: '--:--', estado: 'justificado' },
      { fecha: '2026-03-11', dia: 'Martes', entrada: '08:02', salida: '17:05', estado: 'presente' },
    ],
    2: [
      { fecha: '2026-03-18', dia: 'Martes', entrada: '09:20', salida: '18:15', estado: 'tarde' },
      { fecha: '2026-03-17', dia: 'Lunes', entrada: '08:00', salida: '17:00', estado: 'presente' },
      { fecha: '2026-03-16', dia: 'Domingo', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-15', dia: 'Sábado', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-14', dia: 'Viernes', entrada: '08:00', salida: '17:00', estado: 'presente' },
    ],
    3: [
      { fecha: '2026-03-18', dia: 'Martes', entrada: '08:00', salida: '17:00', estado: 'presente' },
      { fecha: '2026-03-17', dia: 'Lunes', entrada: '07:55', salida: '17:05', estado: 'presente' },
      { fecha: '2026-03-16', dia: 'Domingo', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-15', dia: 'Sábado', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-14', dia: 'Viernes', entrada: '08:05', salida: '17:10', estado: 'presente' },
    ],
    4: [
      { fecha: '2026-03-18', dia: 'Martes', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-17', dia: 'Lunes', entrada: '08:30', salida: '17:30', estado: 'tarde' },
      { fecha: '2026-03-16', dia: 'Domingo', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-15', dia: 'Sábado', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-14', dia: 'Viernes', entrada: '08:00', salida: '17:00', estado: 'presente' },
    ],
    5: [
      { fecha: '2026-03-18', dia: 'Martes', entrada: '08:10', salida: '17:15', estado: 'presente' },
      { fecha: '2026-03-17', dia: 'Lunes', entrada: '08:05', salida: '17:00', estado: 'presente' },
      { fecha: '2026-03-16', dia: 'Domingo', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-15', dia: 'Sábado', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-14', dia: 'Viernes', entrada: '08:00', salida: '17:00', estado: 'presente' },
    ],
    6: [
      { fecha: '2026-03-18', dia: 'Martes', entrada: '--:--', salida: '--:--', estado: 'justificado' },
      { fecha: '2026-03-17', dia: 'Lunes', entrada: '08:00', salida: '17:00', estado: 'presente' },
      { fecha: '2026-03-16', dia: 'Domingo', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-15', dia: 'Sábado', entrada: '--:--', salida: '--:--', estado: 'ausente' },
      { fecha: '2026-03-14', dia: 'Viernes', entrada: '08:00', salida: '17:00', estado: 'presente' },
    ],
  }

  let busqueda = $state('')
  let empleadoSeleccionado = $state(null)
  let filtroRango = $state('semana')
  let fechaInicio = $state('2026-03-11')
  let fechaFin = $state('2026-03-18')

  // Filtrar empleados por búsqueda
  let empleadosFiltrados = $derived(
    empleados.filter(e =>
      e.nombre.toLowerCase().includes(busqueda.toLowerCase())
    )
  )

  // Obtener historial del empleado seleccionado filtrado por rango de fechas
  let historialFiltrado = $derived.by(() => {
    if (!empleadoSeleccionado) return []
    const registros = historialAsistencia[empleadoSeleccionado.id] || []
    const inicio = new Date(fechaInicio)
    const fin = new Date(fechaFin)
    return registros.filter(r => {
      const fecha = new Date(r.fecha)
      return fecha >= inicio && fecha <= fin
    }).sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
  })

  // Calcular horas de trabajo (formato: 8h 45m)
  const calcularHoras = (entrada, salida) => {
    if (entrada === '--:--' || salida === '--:--') return '--:--'
    const [eH, eM] = entrada.split(':').map(Number)
    const [sH, sM] = salida.split(':').map(Number)
    const totalMin = (sH * 60 + sM) - (eH * 60 + eM)
    const h = Math.floor(totalMin / 60)
    const m = totalMin % 60
    return `${h}h ${m}m`
  }

  const badge = (e) => ({
    presente:    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    tarde:       'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    ausente:     'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    justificado: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  }[e] ?? '')

  // Estadísticas del empleado seleccionado
  let estadisticas = $derived.by(() => {
    const registros = historialFiltrado
    return {
      presente: registros.filter(r => r.estado === 'presente').length,
      tarde: registros.filter(r => r.estado === 'tarde').length,
      ausente: registros.filter(r => r.estado === 'ausente').length,
      justificado: registros.filter(r => r.estado === 'justificado').length,
    }
  })

  // Calcular total de horas trabajadas
  let totalHoras = $derived.by(() => {
    const registros = historialFiltrado
    let totalMinutos = 0
    
    registros.forEach(r => {
      if (r.entrada !== '--:--' && r.salida !== '--:--') {
        const [eH, eM] = r.entrada.split(':').map(Number)
        const [sH, sM] = r.salida.split(':').map(Number)
        const minutos = (sH * 60 + sM) - (eH * 60 + eM)
        totalMinutos += minutos
      }
    })
    
    const horas = Math.floor(totalMinutos / 60)
    const minutos = totalMinutos % 60
    return { horas, minutos, total: `${horas}h ${minutos}m` }
  })

  const actualizarRango = (rango) => {
    filtroRango = rango
    const hoy = new Date('2026-03-18')
    filtroRango = rango
    
    if (rango === 'semana') {
      const inicio = new Date(hoy)
      inicio.setDate(hoy.getDate() - 7)
      fechaInicio = inicio.toISOString().split('T')[0]
      fechaFin = hoy.toISOString().split('T')[0]
    } else if (rango === 'mes') {
      const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
      fechaInicio = inicio.toISOString().split('T')[0]
      fechaFin = hoy.toISOString().split('T')[0]
    }
  }
</script>

<AdminSidebar active="/admin/asistencia" />

<div id="main-wrapper" class="overflow-y-auto h-screen bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  <AdminHeader title="Asistencia" subtitle="Consultar y filtrar asistencia por empleado" />

  <div class="p-5 pb-24 lg:pb-8 space-y-5">

    <!-- Búsqueda de empleados -->
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
      <div class="relative">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
        <input bind:value={busqueda} placeholder="Buscar empleado por nombre..."
          class="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
      </div>

      <!-- Lista de empleados -->
      <div class="mt-3 max-h-60 overflow-y-auto">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {#each empleadosFiltrados as emp}
            <button onclick={() => { empleadoSeleccionado = emp; busqueda = '' }}
              class="text-left flex items-center gap-3 p-3 rounded-lg transition-all
                {empleadoSeleccionado?.id === emp.id
                  ? 'bg-primary/10 border border-primary/30 text-primary'
                  : 'bg-slate-50 dark:bg-slate-700 border border-transparent hover:bg-slate-100 dark:hover:bg-slate-600'}">
              <div class="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                {emp.nombre.split(' ').map(n=>n[0]).join('').slice(0,2)}
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-semibold text-sm line-clamp-1">{emp.nombre}</p>
                <p class="text-xs text-slate-400">{emp.depto}</p>
              </div>
            </button>
          {/each}
        </div>
      </div>
    </div>

    <!-- Contenido principal: Historial del empleado seleccionado -->
    {#if empleadoSeleccionado}
      <div class="space-y-5">
        <!-- Header con datos del empleado -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
              {empleadoSeleccionado.nombre.split(' ').map(n=>n[0]).join('').slice(0,2)}
            </div>
            <div>
              <h2 class="text-lg font-semibold">{empleadoSeleccionado.nombre}</h2>
              <p class="text-sm text-slate-400">{empleadoSeleccionado.depto}</p>
            </div>
          </div>
          <button onclick={() => empleadoSeleccionado = null}
            class="px-4 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            Limpiar
          </button>
        </div>

        <!-- Filtros de rango de fechas -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 space-y-4">
          <div class="flex gap-2 flex-wrap">
            <button onclick={() => actualizarRango('semana')} 
              class="px-4 py-2 text-sm font-semibold rounded-lg transition-all
                {filtroRango === 'semana'
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}">
              Últimos 7 días
            </button>
            <button onclick={() => actualizarRango('mes')}
              class="px-4 py-2 text-sm font-semibold rounded-lg transition-all
                {filtroRango === 'mes'
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}">
              Este mes
            </button>
            <button onclick={() => filtroRango = 'custom'}
              class="px-4 py-2 text-sm font-semibold rounded-lg transition-all
                {filtroRango === 'custom'
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}">
              Rango personalizado
            </button>
          </div>

          {#if filtroRango === 'custom'}
            <div class="flex gap-3 flex-wrap">
              <div>
                <label for="fecha-inicio" class="text-xs font-semibold text-slate-500 block mb-1">Desde</label>
                <input id="fecha-inicio" type="date" bind:value={fechaInicio}
                  class="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label for="fecha-fin" class="text-xs font-semibold text-slate-500 block mb-1">Hasta</label>
                <input id="fecha-fin" type="date" bind:value={fechaFin}
                  class="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
          {/if}
        </div>

        <!-- Estadísticas -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg p-4 text-center">
            <p class="text-2xl font-bold text-green-600">{estadisticas.presente}</p>
            <p class="text-xs text-slate-400 mt-1">Presentes</p>
          </div>
          <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg p-4 text-center">
            <p class="text-2xl font-bold text-amber-600">{estadisticas.tarde}</p>
            <p class="text-xs text-slate-400 mt-1">Tardanzas</p>
          </div>
          <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg p-4 text-center">
            <p class="text-2xl font-bold text-red-600">{estadisticas.ausente}</p>
            <p class="text-xs text-slate-400 mt-1">Ausencias</p>
          </div>
          <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg p-4 text-center">
            <p class="text-2xl font-bold text-violet-600">{estadisticas.justificado}</p>
            <p class="text-xs text-slate-400 mt-1">Justificados</p>
          </div>
          <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg p-4 text-center">
            <p class="text-2xl font-bold text-indigo-600">{totalHoras.horas}</p>
            <p class="text-xs text-slate-400 mt-1">Total horas</p>
            <p class="text-[10px] text-indigo-500 mt-0.5">{totalHoras.minutos}m</p>
          </div>
        </div>

        <!-- Botón Calcular Pago -->
        <div class="flex justify-end">
          <button onclick={() => { /* Acción a completar */ }}
            class="px-6 py-3 text-sm font-semibold rounded-lg bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2">
            <span class="material-symbols-outlined text-[18px]">calculate</span>
            Calcular pago
          </button>
        </div>

        <!-- Tabla de historial -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div class="hidden lg:grid grid-cols-[1.5fr_1fr_1.5fr_1.5fr_1.5fr_1fr] gap-4 px-5 py-3 bg-slate-50 dark:bg-slate-700/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <span>Día</span><span>Fecha</span><span>Entrada</span><span>Salida</span><span>Hora trabajo</span><span>Estado</span>
          </div>
          <div class="divide-y divide-slate-100 dark:divide-slate-700">
            {#each historialFiltrado as r}
              <div class="flex flex-col lg:grid lg:grid-cols-[1.5fr_1fr_1.5fr_1.5fr_1.5fr_1fr] gap-2 lg:gap-4 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors items-start lg:items-center">
                <p class="text-sm font-semibold">{r.dia}</p>
                <p class="text-sm text-slate-500">{r.fecha}</p>
                <p class="text-sm font-mono text-slate-600 dark:text-slate-300">{r.entrada}</p>
                <p class="text-sm font-mono text-slate-600 dark:text-slate-300">{r.salida}</p>
                <p class="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{calcularHoras(r.entrada, r.salida)}</p>
                <span class="inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full capitalize {badge(r.estado)}">
                  {r.estado}
                </span>
              </div>
            {/each}
            {#if historialFiltrado.length === 0}
              <div class="py-12 text-center text-slate-400 text-sm">Sin registros para este rango de fechas</div>
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <div class="py-16 text-center">
        <span class="material-symbols-outlined text-6xl text-slate-200 dark:text-slate-700 block mb-3">person_search</span>
        <p class="text-slate-400 text-lg">Selecciona un empleado para ver su historial de asistencia</p>
      </div>
    {/if}

  </div>
</div>

<AdminBottomNav active="/admin/asistencia" />
