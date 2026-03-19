<script>
    let { active = "/" } = $props();
</script>

<nav class="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe z-50 transition-colors duration-300">
    <div class="flex justify-around items-center h-20 max-w-md mx-auto px-4">
        
        <!-- Inicio -->
        <a class="flex flex-col items-center gap-1 {active === '/' ? 'text-[#137fec] relative' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors'}" href="/">
            {#if active === "/"}
                <div class="absolute -top-1 w-8 h-1 bg-[#137fec] rounded-full"></div>
            {/if}
            <span class="material-symbols-outlined {active === '/' ? 'active-icon mt-1' : ''}">home</span> 
            <span class="text-[10px] font-bold uppercase tracking-wider">Inicio</span>
        </a> 
        
        <!-- Historial -->
        <a class="flex flex-col items-center gap-1 {active === '/historial' ? 'text-[#137fec] relative' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors'}" href="/historial">
            {#if active === "/historial"}
                <div class="absolute -top-1 w-8 h-1 bg-[#137fec] rounded-full"></div>
            {/if}
            <span class="material-symbols-outlined {active === '/historial' ? 'active-icon mt-1' : ''}">history</span> 
            <span class="text-[10px] font-bold uppercase tracking-wider">Historial</span>
        </a> 
        
        <!-- Horario -->
        <a class="flex flex-col items-center gap-1 {active === '/horario' ? 'text-[#137fec] relative' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors'}" href="/horario">
            {#if active === "/horario"}
                <div class="absolute -top-1 w-8 h-1 bg-[#137fec] rounded-full"></div>
            {/if}
            <span class="material-symbols-outlined {active === '/horario' ? 'active-icon mt-1' : ''}">calendar_month</span> 
            <span class="text-[10px] font-bold uppercase tracking-wider">Horario</span>
        </a> 
        
        <!-- Perfil -->
        <button type="button" class="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
            <span class="material-symbols-outlined">person</span> 
            <span class="text-[10px] font-bold uppercase tracking-wider">Perfil</span>
        </button>
        
    </div>
</nav>
