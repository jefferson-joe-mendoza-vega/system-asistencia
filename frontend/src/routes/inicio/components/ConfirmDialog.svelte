<script>
  let visible = false
  let tipo = 'entrada' // 'entrada' o 'salida'
  let onConfirm = () => {}
  let onCancel = () => {}

  export async function mostrar(tipoRegistro, confirmCallback, cancelCallback) {
    tipo = tipoRegistro
    visible = true
    onConfirm = confirmCallback
    onCancel = cancelCallback
  }

  function confirmar() {
    visible = false
    onConfirm()
  }

  function cancelar() {
    visible = false
    onCancel()
  }
</script>

{#if visible}
  <!-- Backdrop oscuro -->
  <div class="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4 backdrop-blur-sm">
    <!-- Modal -->
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in-95 duration-200">
      <!-- Icono -->
      <div class="flex justify-center mb-4">
        <div class="size-16 rounded-full bg-primary/10 flex items-center justify-center">
          <span class="material-symbols-outlined text-3xl text-primary">
            {tipo === 'entrada' ? 'login' : 'logout'}
          </span>
        </div>
      </div>

      <!-- Título -->
      <h3 class="text-lg font-bold text-center text-slate-900 dark:text-white mb-2">
        {tipo === 'entrada' ? 'Registrar Entrada' : 'Registrar Salida'}
      </h3>

      <!-- Descripción -->
      <p class="text-center text-slate-600 dark:text-slate-400 text-sm mb-6">
        {tipo === 'entrada'
          ? '¿Estás seguro de que deseas marcar tu entrada de hoy?'
          : '¿Estás seguro de que deseas marcar tu salida de hoy?'}
      </p>

      <!-- Botones -->
      <div class="flex gap-3">
        <button
          on:click={cancelar}
          class="flex-1 px-4 py-3 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
          Cancelar
        </button>
        <button
          on:click={confirmar}
          class="flex-1 px-4 py-3 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all"
        >
          {tipo === 'entrada' ? 'Entrar' : 'Salir'}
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
