<script>
  import { login } from '../lib/auth.js'

  let username = ''
  let password = ''
  let loading = false
  let error = ''
  let showPassword = false

  export let onLoginSuccess = () => {}

  async function handleLogin() {
    if (!username || !password) {
      error = 'Por favor ingresa usuario y contraseña'
      return
    }

    loading = true
    error = ''

    const result = await login(username, password)

    if (result.ok) {
      username = ''
      password = ''
      // El token ya está guardado por la función login()
      onLoginSuccess()
    } else {
      error = result.error || 'Error en el login'
    }

    loading = false
  }

  function handleKeydown(e) {
    if (e.key === 'Enter') handleLogin()
  }
</script>

<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
  <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 w-full max-w-sm mx-4">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Admin Login</h1>
      <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Ingresa tus credenciales</p>
    </div>

    <!-- Form -->
    <form on:submit|preventDefault={handleLogin} class="space-y-4">
      <!-- Username Input -->
      <div>
        <label for="username" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Usuario
        </label>
        <input
          id="username"
          type="text"
          bind:value={username}
          placeholder="Ingresa tu usuario"
          disabled={loading}
          on:keydown={handleKeydown}
          class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
        />
      </div>

      <!-- Password Input -->
      <div>
        <label for="password" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Contraseña
        </label>
        <div class="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            bind:value={password}
            placeholder="Ingresa tu contraseña"
            disabled={loading}
            on:keydown={handleKeydown}
            class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
          />
          <button
            type="button"
            on:click={() => showPassword = !showPassword}
            class="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
          >
            <span class="material-symbols-outlined text-sm">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        </div>
      </div>

      <!-- Error Message -->
      {#if error}
        <div class="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      {/if}

      <!-- Login Button -->
      <button
        type="submit"
        disabled={loading}
        class="w-full py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {#if loading}
          <span class="material-symbols-outlined text-sm animate-spin">loading</span>
          Iniciando...
        {:else}
          <span class="material-symbols-outlined text-sm">login</span>
          Ingresar
        {/if}
      </button>
    </form>

    <!-- Footer -->
    <p class="text-xs text-slate-500 dark:text-slate-400 text-center mt-4">
      Credenciales demo: admin / admin123
    </p>
  </div>
</div>

<style>
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .animate-spin {
    animation: spin 1s linear infinite;
  }
</style>
