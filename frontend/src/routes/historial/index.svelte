<script>
  import Sidebar from '../../lib/Sidebar.svelte'
  import HeaderMobile from './components/HeaderMobile.svelte'
  import HeaderDesktop from './components/HeaderDesktop.svelte'
  import Stats from './components/Stats.svelte'
  import Calendario from './components/Calendario.svelte'
  import RegistrosRecientes from './components/RegistrosRecientes.svelte'
  import BottomNav from '../../lib/BottomNav.svelte'
</script>

<div class="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row antialiased min-h-screen w-full">
  
  <Sidebar active="/historial" />

  <div class="flex-1 flex flex-col min-h-screen relative w-full overflow-x-hidden">
      
      <HeaderMobile />
      <HeaderDesktop />

      <main class="flex-1 w-full max-w-7xl mx-auto p-0 lg:p-8 pb-24 lg:pb-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8">
              
              <!-- Columna Principal -->
              <div class="lg:col-span-7 xl:col-span-8 space-y-2 lg:space-y-8">
                  <Stats />
                  <Calendario />
              </div>

              <!-- Columna Secundaria -->
              <div class="lg:col-span-5 xl:col-span-4">
                  <RegistrosRecientes />
              </div>

          </div>
      </main>
  </div>

  <BottomNav active="/historial" />
</div>

<style>
  /* Aquí puedes añadir clases globales específicas si hiciera falta */
</style>
