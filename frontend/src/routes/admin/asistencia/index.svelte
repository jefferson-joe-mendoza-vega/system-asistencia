<script>
  import { onMount } from 'svelte'
  import AdminSidebar   from '../components/AdminSidebar.svelte'
  import AdminBottomNav from '../components/AdminBottomNav.svelte'
  import AdminHeader    from '../components/AdminHeader.svelte'
  import { API_BASE_URL } from '../../../lib/config/api.js'

  let empleados = $state([])
  let cargandoEmpleados = $state(true)
  let historialPorFecha = $state({})
  let cargandoHistorial = $state(false)
  let busqueda = $state('')
  let empleadoSeleccionado = $state(null)
  let filtroRango = $state('semana')
  let fechaInicio = $state('')
  let fechaFin = $state('')

  // Cargar empleados al montar el componente
  onMount(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/empleados`)
      const result = await response.json()
      empleados = result.data || []
      console.log('✅ Empleados cargados:', empleados)
    } catch (error) {
      console.error('❌ Error cargando empleados:', error)
      empleados = []
    } finally {
      cargandoEmpleados = false
    }
    // Inicializar rango (últimos 7 días)
    const hoy = new Date()
    const hace7 = new Date(hoy)
    hace7.setDate(hoy.getDate() - 7)
    fechaInicio = hace7.toISOString().split('T')[0]
    fechaFin = hoy.toISOString().split('T')[0]
  })

  // Obtener historial cuando se selecciona un empleado
  async function cargarHistorial(empleado) {
    if (!empleado) return
    cargandoHistorial = true
    try {
      const url = `${API_BASE_URL}/api/asistencia/eventos?empleado_id=${empleado.id}`
      const response = await fetch(url)
      const result = await response.json()
      
      // Agrupar eventos por fecha
      const porFecha = {}
      if (result.data && Array.isArray(result.data)) {
        result.data.forEach(evento => {
          // Convertir a UTC si no tiene Z
          const fechaFormato = evento.fecha_hora.endsWith('Z') ? evento.fecha_hora : `${evento.fecha_hora}Z`
          const fecha = new Date(fechaFormato)
          
          // Obtener fecha en Perú timezone
          const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Lima',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          })
          const partsDate = formatter.formatToParts(fecha)
          const partsMap = {}
          partsDate.forEach(part => {
            partsMap[part.type] = part.value
          })
          const fechaPerú = `${partsMap.year}-${partsMap.month}-${partsMap.day}`
          
          if (!porFecha[fechaPerú]) {
            porFecha[fechaPerú] = []
          }
          
          // Obtener hora en formato HH:MM Perú
          const formatterTime = fecha.toLocaleTimeString('es-PE', {
            timeZone: 'America/Lima',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          })
          
          porFecha[fechaPerú].push({
            tipo: evento.tipo_evento.toLowerCase(),
            hora: formatterTime,
            timestamp: fecha.getTime()  // Guardar timestamp para ordenar correctamente
          })
        })
      }

      // Ordenar eventos dentro de cada fecha por timestamp
      Object.keys(porFecha).forEach(fecha => {
        porFecha[fecha].sort((a, b) => a.timestamp - b.timestamp)
      })
      
      historialPorFecha = porFecha
      console.log('✅ Historial cargado:', historialPorFecha)
    } catch (error) {
      console.error('❌ Error cargando historial:', error)
      historialPorFecha = {}
    } finally {
      cargandoHistorial = false
    }
  }

  // Filtrar empleados por búsqueda
  let empleadosFiltrados = $derived(
    empleados.filter(e =>
      e.nombre.toLowerCase().includes(busqueda.toLowerCase())
    )
  )

  // Procesar historial filtrado por rango de fechas
  let historialFiltrado = $derived.by(() => {
    if (!empleadoSeleccionado) return []
    const inicio = new Date(fechaInicio)
    const fin = new Date(fechaFin)
    
    const registros = []
    Object.entries(historialPorFecha).forEach(([fecha, eventos]) => {
      const fechaObj = new Date(fecha)
      if (fechaObj >= inicio && fechaObj <= fin) {
        const dia = new Intl.DateTimeFormat('es-PE', { weekday: 'long' }).format(fechaObj).charAt(0).toUpperCase() + new Intl.DateTimeFormat('es-PE', { weekday: 'long' }).format(fechaObj).slice(1)
        
        // Eventos ya vienen ordenados por timestamp desde cargarHistorial
        // Crear pares entrada/salida del array de eventos
        const ciclos = []
        let cicloActual = { entrada: null, salida: null }
        
        eventos.forEach(evt => {
          if (evt.tipo === 'entrada') {
            if (cicloActual.salida !== null) {
              ciclos.push(cicloActual)
              cicloActual = { entrada: evt.hora, salida: null }
            } else {
              cicloActual.entrada = evt.hora
            }
          } else if (evt.tipo === 'salida') {
            cicloActual.salida = evt.hora
          }
        })
        
        // Agregar el último ciclo aunque no tenga salida
        if (cicloActual.entrada !== null) {
          ciclos.push(cicloActual)
        }
        
        // Determinar estado
        let estado = 'ausente'
        if (ciclos.length > 0) {
          const primerEvento = ciclos[0]
          if (primerEvento.entrada !== null && primerEvento.salida !== null) {
            const [cH] = primerEvento.entrada.split(':')
            const horaNum = parseInt(cH)
            estado = horaNum > 8 ? 'tarde' : 'presente'
          } else if (primerEvento.entrada !== null) {
            estado = 'presente'
          }
        }
        
        registros.push({
          fecha,
          dia,
          ciclos,
          estado
        })
      }
    })
    
    return registros.sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
  })

  const badge = (e) => ({
    presente:    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    tarde:       'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    ausente:     'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    justificado: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  }[e] ?? '')

  let estadisticas = $derived.by(() => {
    const registros = historialFiltrado
    return {
      presente: registros.filter(r => r.estado === 'presente').length,
      tarde: registros.filter(r => r.estado === 'tarde').length,
      ausente: registros.filter(r => r.estado === 'ausente').length,
      justificado: registros.filter(r => r.estado === 'justificado').length,
    }
  })

  let totalHoras = $derived.by(() => {
    let totalMinutos = 0
    Object.values(historialPorFecha).forEach(eventos => {
      // Eventos ya vienen ordenados por timestamp desde cargarHistorial
      // Crear ciclos
      let cicloActual = { entrada: null, salida: null }
      const ciclos = []
      
      eventos.forEach(evt => {
        if (evt.tipo === 'entrada') {
          if (cicloActual.salida !== null) {
            ciclos.push(cicloActual)
            cicloActual = { entrada: evt.hora, salida: null }
          } else {
            cicloActual.entrada = evt.hora
          }
        } else if (evt.tipo === 'salida') {
          cicloActual.salida = evt.hora
        }
      })
      if (cicloActual.entrada !== null) ciclos.push(cicloActual)
      
      // Sumar horas de ciclos completos
      ciclos.forEach(ciclo => {
        if (ciclo.entrada && ciclo.entrada !== '--:--' && ciclo.salida && ciclo.salida !== '--:--') {
          try {
            let entrada = ciclo.entrada.replace(' a. m.', '').replace(' p. m.', '').trim()
            let salida = ciclo.salida.replace(' a. m.', '').replace(' p. m.', '').trim()
            
            // Convertir a 24h si es p.m.
            if (ciclo.entrada.includes('p. m.')) {
              const [h, m] = entrada.split(':').map(Number)
              if (h !== 12) entrada = `${h + 12}:${m}`
            }
            if (ciclo.salida.includes('p. m.')) {
              const [h, m] = salida.split(':').map(Number)
              if (h !== 12) salida = `${h + 12}:${m}`
            }
            
            const [eH, eM] = entrada.split(':').map(Number)
            const [sH, sM] = salida.split(':').map(Number)
            
            if (!isNaN(eH) && !isNaN(eM) && !isNaN(sH) && !isNaN(sM)) {
              const minutos = (sH * 60 + sM) - (eH * 60 + eM)
              if (minutos > 0) totalMinutos += minutos
            }
          } catch (e) {
            // Ignorar error
          }
        }
      })
    })
    const horas = Math.floor(totalMinutos / 60)
    const minutos = totalMinutos % 60
    return { horas, minutos, total: `${horas}h ${minutos}m` }
  })

  const calcularHorasCiclo = (entrada, salida) => {
    // Si no hay entrada o salida completa, retornar guiones
    if (!entrada || !salida || entrada === '--:--' || salida === '--:--') return '--:--'
    
    try {
      // Limpiar formatos 12h a 24h (con espacios variables)
      let entradaLimpia = entrada.replace(/\s*a\.\s*m\./gi, '').replace(/\s*p\.\s*m\./gi, '').trim()
      let salidaLimpia = salida.replace(/\s*a\.\s*m\./gi, '').replace(/\s*p\.\s*m\./gi, '').trim()
      
      // Si tiene "p. m." agregar 12 horas (excepto 12)
      if (entrada.match(/p\.\s*m\./i)) {
        const [h, m] = entradaLimpia.split(':').map(Number)
        if (h !== 12) entradaLimpia = `${h + 12}:${m}`
      }
      if (salida.match(/p\.\s*m\./i)) {
        const [h, m] = salidaLimpia.split(':').map(Number)
        if (h !== 12) salidaLimpia = `${h + 12}:${m}`
      }
      
      const [eH, eM] = entradaLimpia.split(':').map(Number)
      const [sH, sM] = salidaLimpia.split(':').map(Number)
      
      // Validar que sean números
      if (isNaN(eH) || isNaN(eM) || isNaN(sH) || isNaN(sM)) return '--:--'
      
      const totalMin = (sH * 60 + sM) - (eH * 60 + eM)
      if (totalMin < 0) return '--:--'
      
      const h = Math.floor(totalMin / 60)
      const m = totalMin % 60
      
      // Retornar formato elegante: solo horas si es > 0, solo minutos si es < 60
      if (h === 0) return `${m}m`
      if (m === 0) return `${h}h`
      return `${h}h ${m}m`
    } catch (e) {
      console.error('Error calculando horas:', e)
      return '--:--'
    }
  }

  const actualizarRango = (rango) => {
    filtroRango = rango
    const hoy = new Date()
    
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

  function seleccionarEmpleado(emp) {
    empleadoSeleccionado = emp
    busqueda = ''
    cargarHistorial(emp)
  }

  // Contenido HTML inicia aquí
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
        {#if cargandoEmpleados}
          <div class="text-center py-4 text-slate-400">Cargando empleados...</div>
        {:else if empleadosFiltrados.length === 0}
          <div class="text-center py-4 text-slate-400">No hay empleados</div>
        {:else}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {#each empleadosFiltrados as emp}
              <button onclick={() => seleccionarEmpleado(emp)}
                class="text-left flex items-center gap-3 p-3 rounded-lg transition-all
                  {empleadoSeleccionado?.id === emp.id
                    ? 'bg-primary/10 border border-primary/30 text-primary'
                    : 'bg-slate-50 dark:bg-slate-700 border border-transparent hover:bg-slate-100 dark:hover:bg-slate-600'}">
                <div class="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                  {emp.nombre.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-semibold text-sm line-clamp-1">{emp.nombre}</p>
                  <p class="text-xs text-slate-400">{emp.activo ? 'Activo' : 'Inactivo'}</p>
                </div>
              </button>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <!-- Contenido principal: Historial del empleado seleccionado -->
    {#if empleadoSeleccionado}
      <div class="space-y-5">
        <!-- Header con datos del empleado -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
              {empleadoSeleccionado.nombre.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
            </div>
            <div>
              <h2 class="text-lg font-semibold">{empleadoSeleccionado.nombre}</h2>
              <p class="text-sm text-slate-400">{empleadoSeleccionado.activo ? 'Activo' : 'Inactivo'}</p>
            </div>
          </div>
          <button onclick={() => { empleadoSeleccionado = null; historialPorFecha = {} }}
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
          <!-- Tabla HTML Responsiva -->
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                  <th class="px-5 py-3 text-left font-bold text-slate-400 uppercase tracking-wider text-[11px]">Día</th>
                  <th class="px-5 py-3 text-left font-bold text-slate-400 uppercase tracking-wider text-[11px]">Fecha</th>
                  <th class="px-5 py-3 text-left font-bold text-slate-400 uppercase tracking-wider text-[11px]">Entrada</th>
                  <th class="px-5 py-3 text-left font-bold text-slate-400 uppercase tracking-wider text-[11px]">Salida</th>
                  <th class="px-5 py-3 text-left font-bold text-slate-400 uppercase tracking-wider text-[11px]">Horas Trabajadas</th>
                  <th class="px-5 py-3 text-left font-bold text-slate-400 uppercase tracking-wider text-[11px]">Estado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                {#if cargandoHistorial}
                  <tr>
                    <td colspan="6" class="py-12 text-center text-slate-400 text-sm">Cargando historial...</td>
                  </tr>
                {:else if historialFiltrado.length === 0}
                  <tr>
                    <td colspan="6" class="py-12 text-center text-slate-400 text-sm">Sin registros para este rango de fechas</td>
                  </tr>
                {:else}
                  {#each historialFiltrado as r, idx}
                    {#each r.ciclos as ciclo, cicloIdx}
                      <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                        <td class="px-5 py-4 text-slate-900 dark:text-slate-100 font-semibold">
                          {#if cicloIdx === 0}
                            <span>{r.dia}</span>
                          {:else}
                            <span class="text-slate-400">—</span>
                          {/if}
                        </td>
                        <td class="px-5 py-4 text-slate-500 dark:text-slate-400">
                          {#if cicloIdx === 0}
                            <span>{r.fecha}</span>
                          {:else}
                            <span class="text-slate-400">—</span>
                          {/if}
                        </td>
                        <td class="px-5 py-4 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">{ciclo.entrada || '—'}</td>
                        <td class="px-5 py-4 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">{ciclo.salida || '—'}</td>
                        <td class="px-5 py-4 font-semibold text-indigo-600 dark:text-indigo-400">{calcularHorasCiclo(ciclo.entrada, ciclo.salida)}</td>
                        <td class="px-5 py-4">
                          {#if cicloIdx === 0}
                            <span class="inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full capitalize {badge(r.estado)}">
                              {r.estado}
                            </span>
                          {:else}
                            <span class="text-slate-400">—</span>
                          {/if}
                        </td>
                      </tr>
                    {/each}
                  {/each}
                {/if}
              </tbody>
            </table>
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
