<script>
  export let registros = [
    { 
      dia: 'Domingo', 
      fecha: '2026-03-23', 
      entrada: '09:39 p.m.', 
      salida: '09:40 p.m.', 
      duracion: '1m', 
      estado: 'tarde', 
      etiqueta: 'Tarde' 
    },
    { 
      dia: 'Sábado', 
      fecha: '2026-03-22', 
      entrada: '04:45 a.m.', 
      salida: '04:46 a.m.', 
      duracion: '1m', 
      estado: 'presente', 
      etiqueta: 'Presente' 
    },
    { 
      dia: null, 
      fecha: null, 
      entrada: null, 
      salida: '04:51 a.m.', 
      duracion: '0m', 
      estado: null 
    },
    { 
      dia: null, 
      fecha: null, 
      entrada: '05:19 a.m.', 
      salida: '05:28 a.m.', 
      duracion: '9m', 
      estado: null 
    },
    { 
      dia: null, 
      fecha: null, 
      entrada: '05:30 a.m.', 
      salida: '05:35 a.m.', 
      duracion: '5m', 
      estado: null 
    },
    { 
      dia: null, 
      fecha: null, 
      entrada: '05:47 a.m.', 
      salida: '05:58 a.m.', 
      duracion: '11m', 
      estado: null 
    }
  ];

  function getBadgeClass(estado) {
    switch(estado) {
      case 'presente': return 'badge-presente';
      case 'tarde': return 'badge-tarde';
      case 'ausente': return 'badge-ausente';
      default: return '';
    }
  }

  function formatEtiqueta(etiqueta) {
    return etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1);
  }
</script>

<div class="tabla-wrapper">
  <table>
    <thead>
      <tr>
        <th>Día</th>
        <th>Fecha</th>
        <th>Entrada</th>
        <th>Salida</th>
        <th>Duración</th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody>
      {#each registros as registro}
        <tr>
          <td class={registro.dia ? '' : 'muted'}>
            {registro.dia ? `<strong>${registro.dia}</strong>` : '—'}
          </td>
          <td class={registro.fecha ? '' : 'muted'}>
            {registro.fecha || '—'}
          </td>
          <td class={registro.entrada ? 'monospace' : 'muted'}>
            {registro.entrada || '—'}
          </td>
          <td class={registro.salida ? 'monospace' : 'muted'}>
            {registro.salida || '—'}
          </td>
          <td class="duracion">
            {registro.duracion}
          </td>
          <td>
            {#if registro.estado}
              <span class="badge {getBadgeClass(registro.estado)}">
                {formatEtiqueta(registro.etiqueta)}
              </span>
            {:else}
              <span class="muted">—</span>
            {/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  /* 📱 TABLA RESPONSIVA */
  .tabla-wrapper {
    background: white;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    min-width: 600px;
  }

  thead {
    background: #f1f5f9;
    border-bottom: 2px solid #e2e8f0;
  }

  th {
    padding: 12px 16px;
    text-align: left;
    font-weight: 600;
    font-size: 0.875rem;
    color: #475569;
    white-space: nowrap;
  }

  tbody tr {
    border-bottom: 1px solid #e2e8f0;
    transition: background-color 0.2s;
  }

  tbody tr:hover {
    background: #f8fafc;
  }

  td {
    padding: 12px 16px;
    font-size: 0.875rem;
    color: #1e293b;
  }

  td.monospace {
    font-family: 'Monaco', 'Courier New', monospace;
    color: #475569;
  }

  td.muted {
    color: #94a3b8;
    text-align: center;
  }

  td.duracion {
    color: #4f46e5;
    font-weight: 600;
  }

  /* 🏷️ BADGES */
  .badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .badge-presente {
    background: #dcfce7;
    color: #166534;
  }

  .badge-tarde {
    background: #fef3c7;
    color: #92400e;
  }

  .badge-ausente {
    background: #fee2e2;
    color: #991b1b;
  }

  /* 📱 RESPONSIVE */
  @media (max-width: 768px) {
    th,
    td {
      padding: 10px 12px;
      font-size: 0.8125rem;
    }

    table {
      min-width: 500px;
    }
  }

  @media (max-width: 480px) {
    table {
      min-width: 450px;
    }

    th,
    td {
      padding: 8px 10px;
      font-size: 0.75rem;
    }

    .badge {
      padding: 3px 8px;
      font-size: 0.7rem;
    }
  }

  @media (min-width: 769px) {
    tbody tr:nth-child(even) {
      background: #f8fafc;
    }
  }
</style>
