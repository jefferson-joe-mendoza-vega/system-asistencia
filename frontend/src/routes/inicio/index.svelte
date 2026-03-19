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
  import ConfirmDialog     from './components/ConfirmDialog.svelte'
  import { registrarEventoAsistencia, obtenerDispositivoID, obtenerIPPublica } from '../../lib/api/eventos.js'

  // Referencias a componentes hijos que tienen métodos
  let contextoHoyRef
  let overlayExitoRef
  let confirmDialogRef

  let contextoVisible = false
  let overlayMostrandose = false
  let tipoRegistroActual = 'entrada' // Almacenar tipo (entrada/salida) para pasar al escáner
  let mostrarLoginModal = false
  let inputEmpleadoId = ''

  function guardarEmpleadoId() {
    if (inputEmpleadoId.trim()) {
      localStorage.setItem('empleado_id', inputEmpleadoId.trim());
      console.log('✓ Empleado ID guardado:', inputEmpleadoId);
      mostrarLoginModal = false;
      inputEmpleadoId = '';
    }
  }

  // Lógica principal de registro de asistencia (ENTRADA)
  async function registrarEntrada() {
    console.log('Mostrar confirmación de entrada');
    tipoRegistroActual = 'entrada';
    if (confirmDialogRef && confirmDialogRef.mostrar) {
      await confirmDialogRef.mostrar('entrada', procederConAnimacion, () => {
        console.log('Cancelado');
      });
    }
  }

  // Lógica para registro de salida
  async function registrarSalida() {
    console.log('Mostrar confirmación de salida');
    tipoRegistroActual = 'salida';
    if (confirmDialogRef && confirmDialogRef.mostrar) {
      await confirmDialogRef.mostrar('salida', procederConAnimacion, () => {
        console.log('Cancelado');
      });
    }
  }

  // Función que ejecuta la animación (una vez confirmado)
  async function procederConAnimacion() {
    console.log('Animación iniciada con tipo:', tipoRegistroActual);
    contextoVisible = true;
    
    setTimeout(async () => {
      console.log('Llamando animar, contextoHoyRef:', !!contextoHoyRef);
      if (contextoHoyRef && contextoHoyRef.animar) {
        await contextoHoyRef.animar(tipoRegistroActual);
      }
    }, 200);
  }

  // Cuando regresa del escaner, continuar la animación
  onMount(async () => {
    // Verificar si existe empleado_id, si no, mostrar modal de login
    const empleadoIdGuardado = localStorage.getItem('empleado_id');
    if (!empleadoIdGuardado) {
      mostrarLoginModal = true;
      return; // No continuar hasta que establezca empleado_id
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('verificacion') === 'completa') {
      // Mostrar ContextoHoy para que sus elementos estén en el DOM
      contextoVisible = true;

      // Esperar a que se renderice
      await new Promise(r => setTimeout(r, 150));

      // Completar las primeras 2 tarjetas (sin animación)
      if (contextoHoyRef && contextoHoyRef.completarPrimeras) {
        await contextoHoyRef.completarPrimeras();
      }

      // Pequeña pausa
      await new Promise(r => setTimeout(r, 300));

      // Continuar animando tarjetas 3-4
      if (contextoHoyRef && contextoHoyRef.continuarAnimacion) {
        await contextoHoyRef.continuarAnimacion();
      }

      // Pequeña pausa
      await new Promise(r => setTimeout(r, 500));

      // Mostrar overlay de éxito
      if (overlayExitoRef && overlayExitoRef.mostrar) {
        await overlayExitoRef.mostrar();
      }

      // Esperar 2 segundos y ocultar todo
      await new Promise(r => setTimeout(r, 2000));
      
      contextoVisible = false;
      if (contextoHoyRef && contextoHoyRef.reset) {
        contextoHoyRef.reset();
      }

      // 🎯 REGISTRAR EVENTO CON EMPLEADO IDENTIFICADO
      console.log('📝 Registrando evento en backend...');
      try {
        // Obtener empleado identificado por reconocimiento facial
        const empleadoId = sessionStorage.getItem('empleado_identificado');
        const empleadoNombre = sessionStorage.getItem('empleado_nombre');
        const confianzaId = parseFloat(sessionStorage.getItem('confianza_identificacion')) || 0.85;
        const tipoEvento = sessionStorage.getItem('tipo_evento_registrar') || 'entrada';

        if (!empleadoId) {
          console.error('❌ No se identificó empleado');
          return;
        }

        console.log(`📦 Datos a registrar:`, {
          empleado_id: empleadoId,
          empleado_nombre: empleadoNombre,
          tipo_evento: tipoEvento,
          confianza_identificacion: (confianzaId * 100).toFixed(1) + '%'
        });

        const eventoRegistrado = await registrarEventoAsistencia({
          empleado_id: empleadoId,
          tipo_evento: tipoEvento,
          confianza: confianzaId,  // Usar confianza del reconocimiento facial
          dispositivo_id: obtenerDispositivoID(),
          ip_publica: await obtenerIPPublica()
        });

        console.log(`✅ Evento registrado en BD para ${empleadoNombre}:`, eventoRegistrado);

        // Limpiar sessionStorage
        sessionStorage.removeItem('empleado_identificado');
        sessionStorage.removeItem('empleado_nombre');
        sessionStorage.removeItem('confianza_identificacion');
        sessionStorage.removeItem('tipo_evento_registrar');

      } catch (error) {
        console.error('❌ Error registrando evento:', error);
      }

      // Limpiar parámetro de query
      window.history.replaceState({}, '', '/');
    }
  });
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
      
      <!-- Pasamos las funciones de entrada y salida al StatusCard -->
      <StatusCard onRegistrarEntrada={registrarEntrada} onRegistrarSalida={registrarSalida} />
      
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

<!-- Modal de Confirmación -->
<ConfirmDialog bind:this={confirmDialogRef} />

<!-- Modal Login (Seleccionar Empleado ID) -->
{#if mostrarLoginModal}
  <div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in">
      <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">Ingresa tu ID de Empleado</h3>
      <p class="text-sm text-slate-600 dark:text-slate-400 mb-4">Se necesita para registrar tu asistencia</p>
      
      <input 
        type="text" 
        bind:value={inputEmpleadoId}
        placeholder="Ej: emp-001 o tu UUID"
        class="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
      />
      
      <button
        on:click={guardarEmpleadoId}
        disabled={!inputEmpleadoId.trim()}
        class="w-full px-4 py-3 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Continuar
      </button>
    </div>
  </div>
{/if}

<style>
  /* Cualquier estilo adicional específico de esta vista */
</style>
