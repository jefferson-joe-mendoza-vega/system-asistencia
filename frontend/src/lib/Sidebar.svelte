<script>
    let { active = "/" } = $props();
</script>

<aside id="sidebar" class="bg-white dark:bg-slate-900 z-50">
    <div class="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
        <img class="size-9 rounded-full border-2 border-primary/20 object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDf3oUxExFq4uaATfs3zNsTjaKIUlS6J3lc1r1xIJ4lZb_D_E2fdA6Rz44Z6Ovtn-8KbIrx-cvSPxNp0ZfoGvXTwsABeXfLJSINKScqbffIOrWB9fZ-d2QRN8MbN8UIfaQe02XxFfN80D60ushhPi63DjHcpPrEe-8dW266kzDQygMgHQlfAXUhF7kAjlyoQ0G0UoCv2nqXylJxprR5glxc-xHfMn4DYcDtEjAmb4DYcDtEjAtlU8eMwRwV3FhJ3gUxtIjylCgo7eQviQquseqgjzr" alt="Foto de perfil"> 
        <div>
            <p class="text-[11px] text-slate-400">Buenos días,</p> 
            <p class="text-sm font-bold">Alex Johnson</p>
        </div>
    </div> 
    
    <nav class="flex flex-col gap-1 p-3 flex-1">
        <span class="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 mt-1">Principal</span> 
        <a class="sl {active === '/' ? 'active' : ''}" href="/"><span class="material-symbols-outlined text-[20px]">home</span>Inicio</a> 
        <a class="sl {active === '/historial' ? 'active' : ''}" href="/historial"><span class="material-symbols-outlined text-[20px]">history</span>Historial</a> 
        <a class="sl {active === '/horario' ? 'active' : ''}" href="/horario"><span class="material-symbols-outlined text-[20px]">calendar_month</span>Horario</a> 
        
        <span class="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 mt-3">Cuenta</span> 
        <a class="sl" href="#"><span class="material-symbols-outlined text-[20px]">help</span>Ayuda</a> 
        <a class="sl" href="#"><span class="material-symbols-outlined text-[20px]">settings</span>Configuración</a>
    </nav> 
    
    <div class="p-3 border-t border-slate-100 dark:border-slate-800">
        <a class="sl !text-red-400 hover:!bg-red-50 hover:!text-red-500" href="#"><span class="material-symbols-outlined text-[20px]">logout</span>Cerrar sesión</a>
    </div>
</aside>
