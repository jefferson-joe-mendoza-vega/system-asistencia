<script>
  import { onMount, onDestroy } from 'svelte'

  let { empleado, onVolver, onGuardarRostro } = $props()

  let videoEl    = $state(null)
  let canvasEl   = $state(null)
  let stream     = $state(null)
  let captured   = $state(null) // base64 de la foto capturada
  let camError   = $state('')
  let guardando  = $state(false)
  let contador   = $state(null)// cuenta regresiva antes de disparar
  let fotos      = $state([])  // fotos ya guardadas en esta sesión

  onMount(async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false })
      if (videoEl) videoEl.srcObject = stream
    } catch(e) {
      camError = 'No se pudo acceder a la cámara. Verifica los permisos.'
    }
  })

  onDestroy(() => {
    stream?.getTracks().forEach(t => t.stop())
  })

  function capturar() {
    if (!videoEl || !canvasEl) return
    // Cuenta regresiva 3…2…1
    contador = 3
    const interval = setInterval(() => {
      contador--
      if (contador <= 0) {
        clearInterval(interval)
        contador = null
        dispararCaptura()
      }
    }, 1000)
  }

  function dispararCaptura() {
    const ctx = canvasEl.getContext('2d')
    canvasEl.width  = videoEl.videoWidth
    canvasEl.height = videoEl.videoHeight
    ctx.save()
    ctx.scale(-1, 1)
    ctx.drawImage(videoEl, -canvasEl.width, 0)
    ctx.restore()
    captured = canvasEl.toDataURL('image/jpeg', 0.85)
  }

  function descartar() { captured = null }

  async function guardar() {
    if (!captured) return
    guardando = true
    // En producción: enviar al API → POST /api/empleados/:id/rostros
    await new Promise(r => setTimeout(r, 900))
    fotos = [...fotos, { url: captured, creado_en: new Date().toISOString() }]
    captured = null
    guardando = false
    onGuardarRostro?.({ url: captured, empleado_id: empleado.id })
  }
</script>

<div class="max-w-2xl mx-auto space-y-5">

  <!-- Header -->
  <div class="flex items-center gap-3">
    <button onclick={onVolver}
      class="size-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors shrink-0">
      <span class="material-symbols-outlined text-[20px]">arrow_back</span>
    </button>
    <div>
      <h2 class="font-bold text-base">Registro de rostro</h2>
      <p class="text-xs text-slate-400">Empleado: <span class="font-semibold text-slate-600 dark:text-slate-300">{empleado?.nombre}</span></p>
    </div>
  </div>

  <!-- Instrucciones -->
  <div class="flex gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
    <span class="material-symbols-outlined text-blue-500 text-[20px] shrink-0 mt-0.5">info</span>
    <p class="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
      Centra tu rostro en el encuadre con buena iluminación. Registra <strong>al menos 3 fotos</strong> desde ángulos ligeramente diferentes para mejorar la precisión del reconocimiento.
    </p>
  </div>

  <!-- Cámara -->
  <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">

    {#if camError}
      <div class="aspect-video flex flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-900/50">
        <span class="material-symbols-outlined text-red-400 text-[48px]">videocam_off</span>
        <p class="text-sm text-slate-500">{camError}</p>
      </div>

    {:else if captured}
      <!-- Preview de foto capturada -->
      <div class="relative">
        <img src={captured} alt="Captura" class="w-full aspect-video object-cover">
        <div class="absolute inset-0 bg-black/20 flex items-center justify-center">
          <div class="bg-green-500/90 backdrop-blur-sm rounded-full px-5 py-2.5 flex items-center gap-2">
            <span class="material-symbols-outlined text-white text-[20px]">check_circle</span>
            <span class="text-white text-sm font-bold">Foto capturada</span>
          </div>
        </div>
      </div>

    {:else}
      <!-- Video en vivo -->
      <div class="relative aspect-video bg-black overflow-hidden">
        <!-- svelte-ignore a11y_media_has_caption -->
        <video bind:this={videoEl} autoplay playsinline muted
          class="w-full h-full object-cover" style="transform:scaleX(-1)"></video>

        <!-- Guía facial -->
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div class="w-48 h-56 rounded-full border-2 border-white/60 border-dashed shadow-[0_0_0_9999px_rgba(0,0,0,0.3)]"></div>
        </div>

        <!-- Cuenta regresiva -->
        {#if contador !== null}
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span class="text-white text-8xl font-black drop-shadow-lg" style="text-shadow:0 0 30px rgba(255,255,255,0.5)">
              {contador}
            </span>
          </div>
        {/if}

        <!-- Esquinas decorativas -->
        <div class="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-white/70 rounded-tl-lg"></div>
        <div class="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white/70 rounded-tr-lg"></div>
        <div class="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-white/70 rounded-bl-lg"></div>
        <div class="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-white/70 rounded-br-lg"></div>
      </div>
    {/if}

    <!-- Canvas oculto para captura -->
    <canvas bind:this={canvasEl} class="hidden"></canvas>

    <!-- Controles -->
    <div class="p-5 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-700">
      {#if captured}
        <button onclick={descartar}
          class="flex flex-1 items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition">
          <span class="material-symbols-outlined text-[18px]">refresh</span>
          Repetir
        </button>
        <button onclick={guardar} disabled={guardando}
          class="flex flex-1 items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 active:scale-95 transition shadow-sm disabled:opacity-60">
          {#if guardando}
            <svg class="animate-spin size-4" viewBox="0 0 24 24" fill="none">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Guardando...
          {:else}
            <span class="material-symbols-outlined text-[18px]">save</span>
            Guardar rostro
          {/if}
        </button>
      {:else}
        <p class="text-xs text-slate-400 flex-1">{contador !== null ? `Capturando en ${contador}s...` : 'Posiciona tu rostro y presiona capturar'}</p>
        <button onclick={capturar} disabled={contador !== null || !!camError}
          class="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 active:scale-95 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
          <span class="material-symbols-outlined text-[18px]">photo_camera</span>
          {contador !== null ? `${contador}...` : 'Capturar'}
        </button>
      {/if}
    </div>
  </div>

  <!-- Fotos de esta sesión -->
  {#if fotos.length > 0}
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-sm">Capturados en esta sesión</h3>
        <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400">
          {fotos.length} foto{fotos.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div class="grid grid-cols-4 gap-3">
        {#each fotos as f}
          <div class="aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
            <img src={f.url} alt="Rostro" class="w-full h-full object-cover">
          </div>
        {/each}
      </div>
      <p class="mt-3 text-xs text-green-600 flex items-center gap-1">
        <span class="material-symbols-outlined text-[14px]">check_circle</span>
        {fotos.length} rostro{fotos.length !== 1 ? 's guardados' : ' guardado'} correctamente
      </p>
    </div>
  {/if}

</div>
