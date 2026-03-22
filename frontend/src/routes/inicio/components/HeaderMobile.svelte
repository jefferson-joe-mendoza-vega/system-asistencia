<script>
  import { onMount } from 'svelte';
  
  let empleadoNombre = 'Usuario';
  
  onMount(() => {
    // Obtener nombre de localStorage (guardado en el escáner)
    const nombre = localStorage.getItem('empleado_nombre');
    if (nombre) {
      empleadoNombre = nombre;
    }
  });
</script>

<!-- Header Mobile — visible solo en pantallas pequeñas (CSS Global) -->
<header id="mh" class="items-center justify-between p-4">
  <div class="flex items-center gap-3">
    <img
      class="size-12 rounded-full border-2 border-primary/20 object-cover"
      src="https://api.dicebear.com/7.x/avataaars/svg?seed=jefferson"
      alt="Foto de perfil"
    />
    <div>
      <p class="text-xs text-slate-500">Buenos días,</p>
      <h1 class="text-lg font-bold">{empleadoNombre}</h1>
    </div>
  </div>
  <button class="size-10 flex items-center justify-center rounded-xl bg-white dark:bg-slate-800 shadow-sm text-slate-600">
    <span class="material-symbols-outlined">notifications</span>
  </button>
</header>
