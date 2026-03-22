<script>
  import { logout, getAuthUser } from '../../../lib/auth.js'

  let { active = '/admin' } = $props();

  const links = [
    { href: '/admin',             icon: 'dashboard',     label: 'Dashboard'  },
    { href: '/admin/empleados',   icon: 'group',         label: 'Empleados'  },
    { href: '/admin/asistencia',  icon: 'fact_check',    label: 'Asistencia' },
    { href: '/admin/horarios',    icon: 'calendar_month', label: 'Horarios'  },
    { href: '/admin/reportes',    icon: 'bar_chart',     label: 'Reportes'   },
  ];

  const configLinks = [
    { href: '/admin/configuraciones', icon: 'settings', label: 'Configuraciones' },
  ];

  let user = $derived(getAuthUser())

  function handleLogout() {
    logout()
    window.location.href = '/'
  }

  function navigate(href) {
    window.history.pushState(null, '', href)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
</script>

<aside id="sidebar" class="bg-white dark:bg-slate-900 z-50">
  <!-- Header marca admin -->
  <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
    <div class="size-9 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-sm">
      <span class="material-symbols-outlined text-white text-[20px]">admin_panel_settings</span>
    </div>
    <div>
      <p class="text-[10px] text-slate-400 uppercase tracking-widest">Panel</p>
      <p class="text-sm font-bold text-primary">Administrador</p>
    </div>
  </div>

  <!-- Nav links -->
  <nav class="flex flex-col gap-1 p-3 flex-1">
    <span class="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 mt-1">General</span>
    {#each links as link}
      <a class="sl {active === link.href ? 'active' : ''}" href={link.href}>
        <span class="material-symbols-outlined text-[20px]">{link.icon}</span>
        {link.label}
      </a>
    {/each}

    <span class="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 mt-3">Configuración</span>
    {#each configLinks as link}
      <a class="sl {active === link.href ? 'active' : ''}" href={link.href}>
        <span class="material-symbols-outlined text-[20px]">{link.icon}</span>
        {link.label}
      </a>
    {/each}

    <span class="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 mt-3">Sistema</span>
    <a class="sl" href="/"><span class="material-symbols-outlined text-[20px]">arrow_back</span>Volver al inicio</a>
  </nav>

  <!-- Perfil admin -->
  <div class="p-4 border-t border-slate-100 dark:border-slate-800">
    <div class="flex items-center gap-3">
      <img class="size-8 rounded-full object-cover border-2 border-primary/20"
        src="https://api.dicebear.com/7.x/avataaars/svg?seed=jefferson"
        alt="Admin">
      <div class="flex-1 min-w-0">
        <p class="text-xs font-bold truncate">Alex Johnson</p>
        <p class="text-[10px] text-slate-400">Administrador</p>
      </div>
      <button type="button" class="sl !p-2 !text-red-400 hover:!bg-red-50 hover:!text-red-500 shrink-0">
        <span class="material-symbols-outlined text-[18px]">logout</span>
      </button>
    </div>
  </div>
</aside>
