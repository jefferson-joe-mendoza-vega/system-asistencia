<script>
  const sleep = ms => new Promise(r => setTimeout(r, ms))

  let { visible = $bindable(false) } = $props()

  let containerEl

  /** Anima tarjetas hasta la de escaneo facial, luego abre el escáner */
  export async function animar() {
    if (!containerEl) {
      console.error('containerEl no está disponible')
      return
    }
    
    await sleep(100)
    const cards = [...containerEl.querySelectorAll('.cc')]

    // Animar tarjetas 0, 1 (Inicio de turno, Ubicación)
    for (let i = 0; i < 2; i++) {
      const card = cards[i]
      // 1. Fade-in + slide-up
      card.classList.remove('opacity-0', 'translate-y-4')
      card.classList.add('opacity-100', 'translate-y-0')
      await sleep(200)

      // 2. Dibuja el borde SVG
      const path = card.querySelector('.bp')
      if (path) {
        const rect = path.getBoundingClientRect()
        const perim = (rect.width + rect.height) * 2
        path.style.strokeDasharray = perim
        path.style.strokeDashoffset = perim
        void path.offsetWidth // force reflow
        path.style.transition = 'stroke-dashoffset 0.6s ease-in-out'
        path.style.strokeDashoffset = '0'
        await sleep(600)

        // 3. Desvanece el borde
        path.style.transition = 'opacity 0.3s'
        path.style.opacity = '0'

        // 4. Aparece el check
        const sc = card.querySelector('.sc')
        if (sc) {
          sc.classList.remove('scale-0', 'opacity-0')
          sc.classList.add('scale-100', 'opacity-100')
        }
        await sleep(250)
      }
      currentCardIndex = i
    }

    // Guardar posición para reanudar después
    sessionStorage.setItem('contextoCardIndex', '2')

    // Abrir escáner
    window.location.href = '/escaner?quick=true'
  }

  /** Continúa la animación desde la tarjeta de escaneo facial (índice 2) */
  export async function continuarAnimacion() {
    if (!containerEl) return
    
    await sleep(50)
    const cards = [...containerEl.querySelectorAll('.cc')]

    // Continuar desde tarjeta 2 (Escaneo Facial) y tarjeta 3 (Dispositivo)
    for (let i = 2; i < cards.length; i++) {
      const card = cards[i]
      // 1. Fade-in + slide-up
      card.classList.remove('opacity-0', 'translate-y-4')
      card.classList.add('opacity-100', 'translate-y-0')
      await sleep(200)

      // 2. Dibuja el borde SVG
      const path = card.querySelector('.bp')
      if (path) {
        const rect = path.getBoundingClientRect()
        const perim = (rect.width + rect.height) * 2
        path.style.strokeDasharray = perim
        path.style.strokeDashoffset = perim
        void path.offsetWidth // force reflow
        path.style.transition = 'stroke-dashoffset 0.6s ease-in-out'
        path.style.strokeDashoffset = '0'
        await sleep(600)

        // 3. Desvanece el borde
        path.style.transition = 'opacity 0.3s'
        path.style.opacity = '0'

        // 4. Aparece el check
        const sc = card.querySelector('.sc')
        if (sc) {
          sc.classList.remove('scale-0', 'opacity-0')
          sc.classList.add('scale-100', 'opacity-100')
        }
        await sleep(250)
      }
      currentCardIndex = i
    }

    // Limpiar sessionStorage
    sessionStorage.removeItem('contextoCardIndex')
  }

  /** Resetea todas las tarjetas al estado inicial */
  export function reset() {
    if (!containerEl) return
    const cards = [...containerEl.querySelectorAll('.cc')]
    cards.forEach(card => {
      card.classList.add('opacity-0', 'translate-y-4')
      card.classList.remove('opacity-100', 'translate-y-0')

      const path = card.querySelector('.bp')
      if (path) {
        path.style.transition = 'none'
        path.style.opacity = '1'
        path.style.strokeDashoffset = path.style.strokeDasharray || '2000'
      }

      const sc = card.querySelector('.sc')
      if (sc) {
        sc.classList.add('scale-0', 'opacity-0')
        sc.classList.remove('scale-100', 'opacity-100')
      }
    })
  }
</script>

{#if visible}
<div bind:this={containerEl} id="ctx">
  <h3 class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Contexto de Hoy</h3>

  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

    <!-- Tarjeta 1: Inicio de turno -->
    <div class="cc opacity-0 translate-y-4 relative flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300">
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-10 rounded-xl">
        <rect class="bp" fill="none" rx="12" stroke="#22c55e" stroke-width="3" style="stroke-dasharray:2000;stroke-dashoffset:2000"></rect>
      </svg>
      <div class="sc absolute -right-2 -top-2 size-6 rounded-full bg-green-500 text-white flex items-center justify-center scale-0 opacity-0 transition-all duration-300 z-20 shadow-md">
        <span class="material-symbols-outlined text-[14px]">check</span>
      </div>
      <div class="size-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
        <span class="material-symbols-outlined text-[18px]">schedule</span>
      </div>
      <div>
        <p class="text-xs text-slate-400">Inicio de turno</p>
        <p class="font-semibold text-sm">09:00 AM</p>
      </div>
    </div>

    <!-- Tarjeta 2: Ubicación -->
    <div class="cc opacity-0 translate-y-4 relative flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300">
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-10 rounded-xl">
        <rect class="bp" fill="none" rx="12" stroke="#22c55e" stroke-width="3" style="stroke-dasharray:2000;stroke-dashoffset:2000"></rect>
      </svg>
      <div class="sc absolute -right-2 -top-2 size-6 rounded-full bg-green-500 text-white flex items-center justify-center scale-0 opacity-0 transition-all duration-300 z-20 shadow-md">
        <span class="material-symbols-outlined text-[14px]">check</span>
      </div>
      <div class="size-9 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500 shrink-0">
        <span class="material-symbols-outlined text-[18px]">location_on</span>
      </div>
      <div>
        <p class="text-xs text-slate-400">Ubicación</p>
        <p class="font-semibold text-sm text-green-600">En perímetro</p>
      </div>
    </div>

    <!-- Tarjeta 3: Escaneo Facial -->
    <div class="cc opacity-0 translate-y-4 relative flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300">
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-10 rounded-xl">
        <rect class="bp" fill="none" rx="12" stroke="#22c55e" stroke-width="3" style="stroke-dasharray:2000;stroke-dashoffset:2000"></rect>
      </svg>
      <div class="sc absolute -right-2 -top-2 size-6 rounded-full bg-green-500 text-white flex items-center justify-center scale-0 opacity-0 transition-all duration-300 z-20 shadow-md">
        <span class="material-symbols-outlined text-[14px]">check</span>
      </div>
      <div class="size-9 rounded-lg bg-[#1363ec]/10 flex items-center justify-center text-[#1363ec] shrink-0">
        <span class="material-symbols-outlined text-[18px]">face</span>
      </div>
      <div>
        <p class="text-xs text-slate-400">Escaneo Facial</p>
        <p class="font-semibold text-sm text-green-600">Verificado</p>
      </div>
    </div>

    <!-- Tarjeta 3: Dispositivo -->
    <div class="cc opacity-0 translate-y-4 relative flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300">
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-10 rounded-xl">
        <rect class="bp" fill="none" rx="12" stroke="#22c55e" stroke-width="3" style="stroke-dasharray:2000;stroke-dashoffset:2000"></rect>
      </svg>
      <div class="sc absolute -right-2 -top-2 size-6 rounded-full bg-green-500 text-white flex items-center justify-center scale-0 opacity-0 transition-all duration-300 z-20 shadow-md">
        <span class="material-symbols-outlined text-[14px]">check</span>
      </div>
      <div class="size-9 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0">
        <span class="material-symbols-outlined text-[18px]">phonelink_setup</span>
      </div>
      <div>
        <p class="text-xs text-slate-400">Dispositivo</p>
        <p class="font-semibold text-sm">ID: 8829</p>
      </div>
    </div>

  </div>
</div>
{/if}
