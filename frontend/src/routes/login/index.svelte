<script>
  import { onMount } from 'svelte'
  import { API_BASE_URL } from '../../lib/config/api.js'

  let username = ''
  let password = ''
  let loading = false
  let error = ''
  let showPassword = false

  function navigate(href) {
    window.history.pushState(null, '', href)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  onMount(() => {
    // Si ya hay token, redirigir a admin
    const token = localStorage.getItem('authToken')
    if (token) {
      navigate('/admin')
    }
  })

  async function handleLogin(e) {
    e.preventDefault()
    error = ''
    loading = true

    if (!username.trim() || !password.trim()) {
      error = 'Por favor completa todos los campos'
      loading = false
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      const result = await response.json()

      if (!response.ok || !result.ok) {
        error = result.message || 'Error al iniciar sesión'
      } else {
        // Guardar token
        localStorage.setItem('authToken', result.token)
        localStorage.setItem('authUser', JSON.stringify(result.user))
        console.log('✅ Login exitoso')
        navigate('/admin')
      }
    } catch (err) {
      error = 'Error de conexión: ' + err.message
      console.error('❌ Error en login:', err)
    } finally {
      loading = false
    }
  }
</script>

<div class="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center p-4">
  <div class="w-full max-w-md">
    <!-- Card -->
    <div class="bg-white rounded-2xl shadow-2xl overflow-hidden">
      <!-- Header -->
      <div class="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8">
        <h1 class="text-3xl font-bold text-white text-center">Asistencia</h1>
        <p class="text-indigo-100 text-center mt-2 text-sm">Panel de Administración</p>
      </div>

      <!-- Form -->
      <div class="p-8">
        {#if error}
          <div class="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        {/if}

        <form on:submit={handleLogin} class="space-y-6">
          <!-- Username -->
          <div>
            <label for="username" class="block text-sm font-semibold text-gray-700 mb-2">
              Usuario
            </label>
            <input
              type="text"
              id="username"
              bind:value={username}
              placeholder="admin"
              class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-indigo-600 transition"
              disabled={loading}
            />
          </div>

          <!-- Password -->
          <div>
            <label for="password" class="block text-sm font-semibold text-gray-700 mb-2">
              Contraseña
            </label>
            <div class="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                bind:value={password}
                placeholder="••••••••"
                class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-indigo-600 transition"
                disabled={loading}
              />
              <button
                type="button"
                on:click={() => (showPassword = !showPassword)}
                class="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
              >
                <span class="material-symbols-outlined text-5">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <!-- Login Button -->
          <button
            type="submit"
            disabled={loading}
            class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {#if loading}
              <span class="animate-spin">⏳</span>
              Iniciando sesión...
            {:else}
              <span class="material-symbols-outlined">login</span>
              Iniciar Sesión
            {/if}
          </button>
        </form>

        <!-- Footer -->
        <div class="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
          <p><strong>Demo:</strong> usuario: <code class="bg-gray-100 px-2 py-1 rounded">admin</code></p>
          <p>contraseña: <code class="bg-gray-100 px-2 py-1 rounded">admin123</code></p>
        </div>
      </div>
    </div>

    <!-- Security Note -->
    <div class="mt-6 text-center text-indigo-100 text-xs">
      <p>🔒 Tu conexión es segura</p>
    </div>
  </div>
</div>

<style>
  code {
    font-family: 'Courier New', monospace;
  }
</style>
