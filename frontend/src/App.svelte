<script>
  import './app.css'
  import { rutas } from './routes.js'
  import { onMount } from 'svelte'

  let currentPath = $state(window.location.pathname);

  onMount(() => {
    const onPopState = () => { currentPath = window.location.pathname; };
    window.addEventListener('popstate', onPopState);

    const clickHandler = (e) => {
      const a = e.target.closest('a');
      if (a && a.origin === window.location.origin) {
        e.preventDefault();
        window.history.pushState(null, '', a.pathname);
        currentPath = a.pathname; // Actualizar inmediatamente
      }
    };
    window.addEventListener('click', clickHandler);
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('click', clickHandler);
    };
  });
  
  let Component = $derived(rutas[currentPath] || rutas['/']);
</script>

<svelte:component this={Component} />
