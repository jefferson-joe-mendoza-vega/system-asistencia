<script>
  let { empleado = null, turnos = [], onGuardar, onCancelar, onIrARostros } = $props()

  // Modo: 'nuevo' si no hay empleado, 'editar' si hay
  const esEditar = $derived(empleado !== null)

  let nombre  = $state('')
  let activo  = $state(true)
  let turnoId = $state('')
  let saving  = $state(false)
  let error   = $state('')

  $effect(() => {
    nombre = empleado?.nombre ?? ''
    activo = empleado?.activo ?? true
    turnoId = empleado?.turno_id ?? ''
  })

  async function guardar() {
    if (!nombre.trim()) { error = 'El nombre es obligatorio'; return }
    error = ''
    saving = true
    try {
      await onGuardar?.({ nombre: nombre.trim(), activo, turno_id: turnoId || null })
    } catch (e) {
      error = e?.message ?? 'No se pudo guardar el empleado'
    } finally {
      saving = false
    }
  }
</script>

<div class="max-w-xl mx-auto">

  <!-- Header del panel -->
  <div class="flex items-center gap-3 mb-7">
    <button onclick={onCancelar}
      class="size-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors shrink-0">
      <span class="material-symbols-outlined text-[20px]">arrow_back</span>
    </button>
    <div>
      <h2 class="font-bold text-base">{esEditar ? 'Editar empleado' : 'Nuevo empleado'}</h2>
      <p class="text-xs text-slate-400">{esEditar ? `Modificando: ${empleado.nombre}` : 'Completa los datos del empleado'}</p>
    </div>
  </div>

  <!-- Card de formulario -->
  <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-5">

    {#if esEditar}
    <div class="flex items-center gap-2 mb-2 pb-4 border-b border-slate-100 dark:border-slate-700">
      <div class="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
        {empleado.nombre.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
      </div>
      <div>
        <p class="text-xs text-slate-400">ID del empleado</p>
        <p class="text-xs font-mono bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300 mt-1">{empleado.id}</p>
      </div>
      <div class="ml-auto text-right">
        <p class="text-xs text-slate-400">Registrado el</p>
        <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">{new Date(empleado.creado_en).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
      </div>
    </div>
    {/if}

    <!-- Nombre -->
    <div>
      <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2" for="inp-nombre">
        Nombre completo
      </label>
      <input id="inp-nombre" bind:value={nombre} placeholder="Ej: Ana García"
        class="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-slate-300" />
      {#if error}
        <p class="mt-1.5 text-xs text-red-500 flex items-center gap-1">
          <span class="material-symbols-outlined text-[14px]">error</span>
          {error}
        </p>
      {/if}
    </div>

    <!-- Estado activo -->
    <div class="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-100 dark:border-slate-700">
      <div>
        <p class="text-sm font-semibold">Estado del empleado</p>
        <p class="text-xs text-slate-400">Determina si puede marcar asistencia</p>
      </div>
      <button type="button" onclick={() => activo = !activo} aria-label="Alternar estado del empleado" aria-pressed={activo}
        class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200
          {activo ? 'bg-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.15)]' : 'bg-slate-300 dark:bg-slate-600'}">
        <span class="inline-block size-4 transform rounded-full bg-white shadow-sm transition-transform duration-200
          {activo ? 'translate-x-6' : 'translate-x-1'}"></span>
      </button>
    </div>

    <!-- Selección de turno -->
    <div>
      <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2" for="inp-turno">
        Turno asignado <span class="font-normal normal-case text-slate-400">(opcional)</span>
      </label>
      <select id="inp-turno" bind:value={turnoId}
        class="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
        <option value="">Sin turno asignado</option>
        {#each turnos as t}
          <option value={t.id}>{t.nombre} — {t.hora_inicio} a {t.hora_fin}</option>
        {/each}
        <!-- Fallback mientras no hay datos del API -->
        {#if turnos.length === 0}
          <option value="t1">Turno Mañana — 08:00 a 17:00</option>
          <option value="t2">Turno Tarde — 14:00 a 22:00</option>
          <option value="t3">Turno Noche — 22:00 a 06:00</option>
        {/if}
      </select>
    </div>

  </div>

  <!-- Sección de rostros (solo en modo editar) -->
  {#if esEditar}
    <div class="mt-5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h3 class="font-bold text-sm">Datos Faciales</h3>
          <p class="text-xs text-slate-400">Embeddings registrados en <code class="bg-slate-100 dark:bg-slate-700 px-1 rounded">datos_faciales</code></p>
        </div>
        <button onclick={() => onIrARostros?.(empleado)}
          class="flex items-center gap-1.5 px-3 py-2 bg-violet-600 text-white text-xs font-semibold rounded-xl hover:bg-violet-700 transition shadow-sm">
          <span class="material-symbols-outlined text-[16px]">add_a_photo</span>
          Agregar rostro
        </button>
      </div>

      {#if empleado?.fotos?.length > 0}
        <div class="grid grid-cols-4 gap-3">
          {#each empleado.fotos as foto}
            <div class="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
              <img src={foto.url} alt="Rostro" class="w-full h-full object-cover">
              <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button class="size-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition">
                  <span class="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
              <div class="absolute bottom-0 left-0 right-0 bg-black/40 py-1 px-2">
                <p class="text-[9px] text-white truncate">{new Date(foto.creado_en).toLocaleDateString('es')}</p>
              </div>
            </div>
          {/each}
        </div>
      {:else}
        <div class="py-8 text-center rounded-xl bg-slate-50 dark:bg-slate-700/30 border-2 border-dashed border-slate-200 dark:border-slate-700">
          <span class="material-symbols-outlined text-slate-300 dark:text-slate-600 text-[40px]">face_retouching_off</span>
          <p class="mt-2 text-sm text-slate-400">Sin rostros registrados</p>
          <button onclick={() => onIrARostros?.(empleado)}
            class="mt-3 text-violet-600 text-sm font-semibold hover:underline">
            + Registrar primer rostro
          </button>
        </div>
      {/if}
    </div>
  {/if}

  <!-- Acciones -->
  <div class="mt-5 flex gap-3">
    <button onclick={onCancelar}
      class="flex-1 px-4 py-3 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition">
      Cancelar
    </button>
    <button onclick={guardar} disabled={saving}
      class="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 active:scale-95 transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed">
      {#if saving}
        <svg class="animate-spin size-4" viewBox="0 0 24 24" fill="none">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        Guardando...
      {:else}
        <span class="material-symbols-outlined text-[18px]">save</span>
        {esEditar ? 'Guardar cambios' : 'Crear empleado'}
      {/if}
    </button>
  </div>

</div>
