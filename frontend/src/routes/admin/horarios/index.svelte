<script>
  import AdminSidebar   from '../components/AdminSidebar.svelte'
  import AdminBottomNav from '../components/AdminBottomNav.svelte'
  import AdminHeader    from '../components/AdminHeader.svelte'

  const DIAS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']

  const horarios = [
    { empleado: 'Ana García',   cargo: 'Desarrolladora', turno: 'Mañana',  entrada: '08:00', salida: '17:00', dias: ['Lunes','Martes','Miércoles','Jueves','Viernes'] },
    { empleado: 'Carlos Ruiz',  cargo: 'Diseñador UI',   turno: 'Mañana',  entrada: '09:00', salida: '18:00', dias: ['Lunes','Miércoles','Viernes'] },
    { empleado: 'María López',  cargo: 'Contadora',      turno: 'Mañana',  entrada: '07:30', salida: '16:30', dias: ['Lunes','Martes','Miércoles','Jueves','Viernes'] },
    { empleado: 'Laura Díaz',   cargo: 'RR.HH.',         turno: 'Mañana',  entrada: '08:00', salida: '17:00', dias: ['Lunes','Martes','Miércoles','Jueves'] },
    { empleado: 'Juan Morales', cargo: 'Soporte técnico', turno: 'Noche',  entrada: '20:00', salida: '04:00', dias: ['Lunes','Miércoles','Viernes','Sábado'] },
  ]

  const turnoColor = (t) => ({
    'Mañana': 'bg-blue-100 text-blue-700', 'Tarde': 'bg-amber-100 text-amber-700',
    'Noche':  'bg-violet-100 text-violet-700',
  }[t] ?? 'bg-slate-100 text-slate-600')
</script>

<AdminSidebar active="/admin/horarios" />

<div id="main-wrapper" class="bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  <AdminHeader title="Horarios" subtitle="Gestión de turnos y jornadas laborales" />

  <div id="pc" class="p-5 pb-24 lg:pb-8 space-y-5" style="display:block !important">

    <!-- Toolbar -->
    <div class="flex justify-between items-center">
      <p class="text-sm text-slate-400">{horarios.length} horarios configurados</p>
      <button class="flex items-center gap-2 px-4 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition shadow-sm">
        <span class="material-symbols-outlined text-[18px]">add</span>
        Asignar horario
      </button>
    </div>

    <!-- Cards de horarios -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {#each horarios as h}
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div class="flex items-center gap-3">
              <div class="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                {h.empleado.split(' ').map(n=>n[0]).join('').slice(0,2)}
              </div>
              <div>
                <p class="font-semibold text-sm">{h.empleado}</p>
                <p class="text-xs text-slate-400">{h.cargo}</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full {turnoColor(h.turno)}">{h.turno}</span>
              <button class="size-7 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition">
                <span class="material-symbols-outlined text-[16px]">edit</span>
              </button>
            </div>
          </div>

          <!-- Horario entrada/salida -->
          <div class="flex items-center gap-4 mb-4 p-3 bg-slate-50 dark:bg-slate-700/40 rounded-xl">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-green-500 text-[16px]">login</span>
              <span class="text-sm font-mono font-bold">{h.entrada}</span>
            </div>
            <div class="flex-1 h-px bg-slate-200 dark:bg-slate-600 relative">
              <span class="material-symbols-outlined text-slate-300 text-[14px] absolute left-1/2 -translate-x-1/2 -translate-y-1/2 top-1/2">arrow_forward</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-red-400 text-[16px]">logout</span>
              <span class="text-sm font-mono font-bold">{h.salida}</span>
            </div>
          </div>

          <!-- Días -->
          <div class="flex gap-1.5 flex-wrap">
            {#each DIAS as dia}
              <span class="text-[11px] font-semibold px-2 py-1 rounded-lg
                {h.dias.includes(dia)
                  ? 'bg-primary/10 text-primary'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-300 dark:text-slate-600'}">
                {dia.slice(0,3)}
              </span>
            {/each}
          </div>
        </div>
      {/each}
    </div>

  </div>
</div>

<AdminBottomNav active="/admin/horarios" />
