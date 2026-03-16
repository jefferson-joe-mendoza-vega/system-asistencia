<script>
  // Callback que llama el padre cuando se presiona el botón
  export let onRegistrar = () => {}
</script>

<!-- Tarjeta de estado de asistencia con gradiente azul -->
<div class="p-6 rounded-xl bg-gradient-to-br from-primary to-blue-700 shadow-lg shadow-primary/20 relative overflow-hidden">
  <!-- Fondo decorativo -->
  <div class="absolute -right-4 -top-4 size-36 bg-white/10 rounded-full blur-3xl"></div>

  <div class="relative z-10 lg:flex lg:items-center lg:gap-6">
    <!-- Texto izquierdo -->
    <div class="flex-1">
      <div class="flex items-center gap-2 text-white/80 mb-1">
        <span class="material-symbols-outlined text-sm">info</span>
        <span class="text-xs font-medium uppercase tracking-wider">Estado de Asistencia</span>
      </div>
      <h2 class="text-2xl font-bold text-white mb-4">Sin registrar entrada</h2>
      <p class="text-white/60 text-xs hidden lg:block">Se requiere verificación biométrica</p>
    </div>

    <!-- Botón de registro -->
    <button
      id="btn-registrar"
      on:click={onRegistrar}
      class="w-full lg:w-auto px-6 py-4 bg-white text-primary font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-blue-50 active:scale-[0.98] transition-all whitespace-nowrap"
    >
      <span class="material-symbols-outlined">fingerprint</span>
      <span class="lg:hidden">Iniciar jornada / Registrar entrada</span>
      <span class="hidden lg:inline">Registrar entrada</span>
    </button>

    <p class="text-center text-white/70 text-xs mt-3 lg:hidden">Se requiere verificación biométrica</p>
  </div>
</div>
