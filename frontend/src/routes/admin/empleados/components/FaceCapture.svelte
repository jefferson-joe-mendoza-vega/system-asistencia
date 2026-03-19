<script>
  import { onMount } from 'svelte';
  import { uploadImageToImgbb, blobToFile, guardarRostro } from '../../../../lib/api/rostros.js';

  export let empleadoId = '';
  export let onComplete = null;

  let modelsLoaded = false;
  let loadingError = '';
  let faces = []; // Array de {imagen, url, embedding, estado}
  let isProcessing = false;
  let uploadProgress = 0;
  let isSaving = false;
  let saveSuccess = false;
  let saveError = '';
  let faceapi = null; // Referencia a la librería

  const MAX_FACES = 5;
  const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights';

  // Espera a que face-api.js esté disponible globalmente
  function waitForFaceApi(timeout = 10000) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const checkInterval = setInterval(() => {
        if (typeof window !== 'undefined' && typeof window.faceapi !== 'undefined') {
          clearInterval(checkInterval);
          resolve(window.faceapi);
        } else if (Date.now() - startTime > timeout) {
          clearInterval(checkInterval);
          reject(new Error('face-api.js timeout'));
        }
      }, 100);
    });
  }

  onMount(async () => {
    await loadModels();
  });

  async function loadModels() {
    try {
      // Esperar a que face-api esté disponible
      faceapi = await waitForFaceApi();

      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      ]);

      modelsLoaded = true;
    } catch (error) {
      loadingError = 'Error cargando modelos: ' + error.message;
      console.error(loadingError);
    }
  }

  async function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    for (const file of files) {
      if (faces.length >= MAX_FACES) {
        alert(`Máximo ${MAX_FACES} rostros permitidos`);
        break;
      }
      await processImage(file);
    }
    event.target.value = ''; // Reset input
  }

  async function processImage(file) {
    isProcessing = true;

    try {
      // Crear URL de preview
      const url = URL.createObjectURL(file);
      const img = new Image();

      img.onload = async () => {
        try {
          const detection = await faceapi
            .detectSingleFace(img)
            .withFaceLandmarks()
            .withFaceDescriptor();

          if (!detection) {
            alert('No se detectó ningún rostro en la imagen. Intenta de nuevo.');
            isProcessing = false;
            return;
          }

          // Extraer embedding
          const embedding = Array.from(detection.descriptor);
          const confianza = (detection.detection.score * 100).toFixed(1);

          // Agregar a lista en estado "subiendo"
          const tempFaceId = Date.now();
          faces = [
            ...faces,
            {
              id: tempFaceId,
              imagen: url,
              url: null,
              embedding,
              estado: 'subiendo',
              confianza
            }
          ];

          uploadProgress = 50;

          // SUBIR A IMGBB INMEDIATAMENTE
          try {
            const fileObj = new File([file], `face-${Date.now()}.jpg`, { type: 'image/jpeg' });
            const uploadedUrl = await uploadImageToImgbb(fileObj);

            // Actualizar con URL
            faces = faces.map(f =>
              f.id === tempFaceId
                ? { ...f, url: uploadedUrl, estado: 'listo' }
                : f
            );

            uploadProgress = 100;
          } catch (uploadError) {
            // Si falla la carga, marcar como error pero permitir seguir
            faces = faces.map(f =>
              f.id === tempFaceId
                ? { ...f, estado: 'error-upload', errorMsg: uploadError.message }
                : f
            );
            alert('Error subiendo imagen a ImgBB: ' + uploadError.message);
          }

          setTimeout(() => {
            uploadProgress = 0;
            isProcessing = false;
          }, 500);
        } catch (error) {
          alert('Error procesando imagen: ' + error.message);
          isProcessing = false;
        }
      };

      img.src = url;
    } catch (error) {
      alert('Error procesando imagen: ' + error.message);
      isProcessing = false;
    }
  }

  async function guardarTodasLasFotos() {
    if (faces.length === 0) {
      alert('No hay rostros para guardar');
      return;
    }

    if (!empleadoId) {
      alert('ID de empleado no disponible');
      return;
    }

    isSaving = true;
    saveError = '';
    saveSuccess = false;

    try {
      for (const face of faces) {
        await guardarRostro(empleadoId, face.url, face.embedding);
      }

      saveSuccess = true;
      setTimeout(() => {
        if (onComplete) onComplete(faces.length);
        // Clear faces
        faces = [];
      }, 1000);
    } catch (error) {
      saveError = 'Error guardando rostros: ' + error.message;
      console.error(saveError);
    } finally {
      isSaving = false;
    }
  }

  function eliminarRostro(id) {
    faces = faces.filter(f => f.id !== id);
  }

  function dragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
  }

  function dragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
  }

  function drop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files);
    for (const file of files) {
      if (faces.length >= MAX_FACES) break;
      processImage(file);
    }
  }

  function formatEmbedding(vec) {
    return `[${vec.slice(0, 3).map(v => v.toFixed(3)).join(', ')}...${vec.slice(-3).map(v => v.toFixed(3)).join(', ')}]`;
  }
</script>

<svelte:head>
  <script src="https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js"></script>
</svelte:head>

<div class="space-y-5 h-full overflow-y-auto pb-24 lg:pb-8">
  {#if loadingError}
    <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex gap-3">
      <span class="text-xl shrink-0">❌</span>
      <div>
        <strong class="text-sm font-semibold text-red-700 dark:text-red-400">Error al cargar modelos</strong>
        <p class="text-sm text-red-600 dark:text-red-300 mt-1">{loadingError}</p>
      </div>
    </div>
  {/if}

  {#if !modelsLoaded && !loadingError}
    <!-- LOADER MEJORADO -->
    <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-12 flex flex-col items-center justify-center">
      <div class="relative size-16 mb-6">
        <div class="absolute inset-0 rounded-full bg-gradient-to-r from-primary/20 to-violet-500/20 animate-pulse"></div>
        <div class="absolute inset-2 rounded-full border-2 border-transparent border-t-primary border-r-violet-500 animate-spin"></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="text-2xl">🧬</span>
        </div>
      </div>
      <p class="text-sm font-semibold text-slate-700 dark:text-slate-200 text-center">Cargando modelos de IA...</p>
      <p class="text-xs text-slate-400 text-center mt-2">Se cachean automáticamente en tu navegador</p>
      <div class="mt-6 w-48 h-1 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div class="h-full bg-gradient-to-r from-primary to-violet-500 animate-[loading_1.5s_ease-in-out_infinite]" style="width: 40%;"></div>
      </div>
    </div>
  {:else if modelsLoaded}
    <!-- HEADER -->
    <div class="space-y-1">
      <h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100">🧬 Captura Facial</h2>
      <p class="text-sm text-slate-500 dark:text-slate-400">Carga fotos claras con la cara visible. Máximo 5 imágenes.</p>
    </div>

    <!-- UPLOAD ZONE -->
    <div
      class="relative border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-2xl p-8 text-center transition-all duration-200 cursor-pointer bg-slate-50 dark:bg-slate-700/30 hover:border-primary hover:dark:border-primary hover:bg-primary/5 hover:dark:bg-primary/10"
      role="button"
      tabindex="0"
      aria-label="Zona de carga de imágenes"
      on:dragover={dragOver}
      on:dragleave={dragLeave}
      on:drop={drop}
    >
      <input
        type="file"
        multiple
        accept="image/*"
        disabled={faces.length >= MAX_FACES}
        on:change={handleFileSelect}
        class="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
      />
      <div class="text-4xl mb-3">📸</div>
      <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">
        <strong>Arrastra imágenes aquí</strong> o haz clic para seleccionar
      </p>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">JPG, PNG, WEBP — máx. 5 fotos de rostros</p>
      {#if faces.length >= MAX_FACES}
        <div class="mt-3 inline-block px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 text-xs font-semibold rounded-full">
          ⚠️ Límite alcanzado
        </div>
      {/if}
    </div>

    <!-- PROGRESS -->
    {#if isProcessing && uploadProgress > 0}
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-600 dark:text-slate-300">Procesando...</span>
          <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">{uploadProgress}%</span>
        </div>
        <div class="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-primary to-violet-500 transition-all" style="width: {uploadProgress}%"></div>
        </div>
      </div>
    {/if}

    <!-- FACES LIST -->
    {#if faces.length > 0}
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-200">
            ✅ Rostros Capturados
          </h3>
          <span class="px-2.5 py-1 bg-primary/10 text-primary dark:bg-primary/20 text-xs font-bold rounded-full">
            {faces.length}/{MAX_FACES}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {#each faces as face (face.id)}
            <div class="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl overflow-hidden hover:shadow-md transition-all">
              <!-- Image Preview -->
              <div class="relative h-40 bg-slate-100 dark:bg-slate-900 overflow-hidden">
                <img src={face.imagen} alt="Face" class="w-full h-full object-cover" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                
                <!-- Estado Badge -->
                {#if face.estado === 'subiendo'}
                  <div class="absolute inset-0 flex items-center justify-center bg-black/40">
                    <div class="flex flex-col items-center gap-2">
                      <svg class="animate-spin size-5 text-white" viewBox="0 0 24 24" fill="none">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                      <span class="text-xs font-semibold text-white">Subiendo...</span>
                    </div>
                  </div>
                {:else if face.estado === 'error-upload'}
                  <div class="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-1 bg-red-500/90 text-white text-xs font-semibold rounded-lg">
                    <span>⚠️</span>
                    <span>Error</span>
                  </div>
                {:else}
                  <div class="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-1 bg-green-500/90 text-white text-xs font-semibold rounded-lg">
                    <span>✓</span>
                    <span>{face.confianza}%</span>
                  </div>
                  <div class="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 bg-blue-500/90 text-white text-xs font-semibold rounded-lg">
                    <span>☁️</span>
                    <span>Subido</span>
                  </div>
                {/if}
              </div>

              <!-- Info -->
              <div class="p-4 space-y-3">
                <div>
                  <p class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Embedding (128D)</p>
                  <code class="block text-xs bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 overflow-x-auto font-mono">
                    {formatEmbedding(face.embedding)}
                  </code>
                </div>

                {#if face.estado === 'error-upload'}
                  <div class="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-2 rounded">
                    {face.errorMsg}
                  </div>
                {/if}

                <button
                  on:click={() => eliminarRostro(face.id)}
                  disabled={isSaving || face.estado === 'subiendo'}
                  class="w-full px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  🗑️ Eliminar
                </button>
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- ALERTS -->
    {#if saveSuccess}
      <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex gap-3">
        <span class="text-xl shrink-0">✅</span>
        <div>
          <strong class="text-sm font-semibold text-green-700 dark:text-green-400">Rostros guardados exitosamente</strong>
          <p class="text-sm text-green-600 dark:text-green-300 mt-1">{faces.length} rostros fueron registrados en la base de datos</p>
        </div>
      </div>
    {/if}

    {#if saveError}
      <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex gap-3">
        <span class="text-xl shrink-0">❌</span>
        <div>
          <strong class="text-sm font-semibold text-red-700 dark:text-red-400">Error al guardar</strong>
          <p class="text-sm text-red-600 dark:text-red-300 mt-1">{saveError}</p>
        </div>
      </div>
    {/if}

    <!-- SAVE BUTTON -->
    {#if faces.length > 0}
      <button
        on:click={guardarTodasLasFotos}
        disabled={isSaving || faces.length === 0}
        class="w-full px-6 py-3 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 active:scale-95 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {#if isSaving}
          <svg class="animate-spin size-4" viewBox="0 0 24 24" fill="none">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          Guardando {faces.length} rostro{faces.length !== 1 ? 's' : ''}...
        {:else}
          <span>💾</span>
          Guardar {faces.length} Rostro{faces.length !== 1 ? 's' : ''}
        {/if}
      </button>
    {/if}
  {/if}
</div>

<style>
  @keyframes loading {
    0%, 100% { width: 0%; }
    50% { width: 100%; }
  }
</style>

