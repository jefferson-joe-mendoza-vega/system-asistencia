<script>
  import { onMount } from 'svelte'
  import AdminSidebar     from '../components/AdminSidebar.svelte'
  import AdminBottomNav   from '../components/AdminBottomNav.svelte'
  import AdminHeader      from '../components/AdminHeader.svelte'
  import EmpleadosList    from './components/EmpleadosList.svelte'
  import EmpleadoForm     from './components/EmpleadoForm.svelte'
  import FaceCapture      from './components/FaceCapture.svelte'
  import ConfirmDialog    from './components/ConfirmDialog.svelte'
  import { crearEmpleado, obtenerEmpleados, obtenerRostrosEmpleado, actualizarEmpleado, eliminarEmpleado } from '../../../lib/api/empleados.js'

  // ── ESTADO DE VISTAS ────────────────────────────────────────────────────────
  // 'list' | 'nuevo' | 'editar' | 'rostros'
  let vista = $state('list')
  let empleadoSeleccionado = $state(null)
  let cargando = $state(true)

  // ── ESTADO DEL DIALOG DE CONFIRMACIÓN ───────────────────────────────────────
  let mostrarDialogEliminar = $state(false)
  let empleadoAEliminar = $state(null)
  let eliminandoEmpleado = $state(false)

  // ── DATOS DE LA BD ──────────────────────────────────────────────────────────
  let empleados = $state([])

  // ── CARGAR EMPLEADOS Y ROSTROS ─────────────────────────────────────────────
  async function cargarEmpleados() {
    try {
      cargando = true
      const empleadosData = await obtenerEmpleados()
      
      if (Array.isArray(empleadosData) && empleadosData.length > 0) {
        // Cargar rostros para cada empleado
        const empleadosConRostros = await Promise.all(
          empleadosData.map(async (emp) => {
            try {
              const rostrosData = await obtenerRostrosEmpleado(emp.id)
              const fotos = Array.isArray(rostrosData) 
                ? rostrosData.map(r => ({
                    id: r.id,
                    url: r.face_image,
                    creado_en: r.creado_en
                  }))
                : []
              
              return {
                ...emp,
                embeddings: fotos.length,
                fotos
              }
            } catch (err) {
              console.error(`Error cargando rostros de ${emp.id}:`, err)
              return {
                ...emp,
                embeddings: 0,
                fotos: []
              }
            }
          })
        )
        
        empleados = empleadosConRostros
      }
    } catch (error) {
      console.error('Error cargando empleados:', error)
    } finally {
      cargando = false
    }
  }

  onMount(cargarEmpleados)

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

  const descripcionDialog = $derived(
    empleadoAEliminar 
      ? `¿Estás seguro de que deseas eliminar a ${empleadoAEliminar.nombre}? Esta acción no se puede deshacer.`
      : ''
  )

  // ── HANDLERS ─────────────────────────────────────────────────────────────────
  function irANuevo()       { empleadoSeleccionado = null; vista = 'nuevo'   }
  function irAEditar(emp)   { empleadoSeleccionado = emp;  vista = 'editar'  }
  function irARostros(emp)  { empleadoSeleccionado = emp;  vista = 'rostros' }
  function volverALista()   { empleadoSeleccionado = null; vista = 'list'    }

  function mostrarConfirmarEliminar(emp) {
    empleadoAEliminar = emp
    mostrarDialogEliminar = true
  }

  async function confirmarEliminar() {
    if (!empleadoAEliminar) return
    
    try {
      eliminandoEmpleado = true
      await eliminarEmpleado(empleadoAEliminar.id)
      
      // Eliminar del array local
      empleados = empleados.filter(e => e.id !== empleadoAEliminar.id)
      
      // Cerrar dialog
      mostrarDialogEliminar = false
      empleadoAEliminar = null
    } catch (error) {
      console.error('Error eliminando empleado:', error)
      alert('Error al eliminar empleado: ' + error.message)
    } finally {
      eliminandoEmpleado = false
    }
  }

  async function guardarEmpleado(datos) {
    if (vista === 'nuevo') {
      const creado = await crearEmpleado({
        nombre: datos.nombre,
        activo: datos.activo,
      })

      const nuevoEmpleado = {
        ...creado,
        turno_id: datos.turno_id ?? null,
        turno: turnos.find(t => t.id === datos.turno_id)?.nombre ?? null,
        embeddings: 0,
        fotos: [],
      }

      empleados = [nuevoEmpleado, ...empleados]

      // Flujo continuo: luego de crear, pasa al registro de rostro
      empleadoSeleccionado = nuevoEmpleado
      vista = 'rostros'
    } else {
      // Actualiza el empleado existente
      await actualizarEmpleado(empleadoSeleccionado.id, {
        nombre: datos.nombre,
        activo: datos.activo,
      })
      
      empleados = empleados.map(e =>
        e.id === empleadoSeleccionado.id
          ? { ...e, nombre: datos.nombre, activo: datos.activo, turno: turnos.find(t => t.id === datos.turno_id)?.nombre ?? null }
          : e
      )
      volverALista()
    }
  }

  function guardarRostro() {
    // Los rostros ahora se guardan directamente en FaceCapture.svelte
    // Esta función se mantiene solo como referencia
    volverALista()
  }
</script>

<AdminSidebar active="/admin/empleados" />

<div id="main-wrapper" class="overflow-y-auto h-screen bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  <AdminHeader title={titulo} subtitle={subtitulo} />

  <div class="p-5 pb-24 lg:pb-8">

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
        onEliminar={mostrarConfirmarEliminar}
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
        empleadoId={empleadoSeleccionado?.id}
        onComplete={() => volverALista()}
      />
    {/if}

  </div>
</div>

<ConfirmDialog
  mostrar={mostrarDialogEliminar}
  titulo="Eliminar empleado"
  descripcion={descripcionDialog}
  textoBtnConfirmar="Eliminar"
  cargando={eliminandoEmpleado}
  onConfirmar={confirmarEliminar}
  onCancelar={() => mostrarDialogEliminar = false}
/>

<AdminBottomNav active="/admin/empleados" />
