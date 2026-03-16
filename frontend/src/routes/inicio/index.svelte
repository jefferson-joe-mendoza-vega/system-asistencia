<script>
  // Importamos todos los subcomponentes (Micro-frontends)
  import Sidebar           from '../../lib/Sidebar.svelte'
  import HeaderMobile      from './components/HeaderMobile.svelte'
  import HeaderDesktop     from './components/HeaderDesktop.svelte'
  import Stats             from './components/Stats.svelte'
  import StatusCard        from './components/StatusCard.svelte'
  import ContextoHoy       from './components/ContextoHoy.svelte'
  import ActividadHoy      from './components/ActividadHoy.svelte'
  import AsistenciaSemanal from './components/AsistenciaSemanal.svelte'
  import ProximosEventos   from './components/ProximosEventos.svelte'
  import AccionesRapidas   from './components/AccionesRapidas.svelte'
  import BottomNav         from '../../lib/BottomNav.svelte'
  import OverlayExito      from './components/OverlayExito.svelte'

  // Referencias a componentes hijos que tienen métodos
  let contextoHoyRef
  let overlayExitoRef

  let contextoVisible = false

  // Lógica principal de registro de asistencia
  async function registrar() {
    // Si ya está abierto, lo cerramos y reseteamos
    if (contextoVisible) {
      contextoVisible = false
      if (contextoHoyRef) contextoHoyRef.reset()
      return
    }

    // 1. Mostrar ContextoHoy
    contextoVisible = true

    // 2. Ejecutar la animación dentro de ContextoHoy
    // Usamos setTimeout corto para dar tiempo a que Svelte monte el componente en el DOM
    setTimeout(async () => {
      if (contextoHoyRef) {
        await contextoHoyRef.animar()
        
        // 3. Pequeña pausa
        await new Promise(r => setTimeout(r, 300))
        
        // 4. Mostrar overlay de éxito
        if (overlayExitoRef) {
          await overlayExitoRef.mostrar()
        }

        // 5. Ocultar ContextoHoy al terminar
        await new Promise(r => setTimeout(r, 200))
        contextoVisible = false
        contextoHoyRef.reset()
      }
    }, 50)
  }
</script>

<!-- Estilos base globales cargados en app.css -->

<!-- Sidebar (solo Desktop) -->
<Sidebar active="/" />

<!-- Contenedor Principal -->
<div id="main-wrapper" class="bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  
  <!-- Headers -->
  <HeaderMobile />
  <HeaderDesktop />

  <!-- Contenido de la Página -->
  <div id="pc" class="mt-2 text-slate-900 dark:text-slate-100">
    
    <!-- Columna Izquierda / Principal -->
    <div class="space-y-5">
      <Stats />
      
      <!-- Pasamos la función 'registrar' al StatusCard -->
      <StatusCard onRegistrar={registrar} />
      
      <ContextoHoy bind:this={contextoHoyRef} visible={contextoVisible} />
      
      <ActividadHoy />
      <AsistenciaSemanal mobile={true} />
    </div>

    <!-- Columna Derecha / Secundaria (solo Desktop) -->
    <div class="hidden lg:block space-y-5">
      <AsistenciaSemanal mobile={false} />
      <ProximosEventos />
      <AccionesRapidas />
    </div>
  </div>
</div>

<!-- Bottom Navigation (solo Mobile) -->
<BottomNav active="/" />

<!-- Overlay de Éxito -->
<OverlayExito bind:this={overlayExitoRef} />

<style>
  /* Cualquier estilo adicional específico de esta vista */
</style>
