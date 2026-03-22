<script>
  import { obtenerHoraPerú, verificarIPAutorizada, obtenerDispositivoID, obtenerIPPublica } from '../../../lib/api/eventos.js';
  import { iniciarSecuencia, completarPaso, validarSecuencia, limpiarSecuencia, SEQUENCE_STEPS, obtenerProgreso } from '../../../lib/verificacionSequence.js';
  
  const sleep = ms => new Promise(r => setTimeout(r, ms))

  let { visible = $bindable(false) } = $props()

  let containerEl = $state(null)
  let currentCardIndex = 0

  // Estado de verificaciones
  let horaPerú = $state('--:--')
  let ubicacionVerificada = $state(false)
  let ubicacionMensaje = $state('Verificando...')
  let deviceId = $state('...')
  let progreso = $state(0)

  // Inicializar datos
  async function inicializarDatos() {
    // Hora Perú
    const { hora } = obtenerHoraPerú();
    horaPerú = hora;
    completarPaso(SEQUENCE_STEPS.HORA, { hora });

    // Device ID
    deviceId = obtenerDispositivoID().substring(0, 8).toUpperCase();

    // Verificar IP
    const ipPublica = await obtenerIPPublica();
    const { autorizada, nombre } = await verificarIPAutorizada(ipPublica);
    ubicacionVerificada = autorizada;
    ubicacionMensaje = autorizada ? `${nombre || 'Autorizado'}` : '❌ No autorizado';
    completarPaso(SEQUENCE_STEPS.UBICACION, { ip: ipPublica, autorizada, nombre });

    // Guardar en sessionStorage para usar después
    sessionStorage.setItem('ip_verificada', autorizada ? 'true' : 'false');
    sessionStorage.setItem('ip_publica', ipPublica);
    sessionStorage.setItem('dispositivo_id', obtenerDispositivoID());
    
    // Actualizar progreso
    progreso = obtenerProgreso();
    console.log(`Progreso: ${progreso}%`);
  }

  /** Anima tarjetas hasta la de escaneo facial, luego abre el escáner */
  export async function animar(tipo = 'entrada') {
    // 1️⃣ Iniciar secuencia de verificación
    console.log(`📋 Iniciando secuencia de verificación: ${tipo}`);
    iniciarSecuencia(tipo);

    // 2️⃣ Inicializar datos de verificación
    await inicializarDatos();

    if (!containerEl) {
      console.error('containerEl no está disponible')
      return
    }
    
    await sleep(100)
    const cards = [...containerEl.querySelectorAll('.cc')]

    // Animar tarjetas 0, 1, 2 (Inicio de turno, Ubicación, Escaneo Facial)
    for (let i = 0; i < 3; i++) {
      const card = cards[i]
      // 1. Fade-in + slide-up
      card.classList.remove('opacity-0', 'translate-y-4')
      card.classList.add('opacity-100', 'translate-y-0')
      await sleep(150)

      // 2. Dibuja el borde SVG con efecto de glow
      const path = card.querySelector('.bp')
      if (path) {
        const perim = 384
        path.style.strokeDasharray = perim
        path.style.strokeDashoffset = perim
        path.style.strokeWidth = '2'
        path.style.filter = 'drop-shadow(0 0 6px rgba(34, 197, 94, 0.5))'
        void path.offsetWidth // force reflow
        path.style.transition = 'stroke-dashoffset 0.5s ease-in-out'
        path.style.strokeDashoffset = '0'
        await sleep(500)

        // 3. Desvanece suavemente el borde y aparece el check (solo para tarjetas 0 y 1)
        path.style.transition = 'opacity 0.3s ease-out'
        path.style.opacity = '0'

        // Para la tarjeta de escaneo (i === 2), NO mostrar check aún
        if (i !== 2) {
          const sc = card.querySelector('.sc')
          if (sc) {
            sc.classList.remove('scale-0', 'opacity-0')
            sc.classList.add('scale-100', 'opacity-100')
            sc.style.animation = 'pulse-check 0.5s ease-out'
          }
        }
        await sleep(250)
      }
      currentCardIndex = i
    }

    // Guardar posición para reanudar después
    sessionStorage.setItem('contextoCardIndex', '3')

    // Abrir escáner real (no quick mode)
    // Pasar tipo (entrada/salida) en URL para que el escáner lo recupere
    window.history.pushState(null, '', `/escaner?tipo=${tipo}`)
    // Disparar cambio de ruta
    const event = new PopStateEvent('popstate')
    window.dispatchEvent(event)
  }

  /** Continúa la animación desde la tarjeta de escaneo facial (índice 2) */
  export async function continuarAnimacion() {
    if (!containerEl) return
    
    await sleep(50)
    const cards = [...containerEl.querySelectorAll('.cc')]

    // Continuar desde tarjeta 3 (Dispositivo)
    for (let i = 3; i < cards.length; i++) {
      const card = cards[i]
      // 1. Fade-in + slide-up
      card.classList.remove('opacity-0', 'translate-y-4')
      card.classList.add('opacity-100', 'translate-y-0')
      await sleep(150)

      // 2. Dibuja el borde SVG con efecto de glow
      const path = card.querySelector('.bp')
      if (path) {
        const perim = 384
        path.style.strokeDasharray = perim
        path.style.strokeDashoffset = perim
        path.style.strokeWidth = '2'
        path.style.filter = 'drop-shadow(0 0 6px rgba(34, 197, 94, 0.5))'
        void path.offsetWidth // force reflow
        path.style.transition = 'stroke-dashoffset 0.5s ease-in-out'
        path.style.strokeDashoffset = '0'
        await sleep(500)

        // 3. Desvanece suavemente el borde y aparece el check
        path.style.transition = 'opacity 0.3s ease-out'
        path.style.opacity = '0'

        const sc = card.querySelector('.sc')
        if (sc) {
          sc.classList.remove('scale-0', 'opacity-0')
          sc.classList.add('scale-100', 'opacity-100')
          sc.style.animation = 'pulse-check 0.5s ease-out'
        }
        await sleep(250)
      }
      currentCardIndex = i
    }

    // Limpiar sessionStorage
    sessionStorage.removeItem('contextoCardIndex')
  }

  /** Completa las primeras 3 tarjetas sin animación (ya fueron animadas antes) */
  export async function completarPrimeras() {
    if (!containerEl) return
    
    const cards = [...containerEl.querySelectorAll('.cc')]
    
    for (let i = 0; i < 3; i++) {
      const card = cards[i]
      // Mostrar tarjeta sin animación
      card.classList.remove('opacity-0', 'translate-y-4')
      card.classList.add('opacity-100', 'translate-y-0')

      // Mostrar check completado
      const path = card.querySelector('.bp')
      if (path) {
        path.style.opacity = '0'
        path.style.strokeDashoffset = '0'
      }

      const sc = card.querySelector('.sc')
      if (sc) {
        sc.classList.remove('scale-0', 'opacity-0')
        sc.classList.add('scale-100', 'opacity-100')
      }
    }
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
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-10 rounded-xl overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect class="bp" fill="none" rx="8" ry="8" x="2" y="2" width="96" height="96" stroke="#22c55e" stroke-width="2" style="stroke-dasharray:2000;stroke-dashoffset:2000"></rect>
      </svg>
      <div class="sc absolute -right-2 -top-2 size-6 rounded-full bg-green-500 text-white flex items-center justify-center scale-0 opacity-0 transition-all duration-300 z-20 shadow-md">
        <span class="material-symbols-outlined text-[14px]">check</span>
      </div>
      <div class="size-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
        <span class="material-symbols-outlined text-[18px]">schedule</span>
      </div>
      <div>
        <p class="text-xs text-slate-400">Inicio de turno</p>
        <p class="font-semibold text-sm">{horaPerú}</p>
      </div>
    </div>

    <!-- Tarjeta 2: Ubicación -->
    <div class="cc opacity-0 translate-y-4 relative flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300">
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-10 rounded-xl overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect class="bp" fill="none" rx="8" ry="8" x="2" y="2" width="96" height="96" stroke="#22c55e" stroke-width="2" style="stroke-dasharray:2000;stroke-dashoffset:2000"></rect>
      </svg>
      <div class="sc absolute -right-2 -top-2 size-6 rounded-full bg-green-500 text-white flex items-center justify-center scale-0 opacity-0 transition-all duration-300 z-20 shadow-md">
        <span class="material-symbols-outlined text-[14px]">check</span>
      </div>
      <div class="size-9 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500 shrink-0">
        <span class="material-symbols-outlined text-[18px]">location_on</span>
      </div>
      <div>
        <p class="text-xs text-slate-400">Ubicación</p>
        <p class="font-semibold text-sm" class:text-red-600={!ubicacionVerificada} class:text-green-600={ubicacionVerificada}>{ubicacionMensaje}</p>
      </div>
    </div>

    <!-- Tarjeta 3: Escaneo Facial -->
    <div class="cc opacity-0 translate-y-4 relative flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300">
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-10 rounded-xl overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect class="bp" fill="none" rx="8" ry="8" x="2" y="2" width="96" height="96" stroke="#22c55e" stroke-width="2" style="stroke-dasharray:2000;stroke-dashoffset:2000"></rect>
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

    <!-- Tarjeta 4: Dispositivo -->
    <div class="cc opacity-0 translate-y-4 relative flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300">
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-10 rounded-xl overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect class="bp" fill="none" rx="8" ry="8" x="2" y="2" width="96" height="96" stroke="#22c55e" stroke-width="2" style="stroke-dasharray:2000;stroke-dashoffset:2000"></rect>
      </svg>
      <div class="sc absolute -right-2 -top-2 size-6 rounded-full bg-green-500 text-white flex items-center justify-center scale-0 opacity-0 transition-all duration-300 z-20 shadow-md">
        <span class="material-symbols-outlined text-[14px]">check</span>
      </div>
      <div class="size-9 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0">
        <span class="material-symbols-outlined text-[18px]">phonelink_setup</span>
      </div>
      <div>
        <p class="text-xs text-slate-400">Dispositivo</p>
        <p class="font-semibold text-sm">{deviceId}</p>
      </div>
    </div>

  </div>
</div>
{/if}

<style>
  @keyframes pulse-check {
    0% {
      transform: scale(0);
      opacity: 0;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }
</style>
