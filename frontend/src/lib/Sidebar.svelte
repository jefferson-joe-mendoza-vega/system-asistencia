<script>
    import { onMount } from 'svelte';
    
    let { active = "/" } = $props();
    let empleadoNombre = 'Usuario';
    
    onMount(() => {
        const nombre = localStorage.getItem('empleado_nombre');
        if (nombre) {
            empleadoNombre = nombre;
        }
    });
</script>

<aside id="sidebar" class="bg-white dark:bg-slate-900 z-50">
    <div class="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
        <img class="size-9 rounded-full border-2 border-primary/20 object-cover" src="https://api.dicebear.com/7.x/avataaars/svg?seed=jefferson" alt="Foto de perfil"> 
        <div>
            <p class="text-[11px] text-slate-400">Buenos días,</p> 
            <p class="text-sm font-bold">{empleadoNombre}</p>
        </div>
    </div> 
    
    <nav class="flex flex-col gap-1 p-3 flex-1">
        <span class="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 mt-1">Principal</span> 
        <a class="sl {active === '/' ? 'active' : ''}" href="/"><span class="material-symbols-outlined text-[20px]">home</span>Inicio</a> 
        <a class="sl {active === '/historial' ? 'active' : ''}" href="/historial"><span class="material-symbols-outlined text-[20px]">history</span>Historial</a> 
        <a class="sl {active === '/horario' ? 'active' : ''}" href="/horario"><span class="material-symbols-outlined text-[20px]">calendar_month</span>Horario</a> 
        
        <span class="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 mt-3">Cuenta</span> 
        <button type="button" class="sl"><span class="material-symbols-outlined text-[20px]">help</span>Ayuda</button>
        <button type="button" class="sl"><span class="material-symbols-outlined text-[20px]">settings</span>Configuración</button>
    </nav> 
    
    <div class="p-3 border-t border-slate-100 dark:border-slate-800">
        <button type="button" class="sl !text-red-400 hover:!bg-red-50 hover:!text-red-500"><span class="material-symbols-outlined text-[20px]">logout</span>Cerrar sesión</button>
    </div>
</aside>
