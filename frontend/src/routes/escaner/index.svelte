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
  import { extraerEmbeddingDelRostro } from '../../lib/api/rostros.js';
  import { registrarEventoAsistencia, obtenerDispositivoID, obtenerIPPublica } from '../../lib/api/eventos.js';
  import { API_BASE_URL } from '../../lib/config/api.js';
  import { completarPaso, SEQUENCE_STEPS } from '../../lib/verificacionSequence.js';

  // ────────────────────────────────────────────────────────
  // IDENTIFICACIÓN Y REGISTRO (cuando se detecta rostro)
  // ────────────────────────────────────────────────────────
  let tipoEventoRegistrar = 'entrada'; // 'entrada' o 'salida'
  let yaRegistrado = false;
  let embeddingCapturado = null; // Almacenar embedding durante el scan
  let scanInProgress = false; // Flag para saber si estamos dentro del scan
  let usuarioIdentificado = null; // Para mostrar resultado de identificación
  let cargandoImagen = false; // Flag para estado de carga
  
  // 🎉 OVERLAY DE BIENVENIDA
  let mostrarBienvenida = false;
  let nombreBienvenida = '';
  let idBienvenida = '';

  // ⚠️ MANEJO DE ERRORES
  let mostrarError = false;
  let mensajeError = '';
  
  function mostrarMensajeError(mensaje, duracion = 4000) {
    mensajeError = mensaje;
    mostrarError = true;
    setTimeout(() => {
      mostrarError = false;
    }, duracion);
  }

  // 🖼️ FUNCIÓN PARA PROCESAR IMAGEN SUBIDA
  async function procesarImagenSubida(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!window.faceapi) {
      console.error('❌ face-api no está disponible');
      return;
    }

    cargandoImagen = true;
    usuarioIdentificado = null;

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = async () => {
          try {
            console.log('📸 Procesando imagen subida...');
            
            // Detectar rostro y obtener embedding
            const detection = await window.faceapi
              .detectSingleFace(img, new window.faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
              .withFaceLandmarks()
              .withFaceDescriptor();

            if (!detection || !detection.descriptor) {
              console.error('❌ No se detectó rostro en la imagen');
              usuarioIdentificado = { error: 'No se detectó rostro. Intenta con otra imagen.' };
              cargandoImagen = false;
              return;
            }

            const embedding = Array.from(detection.descriptor);
            if (embedding.length !== 128) {
              console.error(`❌ Embedding inválido: ${embedding.length} dimensiones`);
              cargandoImagen = false;
              return;
            }

            console.log('📸 ✅ Embedding extraído - 128 dimensiones');
            
            // Enviar al backend para identificar
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);
            
            const response = await fetch(`${API_BASE_URL}/api/asistencia/identificar`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ embedding }),
              signal: controller.signal
            }).catch(err => {
              clearTimeout(timeoutId);
              throw err;
            });
            
            clearTimeout(timeoutId);

            if (!response.ok) {
              const error = await response.json().catch(() => ({}));
              usuarioIdentificado = { error: error.message || 'Error identificando' };
              cargandoImagen = false;
              return;
            }

            const result = await response.json();
            
            if (!result.data?.empleado_id) {
              usuarioIdentificado = { error: result.data?.razon || 'No identificado' };
            } else {
              const { nombre, confianza } = result.data;
              usuarioIdentificado = {
                nombre,
                confianza: (confianza * 100).toFixed(1)
              };
              console.log(`✅ RESULTADO: ${nombre} (${usuarioIdentificado.confianza}%)`);
            }
            
          } catch (error) {
            console.error('❌ Error identificando:', error);
            usuarioIdentificado = { error: 'Error en la identificación' };
          } finally {
            cargandoImagen = false;
          }
        };
        img.onerror = () => {
          console.error('❌ Error cargando imagen');
          usuarioIdentificado = { error: 'Error cargando imagen' };
          cargandoImagen = false;
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('❌ Error procesando archivo:', error);
      usuarioIdentificado = { error: 'Error procesando archivo' };
      cargandoImagen = false;
    }
  }

  async function registrarYVolverAInicio() {
    if (yaRegistrado) return;
    yaRegistrado = true;

    try {
      // Si no tenemos embedding después del scan completo, es error crítico
      if (!embeddingCapturado || embeddingCapturado.length !== 128) {
        console.error('❌ No se capturó embedding durante el scan');
        yaRegistrado = false;
        return;
      }
      
      console.log('✓ Embedding disponible: 128 dimensiones');
      
      // 2️⃣ Enviar al backend para identificar empleado
      console.log('🔍 Identificando empleado...');
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      
      const response = await fetch(`${API_BASE_URL}/api/asistencia/identificar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ embedding: embeddingCapturado }),
        signal: controller.signal
      }).catch(err => {
        clearTimeout(timeoutId);
        if (err.name === 'AbortError') {
          console.error('❌ Timeout en identificación (8s)');
        }
        throw err;
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        console.warn('⚠️ Error identificando:', error.message || response.statusText);
        yaRegistrado = false;
        return;
      }
      
      const result = await response.json();
      
      if (!result.data?.empleado_id) {
        console.warn('⚠️ No se pudo identificar empleado:', result.data?.razon || 'Error desconocido');
        yaRegistrado = false;
        return;
      }
      
      const { empleado_id, nombre, confianza } = result.data;
      
      // 3️⃣ Guardar en LocalStorage (actualizar cada vez)
      localStorage.setItem('empleado_nombre', nombre);
      localStorage.setItem('empleado_id', empleado_id);
      localStorage.setItem('ultimo_escaneo', new Date().toISOString());
      
      console.log(`✅ Usuario guardado en localStorage: ${nombre}`);
      
      // 4️⃣ Mostrar overlay de bienvenida
      nombreBienvenida = nombre;
      idBienvenida = empleado_id;
      mostrarBienvenida = true;
      
      // 5️⃣ Registrar evento en eventos_asistencia
      try {
        const ipPublica = sessionStorage.getItem('ip_publica');
        const dispositivo_id = sessionStorage.getItem('dispositivo_id');
        
        await registrarEventoAsistencia({
          empleado_id,
          tipo_evento: tipoEventoRegistrar,
          confianza,
          ip_publica: ipPublica,
          dispositivo_id
        });
        
        console.log(`✅ Evento registrado: ${nombre} (${tipoEventoRegistrar})`);
      } catch (regError) {
        console.error('⚠️ Error registrando evento:', regError);
        
        // Mostrar error en overlay con nombre del empleado
        const errMsg = regError?.message || 'Error al registrar el evento';
        
        // Actualizar overlay para mostrar nombre + error
        nombreBienvenida = nombre;
        mostrarBienvenida = true;
        
        // Mostrar también el mensaje de error flotante
        mensajeError = errMsg;
        mostrarError = true;
        
        // Esperar y redirigir a inicio
        await new Promise(resolve => setTimeout(resolve, 2500));
        mostrarBienvenida = false;
        mostrarError = false;
        
        embeddingCapturado = null;
        yaRegistrado = false;
        
        window.history.pushState(null, '', '/');
        window.dispatchEvent(new PopStateEvent('popstate'));
        return;
      }
      
      // 6️⃣ Guardar datos en sessionStorage para mostrar en inicio
      sessionStorage.setItem('empleado_identificado', empleado_id);
      sessionStorage.setItem('empleado_nombre', nombre);
      sessionStorage.setItem('confianza_identificacion', confianza);
      sessionStorage.setItem('tipo_evento_registrar', tipoEventoRegistrar);
      
      console.log(`✅ Empleado identificado: ${nombre} (confianza: ${(confianza * 100).toFixed(1)}%)`);

      // 7️⃣ Esperar a que vea el mensaje de bienvenida (2 segundos)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Ocultar overlay de bienvenida
      mostrarBienvenida = false;
      
      // 8️⃣ Completar paso de ESCANEO en la secuencia
      completarPaso(SEQUENCE_STEPS.ESCANEO, {
        empleado_id,
        nombre,
        confianza
      });

      // 9️⃣ Completar paso de DISPOSITIVO en la secuencia
      completarPaso(SEQUENCE_STEPS.DISPOSITIVO, {
        dispositivo_id: obtenerDispositivoID(),
        tipo: tipoEventoRegistrar
      });
      
      // Navegar de forma segura
      await new Promise(resolve => setTimeout(resolve, 300));
      
      embeddingCapturado = null;
      yaRegistrado = false;
      
      window.history.pushState(null, '', '/?verificacion=completa');
      window.dispatchEvent(new PopStateEvent('popstate'));

    } catch (error) {
      console.error('❌ Error en registro:', error.message || error);
      yaRegistrado = false;
      embeddingCapturado = null;
    }
  }

  let checkInterval;
  let animFrame1;
  let t0Timeout;
  let telemTimeout;

  // 🎯 FUNCIÓN PARA CAPTURAR EMBEDDING CON FACE-API
  async function captureEmbedding() {
    if (!window.faceapi) {
      console.error('❌ face-api no está disponible');
      return false;
    }

    const vid = document.getElementById('v');
    if (!vid || vid.videoHeight === 0) {
      console.error('❌ Video no está disponible o no tiene frames');
      return false;
    }

    try {
      console.log('📸 Capturando embedding del video...');
      
      let detection;
      // Reintentar hasta 3 veces por si el primer frame no capta el rostro
      for (let i = 0; i < 3; i++) {
        detection = await window.faceapi
          .detectSingleFace(vid, new window.faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
          .withFaceLandmarks()
          .withFaceDescriptor();
          
        if (detection && detection.descriptor) break;
        await new Promise(r => setTimeout(r, 200)); // esperar 200ms antes del próximo intento
      }

      if (!detection || !detection.descriptor) {
        console.error('❌ No se detectó rostro en el video después de 3 intentos');
        return false;
      }

      const descriptor = detection.descriptor;
      if (descriptor.length !== 128) {
        console.error(`❌ Descriptor inválido: ${descriptor.length} dimensiones`);
        return false;
      }

      embeddingCapturado = Array.from(descriptor);
      console.log('📸 ✅ Embedding capturado - 128 dimensiones');
      return true;
    } catch (error) {
      console.error('❌ Error capturando embedding:', error.message);
      return false;
    }
  }

  // 🎯 Función para cargar face-api SOLO UNA VEZ globalmente - VERSIÓN MEJORADA
  async function loadFaceApiOnce() {
    return new Promise((resolve) => {
      const loadModels = async () => {
        try {
          if (!window._faceApiModelsLoaded) {
            console.log('⏳ Cargando modelos de face-api...');
            const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
            await Promise.all([
              window.faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL), // <--- SE AÑADIÓ ESTE MODELO
              window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
              window.faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
              window.faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
            ]);
            window._faceApiModelsLoaded = true;
            console.log('✅ Modelos de face-api cargados correctamente');
          }
          resolve();
        } catch (error) {
          console.error('❌ Error cargando modelos de face-api:', error);
          resolve();
        }
      };

      // 1️⃣ PRIMERO: Verificar si el script ya está en el DOM
      const existingScript = document.querySelector('script[src*="face-api.js"]');
      if (existingScript && window.faceapi) {
        console.log('✅ face-api.js ya está en el DOM y cargado');
        window._faceApiLoaded = true;
        loadModels();
        return;
      }

      // 2️⃣ Si ya se está cargando, esperar a que termine
      if (window._faceApiLoading) {
        console.log('⏳ face-api.js ya se está cargando, esperando...');
        const checkInterval = setInterval(() => {
          if (window.faceapi && window._faceApiLoaded) {
            clearInterval(checkInterval);
            loadModels();
          }
        }, 100);
        return;
      }

      // 3️⃣ Marcar que se está cargando y crear script
      window._faceApiLoading = true;
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
      script.crossOrigin = 'anonymous';
      
      script.onload = () => {
        try {
          // Pequeño delay para asegurar que se inicializó completamente
          setTimeout(() => {
            if (window.faceapi) {
              window._faceApiLoaded = true;
              window._faceApiLoading = false;
              console.log('✅ face-api.js script cargado');
              loadModels();
            }
          }, 100);
        } catch (e) {
          console.error('❌ Error en inicialización:', e.message);
          window._faceApiLoading = false;
          resolve();
        }
      };
      
      script.onerror = () => {
        window._faceApiLoading = false;
        console.error('❌ Error cargando face-api.js');
        resolve();
      };
      
      document.head.appendChild(script);
    });
  }

  onMount(async () => {
    // Cargar face-api ANTES de inicializar la app
    await loadFaceApiOnce();

    // 🎯 Exponer función global para que Controls.svelte pueda usarla
    window._captureAndRegister = async () => {
      if (yaRegistrado) {
        console.warn('⚠️ Ya se está procesando un evento');
        return;
      }
      
      const success = await captureEmbedding();
      if (success) {
        console.log('🎯 Iniciando registro de evento...');
        registrarYVolverAInicio();
      } else {
        embeddingCapturado = null;
        console.error('❌ No se pudo capturar embedding, reintenta');
      }
    };

    // 🎯 LOOP SEPARADO PARA EMOCIONES (cada 300ms) para evitar conflictos WebGL
    let emotionInterval = null;
    let lastLockChangeTime = 0;
    const LOCK_COOLDOWN = 500; // ms - evita oscilaciones rápidas
    
    const startEmotionDetection = () => {
      if(!emotionInterval) {
        console.log('▶️ Iniciando detección de emociones...');
        emotionInterval = setInterval(() => {
          checkEmotion();
        }, 300); // Detectar emociones cada 300ms
      }
    };
    
    const stopEmotionDetection = () => {
      if(emotionInterval) {
        console.log('⏸️ Deteniendo detección de emociones');
        clearInterval(emotionInterval);
        emotionInterval = null;
      }
    };
    
    // ✅ Función con debounce para cambiar estado de lock
    const setLockedState = (newState) => {
      const now = Date.now();
      if (now - lastLockChangeTime > LOCK_COOLDOWN) {
        lastLockChangeTime = now;
        return true; // Permitir cambio
      }
      return false; // Denegar cambio (cooldown activo)
    };

    // ✅ Mover byId aquí para que sea accesible desde setEmocion/checkEmotion
    const byId = id => document.getElementById(id);

    // 🎯 DEFINICIONES DE FUNCIONES DE EMOCIÓN (acceden a byId dinámicamente)
    const EMO_DB = {
      happy: { emoji: '😄', label: 'FELIZ', color: '#ffde59' }, 
      sad: { emoji: '😢', label: 'TRISTE', color: '#5b9bd5' },
      angry: { emoji: '😠', label: 'ENOJADO', color: '#ff4444' }, 
      fearful: { emoji: '😨', label: 'ASUSTADO', color: '#b06fff' },
      disgusted: { emoji: '🤢', label: 'ASCO', color: '#55dd88' }, 
      surprised: { emoji: '😲', label: 'SORPRESA', color: '#ff9a3c' },
      neutral: { emoji: '😐', label: 'NEUTRAL', color: '#aaaaaa' }
    };
    let lastEmoKey = '';

    function setEmocion(key, conf) {
      console.log(`🎯 setEmocion llamado con: ${key}, ${conf}`);
      
      const info = EMO_DB[key] || { emoji: '❓', label: key.toUpperCase(), color: '#fff' };
      const emojiEl = byId('emo-emoji'), nameEl = byId('d6'), confEl = byId('emo-conf');
      
      console.log('🔍 Elementos encontrados:', { 
        emoji: !!emojiEl, 
        nombre: !!nameEl, 
        conf: !!confEl 
      });
      
      if(!emojiEl || !nameEl || !confEl) {
        console.warn('⚠️ Elementos de emoción no encontrados en DOM:', { 
          emojiId: 'emo-emoji', 
          nombreId: 'd6', 
          confId: 'emo-conf' 
        });
        return;
      }
      
      if(key !== lastEmoKey) {
        lastEmoKey = key; 
        console.log('📝 Actualizando DOM con:', { emoji: info.emoji, label: info.label, color: info.color });
        
        emojiEl.textContent = info.emoji; 
        nameEl.textContent = info.label; 
        nameEl.style.color = info.color;
        
        emojiEl.classList.remove('pop'); 
        void emojiEl.offsetWidth; 
        emojiEl.classList.add('pop');
      }
      
      confEl.textContent = `CONFIANZA: ${Math.round(conf * 100)}%`;
      console.log('✅ Elemento de confianza actualizado');
    }

    function clearEmocion() {
      const ee=byId('emo-emoji'), d=byId('d6'), ec=byId('emo-conf');
      if(ee) ee.textContent = '—';
      if(d) { d.textContent = '--'; d.style.color = ''; }
      if(ec) ec.textContent = '—';
      lastEmoKey = '';
    }

    function checkEmotion() {
      // 🎯 Chequear directamente si window.faceapi está disponible
      if(!window.faceapi) {
        console.debug('⚠️ window.faceapi no disponible');
        return;
      }
      
      // Obtener video dinámicamente
      const vid = byId('v');
      if(!vid || vid.videoHeight === 0 || vid.readyState < 2) {
        console.debug('⚠️ Video no listo:', { vid: !!vid, height: vid?.videoHeight, ready: vid?.readyState });
        return;
      }

      console.debug('🔄 checkEmotion ejecutándose...');

      try{
        // Detectar caras y sus expresiones
        window.faceapi
          .detectAllFaces(vid, new window.faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.4 }))
          .withFaceExpressions()
          .then(faces => {
            console.debug('📍 Resultado de detección:', { faces: faces?.length || 0 });
            
            if(faces && faces.length > 0 && faces[0].expressions) {
              // Obtener la emoción con mayor confianza
              const expressions = faces[0].expressions;
              
              console.log('📊 Expresiones detectadas:', Object.entries(expressions).map(([k,v]) => `${k}:${(v*100).toFixed(0)}%`).join(', '));
              
              const entries = Object.entries(expressions);
              
              if(entries.length > 0) {
                // Encontrar la emoción con mayor score
                const [emotion, confidence] = entries.reduce((max, current) => 
                  current[1] > max[1] ? current : max
                );
                
                console.log(`⭐ Emoción ganadora: ${emotion} (${(confidence*100).toFixed(0)}%)`);
                
                if(confidence > 0.1) {
                  console.log(`😊 Mostrando emoción: ${emotion} (${(confidence*100).toFixed(0)}%)`);
                  setEmocion(emotion, confidence);
                } else {
                  clearEmocion();
                }
              }
            }
            else {
              clearEmocion();
            }
          })
          .catch(e => {
            console.debug('❌ Error en detectAllFaces:', e.message);
          });
      } catch(e) {
        console.debug('⚠️ Error en checkEmotion try-catch:', e.message);
      }
    }

    // Leer tipo de evento (entrada/salida) del URL si viene desde inicio
    const params = new URLSearchParams(window.location.search);
    const tipoEnURL = params.get('tipo');
    if (tipoEnURL && (tipoEnURL === 'entrada' || tipoEnURL === 'salida')) {
      tipoEventoRegistrar = tipoEnURL;
      console.log('📱 Scanner iniciado - Tipo evento:', tipoEventoRegistrar);
    }

    const initializeApp = () => {
      const c = byId('bg');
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
        const cv = byId('g'+i);
        if(!cv) return;
        const gx = cv.getContext('2d'), W2 = cv.width, H2 = cv.height;
        gx.clearRect(0, 0, W2, H2); gx.beginPath();
        gD[i].forEach((v, j) => { const px = j / (GL - 1) * W2, py = H2 - (v / 100) * (H2 * .8) - H2 * .1; j ? gx.lineTo(px, py) : gx.moveTo(px, py) });
        gx.strokeStyle = gC[i]; gx.lineWidth = 1.5; gx.shadowColor = gC[i]; gx.shadowBlur = 4; gx.stroke();
        gx.lineTo(W2, H2); gx.lineTo(0, H2); gx.closePath();
        const gr = gx.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, gF[i]); gr.addColorStop(1, 'transparent');
        gx.fillStyle = gr; gx.shadowBlur = 0; gx.fill();
      }

      const vid = byId('v'), cvs = byId('oc');
      if (!vid || !cvs) return;
      
      const ctx = cvs.getContext('2d'), cb = byId('cb'), stEl = byId('st'), fl = byId('fl');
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
        const el = byId('blink-count'); 
        if(!el) return;
        el.textContent = String(totalParpadeos).padStart(4, '0');
        el.classList.remove('flash-blink'); void el.offsetWidth; el.classList.add('flash-blink');
        const ico = byId('blink-icon'); ico.textContent = '😑'; ico.classList.add('closed');
        setTimeout(() => { ico.textContent = '👁️'; ico.classList.remove('closed'); }, 200);
        playBlinkSound();
      }

      function telem() {
        if(!t0) return;
        const s = Math.floor((Date.now() - t0) / 1000);
        const t3 = byId('t3'), fr = byId('fr');
        if (t3) t3.textContent = `${String(~~(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        if (fr) fr.textContent = 'FR:' + String(frames).padStart(4, '0');
        telemTimeout = setTimeout(telem, 250 + Math.random() * 300);
      }

      const fm = new window.FaceMesh({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}` });
      fm.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: .55, minTrackingConfidence: .55 });

      // ⚠️ CORRECCIÓN: Cargar modelos SOLO UNA VEZ a nivel global - Con mejor manejo de estado
      if (!window._faceApiModelsLoaded && window.faceapi) {
        window._faceApiModelsLoaded = true; // Marcar inmediatamente para evitar duplicados
        window._faceApiReady = false;
        // 🎯 URL correcta para modelos de face-api.js (versión 0.22.2)
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights';
        
        console.log('⏳ Iniciando carga de modelos face-api desde:', MODEL_URL);
        
        // Cargar modelos necesarios para embedding Y EMOCIONES
        try {
          Promise.all([
            window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            window.faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            window.faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
            window.faceapi.nets.faceExpressionNet ? window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL) : Promise.resolve()
          ])
            .then(() => { 
              window._faceApiReady = true; 
              console.log('✅ Modelos face-api cargados correctamente'); 
            })
            .catch(e => { 
              console.error('❌ Error cargando modelos:', e.message); 
              // Resetear flags para permitir reintento
              setTimeout(() => {
                window._faceApiModelsLoaded = false;
                window._faceApiReady = false;
              }, 3000);
            });
        } catch (e) {
          console.error('❌ Error en Promise.all:', e.message);
          window._faceApiModelsLoaded = false;
          window._faceApiReady = false;
        }
      } else if (window._faceApiModelsLoaded && !window._faceApiReady) {
        // Si ya fueron cargados pero no están listos, esperar
        setTimeout(() => { window._faceApiReady = true; }, 500);
      }

      function drawMesh(lm, scanY, progress) {
        const done = progress >= 1;
        ctx.lineWidth = 0.5; ctx.shadowBlur = 0;
        
        // ✅ SOLO DIBUJAR EL CONTORNO DEL ROSTRO (SIN TELARAÑA NI LÍNEAS HORIZONTALES)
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
      }

      function setS(cls, txt) { if(stEl) { stEl.className = 'st ' + cls; stEl.textContent = txt; } }

      fm.onResults(r => {
        ctx.save(); ctx.clearRect(0, 0, 800, 600);
        if(r.multiFaceLandmarks?.length) {
          const lm = r.multiFaceLandmarks[0];
          if(!locked) {
            // 🎯 INICIO DEL SCAN: Limpiar embedding y marcar que estamos escaneando
            embeddingCapturado = null;
            embeddingCapturado = null;
            scanInProgress = true;
            locked = true; cb.classList.add('locked'); setS('locked', 'ROSTRO_DETECTADO');
            fl.classList.remove('pop'); void fl.offsetWidth; fl.classList.add('pop');
            buildActive = true; buildProgress = 0; buildScanY = 0; buildStartTime = performance.now();
            startEmotionDetection(); // 🎯 Iniciar detección de emociones cuando comienza el escaneo
            initAudio(); playBuildSound();
          }

          if(buildActive) {
            const elapsed = (performance.now() - buildStartTime) / 1000;
            buildProgress = Math.min(1, elapsed / BUILD_DURATION);
            const eased = 1 - Math.pow(1 - buildProgress, 2.5);
            buildScanY = eased * 620;
            
            // 🎯 CAPTURA MANUAL: NO capturar embedding automáticamente
            // El usuario debe hacer click en el botón para capturar
            // Comentado porque debe ser captura manual via window._captureAndRegister()
            // if(buildProgress > 0.3 && buildProgress < 0.9 && !embeddingCapturado && window.faceapi && vid) {
            //   window.faceapi.detectAllFaces(vid)
            //     .withFaceLandmarks()
            //     .withFaceDescriptors()
            //     .then(detections => {
            //       if (detections && detections.length > 0 && !embeddingCapturado) {
            //         const desc = detections[0].descriptor;
            //         if (desc && desc.length === 128) {
            //           embeddingCapturado = Array.from(desc);
            //           console.log('📸 ✅ Embedding capturado - 128 dimensiones');
            //         }
            //       }
            //     })
            //     .catch(() => {});
            // }
            
            if(buildProgress >= 1) { 
              buildActive = false; 
              webVisible = true;
              scanInProgress = false; // 🎯 FIN DEL SCAN
              
              // 🎯 REGISTRO MANUAL: NO registrar automáticamente cuando termina el scan
              // El usuario debe hacer click en el botón para confirmar
              // Comentado porque debe ser captura/registro manual via window._captureAndRegister()
              // if (!yaRegistrado) {
              //   console.log('🎯 Scan completado - Registrando evento...');
              //   registrarYVolverAInicio();
              // }
            }
          }

          const cx = 1 - lm[1].x, cy = lm[1].y;
          const motion = Math.min(100, (Math.abs(cx - pCx) + Math.abs(cy - pCy)) * 800);
          pCx = cx; pCy = cy;

          const earL = Math.abs(lm[159].y - lm[145].y), earR = Math.abs(lm[386].y - lm[374].y);
          if((earL + earR)/2 < EAR_UMBRAL) { ojoCerrado = true; }
          else if(ojoCerrado) { ojoCerrado = false; registrarParpadeo(); }
          
          const bi = byId('blink-icon');
          if(!ojoCerrado && bi) bi.textContent = '👁️';

          // 🎯 checkEmotion ya se ejecuta en un loop separado - no llamar aquí
          const d1=byId('d1'), d2=byId('d2'), d3=byId('d3');
          if(d1) d1.textContent = String(lm.length).padStart(4, '0');
          if(d2) d2.textContent = (cx >= .5 ? '+' : '') + (((cx - .5) * 90).toFixed(1)) + '°';
          if(d3) d3.textContent = (cy >= .5 ? '+' : '') + (((cy - .5) * 60).toFixed(1)) + '°';
          pushG(0, motion);

          drawMesh(lm, buildScanY, buildProgress);
        } else {
          // Solo cambiar locked a false si pasó el cooldown
          if(locked && setLockedState(false)) {
            locked = false; webVisible = false; buildActive = false; buildProgress = 0; scanInProgress = false;
            stopEmotionDetection(); // 🎯 Detener emociones cuando se pierde el rostro o termina el escaneo
            cb.classList.remove('locked'); setS('scanning', 'BUSCANDO_SEÑAL');
          }
          pushG(0, Math.max(0, gD[0][GL-1] - 4));
          const els = [byId('d1'),byId('d2'),byId('d3')], vals = ['0000','+0.0°','+0.0°'];
          els.forEach((el,i) => { if(el) el.textContent = vals[i] });
          clearEmocion();
        }
        ctx.restore(); frames++; drawG(0);
      });

      async function boot() {
        const btn = byId('btn'); if(btn) btn.disabled = true;
        let w = 0, id = setInterval(() => { 
          w = Math.min(100, w + Math.random() * 8 + 2); 
          const bb = byId('bb'); if(bb) bb.style.width = w + '%'; 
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
            ['tb','pL','pR'].forEach(id => { const e = byId(id); if(e) e.classList.add('on') });
          }, 500);
          setS('scanning', 'BUSCANDO_SEÑAL'); if(btn) btn.textContent = '■ ENLACE ACTIVO';
        } catch(e) {
          if(btn) { btn.disabled = false; btn.textContent = '⚠ REINTENTAR'; }
          setS('standby', 'ERROR_CRÍTICO');
        }
      }

      const theBtn = byId('btn');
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
    
    // Limpiar estado global
    embeddingCapturado = null;
    yaRegistrado = false;
    
    // Limpiar cámara
    if (window._globalCam) {
      try {
        window._globalCam.stop();
        window._globalCam = null;
      } catch (e) {
        console.debug('Error stopping camera:', e.message);
      }
    }
  });
</script>

<svelte:head>
  <link href="https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js" crossorigin="anonymous"></script>
</svelte:head>

<div class="escaner-fs escaner-app">
  <!-- SCANNER NORMAL (Detección de rostro + Registro de evento) -->
  <a href="/" class="close-btn">
    <span class="material-symbols-outlined shrink-0 text-[20px]">close</span> Cerrar
  </a>
  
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

  <!-- 🎉 OVERLAY DE BIENVENIDA -->
  {#if mostrarBienvenida}
    <div class="welcome-overlay">
      <div class="welcome-container">
        <div class="welcome-emoji">👋</div>
        <h2 class="welcome-title">¡Bienvenido!</h2>
        <p class="welcome-name">{nombreBienvenida}</p>
      </div>
    </div>
  {/if}

  <!-- ⚠️ MENSAJE DE ERROR FLOTANTE -->
  {#if mostrarError}
    <div class="error-message-floating">
      <span class="error-icon">❌</span>
      <span class="error-text">{mensajeError}</span>
    </div>
  {/if}
</div>

<style>
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  /* 🎉 ESTILOS OVERLAY BIENVENIDA */
  :global(.welcome-overlay) {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    backdrop-filter: blur(4px);
    animation: fadeIn 0.3s ease;
  }

  :global(.welcome-container) {
    background: linear-gradient(135deg, #00e5ff 0%, #00b8d4 100%);
    padding: 60px 40px;
    border-radius: 24px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0, 229, 255, 0.3);
    max-width: 400px;
    animation: slideUp 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  :global(.welcome-emoji) {
    font-size: 72px;
    margin-bottom: 20px;
    animation: bounce 0.6s ease;
  }

  :global(.welcome-title) {
    font-size: 36px;
    font-weight: bold;
    color: #000;
    margin: 0 0 10px 0;
    font-family: 'Share Tech Mono', monospace;
  }

  :global(.welcome-name) {
    font-size: 28px;
    color: #000;
    margin: 10px 0;
    font-weight: 600;
  }

  :global(.welcome-id) {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.7);
    margin: 10px 0 0 0;
    font-family: 'Share Tech Mono', monospace;
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(30px) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes bounce {
    0%, 100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.2);
    }
  }

  /* ⚠️ ERROR MESSAGE FLOATING */
  :global(.error-message-floating) {
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(220, 38, 38, 0.95);
    border: 2px solid #dc2626;
    border-radius: 12px;
    padding: 16px 24px;
    display: flex;
    align-items: center;
    gap: 12px;
    z-index: 50000;
    font-family: 'Share Tech Mono', monospace;
    box-shadow: 0 0 20px rgba(220, 38, 38, 0.5), 0 0 40px rgba(220, 38, 38, 0.3);
    animation: errorSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    backdrop-filter: blur(8px);
  }

  :global(.error-icon) {
    font-size: 24px;
    animation: errorPulse 0.6s ease-in-out infinite;
  }

  :global(.error-text) {
    color: white;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.5px;
    max-width: 400px;
    word-wrap: break-word;
  }

  @keyframes errorSlideIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(-30px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  @keyframes errorPulse {
    0%, 100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.15);
    }
  }

</style>