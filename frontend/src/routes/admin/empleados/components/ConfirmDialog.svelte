<script>
  let { mostrar = false, titulo = '', descripcion = '', textoBtnCancelar = 'Cancelar', textoBtnConfirmar = 'Confirmar', onConfirmar, onCancelar, cargando = false } = $props();
</script>

{#if mostrar}
  <div class="fixed inset-0 z-40 flex items-center justify-center p-4">
    <button
      type="button"
      class="absolute inset-0 bg-black/30 dark:bg-black/50"
      aria-label="Cerrar diálogo"
      onclick={onCancelar}
    ></button>

    <div class="relative bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-sm w-full border border-slate-100 dark:border-slate-700">
      <!-- Encabezado -->
      <div class="p-6 border-b border-slate-100 dark:border-slate-700">
        <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">{titulo}</h2>
      </div>

      <!-- Contenido -->
      <div class="p-6">
        <p class="text-sm text-slate-600 dark:text-slate-300">{descripcion}</p>
      </div>

      <!-- Botones -->
      <div class="p-6 border-t border-slate-100 dark:border-slate-700 flex gap-3">
        <button
          onclick={onCancelar}
          disabled={cargando}
          class="flex-1 px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {textoBtnCancelar}
        </button>
        <button
          onclick={onConfirmar}
          disabled={cargando}
          class="flex-1 px-4 py-2.5 text-sm font-semibold rounded-lg bg-red-500 text-white hover:bg-red-600 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {#if cargando}
            <span class="material-symbols-outlined text-[18px] animate-spin">settings</span>
          {/if}
          {textoBtnConfirmar}
        </button>
      </div>
    </div>
  </div>
{/if}
