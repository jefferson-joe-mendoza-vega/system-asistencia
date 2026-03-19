<script>
  let { active = '/admin' } = $props();
  const links = [
    { href: '/admin',            icon: 'dashboard',     label: 'Dashboard'  },
    { href: '/admin/empleados',  icon: 'group',         label: 'Empleados'  },
    { href: '/admin/asistencia', icon: 'fact_check',    label: 'Asistencia' },
    { href: '/admin/horarios',   icon: 'calendar_month', label: 'Horarios'  },
    { href: '/admin/reportes',   icon: 'bar_chart',     label: 'Reportes'   },
    { href: '/admin/configuraciones', icon: 'settings', label: 'Configuraciones' },
  ];
</script>

<nav class="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50">
  <div class="flex justify-around items-center h-16 px-2">
    {#each links as link}
      <a href={link.href}
        class="flex flex-col items-center gap-0.5 px-2 relative {active === link.href ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}">
        {#if active === link.href}
          <div class="absolute -top-px w-8 h-0.5 bg-primary rounded-full"></div>
        {/if}
        <span class="material-symbols-outlined text-[22px] {active === link.href ? 'active-icon' : ''}">
          {link.icon}
        </span>
        <span class="text-[9px] font-bold uppercase tracking-wider">{link.label}</span>
      </a>
    {/each}
  </div>
</nav>
