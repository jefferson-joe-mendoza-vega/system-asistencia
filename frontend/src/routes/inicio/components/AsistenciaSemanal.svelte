<script>
  // mobile: true  → versión compacta (sin horas), envuelta en .mo
  // mobile: false → versión completa del panel derecho desktop
  export let mobile = false
</script>

{#if mobile}
<!-- ── Versión MOBILE ── -->
<div class="block lg:hidden">
  <div class="flex justify-between items-center mb-3">
    <h3 class="text-xs font-bold text-slate-500 uppercase tracking-widest">Asistencia semanal</h3>
    <span class="text-xs text-primary font-semibold cursor-pointer">Ver historial</span>
  </div>
  <div class="flex justify-between p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700">
    <div class="flex flex-col items-center gap-2">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Lun</span>
      <div class="size-8 rounded-full bg-green-500 flex items-center justify-center text-white">
        <span class="material-symbols-outlined text-sm">check</span>
      </div>
    </div>
    <div class="flex flex-col items-center gap-2">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Mar</span>
      <div class="size-8 rounded-full bg-green-500 flex items-center justify-center text-white">
        <span class="material-symbols-outlined text-sm">check</span>
      </div>
    </div>
    <div class="flex flex-col items-center gap-2">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Mié</span>
      <div class="size-8 rounded-full bg-orange-500 flex items-center justify-center text-white">
        <span class="material-symbols-outlined text-sm">schedule</span>
      </div>
    </div>
    <div class="flex flex-col items-center gap-2">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Jue</span>
      <div class="size-8 rounded-full bg-primary/10 border-2 border-dashed border-primary/30 flex items-center justify-center text-primary">
        <span class="text-[10px] font-bold">HOY</span>
      </div>
    </div>
    <div class="flex flex-col items-center gap-2 opacity-40">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Vie</span>
      <div class="size-8 rounded-full bg-slate-100 dark:bg-slate-700"></div>
    </div>
    <div class="flex flex-col items-center gap-2 opacity-40">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Sáb</span>
      <div class="size-8 rounded-full bg-slate-100 dark:bg-slate-700"></div>
    </div>
  </div>
</div>

{:else}
<!-- ── Versión DESKTOP (panel derecho) ── -->
<div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-5">
  <div class="flex justify-between items-center mb-4">
    <h3 class="text-sm font-bold text-slate-600 dark:text-slate-300">Asistencia semanal</h3>
    <span class="text-xs text-primary font-semibold cursor-pointer">Ver historial</span>
  </div>
  <div class="flex justify-between">
    <div class="flex flex-col items-center gap-2">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Lun</span>
      <div class="size-9 rounded-full bg-green-500 flex items-center justify-center text-white">
        <span class="material-symbols-outlined text-sm">check</span>
      </div>
      <span class="text-[10px] text-slate-400">8:01</span>
    </div>
    <div class="flex flex-col items-center gap-2">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Mar</span>
      <div class="size-9 rounded-full bg-green-500 flex items-center justify-center text-white">
        <span class="material-symbols-outlined text-sm">check</span>
      </div>
      <span class="text-[10px] text-slate-400">7:58</span>
    </div>
    <div class="flex flex-col items-center gap-2">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Mié</span>
      <div class="size-9 rounded-full bg-orange-500 flex items-center justify-center text-white">
        <span class="material-symbols-outlined text-sm">schedule</span>
      </div>
      <span class="text-[10px] text-orange-400">9:14</span>
    </div>
    <div class="flex flex-col items-center gap-2">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Jue</span>
      <div class="size-9 rounded-full bg-primary/10 border-2 border-dashed border-primary/30 flex items-center justify-center text-primary">
        <span class="text-[9px] font-bold">HOY</span>
      </div>
      <span class="text-[10px] text-primary font-bold">—</span>
    </div>
    <div class="flex flex-col items-center gap-2 opacity-40">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Vie</span>
      <div class="size-9 rounded-full bg-slate-100 dark:bg-slate-700"></div>
      <span class="text-[10px] text-slate-400">—</span>
    </div>
    <div class="flex flex-col items-center gap-2 opacity-40">
      <span class="text-[10px] font-bold text-slate-400 uppercase">Sáb</span>
      <div class="size-9 rounded-full bg-slate-100 dark:bg-slate-700"></div>
      <span class="text-[10px] text-slate-400">—</span>
    </div>
  </div>
</div>
{/if}
