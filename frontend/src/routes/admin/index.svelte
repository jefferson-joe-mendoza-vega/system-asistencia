<script>
  import AdminSidebar  from './components/AdminSidebar.svelte'
  import AdminBottomNav from './components/AdminBottomNav.svelte'
  import AdminHeader   from './components/AdminHeader.svelte'

  // Datos de ejemplo (luego vendrán de la API)
  const kpis = [
    { label: 'Empleados activos', value: '48',  icon: 'group',         color: 'bg-blue-500/10 text-blue-600',   trend: '+2 este mes' },
    { label: 'Presentes hoy',     value: '41',  icon: 'check_circle',  color: 'bg-green-500/10 text-green-600', trend: '85%' },
    { label: 'Tardanzas hoy',     value: '4',   icon: 'schedule',      color: 'bg-amber-500/10 text-amber-600', trend: '8%' },
    { label: 'Ausentes hoy',      value: '3',   icon: 'cancel',        color: 'bg-red-500/10 text-red-600',     trend: '6%' },
  ]

  const recientes = [
    { nombre: 'Ana García',    estado: 'presente',    hora: '08:02', avatar: 'AG' },
    { nombre: 'Carlos Ruiz',   estado: 'tarde',       hora: '09:18', avatar: 'CR' },
    { nombre: 'María López',   estado: 'presente',    hora: '07:58', avatar: 'ML' },
    { nombre: 'Pedro Soto',    estado: 'ausente',     hora: '--:--', avatar: 'PS' },
    { nombre: 'Laura Díaz',    estado: 'presente',    hora: '08:10', avatar: 'LD' },
    { nombre: 'Juan Morales',  estado: 'justificado', hora: '--:--', avatar: 'JM' },
  ]

  const alertas = [
    { tipo: 'warning', msg: '3 empleados llevan más de 2 tardanzas esta semana' },
    { tipo: 'info',    msg: '6 horarios de turno nocturno por asignar' },
    { tipo: 'error',   msg: 'Pedro Soto — 4 ausencias consecutivas sin justificar' },
  ]

  const estadoBadge = (e) => ({
    presente:    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    tarde:       'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    ausente:     'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    justificado: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  }[e] ?? 'bg-slate-100 text-slate-600')
</script>

<AdminSidebar active="/admin" />

<div id="main-wrapper" class="overflow-y-auto bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100 h-screen">
  <AdminHeader title="Dashboard" subtitle="Resumen general del sistema de asistencia" />

  <div class="p-5 pb-24 lg:pb-8 space-y-6">
    <!-- KPIs -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {#each kpis as kpi}
        <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col gap-3">
          <div class="{kpi.color} size-10 rounded-xl flex items-center justify-center">
            <span class="material-symbols-outlined text-[22px]">{kpi.icon}</span>
          </div>
          <div>
            <p class="text-2xl font-bold">{kpi.value}</p>
            <p class="text-xs text-slate-500">{kpi.label}</p>
          </div>
          <p class="text-[11px] text-slate-400 font-medium">{kpi.trend}</p>
        </div>
      {/each}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">

      <!-- Asistencias recientes -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div class="p-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <h2 class="font-bold text-sm">Registros de hoy</h2>
          <a href="/admin/asistencia" class="text-xs text-primary hover:underline font-medium">Ver todos</a>
        </div>
        <div class="divide-y divide-slate-100 dark:divide-slate-700">
          {#each recientes as r}
            <div class="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
              <div class="size-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                {r.avatar}
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-semibold truncate">{r.nombre}</p>
                <p class="text-xs text-slate-400">{r.hora}</p>
              </div>
              <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full {estadoBadge(r.estado)} capitalize">
                {r.estado}
              </span>
            </div>
          {/each}
        </div>
      </div>

      <!-- Columna derecha -->
      <div class="flex flex-col gap-4">

        <!-- Alertas -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <div class="p-5 border-b border-slate-100 dark:border-slate-700">
            <h2 class="font-bold text-sm">Alertas del sistema</h2>
          </div>
          <div class="p-4 flex flex-col gap-3">
            {#each alertas as a}
              <div class="flex items-start gap-2.5 p-3 rounded-xl
                {a.tipo === 'warning' ? 'bg-amber-50 dark:bg-amber-900/20'
                 : a.tipo === 'error' ? 'bg-red-50 dark:bg-red-900/20'
                 : 'bg-blue-50 dark:bg-blue-900/20'}">
                <span class="material-symbols-outlined text-[18px] mt-0.5
                  {a.tipo === 'warning' ? 'text-amber-500'
                   : a.tipo === 'error' ? 'text-red-500'
                   : 'text-blue-500'}">
                  {a.tipo === 'warning' ? 'warning' : a.tipo === 'error' ? 'error' : 'info'}
                </span>
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{a.msg}</p>
              </div>
            {/each}
          </div>
        </div>

        <!-- Acciones rápidas -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4 flex flex-col gap-2">
          <h2 class="font-bold text-sm mb-1">Acciones rápidas</h2>
          <a href="/admin/empleados" class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
            <span class="material-symbols-outlined text-primary text-[20px]">person_add</span>
            <span class="text-sm">Nuevo empleado</span>
          </a>
          <a href="/admin/horarios" class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
            <span class="material-symbols-outlined text-violet-500 text-[20px]">schedule</span>
            <span class="text-sm">Asignar horario</span>
          </a>
          <a href="/admin/reportes" class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
            <span class="material-symbols-outlined text-green-500 text-[20px]">download</span>
            <span class="text-sm">Exportar reporte</span>
          </a>
        </div>

      </div>
    </div>
  </div>
</div>

<AdminBottomNav active="/admin" />
