<script>
  import { onMount } from 'svelte';
  
  let empleadoNombre = 'Usuario';
  let fechaHoy = 'Cargando...';
  
  onMount(() => {
    // Obtener nombre de localStorage
    const nombre = localStorage.getItem('empleado_nombre');
    if (nombre) {
      empleadoNombre = nombre;
    }
    
    // Obtener fecha de hoy
    const hoy = new Date();
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    fechaHoy = hoy.toLocaleDateString('es-PE', opciones);
  });
</script>

<!-- Header Desktop — sticky, visible solo en pantallas grandes (CSS Global) -->
<header
  id="dh"
  class="items-center justify-between px-7 py-4 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm border-b border-slate-100 dark:border-slate-800 sticky top-0 z-30"
>
  <div>
    <h1 class="text-base font-bold">Buenos días, {empleadoNombre}</h1>
    <p class="text-xs text-slate-400">{fechaHoy}</p>
  </div>
  <button class="size-9 flex items-center justify-center rounded-xl bg-bg dark:bg-slate-800 text-slate-500 hover:bg-slate-100 transition-colors">
    <span class="material-symbols-outlined text-[20px]">notifications</span>
  </button>
</header>
