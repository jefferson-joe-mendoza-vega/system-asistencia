<script>
  import AdminSidebar   from '../components/AdminSidebar.svelte'
  import AdminBottomNav from '../components/AdminBottomNav.svelte'
  import AdminHeader    from '../components/AdminHeader.svelte'

  // Datos simulados para las gráficas de barras (pura CSS)
  const semana = [
    { dia: 'Lun', presentes: 45, tardanzas: 2, ausentes: 1 },
    { dia: 'Mar', presentes: 43, tardanzas: 4, ausentes: 1 },
    { dia: 'Mié', presentes: 44, tardanzas: 2, ausentes: 2 },
    { dia: 'Jue', presentes: 40, tardanzas: 5, ausentes: 3 },
    { dia: 'Vie', presentes: 41, tardanzas: 4, ausentes: 3 },
  ]
  const maxTotal = 48

  const rankingTardanzas = [
    { nombre: 'Carlos Ruiz',   total: 8  },
    { nombre: 'Pedro Soto',    total: 6  },
    { nombre: 'Juan Morales',  total: 5  },
    { nombre: 'Ana García',    total: 2  },
    { nombre: 'María López',   total: 1  },
  ]

  const resumenMes = [
    { label: 'Total días laborales', valor: '20', color: 'text-primary' },
    { label: 'Promedio asistencia',  valor: '91%', color: 'text-green-600' },
    { label: 'Total tardanzas',       valor: '17', color: 'text-amber-600' },
    { label: 'Total ausencias',       valor: '10', color: 'text-red-500' },
    { label: 'Justificados',          valor: '4',  color: 'text-violet-600' },
  ]
</script>

<AdminSidebar active="/admin/reportes" />

<div id="main-wrapper" class="bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  <AdminHeader title="Reportes" subtitle="Estadísticas mensuales y exportaciones" />

  <div id="pc" class="p-5 pb-24 lg:pb-8 space-y-6" style="display:block !important">

    <!-- Filtros de periodo + export -->
    <div class="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
      <div class="flex gap-2">
        <select class="px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option>Marzo 2026</option>
          <option>Febrero 2026</option>
          <option>Enero 2026</option>
        </select>
        <select class="px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option>Todos los departamentos</option>
          <option>TI</option><option>Finanzas</option><option>Ventas</option>
        </select>
      </div>
      <button class="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 transition shadow-sm">
        <span class="material-symbols-outlined text-[18px]">download</span>
        Exportar CSV
      </button>
    </div>

    <!-- Resumen del mes -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {#each resumenMes as item}
        <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 text-center">
          <p class="text-2xl font-bold {item.color}">{item.valor}</p>
          <p class="text-[11px] text-slate-400 mt-1 leading-tight">{item.label}</p>
        </div>
      {/each}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">

      <!-- Gráfica de barras semanal -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <h2 class="font-bold text-sm mb-4">Asistencia esta semana</h2>

        <!-- Leyenda -->
        <div class="flex gap-4 mb-5 text-xs">
          <span class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-green-500"></span>Presentes</span>
          <span class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-amber-400"></span>Tardanzas</span>
          <span class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-red-400"></span>Ausentes</span>
        </div>

        <!-- Barras -->
        <div class="flex items-end gap-3 h-40">
          {#each semana as d}
            <div class="flex-1 flex flex-col items-center gap-1">
              <div class="w-full flex flex-col-reverse gap-0.5" style="height:120px">
                <div class="w-full bg-green-500 rounded-t-sm transition-all duration-500"
                  style="height:{(d.presentes/maxTotal)*100}%"></div>
                <div class="w-full bg-amber-400 transition-all duration-500"
                  style="height:{(d.tardanzas/maxTotal)*100}%"></div>
                <div class="w-full bg-red-400 rounded-b-sm transition-all duration-500"
                  style="height:{(d.ausentes/maxTotal)*100}%"></div>
              </div>
              <p class="text-[11px] text-slate-500 font-semibold">{d.dia}</p>
            </div>
          {/each}
        </div>
      </div>

      <!-- Ranking tardanzas -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <h2 class="font-bold text-sm mb-4">Top tardanzas del mes</h2>
        <div class="flex flex-col gap-3">
          {#each rankingTardanzas as r, i}
            <div class="flex items-center gap-3">
              <span class="text-xs font-bold text-slate-400 w-4">#{i+1}</span>
              <div class="flex-1">
                <p class="text-sm font-medium">{r.nombre}</p>
                <div class="mt-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                  <div class="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style="width:{(r.total/rankingTardanzas[0].total)*100}%"></div>
                </div>
              </div>
              <span class="text-xs font-bold text-amber-600">{r.total}</span>
            </div>
          {/each}
        </div>
      </div>

    </div>
  </div>
</div>

<AdminBottomNav active="/admin/reportes" />
