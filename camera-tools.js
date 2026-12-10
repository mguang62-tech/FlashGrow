(function () {
  'use strict';

  const MC = window.MochiCam;
  if (!MC) {
    console.error('MochiCam core (index.html) must load before camera-tools.js');
    return;
  }

  /* ==========================================================================
     1. INJECT STYLES FOR MANUAL CROP OVERLAY, BOKEH, LIVE CAMERA & COLLAGE
     ========================================================================== */
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    /* Manual Touch Crop Overlay on Canvas Stage */
    .crop-overlay-layer {
      position: absolute;
      inset: 0;
      z-index: 12;
      pointer-events: auto;
      touch-action: none;
    }
    .crop-box {
      position: absolute;
      border: 2px solid #ffffff;
      box-shadow: 0 0 0 9999px rgba(5, 5, 8, 0.68);
      cursor: move;
      touch-action: none;
    }
    .crop-grid-line {
      position: absolute;
      background: rgba(255, 255, 255, 0.35);
      pointer-events: none;
    }
    .crop-grid-line.h1 { left: 0; right: 0; top: 33.33%; height: 1px; }
    .crop-grid-line.h2 { left: 0; right: 0; top: 66.66%; height: 1px; }
    .crop-grid-line.v1 { top: 0; bottom: 0; left: 33.33%; width: 1px; }
    .crop-grid-line.v2 { top: 0; bottom: 0; left: 66.66%; width: 1px; }

    .crop-handle {
      position: absolute;
      width: 28px;
      height: 28px;
      touch-action: none;
    }
    .crop-handle::after {
      content: "";
      position: absolute;
      width: 14px;
      height: 14px;
      border-color: #ff6fa5;
      border-style: solid;
    }
    .crop-handle.nw { top: -6px; left: -6px; cursor: nwse-resize; }
    .crop-handle.nw::after { top: 4px; left: 4px; border-width: 3.5px 0 0 3.5px; border-top-left-radius: 3px; }
    .crop-handle.ne { top: -6px; right: -6px; cursor: nesw-resize; }
    .crop-handle.ne::after { top: 4px; right: 4px; border-width: 3.5px 3.5px 0 0; border-top-right-radius: 3px; }
    .crop-handle.sw { bottom: -6px; left: -6px; cursor: nesw-resize; }
    .crop-handle.sw::after { bottom: 4px; left: 4px; border-width: 0 0 3.5px 3.5px; border-bottom-left-radius: 3px; }
    .crop-handle.se { bottom: -6px; right: -6px; cursor: nwse-resize; }
    .crop-handle.se::after { bottom: 4px; right: 4px; border-width: 0 3.5px 3.5px 0; border-bottom-right-radius: 3px; }

    .crop-actions-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 8px;
    }
    .crop-tool-pill {
      flex: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 7px 8px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #ffffff;
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
    }
    .crop-tool-pill:active {
      background: rgba(255, 111, 165, 0.24);
      border-color: #ff6fa5;
    }
    .crop-tool-pill.primary {
      background: linear-gradient(135deg, #ff7eb3 0%, #ff4f8b 100%);
      border-color: transparent;
      font-weight: 600;
    }
    .crop-tool-pill svg {
      width: 14px;
      height: 14px;
    }

    /* Bokeh Focus Reticle */
    .bokeh-reticle {
      position: absolute;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      border: 1.5px solid #ffd60a;
      box-shadow: 0 0 14px rgba(255, 214, 10, 0.45), inset 0 0 0 1px rgba(0, 0, 0, 0.35);
      transform: translate(-50%, -50%) scale(1);
      pointer-events: none;
      z-index: 13;
      opacity: 0;
      transition: opacity 0.25s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .bokeh-reticle.pulse {
      opacity: 1;
      transform: translate(-50%, -50%) scale(0.88);
    }

    /* Live 10 Old Cam Viewfinder */
    .oldcam-shell {
      position: relative;
      flex: 1;
      width: 100%;
      height: 100%;
      background: #050507;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .oldcam-viewport {
      position: relative;
      flex: 1;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background: #000;
    }
    #oldCamCanvas {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .oldcam-top-controls {
      position: absolute;
      top: 12px;
      left: 14px;
      right: 14px;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      pointer-events: none;
    }
    .oldcam-top-controls > * {
      pointer-events: auto;
    }
    .cam-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 12px;
      border-radius: 999px;
      background: rgba(14, 14, 20, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.16);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      color: #ffffff;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .cam-pill-btn.active {
      background: rgba(255, 111, 165, 0.26);
      border-color: #ff6fa5;
      color: #ff9ec4;
    }
    .cam-pill-btn svg {
      width: 15px;
      height: 15px;
    }

    .oldcam-bottom-deck {
      position: relative;
      z-index: 12;
      padding: 10px 14px calc(86px + env(safe-area-inset-bottom));
      background: linear-gradient(to top, rgba(8, 8, 12, 0.96) 72%, rgba(8, 8, 12, 0.65) 100%);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .oldcam-styles-strip {
      display: flex;
      align-items: center;
      gap: 8px;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 2px 0;
    }
    .oldcam-styles-strip::-webkit-scrollbar { display: none; }

    .oldcam-style-chip {
      flex: 0 0 auto;
      padding: 6px 13px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: rgba(255, 255, 255, 0.78);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .oldcam-style-chip.active {
      background: rgba(255, 111, 165, 0.24);
      border-color: #ff6fa5;
      color: #ffffff;
      box-shadow: 0 2px 10px rgba(255, 111, 165, 0.3);
    }

    .oldcam-shutter-row {
      display: flex;
      align-items: center;
      justify-content: space-around;
      padding: 2px 8px;
    }
    .cam-corner-thumb {
      width: 46px;
      height: 46px;
      border-radius: 13px;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.08);
      border: 1.5px solid rgba(255, 255, 255, 0.24);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
    }
    .cam-corner-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .cam-shutter-btn {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: transparent;
      border: 3.5px solid #ffffff;
      padding: 4px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.12s ease;
    }
    .cam-shutter-btn:active {
      transform: scale(0.92);
    }
    .cam-shutter-core {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: linear-gradient(135deg, #ffffff 0%, #ffe6f0 100%);
      box-shadow: 0 0 18px rgba(255, 111, 165, 0.45);
    }
    .shutter-flash-fx {
      position: absolute;
      inset: 0;
      background: #ffffff;
      opacity: 0;
      pointer-events: none;
      z-index: 20;
      transition: opacity 0.18s ease;
    }

    /* Collage Workspace */
    .collage-workspace {
      flex: 1;
      width: 100%;
      max-width: 520px;
      margin: 0 auto;
      padding: 14px 16px calc(94px + env(safe-area-inset-bottom));
      display: flex;
      flex-direction: column;
      gap: 12px;
      overflow-y: auto;
    }
    .collage-stage-box {
      width: 100%;
      max-height: 46dvh;
      border-radius: 20px;
      background: #12121a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px;
      overflow: hidden;
    }
    #collageCanvas {
      max-width: 100%;
      max-height: 42dvh;
      border-radius: 10px;
      display: block;
    }
    .bg-swatch-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .bg-swatch-btn {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.25);
      cursor: pointer;
    }
    .bg-swatch-btn.active {
      border-color: #ff6fa5;
      transform: scale(1.12);
    }
  `;
  document.head.appendChild(styleEl);

  /* ==========================================================================
     2. WORKING AI BOKEH ENGINE (MediaPipe Segmentation + Fast Multi-Scale Blur)
     ========================================================================== */
  const bokehState = {
    blurAmount: 0,      // 0 - 100
    bokehGlow: 20,      // Highlight bloom in background
    focusX: 0.5,        // Normalized 0..1
    focusY: 0.42,       // Normalized 0..1
    useAiSubject: true,
    aiMaskCanvas: null,
    aiMaskSrc: null,
    segmenter: null,
    isSegmenting: false
  };

  /* Hardware-friendly Multi-Scale Blur (Works on ALL iOS Safari & Android browsers) */
  function createBlurredCanvas(srcCanvas, blurStrength) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const factor = Math.max(2, Math.min(14, Math.round(2 + (blurStrength / 100) * 12)));
    const sw = Math.max(16, Math.round(w / factor));
    const sh = Math.max(16, Math.round(h / factor));

    const small1 = document.createElement('canvas');
    small1.width = sw;
    small1.height = sh;
    const sCtx1 = small1.getContext('2d');
    sCtx1.imageSmoothingEnabled = true;
    sCtx1.imageSmoothingQuality = 'high';
    sCtx1.drawImage(srcCanvas, 0, 0, sw, sh);

    // Second pass for creamy lens bokeh smoothness
    const small2 = document.createElement('canvas');
    small2.width = Math.max(12, Math.round(sw * 0.7));
    small2.height = Math.max(12, Math.round(sh * 0.7));
    const sCtx2 = small2.getContext('2d');
    sCtx2.imageSmoothingEnabled = true;
    sCtx2.imageSmoothingQuality = 'high';
    sCtx2.drawImage(small1, 0, 0, small2.width, small2.height);

    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const oCtx = out.getContext('2d');
    oCtx.imageSmoothingEnabled = true;
    oCtx.imageSmoothingQuality = 'high';
    oCtx.drawImage(small2, 0, 0, w, h);

    // Subtle specular bokeh highlight pop
    if (bokehState.bokehGlow > 0) {
      oCtx.globalAlpha = (bokehState.bokehGlow / 100) * 0.22;
      oCtx.globalCompositeOperation = 'screen';
      oCtx.drawImage(small2, 0, 0, w, h);
      oCtx.globalAlpha = 1;
      oCtx.globalCompositeOperation = 'source-over';
    }
    return out;
  }

  /* Optional Lazy MediaPipe Portrait Segmenter (Falls back seamlessly to Focus Depth Map) */
  async function computeAiSubjectMask(imgEl) {
    if (!imgEl || bokehState.isSegmenting || bokehState.aiMaskSrc === imgEl.src) return;
    bokehState.isSegmenting = true;
    try {
      if (!bokehState.segmenter) {
        const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
        const fileset = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        bokehState.segmenter = await vision.ImageSegmenter.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite',
            delegate: 'GPU'
          },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true
        });
      }

      const result = bokehState.segmenter.segment(imgEl);
      if (result && result.confidenceMasks && result.confidenceMasks.length > 0) {
        const mask = result.confidenceMasks[0];
        const mw = mask.width;
        const mh = mask.height;
        const floats = mask.getAsFloat32Array();

        const mCanvas = document.createElement('canvas');
        mCanvas.width = mw;
        mCanvas.height = mh;
        const mCtx = mCanvas.getContext('2d');
        const mImg = mCtx.createImageData(mw, mh);

        for (let i = 0; i < floats.length; i++) {
          // Soft feathered threshold so hair edges blend naturally
          const conf = floats[i];
          const alpha = Math.min(1, Math.max(0, (conf - 0.25) / 0.55));
          const p = i * 4;
          mImg.data[p] = 255;
          mImg.data[p + 1] = 255;
          mImg.data[p + 2] = 255;
          mImg.data[p + 3] = Math.round(alpha * 255);
        }
        mCtx.putImageData(mImg, 0, 0);

        // Feather edges slightly
        const softCanvas = document.createElement('canvas');
        softCanvas.width = mw;
        softCanvas.height = mh;
        const sCtx = softCanvas.getContext('2d');
        sCtx.drawImage(mCanvas, 0, 0);

        bokehState.aiMaskCanvas = softCanvas;
        bokehState.aiMaskSrc = imgEl.src;
        if (bokehState.blurAmount > 0) {
          MC.renderEditor();
        }
      }
    } catch (err) {
      console.info('AI segmenter fallback to optical focus bokeh:', err.message || err);
    } finally {
      bokehState.isSegmenting = false;
    }
  }

  /* Register Bokeh Render Pipeline */
  MC.registerRenderPipeline(function (tCtx, w, h) {
    if (bokehState.blurAmount <= 0) return;

    const sharpSnapshot = document.createElement('canvas');
    sharpSnapshot.width = w;
    sharpSnapshot.height = h;
    sharpSnapshot.getContext('2d').drawImage(tCtx.canvas, 0, 0);

    const blurredBg = createBlurredCanvas(sharpSnapshot, bokehState.blurAmount);

    // Draw blurred background across full canvas
    tCtx.clearRect(0, 0, w, h);
    tCtx.drawImage(blurredBg, 0, 0, w, h);

    // Build subject cutout mask (AI Person Mask + Tap-to-Focus Optical Lens Gradient)
    const maskedSubject = document.createElement('canvas');
    maskedSubject.width = w;
    maskedSubject.height = h;
    const msCtx = maskedSubject.getContext('2d');
    msCtx.drawImage(sharpSnapshot, 0, 0);
    msCtx.globalCompositeOperation = 'destination-in';

    const hasValidAiMask =
      bokehState.useAiSubject &&
      bokehState.aiMaskCanvas &&
      MC.state.sourceImage &&
      bokehState.aiMaskSrc === MC.state.sourceImage.src;

    if (hasValidAiMask) {
      msCtx.drawImage(bokehState.aiMaskCanvas, 0, 0, w, h);
    } else {
      const fx = bokehState.focusX * w;
      const fy = bokehState.focusY * h;
      const rx = w * 0.34;
      const ry = h * 0.42;
      msCtx.save();
      msCtx.translate(fx, fy);
      msCtx.scale(rx, ry);
      const grad = msCtx.createRadialGradient(0, 0, 0.38, 0, 0, 1.0);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(0.65, 'rgba(0,0,0,0.85)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      msCtx.fillStyle = grad;
      msCtx.beginPath();
      msCtx.arc(0, 0, 1, 0, Math.PI * 2);
      msCtx.fill();
      msCtx.restore();
    }

    tCtx.drawImage(maskedSubject, 0, 0);
  });

  /* Tap-on-Canvas Focus Handler when Bokeh Drawer is Open */
  function initBokehCanvasTap() {
    const stage = document.getElementById('canvasStage');
    const canvasEl = document.getElementById('editorCanvas');
    if (!stage || !canvasEl) return;

    const reticle = document.createElement('div');
    reticle.className = 'bokeh-reticle';
    stage.appendChild(reticle);

    stage.addEventListener('click', (e) => {
      if (MC.state.activeTool !== 'bokeh') return;
      const rect = canvasEl.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) return;

      bokehState.focusX = (e.clientX - rect.left) / rect.width;
      bokehState.focusY = (e.clientY - rect.top) / rect.height;
      bokehState.useAiSubject = false;

      const stageRect = stage.getBoundingClientRect();
      reticle.style.left = `${e.clientX - stageRect.left}px`;
      reticle.style.top = `${e.clientY - stageRect.top}px`;
      reticle.classList.add('pulse');
      clearTimeout(reticle._t);
      reticle._t = setTimeout(() => reticle.classList.remove('pulse'), 900);

      if (bokehState.blurAmount === 0) {
        bokehState.blurAmount = 55;
        const sl = document.getElementById('bokehBlurSlider');
        const vl = document.getElementById('bokehBlurVal');
        if (sl) sl.value = 55;
        if (vl) vl.textContent = '55%';
      }
      MC.renderEditor();
    });
  }

  MC.registerTool('bokeh', {
    title: MC.t('tool_bokeh'),
    mount(container) {
      if (MC.state.sourceImage) {
        computeAiSubjectMask(MC.state.sourceImage);
      }

      container.innerHTML = `
        <div class="slider-row">
          <span class="slider-label">Aperture Blur</span>
          <input type="range" class="mochi-slider" id="bokehBlurSlider" min="0" max="100" value="${bokehState.blurAmount}" />
          <span class="slider-val" id="bokehBlurVal">${bokehState.blurAmount}%</span>
        </div>
        <div class="slider-row">
          <span class="slider-label">Light Bokeh</span>
          <input type="range" class="mochi-slider" id="bokehGlowSlider" min="0" max="100" value="${bokehState.bokehGlow}" />
          <span class="slider-val" id="bokehGlowVal">${bokehState.bokehGlow}%</span>
        </div>
        <div class="chip-row">
          <button type="button" class="glass-chip ${bokehState.useAiSubject ? 'active' : ''}" id="bokehAiModeBtn">AI Portrait Focus</button>
          <button type="button" class="glass-chip ${!bokehState.useAiSubject ? 'active' : ''}" id="bokehTapModeBtn">Tap Photo to Focus</button>
        </div>
      `;

      const blurSl = container.querySelector('#bokehBlurSlider');
      const blurVal = container.querySelector('#bokehBlurVal');
      const glowSl = container.querySelector('#bokehGlowSlider');
      const glowVal = container.querySelector('#bokehGlowVal');
      const aiBtn = container.querySelector('#bokehAiModeBtn');
      const tapBtn = container.querySelector('#bokehTapModeBtn');

      blurSl.addEventListener('input', () => {
        bokehState.blurAmount = Number(blurSl.value);
        blurVal.textContent = `${bokehState.blurAmount}%`;
        MC.renderEditor();
      });

      glowSl.addEventListener('input', () => {
        bokehState.bokehGlow = Number(glowSl.value);
        glowVal.textContent = `${bokehState.bokehGlow}%`;
        MC.renderEditor();
      });

      aiBtn.addEventListener('click', () => {
        bokehState.useAiSubject = true;
        aiBtn.classList.add('active');
        tapBtn.classList.remove('active');
        if (MC.state.sourceImage) computeAiSubjectMask(MC.state.sourceImage);
        MC.renderEditor();
      });

      tapBtn.addEventListener('click', () => {
        bokehState.useAiSubject = false;
        tapBtn.classList.add('active');
        aiBtn.classList.remove('active');
        MC.showToast('Tap anywhere on photo to set Focus');
        MC.renderEditor();
      });
    }
  });

  /* ==========================================================================
     3. MANUAL TOUCH CROP, ROTATE & FLIP
     ========================================================================== */
  let activeCropCleanup = null;

  function removeCropOverlay() {
    if (typeof activeCropCleanup === 'function') {
      activeCropCleanup();
      activeCropCleanup = null;
    }
  }

  /* Observe Drawer Close so Crop Overlay is always cleaned up */
  const drawerEl = document.getElementById('compactDrawer');
  if (drawerEl) {
    const obs = new MutationObserver(() => {
      if (!drawerEl.classList.contains('open')) {
        removeCropOverlay();
      }
    });
    obs.observe(drawerEl, { attributes: true, attributeFilter: ['class'] });
  }

  function transformSourceImage(mode) {
    const src = MC.state.sourceImage;
    if (!src) return;
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');

    if (mode === 'rotate90') {
      c.width = src.naturalHeight;
      c.height = src.naturalWidth;
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(src, -src.naturalWidth / 2, -src.naturalHeight / 2);
    } else if (mode === 'flipH') {
      c.width = src.naturalWidth;
      c.height = src.naturalHeight;
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(src, 0, 0);
    }

    const nextImg = new Image();
    nextImg.onload = () => {
      bokehState.aiMaskSrc = null;
      MC.replaceSourceImage(nextImg);
      if (MC.state.activeTool === 'crop') {
        mountManualCropOverlay();
      }
    };
    nextImg.src = c.toDataURL('image/png');
  }

  function mountManualCropOverlay() {
    removeCropOverlay();
    const stage = document.getElementById('canvasStage');
    const canvasEl = document.getElementById('editorCanvas');
    if (!stage || !canvasEl || !MC.state.sourceImage) return;

    const stageRect = stage.getBoundingClientRect();
    const cRect = canvasEl.getBoundingClientRect();

    const imgLeft = cRect.left - stageRect.left;
    const imgTop = cRect.top - stageRect.top;
    const imgW = cRect.width;
    const imgH = cRect.height;

    const cropState = {
      x: imgLeft + imgW * 0.08,
      y: imgTop + imgH * 0.08,
      w: imgW * 0.84,
      h: imgH * 0.84,
      aspect: null
    };

    const layer = document.createElement('div');
    layer.className = 'crop-overlay-layer';
    layer.innerHTML = `
      <div class="crop-box" id="manualCropBox">
        <div class="crop-grid-line h1"></div>
        <div class="crop-grid-line h2"></div>
        <div class="crop-grid-line v1"></div>
        <div class="crop-grid-line v2"></div>
        <div class="crop-handle nw" data-dir="nw"></div>
        <div class="crop-handle ne" data-dir="ne"></div>
        <div class="crop-handle sw" data-dir="sw"></div>
        <div class="crop-handle se" data-dir="se"></div>
      </div>
    `;
    stage.appendChild(layer);

    const box = layer.querySelector('#manualCropBox');

    function syncBoxUI() {
      box.style.left = `${cropState.x}px`;
      box.style.top = `${cropState.y}px`;
      box.style.width = `${cropState.w}px`;
      box.style.height = `${cropState.h}px`;
    }
    syncBoxUI();

    let dragMode = null;
    let startX = 0;
    let startY = 0;
    let initRect = null;

    function getClientXY(e) {
      const t = e.touches ? e.touches[0] : e;
      return { x: t.clientX, y: t.clientY };
    }

    function onPointerDown(e) {
      const handle = e.target.closest('.crop-handle');
      if (handle) {
        dragMode = handle.getAttribute('data-dir');
      } else if (e.target === box || box.contains(e.target)) {
        dragMode = 'move';
      } else {
        return;
      }
      e.stopPropagation();
      const pt = getClientXY(e);
      startX = pt.x;
      startY = pt.y;
      initRect = { ...cropState };
    }

    function onPointerMove(e) {
      if (!dragMode) return;
      e.preventDefault();
      e.stopPropagation();
      const pt = getClientXY(e);
      const dx = pt.x - startX;
      const dy = pt.y - startY;
      const minSize = 54;

      if (dragMode === 'move') {
        cropState.x = Math.min(imgLeft + imgW - initRect.w, Math.max(imgLeft, initRect.x + dx));
        cropState.y = Math.min(imgTop + imgH - initRect.h, Math.max(imgTop, initRect.y + dy));
      } else {
        let nx = initRect.x;
        let ny = initRect.y;
        let nw = initRect.w;
        let nh = initRect.h;

        if (dragMode.includes('e')) {
          nw = Math.min(imgLeft + imgW - nx, Math.max(minSize, initRect.w + dx));
        }
        if (dragMode.includes('s')) {
          nh = Math.min(imgTop + imgH - ny, Math.max(minSize, initRect.h + dy));
        }
        if (dragMode.includes('w')) {
          const maxShift = initRect.w - minSize;
          const shift = Math.min(maxShift, Math.max(imgLeft - initRect.x, dx));
          nx = initRect.x + shift;
          nw = initRect.w - shift;
        }
        if (dragMode.includes('n')) {
          const maxShift = initRect.h - minSize;
          const shift = Math.min(maxShift, Math.max(imgTop - initRect.y, dy));
          ny = initRect.y + shift;
          nh = initRect.h - shift;
        }

        if (cropState.aspect) {
          nh = nw / cropState.aspect;
          if (ny + nh > imgTop + imgH) {
            nh = imgTop + imgH - ny;
            nw = nh * cropState.aspect;
          }
        }

        cropState.x = nx;
        cropState.y = ny;
        cropState.w = nw;
        cropState.h = nh;
      }
      syncBoxUI();
    }

    function onPointerUp() {
      dragMode = null;
    }

    layer.addEventListener('touchstart', onPointerDown, { passive: false });
    layer.addEventListener('mousedown', onPointerDown);
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('touchend', onPointerUp);
    window.addEventListener('mouseup', onPointerUp);

    activeCropCleanup = () => {
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      window.removeEventListener('mouseup', onPointerUp);
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    };

    layer._setAspect = (ratio) => {
      cropState.aspect = ratio;
      if (!ratio) return;
      let targetW = imgW * 0.84;
      let targetH = targetW / ratio;
      if (targetH > imgH * 0.86) {
        targetH = imgH * 0.86;
        targetW = targetH * ratio;
      }
      cropState.w = targetW;
      cropState.h = targetH;
      cropState.x = imgLeft + (imgW - targetW) * 0.5;
      cropState.y = imgTop + (imgH - targetH) * 0.5;
      syncBoxUI();
    };

    layer._commitCrop = () => {
      const src = MC.state.sourceImage;
      if (!src) return;
      const scaleX = src.naturalWidth / imgW;
      const scaleY = src.naturalHeight / imgH;
      const sx = Math.max(0, Math.round((cropState.x - imgLeft) * scaleX));
      const sy = Math.max(0, Math.round((cropState.y - imgTop) * scaleY));
      const sw = Math.max(10, Math.round(cropState.w * scaleX));
      const sh = Math.max(10, Math.round(cropState.h * scaleY));

      const out = document.createElement('canvas');
      out.width = sw;
      out.height = sh;
      out.getContext('2d').drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);

      const croppedImg = new Image();
      croppedImg.onload = () => {
        removeCropOverlay();
        bokehState.aiMaskSrc = null;
        MC.replaceSourceImage(croppedImg);
        MC.showToast(`Cropped to ${sw} × ${sh} px`);
      };
      croppedImg.src = out.toDataURL('image/png');
    };

    return layer;
  }

  MC.registerTool('crop', {
    title: MC.t('dock_crop'),
    mount(container) {
      const layer = mountManualCropOverlay();

      container.innerHTML = `
        <div class="chip-row" id="cropRatioChips">
          <button type="button" class="glass-chip active" data-ratio="free">Free</button>
          <button type="button" class="glass-chip" data-ratio="0.5625">9:16</button>
          <button type="button" class="glass-chip" data-ratio="0.75">3:4</button>
          <button type="button" class="glass-chip" data-ratio="0.8">4:5</button>
          <button type="button" class="glass-chip" data-ratio="1">1:1</button>
          <button type="button" class="glass-chip" data-ratio="1.7777">16:9</button>
        </div>
        <div class="crop-actions-row">
          <button type="button" class="crop-tool-pill" id="cropRotateBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            <span>Rotate 90°</span>
          </button>
          <button type="button" class="crop-tool-pill" id="cropFlipBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="17 1 21 5 17 9"/>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
              <polyline points="7 23 3 19 7 15"/>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
            </svg>
            <span>Flip</span>
          </button>
          <button type="button" class="crop-tool-pill primary" id="cropConfirmBtn">
            <span>Apply Crop</span>
          </button>
        </div>
      `;

      container.querySelectorAll('[data-ratio]').forEach((chip) => {
        chip.addEventListener('click', () => {
          container.querySelectorAll('[data-ratio]').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          const rVal = chip.getAttribute('data-ratio');
          const currentLayer = document.querySelector('.crop-overlay-layer');
          if (currentLayer && currentLayer._setAspect) {
            currentLayer._setAspect(rVal === 'free' ? null : Number(rVal));
          }
        });
      });

      container.querySelector('#cropRotateBtn').addEventListener('click', () => transformSourceImage('rotate90'));
      container.querySelector('#cropFlipBtn').addEventListener('click', () => transformSourceImage('flipH'));
      container.querySelector('#cropConfirmBtn').addEventListener('click', () => {
        const currentLayer = document.querySelector('.crop-overlay-layer');
        if (currentLayer && currentLayer._commitCrop) currentLayer._commitCrop();
      });
    }
  });

  /* ==========================================================================
     4. 10 OLD CAM LIVE CAMERA + FLASH 1 & 2 (DIRECT HD SAVE, NO EDITOR JUMP)
     ========================================================================== */
  const OLD_CAM_STYLES = [
    { id: 'flash1', name: 'Flash 1', css: 'brightness(1.13) contrast(1.06) saturate(1.04)', tint: 'rgba(255,235,242,0.10)', stamp: '#ff9e44' },
    { id: 'flash2', name: 'Flash 2', css: 'brightness(1.16) contrast(1.12) saturate(1.05)', vignette: true, stamp: '#ff9e44' },
    { id: 'ccd2004', name: 'CCD 2004', css: 'brightness(1.08) contrast(1.12) saturate(1.12) hue-rotate(-6deg)', tint: 'rgba(120,190,255,0.10)', stamp: '#ff7b29' },
    { id: 'polaroid', name: 'Polaroid 600', css: 'brightness(1.08) contrast(0.94) saturate(0.88) sepia(0.16)', tint: 'rgba(180,235,220,0.10)', stamp: '#ffd166' },
    { id: 'disposable', name: 'Disposable', css: 'brightness(1.10) contrast(1.14) saturate(1.18) sepia(0.14)', vignette: true, stamp: '#ff6b35' },
    { id: 'film1998', name: '1998 Film', css: 'brightness(1.06) contrast(0.95) saturate(0.92) sepia(0.24)', tint: 'rgba(255,195,120,0.12)', stamp: '#ff8c42' },
    { id: 'vhs', name: 'VHS Tape', css: 'brightness(1.05) contrast(1.08) saturate(1.22) hue-rotate(6deg)', scanlines: true, stamp: '#72efdd' },
    { id: 'digicam', name: 'Digicam G12', css: 'brightness(1.11) contrast(1.15) saturate(1.15)', stamp: '#ff9f1c' },
    { id: 'fujimini', name: 'Fuji Mini', css: 'brightness(1.12) contrast(0.96) saturate(0.94) hue-rotate(-4deg)', tint: 'rgba(255,215,235,0.12)', stamp: '#ffafcc' },
    { id: 'toylomo', name: 'Toy Lomo', css: 'brightness(1.04) contrast(1.24) saturate(1.28)', vignette: true, stamp: '#ff595e' },
    { id: 'kodakgold', name: 'Kodak Gold', css: 'brightness(1.09) contrast(1.08) saturate(1.20) sepia(0.18)', tint: 'rgba(255,200,90,0.12)', stamp: '#ff9f1c' },
    { id: 'noir35', name: 'Noir 35mm', css: 'grayscale(1) contrast(1.32) brightness(1.04)', vignette: true, stamp: '#e0e0e0' }
  ];

  function initOldCamLiveView() {
    const mountEl = document.getElementById('cameraMount');
    const cameraView = document.getElementById('cameraView');
    if (!mountEl || !cameraView) return;

    let stream = null;
    let rafId = null;
    let facingMode = 'user';
    let selectedStyleId = 'flash1';
    let dateStampOn = true;
    let flashBurstOn = true;
    let lastCapturedUrl = null;

    const videoEl = document.createElement('video');
    videoEl.setAttribute('playsinline', '');
    videoEl.muted = true;

    mountEl.className = 'oldcam-shell';
    mountEl.innerHTML = `
      <div class="oldcam-viewport">
        <canvas id="oldCamCanvas"></canvas>
        <div class="shutter-flash-fx" id="shutterFlashFx"></div>

        <div class="oldcam-top-controls">
          <button type="button" class="cam-pill-btn active" id="camFlashToggle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
            <span>Flash On</span>
          </button>

          <button type="button" class="cam-pill-btn active" id="camDateToggle">
            <span>'98 Date</span>
          </button>

          <button type="button" class="cam-pill-btn" id="camFlipBtn" aria-label="Switch Camera">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="23 4 23 10 17 10"/>
              <polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="oldcam-bottom-deck">
        <div class="oldcam-styles-strip" id="oldCamStyleStrip">
          ${OLD_CAM_STYLES.map((s) => `
            <button type="button" class="oldcam-style-chip ${s.id === selectedStyleId ? 'active' : ''}" data-cam-style="${s.id}">
              ${s.name}
            </button>
          `).join('')}
        </div>

        <div class="oldcam-shutter-row">
          <button type="button" class="cam-corner-thumb" id="camCornerThumb" title="Open Last Photo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="4"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </button>

          <button type="button" class="cam-shutter-btn" id="camShutterBtn" aria-label="Take Photo">
            <span class="cam-shutter-core"></span>
          </button>

          <button type="button" class="cam-corner-thumb" id="camImportBtn" title="Import Photo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    const camCanvas = mountEl.querySelector('#oldCamCanvas');
    const camCtx = camCanvas.getContext('2d');

    function drawOldCamFrame(targetCtx, w, h) {
      const styleObj = OLD_CAM_STYLES.find((s) => s.id === selectedStyleId) || OLD_CAM_STYLES[0];
      targetCtx.save();
      if (facingMode === 'user') {
        targetCtx.translate(w, 0);
        targetCtx.scale(-1, 1);
      }
      if ('filter' in targetCtx) {
        targetCtx.filter = styleObj.css;
      }
      targetCtx.drawImage(videoEl, 0, 0, w, h);
      targetCtx.restore();

      if (styleObj.tint) {
        targetCtx.fillStyle = styleObj.tint;
        targetCtx.fillRect(0, 0, w, h);
      }
      if (styleObj.vignette) {
        const g = targetCtx.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.46)');
        targetCtx.fillStyle = g;
        targetCtx.fillRect(0, 0, w, h);
      }
      if (styleObj.scanlines) {
        targetCtx.fillStyle = 'rgba(255,255,255,0.05)';
        for (let y = 0; y < h; y += 6) {
          targetCtx.fillRect(0, y, w, 2);
        }
      }
      if (dateStampOn) {
        const now = new Date();
        const yy = String(now.getFullYear()).slice(-2);
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const fontSize = Math.max(16, Math.round(w * 0.036));
        targetCtx.save();
        targetCtx.font = `700 ${fontSize}px monospace`;
        targetCtx.fillStyle = styleObj.stamp || '#ff8c42';
        targetCtx.shadowColor = 'rgba(255, 110, 20, 0.75)';
        targetCtx.shadowBlur = 8;
        targetCtx.textAlign = 'right';
        targetCtx.fillText(`'${yy} ${mm} ${dd}`, w - Math.round(w * 0.05), h - Math.round(h * 0.045));
        targetCtx.restore();
      }
    }

    function renderLoop() {
      if (videoEl.readyState >= 2) {
        if (camCanvas.width !== videoEl.videoWidth || camCanvas.height !== videoEl.videoHeight) {
          camCanvas.width = videoEl.videoWidth || 1080;
          camCanvas.height = videoEl.videoHeight || 1920;
        }
        drawOldCamFrame(camCtx, camCanvas.width, camCanvas.height);
      }
      rafId = requestAnimationFrame(renderLoop);
    }

    async function startCamera() {
      stopCamera();
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });
        videoEl.srcObject = stream;
        await videoEl.play();
        renderLoop();
      } catch (err) {
        MC.showToast('Camera permission needed — or tap Import icon');
      }
    }

    function stopCamera() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      if (stream) {
        stream.getTracks().forEach((tr) => tr.stop());
        stream = null;
      }
    }

    /* Auto start/stop camera when #cameraView becomes active/inactive */
    const camObserver = new MutationObserver(() => {
      if (cameraView.classList.contains('active')) {
        startCamera();
      } else {
        stopCamera();
      }
    });
    camObserver.observe(cameraView, { attributes: true, attributeFilter: ['class'] });

    /* Style Chip Selection */
    mountEl.querySelectorAll('[data-cam-style]').forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedStyleId = chip.getAttribute('data-cam-style');
        mountEl.querySelectorAll('[data-cam-style]').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });

    /* Top Toggles */
    const flashBtn = mountEl.querySelector('#camFlashToggle');
    flashBtn.addEventListener('click', () => {
      flashBurstOn = !flashBurstOn;
      flashBtn.classList.toggle('active', flashBurstOn);
      flashBtn.querySelector('span').textContent = flashBurstOn ? 'Flash On' : 'Flash Off';
    });

    const dateBtn = mountEl.querySelector('#camDateToggle');
    dateBtn.addEventListener('click', () => {
      dateStampOn = !dateStampOn;
      dateBtn.classList.toggle('active', dateStampOn);
    });

    mountEl.querySelector('#camFlipBtn').addEventListener('click', () => {
      facingMode = facingMode === 'user' ? 'environment' : 'user';
      startCamera();
    });

    /* Shutter Capture -> Direct HD Save to History & Device (Does NOT enter Editor) */
    mountEl.querySelector('#camShutterBtn').addEventListener('click', () => {
      if (videoEl.readyState < 2) {
        MC.showToast('Camera starting...');
        return;
      }

      if (flashBurstOn) {
        const fx = mountEl.querySelector('#shutterFlashFx');
        fx.style.opacity = '0.92';
        setTimeout(() => { fx.style.opacity = '0'; }, 160);
      }

      const capCanvas = document.createElement('canvas');
      capCanvas.width = videoEl.videoWidth || 1080;
      capCanvas.height = videoEl.videoHeight || 1920;
      drawOldCamFrame(capCanvas.getContext('2d'), capCanvas.width, capCanvas.height);

      const hdUrl = capCanvas.toDataURL('image/jpeg', 0.98);
      lastCapturedUrl = hdUrl;
      MC.saveToHistory(hdUrl);

      const cornerBtn = mountEl.querySelector('#camCornerThumb');
      cornerBtn.innerHTML = `<img src="${hdUrl}" alt="Captured" />`;

      const a = document.createElement('a');
      a.download = `MochiCam_${selectedStyleId}_${Date.now()}.jpg`;
      a.href = hdUrl;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      MC.showToast('Saved HD Photo');
    });

    /* Corner Thumbnail -> Opens last photo in Editor only if user taps it */
    mountEl.querySelector('#camCornerThumb').addEventListener('click', () => {
      if (lastCapturedUrl) {
        MC.loadPhotoIntoEditor(lastCapturedUrl);
      } else {
        MC.switchView('homeView');
      }
    });

    mountEl.querySelector('#camImportBtn').addEventListener('click', () => {
      const fi = document.getElementById('photoFileInput');
      if (fi) {
        fi.value = '';
        fi.click();
      }
    });
  }

  /* ==========================================================================
     5. 2–4 PHOTOS COLLAGE MAKER (#collageMount)
     ========================================================================== */
  function initCollageWorkspace() {
    const mountEl = document.getElementById('collageMount');
    if (!mountEl) return;

    const cInput = document.createElement('input');
    cInput.type = 'file';
    cInput.accept = 'image/*';
    cInput.multiple = true;
    cInput.className = 'hidden';
    document.body.appendChild(cInput);

    let images = [];
    let gap = 16;
    let radius = 24;
    let bgColor = '#0a0a0e';
    let aspect = '3:4';

    mountEl.className = 'collage-workspace';
    mountEl.innerHTML = `
      <div class="collage-stage-box">
        <canvas id="collageCanvas"></canvas>
      </div>

      <div class="chip-row" id="collageAspectRow">
        <button type="button" class="glass-chip" id="pickCollagePhotosBtn">+ Select 2–4 Photos</button>
        <button type="button" class="glass-chip active" data-caspect="3:4">3:4</button>
        <button type="button" class="glass-chip" data-caspect="9:16">9:16</button>
        <button type="button" class="glass-chip" data-caspect="1:1">1:1</button>
      </div>

      <div class="slider-row" style="margin-bottom:0">
        <span class="slider-label">Spacing</span>
        <input type="range" class="mochi-slider" id="collageGapSlider" min="0" max="48" value="${gap}" />
        <span class="slider-val" id="collageGapVal">${gap}</span>
      </div>

      <div class="slider-row" style="margin-bottom:0">
        <span class="slider-label">Corners</span>
        <input type="range" class="mochi-slider" id="collageRadSlider" min="0" max="60" value="${radius}" />
        <span class="slider-val" id="collageRadVal">${radius}</span>
      </div>

      <div class="bg-swatch-row">
        <span class="slider-label">Frame Color</span>
        <button type="button" class="bg-swatch-btn active" data-cbg="#0a0a0e" style="background:#0a0a0e"></button>
        <button type="button" class="bg-swatch-btn" data-cbg="#ffffff" style="background:#ffffff"></button>
        <button type="button" class="bg-swatch-btn" data-cbg="#ffd6e7" style="background:#ffd6e7"></button>
        <button type="button" class="bg-swatch-btn" data-cbg="#fff5eb" style="background:#fff5eb"></button>
      </div>

      <div style="display:flex;gap:10px">
        <button type="button" class="crop-tool-pill" id="collageToEditorBtn" style="height:42px">Edit in Studio</button>
        <button type="button" class="save-hd-btn" id="collageSaveHdBtn" style="flex:1;height:42px;justify-content:center">Save HD Collage</button>
      </div>
    `;

    const colCanvas = mountEl.querySelector('#collageCanvas');
    const colCtx = colCanvas.getContext('2d');

    function drawRoundedImage(ctx, img, x, y, w, h, r) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      ctx.clip();

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = w / h;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = sh * boxRatio;
        sx = (img.naturalWidth - sw) * 0.5;
      } else {
        sh = sw / boxRatio;
        sy = (img.naturalHeight - sh) * 0.35;
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      ctx.restore();
    }

    function renderCollage(fullRes = false) {
      const baseW = fullRes ? 1800 : 900;
      const baseH = aspect === '9:16' ? Math.round(baseW * 16 / 9) : aspect === '1:1' ? baseW : Math.round(baseW * 4 / 3);
      const scale = fullRes ? 2 : 1;
      const g = gap * scale;
      const rad = radius * scale;

      colCanvas.width = baseW;
      colCanvas.height = baseH;
      colCtx.fillStyle = bgColor;
      colCtx.fillRect(0, 0, baseW, baseH);

      if (!images.length) {
        colCtx.fillStyle = bgColor === '#ffffff' || bgColor === '#ffd6e7' || bgColor === '#fff5eb' ? '#333' : 'rgba(255,255,255,0.55)';
        colCtx.font = '600 28px sans-serif';
        colCtx.textAlign = 'center';
        colCtx.fillText('Tap "+ Select 2–4 Photos" below', baseW / 2, baseH / 2);
        return;
      }

      const n = Math.min(4, images.length);
      if (n === 1) {
        drawRoundedImage(colCtx, images[0], g, g, baseW - g * 2, baseH - g * 2, rad);
      } else if (n === 2) {
        const cellH = (baseH - g * 3) / 2;
        drawRoundedImage(colCtx, images[0], g, g, baseW - g * 2, cellH, rad);
        drawRoundedImage(colCtx, images[1], g, g * 2 + cellH, baseW - g * 2, cellH, rad);
      } else if (n === 3) {
        const topH = (baseH - g * 3) * 0.54;
        const botH = (baseH - g * 3) * 0.46;
        const halfW = (baseW - g * 3) / 2;
        drawRoundedImage(colCtx, images[0], g, g, baseW - g * 2, topH, rad);
        drawRoundedImage(colCtx, images[1], g, g * 2 + topH, halfW, botH, rad);
        drawRoundedImage(colCtx, images[2], g * 2 + halfW, g * 2 + topH, halfW, botH, rad);
      } else {
        const cellW = (baseW - g * 3) / 2;
        const cellH = (baseH - g * 3) / 2;
        drawRoundedImage(colCtx, images[0], g, g, cellW, cellH, rad);
        drawRoundedImage(colCtx, images[1], g * 2 + cellW, g, cellW, cellH, rad);
        drawRoundedImage(colCtx, images[2], g, g * 2 + cellH, cellW, cellH, rad);
        drawRoundedImage(colCtx, images[3], g * 2 + cellW, g * 2 + cellH, cellW, cellH, rad);
      }
    }

    mountEl.querySelector('#pickCollagePhotosBtn').addEventListener('click', () => {
      cInput.value = '';
      cInput.click();
    });

    cInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []).slice(0, 4);
      if (!files.length) return;
      images = await Promise.all(
        files.map(
          (f) =>
            new Promise((res) => {
              const im = new Image();
              im.onload = () => res(im);
              im.src = URL.createObjectURL(f);
            })
        )
      );
      renderCollage(false);
    });

    mountEl.querySelectorAll('[data-caspect]').forEach((btn) => {
      btn.addEventListener('click', () => {
        aspect = btn.getAttribute('data-caspect');
        mountEl.querySelectorAll('[data-caspect]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderCollage(false);
      });
    });

    mountEl.querySelector('#collageGapSlider').addEventListener('input', (e) => {
      gap = Number(e.target.value);
      mountEl.querySelector('#collageGapVal').textContent = `${gap}`;
      renderCollage(false);
    });

    mountEl.querySelector('#collageRadSlider').addEventListener('input', (e) => {
      radius = Number(e.target.value);
      mountEl.querySelector('#collageRadVal').textContent = `${radius}`;
      renderCollage(false);
    });

    mountEl.querySelectorAll('[data-cbg]').forEach((sw) => {
      sw.addEventListener('click', () => {
        bgColor = sw.getAttribute('data-cbg');
        mountEl.querySelectorAll('[data-cbg]').forEach((s) => s.classList.remove('active'));
        sw.classList.add('active');
        renderCollage(false);
      });
    });

    mountEl.querySelector('#collageSaveHdBtn').addEventListener('click', () => {
      if (!images.length) {
        MC.showToast('Please select 2–4 photos first');
        return;
      }
      renderCollage(true);
      const url = colCanvas.toDataURL('image/jpeg', 0.98);
      MC.saveToHistory(url);
      const a = document.createElement('a');
      a.download = `MochiCam_Collage_${Date.now()}.jpg`;
      a.href = url;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      renderCollage(false);
      MC.showToast('Saved HD Collage');
    });

    mountEl.querySelector('#collageToEditorBtn').addEventListener('click', () => {
      if (!images.length) {
        MC.showToast('Please select 2–4 photos first');
        return;
      }
      renderCollage(true);
      const url = colCanvas.toDataURL('image/png');
      renderCollage(false);
      MC.loadPhotoIntoEditor(url);
    });

    renderCollage(false);
  }

  /* ==========================================================================
     6. BOOT CAMERA TOOLS
     ========================================================================== */
  initBokehCanvasTap();
  initOldCamLiveView();
  initCollageWorkspace();
})();
