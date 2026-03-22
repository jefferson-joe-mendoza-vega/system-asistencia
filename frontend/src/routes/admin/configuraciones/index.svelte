<script>
  import AdminSidebar   from '../components/AdminSidebar.svelte'
  import AdminBottomNav from '../components/AdminBottomNav.svelte'
  import AdminHeader    from '../components/AdminHeader.svelte'
  import { obtenerIPsAutorizadas, crearIPAutorizada, eliminarIP } from '../../../lib/api/ips.js'
  import { changeCredentials, getAuthUser } from '../../../lib/auth.js'

  // Estado para IPs
  let ipActual = $state('')
  let ipIngresada = $state('')
  let nombreIP = $state('')
  let ipsGuardadas = $state([])
  let cargandoIPs = $state(false)
  let errorIPs = $state('')
  let exitoIPs = $state('')

  // Estado para cambio de credenciales
  let currentPassword = $state('')
  let newUsername = $state('')
  let newPassword = $state('')
  let newPasswordConfirm = $state('')
  let cargandoCredenciales = $state(false)
  let errorCredenciales = $state('')
  let exitoCredenciales = $state('')
  let showCurrentPassword = $state(false)
  let showNewPassword = $state(false)
  let usuarioActual = $derived(getAuthUser())

  // Cargar IPs autorizadas al montar
  const cargarIPsAutorizadas = async () => {
    cargandoIPs = true
    try {
      const resultado = await obtenerIPsAutorizadas()
      ipsGuardadas = Array.isArray(resultado) ? resultado : []
    } catch (err) {
      console.error('Error:', err)
      ipsGuardadas = []
    } finally {
      cargandoIPs = false
    }
  }

  // Cambiar credenciales
  const handleChangeCredentials = async () => {
    errorCredenciales = ''
    exitoCredenciales = ''

    // Validación
    if (!currentPassword) {
      errorCredenciales = 'Ingresa tu contraseña actual'
      return
    }

    if (!newUsername && !newPassword) {
      errorCredenciales = 'Ingresa al menos un nuevo dato (usuario o contraseña)'
      return
    }

    if (newPassword && newPassword !== newPasswordConfirm) {
      errorCredenciales = 'Las contraseñas no coinciden'
      return
    }

    if (newPassword && newPassword.length < 6) {
      errorCredenciales = 'La nueva contraseña debe tener al menos 6 caracteres'
      return
    }

    cargandoCredenciales = true
    const result = await changeCredentials(currentPassword, newUsername, newPassword)

    if (result.ok) {
      exitoCredenciales = result.message
      currentPassword = ''
      newUsername = ''
      newPassword = ''
      newPasswordConfirm = ''
      setTimeout(() => exitoCredenciales = '', 3000)
    } else {
      errorCredenciales = result.error
    }

    cargandoCredenciales = false
  }

  // Obtener IP pública actual
  const obtenerIPActual = async () => {
    cargandoIPs = true
    errorIPs = ''
    exitoIPs = ''
    
    try {
      const response = await fetch('https://api.ipify.org?format=json')
      const data = await response.json()
      ipActual = data.ip
      ipIngresada = data.ip
      exitoIPs = 'IP obtenida correctamente'
      setTimeout(() => exitoIPs = '', 3000)
    } catch (err) {
      errorIPs = 'Error al obtener la IP: ' + err.message
      console.error(err)
    } finally {
      cargandoIPs = false
    }
  }

  // Guardar IP permitida en el backend
  const guardarIPPermitida = async () => {
    if (!ipIngresada.trim()) {
      errorIPs = 'Por favor ingresa una dirección IP válida'
      return
    }
    
    // Validar formato básico de IP
    const regexIP = /^(\d{1,3}\.){3}\d{1,3}$/
    if (!regexIP.test(ipIngresada)) {
      errorIPs = 'Formato de IP inválido. Usa: xxx.xxx.xxx.xxx'
      return
    }
    
    cargandoIPs = true
    errorIPs = ''
    exitoIPs = ''
    
    try {
      await crearIPAutorizada(ipIngresada, nombreIP || null)
      exitoIPs = '✓ IP autorizada guardada correctamente'
      
      // Limpiar campos
      ipIngresada = ''
      nombreIP = ''
      
      // Recargar lista
      await cargarIPsAutorizadas()
      
      setTimeout(() => exitoIPs = '', 3000)
    } catch (err) {
      errorIPs = err.message || 'Error al guardar la IP'
      console.error('Error:', err)
    } finally {
      cargandoIPs = false
    }
  }

  // Eliminar IP
  const eliminarIPGuardada = async (id) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta IP?')) return
    
    try {
      await eliminarIP(id)
      exitoIPs = '✓ IP eliminada correctamente'
      await cargarIPsAutorizadas()
      setTimeout(() => exitoIPs = '', 3000)
    } catch (err) {
      errorIPs = 'Error al eliminar la IP: ' + err.message
      console.error('Error:', err)
    }
  }

  // Copiar IP al campo de entrada
  const copiarIP = (ip) => {
    ipIngresada = ip
    exitoIPs = 'IP copiada al campo'
    setTimeout(() => exitoIPs = '', 2000)
  }

  // Montar componente
  import { onMount } from 'svelte'
  onMount(async () => {
    await cargarIPsAutorizadas()
  })
</script>

<AdminSidebar active="/admin/configuraciones" />

<div id="main-wrapper" class="overflow-y-auto h-screen bg-bg dark:bg-slate-900 font-display text-slate-900 dark:text-slate-100">
  <AdminHeader title="Configuraciones" subtitle="Gestiona los parámetros del sistema de asistencia" />

  <div class="p-5 pb-24 lg:pb-8 space-y-5">

    <!-- Tarjeta de Configuración de IP Pública -->
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-5">
      <div class="flex items-center gap-3 mb-4">
        <div class="size-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
          <span class="material-symbols-outlined text-[20px]">security</span>
        </div>
        <div>
          <h2 class="text-lg font-semibold">Restricción por IP Pública</h2>
          <p class="text-sm text-slate-400">Limita el acceso a empleados conectados en tu red</p>
        </div>
      </div>

      <!-- Mensajes de estado -->
      {#if errorIPs}
        <div class="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center gap-2">
          <span class="material-symbols-outlined text-red-600 text-[20px]">error</span>
          <p class="text-sm text-red-700 dark:text-red-400">{errorIPs}</p>
        </div>
      {/if}

      {#if exitoIPs}
        <div class="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 flex items-center gap-2">
          <span class="material-symbols-outlined text-green-600 text-[20px]">check_circle</span>
          <p class="text-sm text-green-700 dark:text-green-400">{exitoIPs}</p>
        </div>
      {/if}

      <!-- Sección: Obtener IP Actual -->
      <div class="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 space-y-3">
        <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">1. Obtener tu IP pública actual</p>
        <div class="flex gap-2 flex-wrap">
          <button onclick={obtenerIPActual} disabled={cargandoIPs}
            class="px-4 py-2.5 text-sm font-semibold rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2">
            <span class="material-symbols-outlined text-[18px]">{cargandoIPs ? 'hourglass_empty' : 'cloud_download'}</span>
            {cargandoIPs ? 'Obteniendo...' : 'Obtener IP actual'}
          </button>
        </div>

        {#if ipActual}
          <div class="bg-white dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-600 flex items-center justify-between">
            <div>
              <p class="text-xs text-slate-400 mb-1">Tu IP pública actual:</p>
              <p class="text-lg font-mono font-bold text-blue-600">{ipActual}</p>
            </div>
            <button onclick={() => copiarIP(ipActual)}
              class="px-3 py-2 text-sm rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center gap-1">
              <span class="material-symbols-outlined text-[16px]">content_copy</span>
              Copiar
            </button>
          </div>
        {/if}
      </div>

      <!-- Sección: Configurar IP Permitida -->
      <div class="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 space-y-3">
        <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">2. Agrega nuevas IPs autorizadas</p>
        <p class="text-xs text-slate-500">Solo los empleados conectados desde estas IPs podrán registrar asistencia</p>
        
        <div class="space-y-3">
          <input type="text" bind:value={ipIngresada} placeholder="Ej: 192.168.1.1"
            class="w-full px-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition font-mono" />

          <input type="text" bind:value={nombreIP} placeholder="Nombre descriptivo (opcional - Ej: Oficina Principal)"
            class="w-full px-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />

          <button onclick={guardarIPPermitida} disabled={cargandoIPs}
            class="w-full px-4 py-2.5 text-sm font-semibold rounded-lg bg-green-500 text-white hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2">
            <span class="material-symbols-outlined text-[18px]">save</span>
            {cargandoIPs ? 'Guardando...' : 'Agregar IP autorizada'}
          </button>
        </div>
      </div>

      <!-- Lista de IPs autorizadas -->
      <div class="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 space-y-3">
        <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">3. IPs autorizadas</p>
        
        {#if cargandoIPs}
          <div class="text-center py-8 text-slate-400">
            <span class="material-symbols-outlined text-4xl animate-spin block mb-2">hourglass_empty</span>
            Cargando IPs...
          </div>
        {:else if ipsGuardadas.length === 0}
          <div class="text-center py-6 text-slate-400 text-sm">
            No hay IPs autorizadas aún. Agrega una arriba.
          </div>
        {:else}
          <div class="space-y-2">
            {#each ipsGuardadas as ipItem (ipItem.id)}
              <div class="bg-white dark:bg-slate-800 rounded-lg p-3 flex items-center justify-between hover:shadow-md transition-shadow">
                <div class="flex-1">
                  <p class="font-mono font-semibold text-blue-600">{ipItem.ip}</p>
                  {#if ipItem.nombre}
                    <p class="text-xs text-slate-500">{ipItem.nombre}</p>
                  {/if}
                  <p class="text-[11px] text-slate-400 mt-1">
                    {ipItem.activo ? '✓ Activa' : '✗ Inactiva'} · {new Date(ipItem.creado_en).toLocaleDateString()}
                  </p>
                </div>
                <div class="flex gap-2">
                  <button onclick={() => copiarIP(ipItem.ip)}
                    class="px-3 py-2 text-xs rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center gap-1">
                    <span class="material-symbols-outlined text-[14px]">content_copy</span>
                  </button>
                  <button onclick={() => eliminarIPGuardada(ipItem.id)}
                    class="px-3 py-2 text-xs rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors flex items-center gap-1">
                    <span class="material-symbols-outlined text-[14px]">delete</span>
                  </button>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <!-- Tarjeta de Cambio de Credenciales -->
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-5">
      <div class="flex items-center gap-3 mb-4">
        <div class="size-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center">
          <span class="material-symbols-outlined text-[20px]">lock_person</span>
        </div>
        <div>
          <h2 class="text-lg font-semibold">Cambiar Credenciales</h2>
          <p class="text-sm text-slate-400">Usuario actual: <span class="font-bold">{usuarioActual?.username || 'Admin'}</span></p>
        </div>
      </div>

      <!-- Mensajes de estado -->
      {#if errorCredenciales}
        <div class="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center gap-2">
          <span class="material-symbols-outlined text-red-600 text-[20px]">error</span>
          <p class="text-sm text-red-700 dark:text-red-400">{errorCredenciales}</p>
        </div>
      {/if}

      {#if exitoCredenciales}
        <div class="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 flex items-center gap-2">
          <span class="material-symbols-outlined text-green-600 text-[20px]">check_circle</span>
          <p class="text-sm text-green-700 dark:text-green-400">{exitoCredenciales}</p>
        </div>
      {/if}

      <!-- Formulario -->
      <div class="space-y-4">
        <!-- Contraseña Actual -->
        <div>
          <label for="currentPass" class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Contraseña Actual</label>
          <div class="relative">
            <input
              type={showCurrentPassword ? 'text' : 'password'}
              id="currentPass"
              bind:value={currentPassword}
              placeholder="Ingresa tu contraseña actual"
              disabled={cargandoCredenciales}
              class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
            />
            <button
              type="button"
              onclick={() => showCurrentPassword = !showCurrentPassword}
              class="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
            >
              <span class="material-symbols-outlined text-sm">
                {showCurrentPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <!-- Nuevo Usuario -->
        <div>
          <label for="newUser" class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Nuevo Usuario (Opcional)</label>
          <input
            type="text"
            id="newUser"
            bind:value={newUsername}
            placeholder="Dejar vacío para no cambiar"
            disabled={cargandoCredenciales}
            class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
          />
        </div>

        <!-- Nueva Contraseña -->
        <div>
          <label for="newPass" class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Nueva Contraseña (Opcional)</label>
          <div class="relative">
            <input
              type={showNewPassword ? 'text' : 'password'}
            id="newPass"
              bind:value={newPassword}
              placeholder="Dejar vacío para no cambiar"
              disabled={cargandoCredenciales}
              class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
            />
            <button
              type="button"
              onclick={() => showNewPassword = !showNewPassword}
              class="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
            >
              <span class="material-symbols-outlined text-sm">
                {showNewPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <!-- Confirmar Contraseña -->
        {#if newPassword}
          <div>
            <label for="confirmPass" class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Confirmar Nueva Contraseña</label>
            <input
              type="password"
            id="confirmPass"
              bind:value={newPasswordConfirm}
              placeholder="Confirma tu nueva contraseña"
              disabled={cargandoCredenciales}
              class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
            />
          </div>
        {/if}

        <!-- Botón -->
        <button
          type="button"
          onclick={handleChangeCredentials}
          disabled={cargandoCredenciales}
          class="w-full py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {#if cargandoCredenciales}
            <span class="material-symbols-outlined text-sm animate-spin">loading</span>
            Actualizando...
          {:else}
            <span class="material-symbols-outlined text-sm">save</span>
            Guardar Cambios
          {/if}
        </button>
      </div>
    </div>

    <!-- Tarjeta de Información -->
    <div class="bg-blue-50 dark:bg-blue-900/20 rounded-2xl shadow-sm border border-blue-200 dark:border-blue-800 p-6">
      <div class="flex gap-4">
        <span class="material-symbols-outlined text-blue-600 text-[28px] shrink-0">info</span>
        <div>
          <h3 class="font-semibold text-blue-900 dark:text-blue-300 mb-2">Cómo funciona</h3>
          <ul class="text-sm text-blue-800 dark:text-blue-400 space-y-1.5">
            <li>✓ Las IPs autorizadas se guardan en la base de datos del servidor</li>
            <li>✓ Cuando un empleado intenta registrar asistencia, se verifica su IP pública</li>
            <li>✓ Solo se permite si la IP coincide con una de las autorizadas</li>
            <li>✓ Puedes tener múltiples IPs autorizadas (Ej: Oficina, Sucursal, Remoto)</li>
            <li>✓ Gestiona todas tus IPs desde esta sección</li>
          </ul>
        </div>
      </div>
    </div>

  </div>
</div>

<AdminBottomNav active="/admin/configuraciones" />

<style>
  :global(#sidebar) {
    width: 256px;
    height: 100vh;
    position: fixed;
    left: 0;
    top: 0;
    border-right: 1px solid rgba(0, 0, 0, 0.05);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  :global(#main-wrapper) {
    margin-left: 256px;
  }

  :global(.sl) {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 0.75rem;
    border-radius: 0.625rem;
    font-size: 0.875rem;
    font-weight: 500;
    text-decoration: none;
    color: rgba(100, 116, 139, 0.8);
    transition: all 0.2s;
  }

  :global(.sl:hover) {
    background-color: rgba(51, 65, 85, 0.05);
    color: #334155;
  }

  :global(.sl.active) {
    background-color: rgb(99, 39, 170);
    color: white;
  }

  @media (max-width: 768px) {
    :global(#sidebar) {
      width: 0;
      overflow: hidden;
    }

    :global(#main-wrapper) {
      margin-left: 0;
    }
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  :global(.animate-spin) {
    animation: spin 1s linear infinite;
  }
</style>
