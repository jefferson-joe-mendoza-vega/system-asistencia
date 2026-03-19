<script>
  // Importamos todos los subcomponentes (Micro-frontends)
  import { onMount, tick } from 'svelte';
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
  let overlayMostrandose = false

  // Lógica principal de registro de asistencia
  async function registrar() {
    // Mostrar ContextoHoy simplemente, sin complicaciones
    contextoVisible = true;
    
    // Esperar a que se renderice
    await tick();
    
    // Luego comenzar animación
    if (contextoHoyRef) {
      await contextoHoyRef.animar();
    }
  }

  // Cuando regresa del escaner, continuar la animación
  onMount(async () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verificacion') === 'completa') {
      // Mostrar ContextoHoy para que sus elementos estén en el DOM
      contextoVisible = true;

      // Guardar flag para que ContextoHoy sepa que debe continuar
      sessionStorage.setItem('contextoDebeConti', 'true');

      // Limpiar parámetro de query
      window.history.replaceState({}, '', '/');
    }
  });

  // Mostrar overlay cuando la animación se complete
  $effect(() => {
    if (contextoVisible) {
      const animacionCompleta = sessionStorage.getItem('contextoAnimacionCompleta')
      if (animacionCompleta === 'true') {
        sessionStorage.removeItem('contextoAnimacionCompleta')
        
        setTimeout(async () => {
          if (overlayExitoRef) {
            await overlayExitoRef.mostrar()
            
            // Ocultar después de 2 segundos
            await new Promise(r => setTimeout(r, 2000))
            contextoVisible = false
            if (contextoHoyRef) contextoHoyRef.reset()
          }
        }, 300)
      }
    }
  })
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
      
      <ContextoHoy bind:this={contextoHoyRef} bind:visible={contextoVisible} />
      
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
