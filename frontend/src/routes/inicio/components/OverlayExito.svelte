<script>
  // El padre llama a mostrar() mediante bind:this
  export async function mostrar() {
    overlayVisible = true
    await tick()
    // pequeño delay para que el browser pinte primero
    await new Promise(r => setTimeout(r, 80))
    contentVisible = true

    await new Promise(r => setTimeout(r, 2000))

    contentVisible = false
    await new Promise(r => setTimeout(r, 300))
    overlayVisible = false
  }

  import { tick } from 'svelte'
  let overlayVisible = false
  let contentVisible = false
</script>

{#if overlayVisible}
<div
  id="ov"
  class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity duration-300"
  class:opacity-0={!overlayVisible}
  class:opacity-100={overlayVisible}
>
  <div
    id="ovc"
    class="flex flex-col items-center gap-4 transition-all duration-[400ms] ease-out"
    class:scale-75={!contentVisible}
    class:scale-100={contentVisible}
    class:opacity-0={!contentVisible}
    class:opacity-100={contentVisible}
  >
    <div class="size-24 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/40">
      <span class="material-symbols-outlined text-white text-[56px]">check</span>
    </div>
    <div class="text-center">
      <p class="text-white text-xl font-bold">¡Asistencia registrada!</p>
      <p class="text-white/70 text-sm mt-1">Registro exitoso • 08:02 AM</p>
    </div>
  </div>
</div>
{/if}
