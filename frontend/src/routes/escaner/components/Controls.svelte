<script>
  function handleCapture() {
    window._captureAndRegister?.();
  }
</script>

<div class="ft">
  <span id="fr">FR: 0000</span>
  <span>V 2.0 // SECURE</span>
</div>
<div style="display: flex; gap: 10px; width: 100%;">
  <button class="btn" id="btn" style="flex: 1;">▶ INICIAR SECUENCIA<div class="bb" id="bb"></div></button>
  <button class="btn" id="capture-btn" style="flex: 1; background: rgba(0,245,212,.15); border-color: #00f5d4;" on:click={handleCapture}>⬡ CAPTURAR: ENTRADA</button>
</div>
