<script>
  import Sidebar from '../../lib/Sidebar.svelte'
  import HeaderMobile from './components/HeaderMobile.svelte'
  import HeaderDesktop from './components/HeaderDesktop.svelte'
  import CalendarioSemana from './components/CalendarioSemana.svelte'
  import TurnoHoy from './components/TurnoHoy.svelte'
  import TotalSemana from './components/TotalSemana.svelte'
  import ProximosDias from './components/ProximosDias.svelte'
  import BottomNav from '../../lib/BottomNav.svelte'
</script>

<div class="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row min-h-screen font-manrope font-[Manrope] w-full">

  <Sidebar active="/horario" />

  <div class="flex-1 flex flex-col min-h-screen relative pb-20 lg:pb-0">
      
      <HeaderMobile />
      <HeaderDesktop />

      <main class="flex-1 w-full max-w-md lg:max-w-6xl mx-auto p-0 lg:p-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8">
              
              <!-- Columna Principal -->
              <div class="lg:col-span-7 xl:col-span-8 flex flex-col order-2 lg:order-1">
                  <CalendarioSemana />
                  <TurnoHoy />
              </div>

              <!-- Columna Secundaria -->
              <div class="lg:col-span-5 xl:col-span-4 flex flex-col order-1 lg:order-2 gap-0 lg:gap-6">
                  <TotalSemana />
                  <ProximosDias />
              </div>
              
          </div>
      </main>
  </div>

  <BottomNav active="/horario" />
</div>

<style>
  :global(.font-manrope) {
    font-family: 'Manrope', sans-serif !important;
  }
</style>
