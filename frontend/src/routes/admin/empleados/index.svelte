<script>
  import AdminSidebar     from '../components/AdminSidebar.svelte'
  import AdminBottomNav   from '../components/AdminBottomNav.svelte'
  import AdminHeader      from '../components/AdminHeader.svelte'
  import EmpleadosList    from './components/EmpleadosList.svelte'
  import EmpleadoForm     from './components/EmpleadoForm.svelte'
  import FaceCapture      from './components/FaceCapture.svelte'

  // ── ESTADO DE VISTAS ────────────────────────────────────────────────────────
  // 'list' | 'nuevo' | 'editar' | 'rostros'
  let vista = $state('list')
  let empleadoSeleccionado = $state(null)

  // ── DATOS DE EJEMPLO (vendrán del API) ──────────────────────────────────────
  let empleados = $state([
    {
      id: 'uuid-001', nombre: 'Ana García',   activo: true,  embeddings: 3,
      turno: 'Turno Mañana', turno_id: 't1',
      fotos: [
        { url: 'https://i.pravatar.cc/150?img=47', creado_en: '2026-03-10T08:00:00' },
        { url: 'https://i.pravatar.cc/150?img=48', creado_en: '2026-03-10T08:01:00' },
        { url: 'https://i.pravatar.cc/150?img=49', creado_en: '2026-03-10T08:02:00' },
      ]
    },
    {
      id: 'uuid-002', nombre: 'Carlos Ruiz',  activo: true,  embeddings: 1,
      turno: 'Turno Tarde', turno_id: 't2',
      fotos: [
        { url: 'https://i.pravatar.cc/150?img=12', creado_en: '2026-03-11T09:00:00' },
      ]
    },
    {
      id: 'uuid-003', nombre: 'María López',  activo: true,  embeddings: 0,
      turno: 'Turno Mañana', turno_id: 't1', fotos: []
    },
    {
      id: 'uuid-004', nombre: 'Pedro Soto',   activo: false, embeddings: 2,
      turno: null, turno_id: null,
      fotos: [
        { url: 'https://i.pravatar.cc/150?img=60', creado_en: '2026-03-12T10:00:00' },
        { url: 'https://i.pravatar.cc/150?img=61', creado_en: '2026-03-12T10:01:00' },
      ]
    },
    {
      id: 'uuid-005', nombre: 'Laura Díaz',   activo: true,  embeddings: 0,
      turno: 'Turno Noche', turno_id: 't3', fotos: []
    },
  ])

  const turnos = [
    { id: 't1', nombre: 'Turno Mañana', hora_inicio: '08:00', hora_fin: '17:00' },
    { id: 't2', nombre: 'Turno Tarde',  hora_inicio: '14:00', hora_fin: '22:00' },
    { id: 't3', nombre: 'Turno Noche',  hora_inicio: '22:00', hora_fin: '06:00' },
  ]

  // ── TITULOS POR VISTA ────────────────────────────────────────────────────────
  const titulo = $derived({
    list:    'Empleados',
    nuevo:   'Nuevo empleado',
    editar:  'Editar empleado',
    rostros: 'Registro facial',
  }[vista])

  const subtitulo = $derived({
    list:    'Gestión del personal y datos biométricos',
    nuevo:   'Completa los datos del nuevo empleado',
    editar:  empleadoSeleccionado ? `Editando: ${empleadoSeleccionado.nombre}` : '',
    rostros: empleadoSeleccionado ? `Empleado: ${empleadoSeleccionado.nombre}` : '',
  }[vista])

  // ── HANDLERS ─────────────────────────────────────────────────────────────────
  function irANuevo()       { empleadoSeleccionado = null; vista = 'nuevo'   }
  function irAEditar(emp)   { empleadoSeleccionado = emp;  vista = 'editar'  }
  function irARostros(emp)  { empleadoSeleccionado = emp;  vista = 'rostros' }
  function volverALista()   { empleadoSeleccionado = null; vista = 'list'    }

  function guardarEmpleado(datos) {
    if (vista === 'nuevo') {
      // Agrega el nuevo empleado a la lista
      empleados = [...empleados, {
        id: 'uuid-' + Date.now(),
        ...datos,
        embeddings: 0,
        turno: turnos.find(t => t.id === datos.turno_id)?.nombre ?? null,
        fotos: []
      }]
    } else {
      // Actualiza el empleado existente
      empleados = empleados.map(e =>
        e.id === empleadoSeleccionado.id
          ? { ...e, ...datos, turno: turnos.find(t => t.id === datos.turno_id)?.nombre ?? null }
          : e
      )
    }
    volverALista()
  }

  function guardarRostro({ url }) {
    if (!empleadoSeleccionado || !url) return
    empleados = empleados.map(e =>
      e.id === empleadoSeleccionado.id
        ? { ...e, embeddings: e.embeddings + 1, fotos: [...(e.fotos ?? []), { url, creado_en: new Date().toISOString() }] }
        : e
    )
  }
</script>

<AdminSidebar active="/admin/empleados" />

<div id="main-wrapper" class="bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  <AdminHeader title={titulo} subtitle={subtitulo} />

  <div id="pc" class="p-5 pb-24 lg:pb-8" style="display:block !important">

    <!-- Breadcrumb de navegación -->
    {#if vista !== 'list'}
      <nav class="flex items-center gap-1.5 text-xs text-slate-400 mb-5">
        <button onclick={volverALista} class="hover:text-primary transition-colors">Empleados</button>
        <span class="material-symbols-outlined text-[14px]">chevron_right</span>
        {#if vista === 'rostros'}
          <button onclick={() => irAEditar(empleadoSeleccionado)} class="hover:text-primary transition-colors">
            {empleadoSeleccionado?.nombre}
          </button>
          <span class="material-symbols-outlined text-[14px]">chevron_right</span>
          <span class="text-slate-600 dark:text-slate-300 font-medium">Rostros</span>
        {:else}
          <span class="text-slate-600 dark:text-slate-300 font-medium">
            {vista === 'nuevo' ? 'Nuevo' : empleadoSeleccionado?.nombre}
          </span>
        {/if}
      </nav>
    {/if}

    <!-- Vista activa -->
    {#if vista === 'list'}
      <EmpleadosList
        {empleados}
        onNuevo={irANuevo}
        onEditar={irAEditar}
        onRostros={irARostros}
      />

    {:else if vista === 'nuevo' || vista === 'editar'}
      <EmpleadoForm
        empleado={vista === 'editar' ? empleadoSeleccionado : null}
        {turnos}
        onGuardar={guardarEmpleado}
        onCancelar={volverALista}
        onIrARostros={irARostros}
      />

    {:else if vista === 'rostros'}
      <FaceCapture
        empleado={empleadoSeleccionado}
        onVolver={() => irAEditar(empleadoSeleccionado)}
        onGuardarRostro={guardarRostro}
      />
    {/if}

  </div>
</div>

<AdminBottomNav active="/admin/empleados" />
