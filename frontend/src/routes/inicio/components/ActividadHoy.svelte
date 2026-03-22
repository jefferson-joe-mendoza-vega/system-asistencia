<script>
  import { onMount } from 'svelte';
  import { API_BASE_URL } from '../../../lib/config/api.js';

  let eventos = [];
  let cargando = true;
  let empleadoId = null;

  onMount(async () => {
    // Obtener ID del empleado de localStorage
    empleadoId = localStorage.getItem('empleado_id');
    
    if (!empleadoId) {
      cargando = false;
      console.warn('⚠️ No hay empleado_id en localStorage');
      return;
    }

    try {
      console.log(`🔍 Buscando eventos para empleado_id: ${empleadoId}`);
      
      // Obtener eventos del empleado (sin filtro de tipo_evento en URL)
      const response = await fetch(
        `${API_BASE_URL}/api/asistencia/eventos?empleado_id=${empleadoId}`,
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );

      if (!response.ok) {
        console.error(`❌ Error obteniendo eventos: ${response.status} ${response.statusText}`);
        cargando = false;
        return;
      }

      const result = await response.json();
      console.log('📦 Respuesta de eventos:', result);
      
      if (result.data && Array.isArray(result.data)) {
        // Filtrar solo eventos de hoy (en timezone de Perú)
        const ahora = new Date();
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/Lima',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        });
        const partsHoy = formatter.formatToParts(ahora);
        const partsMap = {};
        partsHoy.forEach(part => {
          partsMap[part.type] = part.value;
        });
        const hoyPerú = `${partsMap.year}-${partsMap.month}-${partsMap.day}`;
        
        eventos = result.data
          .filter(e => {
            // Convertir a Perú timezone para comparar correctamente
            const fechaFormato = e.fecha_hora.endsWith('Z') ? e.fecha_hora : `${e.fecha_hora}Z`;
            const fechaEvento = new Date(fechaFormato);
            const formatterEvento = new Intl.DateTimeFormat('en-US', {
              timeZone: 'America/Lima',
              year: 'numeric',
              month: '2-digit',
              day: '2-digit'
            });
            const partsEvento = formatterEvento.formatToParts(fechaEvento);
            const partsMapEvento = {};
            partsEvento.forEach(part => {
              partsMapEvento[part.type] = part.value;
            });
            const eventoPerú = `${partsMapEvento.year}-${partsMapEvento.month}-${partsMapEvento.day}`;
            return eventoPerú === hoyPerú;
          })
          .sort((a, b) => {
            const fechaA = a.fecha_hora.endsWith('Z') ? a.fecha_hora : `${a.fecha_hora}Z`;
            const fechaB = b.fecha_hora.endsWith('Z') ? b.fecha_hora : `${b.fecha_hora}Z`;
            return new Date(fechaB) - new Date(fechaA);
          });
        
        console.log(`✅ Eventos de hoy encontrados: ${eventos.length}`);
      } else {
        console.warn('⚠️ No hay datos en la respuesta');
      }
    } catch (error) {
      console.error('❌ Error en ActividadHoy:', error);
    } finally {
      cargando = false;
    }
  });

  function formatearHora(fechaHora) {
    // Si no tiene Z al final, agregarla (asumir UTC)
    const fechaFormato = fechaHora.endsWith('Z') ? fechaHora : `${fechaHora}Z`;
    const fecha = new Date(fechaFormato);
    return fecha.toLocaleTimeString('es-PE', { 
      timeZone: 'America/Lima',
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: true 
    });
  }

  function getIconoYColor(tipoEvento) {
    switch (tipoEvento.toLowerCase()) {
      case 'entrada':
        return { icono: 'login', color: 'bg-green-100 dark:bg-green-900/40', colorTexto: 'text-green-600' };
      case 'salida':
        return { icono: 'logout', color: 'bg-red-100 dark:bg-red-900/40', colorTexto: 'text-red-600' };
      default:
        return { icono: 'schedule', color: 'bg-blue-100 dark:bg-blue-900/40', colorTexto: 'text-blue-600' };
    }
  }

  function getEtiqueta(tipoEvento) {
    switch (tipoEvento.toLowerCase()) {
      case 'entrada':
        return 'Entrada';
      case 'salida':
        return 'Salida';
      default:
        return tipoEvento;
    }
  }

  function formatearTiempoRelativo(fechaHora) {
    // Si no tiene Z al final, agregarla (asumir UTC)
    const fechaFormato = fechaHora.endsWith('Z') ? fechaHora : `${fechaHora}Z`;
    const fecha = new Date(fechaFormato);
    const ahora = new Date();
    const diff = ahora - fecha;
    const minutos = Math.floor(diff / 60000);
    
    if (minutos < 1) return 'Hace un momento';
    if (minutos < 60) return `Hace ${minutos}m`;
    
    const horas = Math.floor(minutos / 60);
    if (horas < 24) return `Hace ${horas}h`;
    
    return fecha.toLocaleDateString('es-PE');
  }
</script>

<!-- Actividad del día - Solo se muestra si hay empleado identificado -->
{#if empleadoId && !cargando && eventos.length > 0}
  <div>
    <h3 class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Actividad de hoy</h3>

    <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm divide-y divide-slate-100 dark:divide-slate-700 overflow-hidden">
      {#each eventos as evento, idx}
        <div class="flex items-center gap-4 p-4{idx === 0 ? ' bg-blue-50/50 dark:bg-blue-900/10' : ''}">
          <div class="size-9 rounded-full {getIconoYColor(evento.tipo_evento).color} flex items-center justify-center {getIconoYColor(evento.tipo_evento).colorTexto} shrink-0">
            <span class="material-symbols-outlined text-[18px]">{getIconoYColor(evento.tipo_evento).icono}</span>
          </div>
          <div class="flex-1">
            <p class="font-semibold text-sm{evento.tipo_evento === 'entrada' ? ' text-green-600' : evento.tipo_evento === 'salida' ? ' text-red-600' : ''}">
              {getEtiqueta(evento.tipo_evento)}
            </p>
            <p class="text-xs text-slate-400">
              {formatearHora(evento.fecha_hora)}
              {#if evento.confianza}
                • {(evento.confianza * 100).toFixed(0)}%
              {/if}
            </p>
          </div>
          <span class="text-xs text-slate-400 italic">{formatearTiempoRelativo(evento.fecha_hora)}</span>
        </div>
      {/each}
    </div>
  </div>
{/if}
