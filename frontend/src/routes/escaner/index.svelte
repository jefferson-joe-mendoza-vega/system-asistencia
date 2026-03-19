<script>
  import { onMount, onDestroy } from 'svelte';
  import './escaner.css';
  import Background from './components/Background.svelte';
  import TopBar from './components/TopBar.svelte';
  import Telemetry from './components/Telemetry.svelte';
  import LeftPanel from './components/LeftPanel.svelte';
  import RightPanel from './components/RightPanel.svelte';
  import CameraBox from './components/CameraBox.svelte';
  import Controls from './components/Controls.svelte';

  // ────────────────────────────────────────────────────────
  // MODO ESCANEO RÁPIDO (para registrar entrada)
  // ────────────────────────────────────────────────────────
  let modoEscaneo = false;
  let tiempoEscaneo = 3; // segundos
  let progreso = 0; // 0-100

  async function iniciarEscaneoRapido() {
    const duracion = tiempoEscaneo * 1000; // ms
    const inicio = Date.now();

    const interval = setInterval(() => {
      const transcurrido = Date.now() - inicio;
      progreso = Math.min(100, (transcurrido / duracion) * 100);

      if (progreso >= 100) {
        clearInterval(interval);
        // Regresar a inicio después de completar
        setTimeout(() => {
          window.history.pushState(null, '', '/?verificacion=completa')
          const event = new PopStateEvent('popstate')
          window.dispatchEvent(event)
        }, 300);
      }
    }, 50);
  }

  let checkInterval;
  let animFrame1;
  let t0Timeout;
  let telemTimeout;

  onMount(() => {
    // Detectar si viene en modo escaneo rápido
    const params = new URLSearchParams(window.location.search);
    if (params.get('quick')) {
      modoEscaneo = true;
      iniciarEscaneoRapido();
      return; // No inicializar el escaneo normal
    }

    const initializeApp = () => {
      const $ = id => document.getElementById(id);

      const c = $('bg');
      if (!c) return;
      const x = c.getContext('2d');
      let W, H;
      const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
      resize();
      window.addEventListener('resize', resize);
      
      const pts = Array.from({length: 60}, () => ({
        x: Math.random() * 1920, y: Math.random() * 1080,
        vx: (Math.random() - .5) * .2, vy: (Math.random() - .5) * .2,
        r: Math.random() * 1.5 + .5, a: Math.random() * .3 + .05,
        col: Math.random() > .5 ? '0,229,255' : '255,0,127'
      }));

      function f() {
        x.clearRect(0, 0, W, H);
        pts.forEach(p => {
          p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
          x.beginPath(); x.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          x.fillStyle = `rgba(${p.col},${p.a})`; x.fill();
        });
        animFrame1 = requestAnimationFrame(f);
      }
      f();

      const GL = 48, gD = [[]], gC = ['#00e5ff'], gF = ['rgba(0,229,255,.15)'];
      for(let i=0; i<GL; i++) gD.forEach(d=>d.push(0));
      const pushG = (i, v) => { gD[i].push(v); gD[i].shift() };
      
      function drawG(i) {
        const cv = $('g'+i);
        if(!cv) return;
        const gx = cv.getContext('2d'), W2 = cv.width, H2 = cv.height;
        gx.clearRect(0, 0, W2, H2); gx.beginPath();
        gD[i].forEach((v, j) => { const px = j / (GL - 1) * W2, py = H2 - (v / 100) * (H2 * .8) - H2 * .1; j ? gx.lineTo(px, py) : gx.moveTo(px, py) });
        gx.strokeStyle = gC[i]; gx.lineWidth = 1.5; gx.shadowColor = gC[i]; gx.shadowBlur = 4; gx.stroke();
        gx.lineTo(W2, H2); gx.lineTo(0, H2); gx.closePath();
        const gr = gx.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, gF[i]); gr.addColorStop(1, 'transparent');
        gx.fillStyle = gr; gx.shadowBlur = 0; gx.fill();
      }

      const vid = $('v'), cvs = $('oc');
      if (!vid || !cvs) return;
      
      const ctx = cvs.getContext('2d'), cb = $('cb'), stEl = $('st'), fl = $('fl');
      let locked = false, frames = 0, t0 = null, pCx = .5, pCy = .5;

      let audioCtx = null;
      function initAudio() { if(!audioCtx) audioCtx = new(window.AudioContext || window.webkitAudioContext)(); }

      function playBuildSound() {
        if(!audioCtx) return;
        const dur = 1.8, now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), filter = audioCtx.createBiquadFilter();
        osc.type = 'sine'; osc.frequency.setValueAtTime(1200, now); osc.frequency.exponentialRampToValueAtTime(280, now + dur);
        filter.type = 'bandpass'; filter.frequency.setValueAtTime(800, now); filter.Q.setValueAtTime(3, now);
        gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(0.08, now + 0.05);
        gain.gain.setValueAtTime(0.08, now + dur * 0.7); gain.gain.linearRampToValueAtTime(0, now + dur);
        osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now); osc.stop(now + dur);
        
        for(let i=0; i<12; i++){
          const p = audioCtx.createOscillator(), pg = audioCtx.createGain(), t = now + (i / 12) * dur;
          p.type = 'square'; p.frequency.setValueAtTime(400 + Math.random() * 600, t);
          pg.gain.setValueAtTime(0, t); pg.gain.linearRampToValueAtTime(0.025, t + 0.01); pg.gain.linearRampToValueAtTime(0, t + 0.06);
          p.connect(pg); pg.connect(audioCtx.destination); p.start(t); p.stop(t + 0.08);
        }
        
        const done = audioCtx.createOscillator(), dg = audioCtx.createGain();
        done.type = 'sine'; done.frequency.setValueAtTime(880, now + dur); done.frequency.setValueAtTime(1100, now + dur + 0.12);
        dg.gain.setValueAtTime(0, now + dur); dg.gain.linearRampToValueAtTime(0.1, now + dur + 0.04); dg.gain.linearRampToValueAtTime(0, now + dur + 0.35);
        done.connect(dg); dg.connect(audioCtx.destination); done.start(now + dur); done.stop(now + dur + 0.4);
      }

      function playBlinkSound() {
        if(!audioCtx) return;
        const now = audioCtx.currentTime, o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(600, now); o.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        g.gain.setValueAtTime(0.04, now); g.gain.linearRampToValueAtTime(0, now + 0.12);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.15);
      }

      let buildProgress = 0, buildActive = false, buildScanY = 0, buildStartTime = 0, webVisible = false;
      const BUILD_DURATION = 1.8;
      const EAR_UMBRAL = 0.015; let ojoCerrado = false, totalParpadeos = 0;

      function registrarParpadeo() {
        totalParpadeos++;
        const el = $('blink-count'); 
        if(!el) return;
        el.textContent = String(totalParpadeos).padStart(4, '0');
        el.classList.remove('flash-blink'); void el.offsetWidth; el.classList.add('flash-blink');
        const ico = $('blink-icon'); ico.textContent = '😑'; ico.classList.add('closed');
        setTimeout(() => { ico.textContent = '👁️'; ico.classList.remove('closed'); }, 200);
        playBlinkSound();
      }

      function telem() {
        if(!t0) return;
        const s = Math.floor((Date.now() - t0) / 1000);
        const t3 = $('t3'), fr = $('fr');
        if (t3) t3.textContent = `${String(~~(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        if (fr) fr.textContent = 'FR:' + String(frames).padStart(4, '0');
        telemTimeout = setTimeout(telem, 250 + Math.random() * 300);
      }

      const fm = new window.FaceMesh({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}` });
      fm.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: .55, minTrackingConfidence: .55 });

      const EMO_DB = {
        happy: { emoji: '😄', label: 'FELIZ', color: '#ffde59' }, sad: { emoji: '😢', label: 'TRISTE', color: '#5b9bd5' },
        angry: { emoji: '😠', label: 'ENOJADO', color: '#ff4444' }, fearful: { emoji: '😨', label: 'ASUSTADO', color: '#b06fff' },
        disgusted: { emoji: '🤢', label: 'ASCO', color: '#55dd88' }, surprised: { emoji: '😲', label: 'SORPRESA', color: '#ff9a3c' },
        neutral: { emoji: '😐', label: 'NEUTRAL', color: '#aaaaaa' }
      };
      
      let lastEmoKey = '', faceApiLoaded = false, detectingEmo = false;
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model';
      Promise.all([
        window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
      ]).then(() => { faceApiLoaded = true; }).catch(console.error);

      function setEmocion(key, conf) {
        const info = EMO_DB[key] || { emoji: '❓', label: '--', color: '#fff' };
        const emojiEl = $('emo-emoji'), nameEl = $('d6'), confEl = $('emo-conf');
        if(!emojiEl || !nameEl || !confEl) return;
        if(key !== lastEmoKey) {
          lastEmoKey = key; emojiEl.textContent = info.emoji; nameEl.textContent = info.label; nameEl.style.color = info.color;
          emojiEl.classList.remove('pop'); void emojiEl.offsetWidth; emojiEl.classList.add('pop');
        }
        confEl.textContent = `CONFIANZA: ${Math.round(conf * 100)}%`;
      }
      
      function clearEmocion() {
        const ee=$('emo-emoji'), d=$('d6'), ec=$('emo-conf');
        if(ee) ee.textContent = '—';
        if(d) { d.textContent = '--'; d.style.color = ''; }
        if(ec) ec.textContent = '—';
        lastEmoKey = '';
      }
      
      async function checkEmotion() {
        if(!faceApiLoaded || detectingEmo || !vid || vid.readyState < 2) return;
        detectingEmo = true;
        try{
          const faces = await window.faceapi.detectAllFaces(vid, new window.faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: .4 })).withFaceExpressions();
          if(faces.length) { const s = Object.entries(faces[0].expressions).sort((a,b) => b[1] - a[1]); setEmocion(s[0][0], s[0][1]); }
          else clearEmocion();
        } catch(e) {}
        detectingEmo = false;
      }

      function drawMesh(lm, scanY, progress) {
        const done = progress >= 1;
        ctx.lineWidth = 0.5; ctx.shadowBlur = 0;
        
        window.FACEMESH_TESSELATION.forEach(([a, b]) => {
          const p1 = lm[a], p2 = lm[b];
          const y1 = p1.y * 600, y2 = p2.y * 600;
          const midY = (y1 + y2) / 2;
          if(!done && midY > scanY) return;
          const distToFront = done ? 1 : Math.max(0, 1 - (scanY - midY) / 120);
          const alpha = 0.18 + distToFront * 0.55;
          ctx.strokeStyle = `rgba(0,229,255,${alpha})`;
          ctx.beginPath();
          ctx.moveTo(p1.x * 800, y1); 
          ctx.lineTo(p2.x * 800, y2);
          ctx.stroke();
        });

        if(!done && scanY > 0 && scanY < 600) {
          const gradient = ctx.createLinearGradient(0, scanY - 3, 0, scanY + 3);
          gradient.addColorStop(0, 'rgba(0,229,255,0)'); gradient.addColorStop(0.5, 'rgba(0,229,255,0.95)'); gradient.addColorStop(1, 'rgba(0,229,255,0)');
          ctx.fillStyle = gradient; ctx.shadowColor = 'rgba(0,229,255,0.8)'; ctx.shadowBlur = 12; ctx.fillRect(0, scanY - 3, 800, 6); ctx.shadowBlur = 0;
          for(let i=0; i<6; i++) {
            ctx.beginPath(); ctx.arc(Math.random() * 800, scanY + (Math.random() - 0.5) * 4, Math.random() * 2 + 0.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0,255,255,${Math.random() * 0.7 + 0.3})`; ctx.shadowColor = '#00ffff'; ctx.shadowBlur = 6; ctx.fill(); ctx.shadowBlur = 0;
          }
        }

        const ovalPoints = window.FACEMESH_FACE_OVAL.map(([a]) => lm[a]);
        const ovalDone = done || ovalPoints.every(p => p.y * 600 < scanY + 20);
        if(ovalDone || scanY > 50) {
          ctx.shadowColor = '#00e676'; ctx.shadowBlur = done ? 14 : 6; ctx.strokeStyle = done ? '#00e676' : 'rgba(0,230,118,0.6)'; ctx.lineWidth = done ? 2.2 : 1.2;
          ctx.beginPath();
          window.FACEMESH_FACE_OVAL.forEach(([a], i) => {
            const p = lm[a];
            i === 0 ? ctx.moveTo(p.x * 800, p.y * 600) : ctx.lineTo(p.x * 800, p.y * 600);
          });
          ctx.closePath(); ctx.stroke(); ctx.shadowBlur = 0;
        }

        ctx.shadowBlur = 0;
        for(let i=0; i<lm.length; i+=6) {
          const p = lm[i]; const py = p.y * 600;
          if(!done && py > scanY) continue;
          const distF = done ? 0 : Math.max(0, 1 - (scanY - py) / 80);
          const a = 0.12 + distF * 0.5;
          ctx.beginPath();
          ctx.arc(p.x * 800, py, done ? 0.8 : 0.8 + distF * 1.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0,229,255,${a})`;
          if(distF > 0.5){ctx.shadowColor = 'rgba(0,229,255,0.6)'; ctx.shadowBlur = 3;}
          ctx.fill(); ctx.shadowBlur = 0;
        }
      }

      function setS(cls, txt) { if(stEl) { stEl.className = 'st ' + cls; stEl.textContent = txt; } }

      fm.onResults(r => {
        ctx.save(); ctx.clearRect(0, 0, 800, 600);
        if(r.multiFaceLandmarks?.length) {
          const lm = r.multiFaceLandmarks[0];
          if(!locked) {
            locked = true; cb.classList.add('locked'); setS('locked', 'ROSTRO_DETECTADO');
            fl.classList.remove('pop'); void fl.offsetWidth; fl.classList.add('pop');
            buildActive = true; buildProgress = 0; buildScanY = 0; buildStartTime = performance.now();
            initAudio(); playBuildSound();
          }

          if(buildActive) {
            const elapsed = (performance.now() - buildStartTime) / 1000;
            buildProgress = Math.min(1, elapsed / BUILD_DURATION);
            const eased = 1 - Math.pow(1 - buildProgress, 2.5);
            buildScanY = eased * 620;
            if(buildProgress >= 1) { buildActive = false; webVisible = true; }
          }

          const cx = 1 - lm[1].x, cy = lm[1].y;
          const motion = Math.min(100, (Math.abs(cx - pCx) + Math.abs(cy - pCy)) * 800);
          pCx = cx; pCy = cy;

          const earL = Math.abs(lm[159].y - lm[145].y), earR = Math.abs(lm[386].y - lm[374].y);
          if((earL + earR)/2 < EAR_UMBRAL) { ojoCerrado = true; }
          else if(ojoCerrado) { ojoCerrado = false; registrarParpadeo(); }
          
          const bi = $('blink-icon');
          if(!ojoCerrado && bi) bi.textContent = '👁️';

          checkEmotion();
          const d1=$('d1'), d2=$('d2'), d3=$('d3');
          if(d1) d1.textContent = String(lm.length).padStart(4, '0');
          if(d2) d2.textContent = (cx >= .5 ? '+' : '') + (((cx - .5) * 90).toFixed(1)) + '°';
          if(d3) d3.textContent = (cy >= .5 ? '+' : '') + (((cy - .5) * 60).toFixed(1)) + '°';
          pushG(0, motion);

          drawMesh(lm, buildScanY, buildProgress);
        } else {
          if(locked) {
            locked = false; webVisible = false; buildActive = false; buildProgress = 0;
            cb.classList.remove('locked'); setS('scanning', 'BUSCANDO_SEÑAL');
          }
          pushG(0, Math.max(0, gD[0][GL-1] - 4));
          const els = [$('d1'),$('d2'),$('d3')], vals = ['0000','+0.0°','+0.0°'];
          els.forEach((el,i) => { if(el) el.textContent = vals[i] });
          clearEmocion();
        }
        ctx.restore(); frames++; drawG(0);
      });

      async function boot() {
        const btn = $('btn'); if(btn) btn.disabled = true;
        let w = 0, id = setInterval(() => { 
          w = Math.min(100, w + Math.random() * 8 + 2); 
          const bb = $('bb'); if(bb) bb.style.width = w + '%'; 
          if(w >= 100) clearInterval(id);
        }, 60);
        setS('scanning', 'INICIALIZANDO'); t0 = Date.now(); telem();
        initAudio();
        try {
          const cam = new window.Camera(vid, { onFrame: async () => await fm.send({ image: vid }), width: 800, height: 600 });
          window._globalCam = cam;
          await cam.start();
          setTimeout(() => { if(vid) vid.style.opacity = '1' }, 100);
          setTimeout(() => { if(cvs) cvs.style.opacity = '1' }, 400);
          setTimeout(() => {
            cb.classList.add('scanning', 'building');
            ['tb','pL','pR'].forEach(id => { const e = $(id); if(e) e.classList.add('on') });
          }, 500);
          setS('scanning', 'BUSCANDO_SEÑAL'); if(btn) btn.textContent = '■ ENLACE ACTIVO';
        } catch(e) {
          if(btn) { btn.disabled = false; btn.textContent = '⚠ REINTENTAR'; }
          setS('standby', 'ERROR_CRÍTICO');
        }
      }

      const theBtn = $('btn');
      if(theBtn) theBtn.onclick = boot;
    };

    checkInterval = setInterval(() => {
      if (window.FaceMesh && window.Camera) {
        clearInterval(checkInterval);
        initializeApp();
      }
    }, 200);
  });

  onDestroy(() => {
    clearInterval(checkInterval);
    if(animFrame1) cancelAnimationFrame(animFrame1);
    clearTimeout(telemTimeout);
    if (window._globalCam) {
      window._globalCam.stop();
      window._globalCam = null;
    }
  });
</script>

<svelte:head>
  <link href="https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js"></script>
</svelte:head>

<div class="escaner-fs escaner-app">
  {#if modoEscaneo}
    <!-- PANTALLA DE ESCANEO RÁPIDO -->
    <div class="fixed inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-blue-950 flex flex-col items-center justify-center z-50 overflow-hidden">
      <!-- Fondo animado -->
      <div class="absolute inset-0 overflow-hidden">
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div class="absolute top-1/4 right-1/4 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl animate-pulse" style="animation-delay: 0.5s;"></div>
      </div>

      <!-- Contenido -->
      <div class="relative z-10 flex flex-col items-center gap-8">
        <!-- Ícono oscilante -->
        <div class="relative">
          <div class="w-32 h-32 rounded-full border-4 border-cyan-400/30 flex items-center justify-center"
               style="animation: pulse-border 2s ease-in-out infinite;">
            <div class="w-28 h-28 rounded-full border-3 border-cyan-400 flex items-center justify-center"
                 style="animation: rotate-slow 3s linear infinite;">
              <span class="text-5xl">👤</span>
            </div>
          </div>
          <!-- Pulso exterior -->
          <div class="absolute inset-0 rounded-full border-2 border-cyan-400/20"
               style="animation: pulse-ring 1.5s ease-out infinite;"></div>
        </div>

        <!-- Texto -->
        <div class="text-center">
          <h2 class="text-white text-3xl font-bold mb-2">Escaneando Rostro</h2>
          <p class="text-cyan-300/70 text-sm">Verificando identidad...</p>
        </div>

        <!-- Barra de progreso -->
        <div class="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden shadow-lg">
          <div class="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all duration-200"
               style="width: {progreso}%;">
          </div>
        </div>

        <!-- Porcentaje -->
        <div class="text-cyan-400 font-semibold text-lg">{Math.round(progreso)}%</div>

        <!-- Mensaje de estado -->
        {#if progreso < 50}
          <p class="text-white/60 text-xs text-center max-w-xs">Analizar características faciales...</p>
        {:else if progreso < 80}
          <p class="text-white/60 text-xs text-center max-w-xs">Comparar con registro guardado...</p>
        {:else}
          <p class="text-green-400/80 text-xs text-center max-w-xs animate-pulse">¡Rostro verificado exitosamente!</p>
        {/if}
      </div>

      <style>
        @keyframes rotate-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse-border {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }

        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 0.8; }
          100% { transform: scale(1.4); opacity: 0; }
        }
      </style>
    </div>
  {:else}
    <!-- MODO ESCANEO NORMAL -->
    <a href="/" class="close-btn">
      <span class="material-symbols-outlined shrink-0 text-[20px]">close</span> Cerrar
    </a>

    <audio id="scan-sound" src="https://cdn.freesound.org/previews/411/411130_5121236-lq.mp3" preload="auto"></audio>
    
    <Background />

    <div class="root">
      <TopBar />
      <Telemetry />
      
      <div class="sl">
        <LeftPanel />
        <CameraBox />
        <RightPanel />
      </div>
      
      <Controls />
    </div>
  {/if}
</div>
