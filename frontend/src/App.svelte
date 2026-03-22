<script>
  import './app.css'
  import { rutas } from './routes.js'
  import { isAuthenticated } from './lib/auth.js'
  import { onMount } from 'svelte'

  let currentPath = $state(window.location.pathname);
  let isAuthChecked = $state(false)

  onMount(() => {
    isAuthChecked = true

    const onPopState = () => { currentPath = window.location.pathname; };
    window.addEventListener('popstate', onPopState);

    const clickHandler = (e) => {
      const a = e.target.closest('a');
      if (a && a.origin === window.location.origin) {
        e.preventDefault();
        window.history.pushState(null, '', a.pathname);
        currentPath = a.pathname;
      }
    };
    window.addEventListener('click', clickHandler);
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('click', clickHandler);
    };
  });
  
  // Proteger rutas del admin - redirigir a / si no está autenticado
  let finalPath = $derived.by(() => {
    if (currentPath.startsWith('/admin')) {
      if (!isAuthChecked) return '/'
      if (!isAuthenticated()) return '/'
    }
    return currentPath
  })

  let Component = $derived(rutas[finalPath] || rutas['/']);
</script>

<Component />
