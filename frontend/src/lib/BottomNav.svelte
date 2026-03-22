<script>
    import LoginModal from '../components/LoginModal.svelte'
    import { isAuthenticated, logout } from '../lib/auth.js'
    
    let { active = "/" } = $props()
    let showLoginModal = $state(false)

    function handleProfileClick() {
        if (isAuthenticated()) {
            // Si está autenticado, mostrar menú (aquí podría ir logout)
            const confirmed = confirm('¿Cerrar sesión?')
            if (confirmed) {
                logout()
                window.location.href = '/'
            }
        } else {
            // Si no está autenticado, mostrar login modal
            showLoginModal = true
        }
    }

    function handleLoginSuccess() {
        showLoginModal = false
        // Redirigir a /admin después del login exitoso
        window.location.href = '/admin'
    }
</script>

<nav class="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe z-50 transition-colors duration-300">
    <div class="flex justify-around items-center h-20 max-w-md mx-auto px-4">
        
        <!-- Inicio -->
        <a class="flex flex-col items-center gap-1 {active === '/' ? 'text-[#137fec] relative' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors'}" href="/">
            {#if active === "/"}
                <div class="absolute -top-1 w-8 h-1 bg-[#137fec] rounded-full"></div>
            {/if}
            <span class="material-symbols-outlined {active === '/' ? 'active-icon mt-1' : ''}">home</span> 
            <span class="text-[10px] font-bold uppercase tracking-wider">Inicio</span>
        </a> 
        
        <!-- Historial -->
        <a class="flex flex-col items-center gap-1 {active === '/historial' ? 'text-[#137fec] relative' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors'}" href="/historial">
            {#if active === "/historial"}
                <div class="absolute -top-1 w-8 h-1 bg-[#137fec] rounded-full"></div>
            {/if}
            <span class="material-symbols-outlined {active === '/historial' ? 'active-icon mt-1' : ''}">history</span> 
            <span class="text-[10px] font-bold uppercase tracking-wider">Historial</span>
        </a> 
        
        <!-- Horario -->
        <a class="flex flex-col items-center gap-1 {active === '/horario' ? 'text-[#137fec] relative' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors'}" href="/horario">
            {#if active === "/horario"}
                <div class="absolute -top-1 w-8 h-1 bg-[#137fec] rounded-full"></div>
            {/if}
            <span class="material-symbols-outlined {active === '/horario' ? 'active-icon mt-1' : ''}">calendar_month</span> 
            <span class="text-[10px] font-bold uppercase tracking-wider">Horario</span>
        </a> 
        
        <!-- Perfil -->
        <button 
            type="button" 
            on:click={handleProfileClick}
            class="flex flex-col items-center gap-1 {isAuthenticated() ? 'text-indigo-600 hover:text-indigo-700' : 'text-slate-400 hover:text-slate-600'} dark:hover:text-slate-300 transition-colors"
            title={isAuthenticated() ? 'Click para cerrar sesión' : 'Click para iniciar sesión'}
        >
            <span class="material-symbols-outlined">{isAuthenticated() ? 'verified_user' : 'person'}</span> 
            <span class="text-[10px] font-bold uppercase tracking-wider">{isAuthenticated() ? 'Admin' : 'Perfil'}</span>
        </button>
        
    </div>
</nav>

{#if showLoginModal}
    <LoginModal onLoginSuccess={handleLoginSuccess} />
{/if}
