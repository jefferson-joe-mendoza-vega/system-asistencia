<script>
  let { title = '', subtitle = '' } = $props();
</script>

<!-- Desktop header -->
<header id="dh" class="hidden lg:flex sticky top-0 z-30 items-center justify-between px-7 py-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
  <div>
    <h1 class="text-lg font-bold">{title}</h1>
    {#if subtitle}
      <p class="text-xs text-slate-400">{subtitle}</p>
    {/if}
  </div>
  <div class="flex items-center gap-3">
    <button class="size-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
      <span class="material-symbols-outlined text-[20px]">notifications</span>
    </button>
    <div class="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-1.5">
      <span class="size-2 rounded-full bg-green-500"></span>
      <span class="text-xs font-medium">Admin</span>
    </div>
  </div>
</header>

<!-- Mobile header -->
<header id="mh" class="flex lg:hidden sticky top-0 z-30 items-center justify-between px-4 py-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
  <div>
    <p class="text-[10px] text-slate-400 uppercase tracking-widest">Admin</p>
    <h1 class="text-base font-bold">{title}</h1>
  </div>
  <button class="size-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600">
    <span class="material-symbols-outlined text-[20px]">notifications</span>
  </button>
</header>
