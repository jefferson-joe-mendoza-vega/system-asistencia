<script>
  function handleCapture() {
    window._captureAndRegister?.();
  }

  function handleUploadImage() {
    const input = document.getElementById('upload-image-input');
    input?.click();
  }

  async function processUploadedImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!window.faceapi) {
      alert('❌ face-api no está disponible. Espera a que cargue...');
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const img = new Image();
        img.onload = async () => {
          try {
            console.log('📸 Procesando imagen subida...');
            
            // Detectar rostro y obtener embedding
            const detection = await window.faceapi
              .detectSingleFace(img, new window.faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
              .withFaceLandmarks()
              .withFaceDescriptor();

            if (!detection || !detection.descriptor) {
              alert('❌ No se detectó rostro en la imagen');
              return;
            }

            const embedding = Array.from(detection.descriptor);
            if (embedding.length !== 128) {
              alert('❌ Embedding inválido');
              return;
            }

            console.log('📸 ✅ Embedding extraído - 128 dimensiones');
            
            // Llamar función de identificación en window
            window._processEmbeddingForRegistration?.(embedding);
            
            // Limpiar input
            event.target.value = '';
          } catch (error) {
            console.error('❌ Error procesando imagen:', error);
            alert('Error: ' + error.message);
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error:', error);
      alert('Error al procesar imagen: ' + error.message);
    }
  }
</script>

<!-- 🔧 BOTONES EN LA PARTE SUPERIOR -->
<div class="btn-container">
  <button class="btn" id="btn">▶ INICIAR SECUENCIA<div class="bb" id="bb"></div></button>
  <button class="btn" id="capture-btn" style="background: rgba(0,245,212,.15); border-color: #00f5d4;" on:click={handleCapture}>⬡ CAPTURAR: ENTRADA</button>
  <button class="btn" id="upload-btn" style="background: rgba(255,193,7,.15); border-color: #ffc107;" on:click={handleUploadImage}>📤 SUBIR IMAGEN (TEST)</button>
</div>

<!-- Input file oculto -->
<input id="upload-image-input" type="file" accept="image/*" style="display: none;" on:change={processUploadedImage} />

<style>
  /* 📱 CONTENEDOR DE BOTONES RESPONSIVO */
  .btn-container {
    display: flex;
    gap: 10px;
    width: 100%;
    box-sizing: border-box;
    padding: 12px 10px;
    margin: 0;
    border-bottom: 1px solid rgba(0,229,255,.2);
  }

  /* 📱 MÓVIL (<600px) */
  @media (max-width: 599px) {
    .btn-container {
      gap: 8px;
      padding: 10px 8px;
    }

    :global(.btn-container .btn) {
      padding: 12px 10px !important;
      font-size: 0.8rem !important;
      letter-spacing: 2px !important;
    }
  }

  /* 📱 TABLET (600px - 900px) */
  @media (min-width: 600px) and (max-width: 899px) {
    .btn-container {
      gap: 12px;
      padding: 12px 15px;
    }

    :global(.btn-container .btn) {
      padding: 14px 12px !important;
      font-size: 0.9rem !important;
      letter-spacing: 2px !important;
    }
  }

  /* 💻 DESKTOP (>900px) */
  @media (min-width: 900px) {
    .btn-container {
      gap: 15px;
      padding: 15px 20px;
    }

    :global(.btn-container .btn) {
      padding: 16px 14px !important;
      font-size: 0.95rem !important;
      letter-spacing: 3px !important;
    }
  }
</style>
