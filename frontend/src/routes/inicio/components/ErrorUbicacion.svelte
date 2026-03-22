<script>
  let visible = false
  let onReintentar = () => {}
  let ipNoAutorizada = ''

  export async function mostrar(ipPublica, reintentar) {
    ipNoAutorizada = ipPublica
    visible = true
    onReintentar = reintentar
  }

  function reintentar() {
    visible = false
    onReintentar()
  }

  function cerrar() {
    visible = false
  }
</script>

{#if visible}
  <!-- Backdrop oscuro -->
  <div class="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4 backdrop-blur-sm">
    <!-- Modal -->
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in-95 duration-200">
      <!-- Icono de error -->
      <div class="flex justify-center mb-4">
        <div class="size-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <span class="material-symbols-outlined text-3xl text-red-500">block_location</span>
        </div>
      </div>

      <!-- Título -->
      <h3 class="text-lg font-bold text-center text-slate-900 dark:text-white mb-2">
        Ubicación No Autorizada
      </h3>

      <!-- Descripción -->
      <p class="text-center text-slate-600 dark:text-slate-400 text-sm mb-4">
        No estás en la zona asignada. Tu dirección IP actual no coincide con las IPs autorizadas.
      </p>

      <!-- IP actual -->
      <div class="bg-slate-100 dark:bg-slate-700 rounded-lg p-3 mb-6 text-center">
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-1">Tu IP pública:</p>
        <p class="font-mono text-sm text-slate-900 dark:text-white break-all">{ipNoAutorizada}</p>
      </div>

      <!-- Mensajes de ayuda -->
      <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-6">
        <p class="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
          <strong>💡 Sugerencias:</strong>
          <br/>
          • Verifica estar en una red autorizada
          <br/>
          • Si cambiaste de red, contacta a Recursos Humanos
          <br/>
          • Puedes reintentar en una zona autorizada
        </p>
      </div>

      <!-- Botones -->
      <div class="flex gap-3">
        <button
          onclick={cerrar}
          class="flex-1 px-4 py-3 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
          Cerrar
        </button>
        <button
          onclick={reintentar}
          class="flex-1 px-4 py-3 rounded-lg bg-orange-500 text-white font-semibold hover:bg-orange-600 active:scale-[0.98] transition-all"
        >
          Reintentar
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes zoomIn {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  :global(.animate-in) {
    animation: fadeIn 0.2s ease-out;
  }

  :global(.fade-in) {
    animation: fadeIn 0.2s ease-out;
  }

  :global(.zoom-in-95) {
    animation: zoomIn 0.2s ease-out;
  }
</style>
