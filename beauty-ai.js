(function () {
  'use strict';

  const MC = window.MochiCam;
  if (!MC) {
    console.error('MochiCam core (index.html) must load before beauty-ai.js');
    return;
  }

  /* ==========================================================================
     1. INJECT STYLES FOR MAKEUP, RESHAPE, REMOVE BG & VIDEO STUDIO
     ========================================================================== */
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    /* Makeup Category & Color Swatches */
    .mk-tabs-row {
      display: flex;
      align-items: center;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: none;
      margin-bottom: 8px;
    }
    .mk-tabs-row::-webkit-scrollbar { display: none; }

    .mk-tab-btn {
      flex: 0 0 auto;
      padding: 5px 11px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.11);
      color: rgba(255, 255, 255, 0.72);
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .mk-tab-btn.active {
      background: rgba(255, 111, 165, 0.24);
      border-color: #ff6fa5;
      color: #ffffff;
    }

    .mk-swatch-strip {
      display: flex;
      align-items: center;
      gap: 9px;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 2px 2px 4px;
    }
    .mk-swatch-strip::-webkit-scrollbar { display: none; }

    .mk-swatch-item {
      flex: 0 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      background: none;
      border: none;
      cursor: pointer;
      min-width: 48px;
    }
    .mk-swatch-circle {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.22);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s ease, border-color 0.15s ease;
    }
    .mk-swatch-item.active .mk-swatch-circle {
      border-color: #ffffff;
      transform: scale(1.12);
      box-shadow: 0 0 12px rgba(255, 111, 165, 0.45);
    }
    .mk-swatch-label {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.65);
      white-space: nowrap;
    }
    .mk-swatch-item.active .mk-swatch-label {
      color: #ff9ec4;
      font-weight: 600;
    }

    /* Reshape Controls */
    .rsh-grid {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .rsh-grid .slider-row {
      margin-bottom: 0;
    }
    .rsh-top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }

    /* Transparent Checkerboard Behind Canvas when BG Removed */
    .canvas-stage.checker-bg #editorCanvas {
      background-image:
        linear-gradient(45deg, #1e1e28 25%, transparent 25%),
        linear-gradient(-45deg, #1e1e28 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #1e1e28 75%),
        linear-gradient(-45deg, transparent 75%, #1e1e28 75%);
      background-size: 20px 20px;
      background-position: 0 0, 0 10px, 10px -10px, -10px 0;
      background-color: #121218;
    }

    /* Liquify Touch Brush Ring */
    .liquify-cursor {
      position: absolute;
      width: 68px;
      height: 68px;
      border-radius: 50%;
      border: 1.5px dashed #ff9ec4;
      background: rgba(255, 111, 165, 0.12);
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 14;
      display: none;
    }

    /* Video Studio View */
    .video-workspace {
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
    .video-stage-box {
      position: relative;
      width: 100%;
      max-height: 44dvh;
      min-height: 220px;
      border-radius: 22px;
      background: #12121a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .video-stage-box video,
    .video-stage-box img {
      max-width: 100%;
      max-height: 44dvh;
      display: block;
    }
    .video-action-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .vid-card-btn {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
      padding: 14px;
      border-radius: 18px;
      background: rgba(24, 24, 34, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #ffffff;
      cursor: pointer;
      text-align: left;
    }
    .vid-card-btn.primary {
      background: linear-gradient(135deg, rgba(255, 126, 179, 0.24) 0%, rgba(183, 148, 255, 0.22) 100%);
      border-color: rgba(255, 111, 165, 0.45);
    }
    .vid-card-btn:active {
      transform: scale(0.97);
    }
    .vid-card-btn strong {
      font-size: 13.5px;
      font-weight: 600;
    }
    .vid-card-btn span {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.64);
    }
  `;
  document.head.appendChild(styleEl);

  /* ==========================================================================
     2. MAKEUP PALETTES & STATE
     ========================================================================== */
  const MAKEUP_PALETTES = {
    lipstick: [
      { id: 'none', name: 'Off', hex: 'transparent' },
      { id: 'sakura', name: 'Sakura', hex: '#ff6b9d', gloss: true },
      { id: 'rose', name: 'Rose Berry', hex: '#d9386a', gloss: true },
      { id: 'coral', name: 'Coral Peach', hex: '#ff6f61', gloss: true },
      { id: 'velvet', name: 'Velvet Red', hex: '#b81d38', gloss: false },
      { id: 'mauve', name: 'Nude Mauve', hex: '#c46d7e', gloss: false },
      { id: 'terracotta', name: 'Terracotta', hex: '#c25949', gloss: false },
      { id: 'plum', name: 'Plum Wine', hex: '#82264b', gloss: true }
    ],
    blush: [
      { id: 'none', name: 'Off', hex: 'transparent' },
      { id: 'peach', name: 'Peach Flush', hex: '#ff8e7a' },
      { id: 'babypink', name: 'Baby Pink', hex: '#ff85b3' },
      { id: 'rosepetal', name: 'Rose Petal', hex: '#e85d88' },
      { id: 'apricot', name: 'Apricot', hex: '#ff9e6d' },
      { id: 'berry', name: 'Berry Kiss', hex: '#c94a7c' },
      { id: 'milktea', name: 'Milk Tea', hex: '#d4847a' }
    ],
    eyeshadow: [
      { id: 'none', name: 'Off', hex: 'transparent' },
      { id: 'rosegold', name: 'Rose Gold', hex: '#d97b93' },
      { id: 'mocha', name: 'Mocha', hex: '#8c584c' },
      { id: 'coral', name: 'Soft Coral', hex: '#e67e6e' },
      { id: 'lavender', name: 'Lavender', hex: '#9d7cd8' },
      { id: 'bronze', name: 'Bronze', hex: '#a66844' },
      { id: 'champagne', name: 'Champagne', hex: '#d4a387' }
    ],
    eyebrow: [
      { id: 'none', name: 'Off', hex: 'transparent' },
      { id: 'softblack', name: 'Soft Black', hex: '#2c2629' },
      { id: 'espresso', name: 'Espresso', hex: '#4a3228' },
      { id: 'taupe', name: 'Ash Taupe', hex: '#63534b' },
      { id: 'chestnut', name: 'Chestnut', hex: '#6e4230' }
    ]
  };

  const bState = {
    // Makeup
    mkTab: 'lipstick',
    lipstick: { shade: 'none', intensity: 65 },
    blush: { shade: 'none', intensity: 55 },
    eyeshadow: { shade: 'none', intensity: 50 },
    eyebrow: { shade: 'none', intensity: 45 },
    skinSmooth: 0, // 0 - 100

    // Face, Body & Height Reshape
    faceSlim: 0,       // 0 - 100
    bodySlim: 0,       // 0 - 100
    heightStretch: 0,  // 0 - 100
    liquifyMode: false,
    liquifyStrokes: [], // Array of { x0, y0, x1, y1, radius } (normalized 0..1)

    // Remove BG
    bgMode: 'original', // 'original' | 'transparent' | '#ffffff' | '#0b0c10' | '#ffd6e7' | '#fff6f2' | '#e8dcff' | '#d8f0ff'
    bgFeather: 35,

    // Cached AI Results per image src
    faceCacheSrc: null,
    faceLandmarks: null,
    faceLandmarker: null,
    isDetectingFace: false,

    segCacheSrc: null,
    segFloatMask: null,
    segW: 0,
    segH: 0,
    segmenter: null,
    isSegmenting: false
  };

  /* ==========================================================================
     3. LAZY MEDIAPIPE AI LOADERS (FACE LANDMARKER + PERSON SEGMENTER)
     ========================================================================== */
  async function ensureFaceLandmarks(imgEl) {
    if (!imgEl || bState.isDetectingFace || bState.faceCacheSrc === imgEl.src) return;
    bState.isDetectingFace = true;
    try {
      if (!bState.faceLandmarker) {
        const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
        const fileset = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        bState.faceLandmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'GPU'
          },
          runningMode: 'IMAGE',
          numFaces: 2
        });
      }
      const res = bState.faceLandmarker.detect(imgEl);
      bState.faceLandmarks = res && res.faceLandmarks ? res.faceLandmarks : [];
      bState.faceCacheSrc = imgEl.src;
      MC.renderEditor();
    } catch (err) {
      console.info('Face Landmarker fallback:', err.message || err);
      bState.faceLandmarks = [];
      bState.faceCacheSrc = imgEl.src;
    } finally {
      bState.isDetectingFace = false;
    }
  }

  async function ensurePersonMask(imgEl) {
    if (!imgEl || bState.isSegmenting || bState.segCacheSrc === imgEl.src) return;
    bState.isSegmenting = true;
    try {
      if (!bState.segmenter) {
        const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
        const fileset = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        bState.segmenter = await vision.ImageSegmenter.createFromOptions(fileset, {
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
      const res = bState.segmenter.segment(imgEl);
      if (res && res.confidenceMasks && res.confidenceMasks.length > 0) {
        const mask = res.confidenceMasks[0];
        bState.segW = mask.width;
        bState.segH = mask.height;
        bState.segFloatMask = new Float32Array(mask.getAsFloat32Array());
        bState.segCacheSrc = imgEl.src;
        MC.renderEditor();
      }
    } catch (err) {
      console.info('Remove BG segmenter fallback:', err.message || err);
    } finally {
      bState.isSegmenting = false;
    }
  }

  /* ==========================================================================
     4. FACE, BODY & HEIGHT RESHAPE MESH ENGINE
     ========================================================================== */
  function hasActiveReshape() {
    return (
      bState.faceSlim > 0 ||
      bState.bodySlim > 0 ||
      bState.heightStretch > 0 ||
      bState.liquifyStrokes.length > 0
    );
  }

  function applyReshapeWarp(tCtx, w, h) {
    if (!hasActiveReshape()) return;

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = w;
    srcCanvas.height = h;
    srcCanvas.getContext('2d').drawImage(tCtx.canvas, 0, 0);

    const stretchRatio = (bState.heightStretch / 100) * 0.24; // Up to +24% natural leg elongation
    const newH = Math.round(h * (1 + stretchRatio));

    if (newH !== h) {
      tCtx.canvas.height = newH;
    }

    const srcData = srcCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    const outImg = tCtx.createImageData(w, newH);
    const dst = outImg.data;

    // Determine Face Center & Radius from AI landmarks or portrait heuristic
    let faceCx = w * 0.5;
    let faceCy = h * 0.30;
    let faceRx = w * 0.20;
    let faceRy = h * 0.16;

    if (bState.faceLandmarks && bState.faceLandmarks.length > 0) {
      const lm = bState.faceLandmarks[0];
      const nose = lm[1];
      const leftCheek = lm[234];
      const rightCheek = lm[454];
      const chin = lm[152];
      const forehead = lm[10];
      faceCx = nose.x * w;
      faceCy = (nose.y * 0.6 + chin.y * 0.4) * h;
      faceRx = Math.max(24, Math.abs(rightCheek.x - leftCheek.x) * w * 0.62);
      faceRy = Math.max(24, Math.abs(chin.y - forehead.y) * h * 0.52);
    }

    const fSlimAmt = (bState.faceSlim / 100) * 0.24;
    const bSlimAmt = (bState.bodySlim / 100) * 0.22;
    const torsoCy = Math.min(h * 0.72, faceCy + faceRy * 2.1);
    const torsoRx = w * 0.34;
    const torsoRy = h * 0.24;

    // Leg stretch starts smoothly below upper chest (splitY)
    const splitY = Math.min(h * 0.55, faceCy + faceRy * 1.35);
    const origLowerH = Math.max(1, h - splitY);
    const newLowerH = Math.max(1, newH - splitY);

    for (let dy = 0; dy < newH; dy++) {
      // Map destination Y back to source Y (upper body 1:1, lower body smoothly elongated)
      let sy = dy <= splitY ? dy : splitY + ((dy - splitY) / newLowerH) * origLowerH;
      if (sy >= h - 1) sy = h - 1.001;
      if (sy < 0) sy = 0;

      for (let dx = 0; dx < w; dx++) {
        let sx = dx;
        let curSy = sy;

        // 1. Face & Jawline Slimming (Inverse mapping: pull outer cheek pixels inward)
        if (fSlimAmt > 0) {
          const nx = (sx - faceCx) / faceRx;
          const ny = (curSy - faceCy) / faceRy;
          const dist2 = nx * nx + ny * ny;
          if (dist2 < 1.15 && ny > -0.35) {
            const falloff = Math.pow(1 - dist2 / 1.15, 2);
            const jawBias = Math.min(1, (ny + 0.35) * 1.1);
            sx -= (sx - faceCx) * fSlimAmt * falloff * jawBias * -1;
          }
        }

        // 2. Body / Waist Slimming (Smooth horizontal inward taper)
        if (bSlimAmt > 0) {
          const bnx = (sx - faceCx) / torsoRx;
          const bny = (curSy - torsoCy) / torsoRy;
          const bDist2 = bnx * bnx + bny * bny;
          if (bDist2 < 1.0) {
            const bFalloff = Math.pow(1 - bDist2, 2);
            sx += (sx - faceCx) * bSlimAmt * bFalloff;
          }
        }

        // 3. Manual Liquify Touch Strokes
        if (bState.liquifyStrokes.length > 0) {
          for (let k = bState.liquifyStrokes.length - 1; k >= 0; k--) {
            const st = bState.liquifyStrokes[k];
            const x0 = st.x0 * w;
            const y0 = st.y0 * h;
            const vx = (st.x1 - st.x0) * w;
            const vy = (st.y1 - st.y0) * h;
            const rad = st.radius * w;
            const ddx = sx - x0;
            const ddy = curSy - y0;
            const d2 = ddx * ddx + ddy * ddy;
            const r2 = rad * rad;
            if (d2 < r2) {
              const weight = Math.pow(1 - d2 / r2, 2) * 0.65;
              sx -= vx * weight;
              curSy -= vy * weight;
            }
          }
        }

        // Bilinear sample for crisp HD quality
        const ix = sx < 0 ? 0 : sx >= w - 1 ? w - 2 : sx | 0;
        const iy = curSy < 0 ? 0 : curSy >= h - 1 ? h - 2 : curSy | 0;
        const fx = sx - ix;
        const fy = curSy - iy;

        const i00 = (iy * w + ix) * 4;
        const i10 = i00 + 4;
        const i01 = i00 + w * 4;
        const i11 = i01 + 4;

        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;

        const outIdx = (dy * w + dx) * 4;
        dst[outIdx] = srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11;
        dst[outIdx + 1] = srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11;
        dst[outIdx + 2] = srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11;
        dst[outIdx + 3] = 255;
      }
    }

    tCtx.putImageData(outImg, 0, 0);
  }

  /* ==========================================================================
     5. AI MAKEUP & SKIN SMOOTHING RENDERER
     ========================================================================== */
  function traceLandmarkLoop(ctx, lm, indices, w, h) {
    if (!indices.length) return;
    ctx.moveTo(lm[indices[0]].x * w, lm[indices[0]].y * h);
    for (let i = 1; i < indices.length; i++) {
      ctx.lineTo(lm[indices[i]].x * w, lm[indices[i]].y * h);
    }
    ctx.closePath();
  }

  function applySkinSmoothAndGlow(tCtx, w, h, amount) {
    if (amount <= 0) return;
    const amt = (amount / 100) * 0.48;
    const small = document.createElement('canvas');
    small.width = Math.max(24, Math.round(w * 0.25));
    small.height = Math.max(24, Math.round(h * 0.25));
    const sCtx = small.getContext('2d');
    sCtx.imageSmoothingEnabled = true;
    sCtx.imageSmoothingQuality = 'high';
    sCtx.drawImage(tCtx.canvas, 0, 0, small.width, small.height);

    tCtx.save();
    tCtx.globalAlpha = amt;
    tCtx.globalCompositeOperation = 'screen';
    tCtx.drawImage(small, 0, 0, w, h);
    tCtx.globalAlpha = amt * 0.55;
    tCtx.globalCompositeOperation = 'soft-light';
    tCtx.drawImage(small, 0, 0, w, h);
    tCtx.restore();
  }

  function applyAiMakeup(tCtx, w, h) {
    if (bState.skinSmooth > 0) {
      applySkinSmoothAndGlow(tCtx, w, h, bState.skinSmooth);
    }

    const hasLip = bState.lipstick.shade !== 'none' && bState.lipstick.intensity > 0;
    const hasBlush = bState.blush.shade !== 'none' && bState.blush.intensity > 0;
    const hasShadow = bState.eyeshadow.shade !== 'none' && bState.eyeshadow.intensity > 0;
    const hasBrow = bState.eyebrow.shade !== 'none' && bState.eyebrow.intensity > 0;

    if (!hasLip && !hasBlush && !hasShadow && !hasBrow) return;
    if (!bState.faceLandmarks || bState.faceLandmarks.length === 0) return;

    const mkLayer = document.createElement('canvas');
    mkLayer.width = w;
    mkLayer.height = h;
    const mCtx = mkLayer.getContext('2d');

    const OUTER_LIPS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
    const INNER_LIPS = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
    const LEFT_BROW = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
    const RIGHT_BROW = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];
    const LEFT_LID = [33, 246, 161, 160, 159, 158, 157, 173, 133, 55, 65, 52, 53, 46];
    const RIGHT_LID = [263, 466, 388, 387, 386, 385, 384, 398, 362, 285, 295, 282, 283, 276];

    for (const lm of bState.faceLandmarks) {
      // 1. Blush (Soft Cheek Radial Bloom)
      if (hasBlush) {
        const pal = MAKEUP_PALETTES.blush.find((p) => p.id === bState.blush.shade);
        if (pal) {
          const alpha = (bState.blush.intensity / 100) * 0.42;
          const cheekPts = [lm[118], lm[347]];
          const cheekRad = Math.abs(lm[454].x - lm[234].x) * w * 0.21;
          for (const pt of cheekPts) {
            const cx = pt.x * w;
            const cy = pt.y * h + cheekRad * 0.15;
            const grad = mCtx.createRadialGradient(cx, cy, 0, cx, cy, cheekRad);
            grad.addColorStop(0, pal.hex);
            grad.addColorStop(1, 'rgba(255,150,170,0)');
            mCtx.save();
            mCtx.globalAlpha = alpha;
            mCtx.globalCompositeOperation = 'multiply';
            mCtx.fillStyle = grad;
            mCtx.beginPath();
            mCtx.arc(cx, cy, cheekRad, 0, Math.PI * 2);
            mCtx.fill();
            mCtx.restore();
          }
        }
      }

      // 2. Eyeshadow
      if (hasShadow) {
        const pal = MAKEUP_PALETTES.eyeshadow.find((p) => p.id === bState.eyeshadow.shade);
        if (pal) {
          mCtx.save();
          mCtx.globalAlpha = (bState.eyeshadow.intensity / 100) * 0.46;
          mCtx.globalCompositeOperation = 'multiply';
          if ('filter' in mCtx) mCtx.filter = `blur(${Math.max(2, Math.round(w * 0.005))}px)`;
          mCtx.fillStyle = pal.hex;
          mCtx.beginPath();
          traceLandmarkLoop(mCtx, lm, LEFT_LID, w, h);
          traceLandmarkLoop(mCtx, lm, RIGHT_LID, w, h);
          mCtx.fill();
          mCtx.restore();
        }
      }

      // 3. Eyebrow Tint
      if (hasBrow) {
        const pal = MAKEUP_PALETTES.eyebrow.find((p) => p.id === bState.eyebrow.shade);
        if (pal) {
          mCtx.save();
          mCtx.globalAlpha = (bState.eyebrow.intensity / 100) * 0.45;
          mCtx.globalCompositeOperation = 'multiply';
          if ('filter' in mCtx) mCtx.filter = `blur(${Math.max(1, Math.round(w * 0.0025))}px)`;
          mCtx.fillStyle = pal.hex;
          mCtx.beginPath();
          traceLandmarkLoop(mCtx, lm, LEFT_BROW, w, h);
          traceLandmarkLoop(mCtx, lm, RIGHT_BROW, w, h);
          mCtx.fill();
          mCtx.restore();
        }
      }

      // 4. Lipstick + Optional Gloss Highlight
      if (hasLip) {
        const pal = MAKEUP_PALETTES.lipstick.find((p) => p.id === bState.lipstick.shade);
        if (pal) {
          mCtx.save();
          mCtx.globalAlpha = (bState.lipstick.intensity / 100) * 0.62;
          mCtx.globalCompositeOperation = 'multiply';
          if ('filter' in mCtx) mCtx.filter = `blur(${Math.max(1, Math.round(w * 0.0022))}px)`;
          mCtx.fillStyle = pal.hex;
          mCtx.beginPath();
          traceLandmarkLoop(mCtx, lm, OUTER_LIPS, w, h);
          traceLandmarkLoop(mCtx, lm, INNER_LIPS, w, h);
          mCtx.fill('evenodd');
          mCtx.restore();

          if (pal.gloss) {
            const lowerLip = lm[14];
            const gx = lowerLip.x * w;
            const gy = lowerLip.y * h + Math.abs(lm[17].y - lm[14].y) * h * 0.35;
            const gw = Math.abs(lm[291].x - lm[61].x) * w * 0.24;
            mCtx.save();
            mCtx.globalAlpha = (bState.lipstick.intensity / 100) * 0.36;
            mCtx.globalCompositeOperation = 'screen';
            const gGrad = mCtx.createRadialGradient(gx, gy, 0, gx, gy, gw);
            gGrad.addColorStop(0, '#ffffff');
            gGrad.addColorStop(1, 'rgba(255,255,255,0)');
            mCtx.fillStyle = gGrad;
            mCtx.beginPath();
            mCtx.arc(gx, gy, gw, 0, Math.PI * 2);
            mCtx.fill();
            mCtx.restore();
          }
        }
      }
    }

    tCtx.drawImage(mkLayer, 0, 0);
  }

  /* ==========================================================================
     6. AI REMOVE BG RENDERER
     ========================================================================== */
  function applyRemoveBackground(tCtx, w, h) {
    const stageEl = document.getElementById('canvasStage');
    if (stageEl) {
      stageEl.classList.toggle('checker-bg', bState.bgMode === 'transparent');
    }

    if (bState.bgMode === 'original') return;
    if (!bState.segFloatMask || !MC.state.sourceImage || bState.segCacheSrc !== MC.state.sourceImage.src) {
      return;
    }

    const mw = bState.segW;
    const mh = bState.segH;
    const floats = bState.segFloatMask;
    const feather = 0.15 + (bState.bgFeather / 100) * 0.45;
    const lowTh = Math.max(0.05, 0.48 - feather * 0.5);
    const highTh = Math.min(0.95, 0.48 + feather * 0.5);
    const span = Math.max(0.05, highTh - lowTh);

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = mw;
    maskCanvas.height = mh;
    const mCtx = maskCanvas.getContext('2d');
    const mImg = mCtx.createImageData(mw, mh);

    for (let i = 0; i < floats.length; i++) {
      const c = floats[i];
      const a = Math.min(1, Math.max(0, (c - lowTh) / span));
      const p = i * 4;
      mImg.data[p] = 255;
      mImg.data[p + 1] = 255;
      mImg.data[p + 2] = 255;
      mImg.data[p + 3] = Math.round(a * 255);
    }
    mCtx.putImageData(mImg, 0, 0);

    const subjectCanvas = document.createElement('canvas');
    subjectCanvas.width = w;
    subjectCanvas.height = h;
    const sCtx = subjectCanvas.getContext('2d');
    sCtx.drawImage(tCtx.canvas, 0, 0);
    sCtx.globalCompositeOperation = 'destination-in';
    sCtx.drawImage(maskCanvas, 0, 0, w, h);

    tCtx.clearRect(0, 0, w, h);
    if (bState.bgMode !== 'transparent') {
      tCtx.fillStyle = bState.bgMode;
      tCtx.fillRect(0, 0, w, h);
    }
    tCtx.drawImage(subjectCanvas, 0, 0);
  }

  /* Register Part 4 Pipeline */
  MC.registerRenderPipeline(function (tCtx, w, h) {
    applyReshapeWarp(tCtx, w, h);
    const curW = tCtx.canvas.width;
    const curH = tCtx.canvas.height;
    applyAiMakeup(tCtx, curW, curH);
    applyRemoveBackground(tCtx, curW, curH);
  });

  /* ==========================================================================
     7. REGISTER 'MAKEUP' TOOL
     ========================================================================== */
  MC.registerTool('makeup', {
    title: MC.t('tool_makeup'),
    mount(container) {
      if (MC.state.sourceImage) {
        ensureFaceLandmarks(MC.state.sourceImage);
      }

      function renderMakeupUI() {
        const tab = bState.mkTab;
        const isSkin = tab === 'skin';
        const activeObj = isSkin ? { intensity: bState.skinSmooth } : bState[tab];
        const palette = isSkin ? [] : MAKEUP_PALETTES[tab] || [];

        container.innerHTML = `
          <div class="mk-tabs-row">
            <button type="button" class="mk-tab-btn ${tab === 'lipstick' ? 'active' : ''}" data-mktab="lipstick">Lipstick</button>
            <button type="button" class="mk-tab-btn ${tab === 'blush' ? 'active' : ''}" data-mktab="blush">Blush</button>
            <button type="button" class="mk-tab-btn ${tab === 'eyeshadow' ? 'active' : ''}" data-mktab="eyeshadow">Eyeshadow</button>
            <button type="button" class="mk-tab-btn ${tab === 'eyebrow' ? 'active' : ''}" data-mktab="eyebrow">Eyebrow</button>
            <button type="button" class="mk-tab-btn ${tab === 'skin' ? 'active' : ''}" data-mktab="skin">Skin Smooth</button>
          </div>

          <div class="slider-row">
            <span class="slider-label">Intensity</span>
            <input type="range" class="mochi-slider" id="mkIntensitySlider" min="0" max="100" value="${activeObj.intensity}" />
            <span class="slider-val" id="mkIntensityVal">${activeObj.intensity}%</span>
          </div>

          ${!isSkin ? `
            <div class="mk-swatch-strip">
              ${palette.map((p) => `
                <button type="button" class="mk-swatch-item ${activeObj.shade === p.id ? 'active' : ''}" data-mkshade="${p.id}">
                  <span class="mk-swatch-circle" style="background:${p.hex === 'transparent' ? 'rgba(255,255,255,0.08)' : p.hex}">
                    ${p.hex === 'transparent' ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/></svg>' : ''}
                  </span>
                  <span class="mk-swatch-label">${p.name}</span>
                </button>
              `).join('')}
            </div>
          ` : `
            <p style="font-size:11.5px;color:var(--text-secondary);padding:2px 2px">Softens pores and adds porcelain K-Beauty skin radiance.</p>
          `}
        `;

        container.querySelectorAll('[data-mktab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            bState.mkTab = btn.getAttribute('data-mktab');
            renderMakeupUI();
          });
        });

        const slider = container.querySelector('#mkIntensitySlider');
        const valEl = container.querySelector('#mkIntensityVal');
        slider.addEventListener('input', () => {
          const v = Number(slider.value);
          valEl.textContent = `${v}%`;
          if (isSkin) {
            bState.skinSmooth = v;
          } else {
            bState[tab].intensity = v;
          }
          MC.renderEditor();
        });

        container.querySelectorAll('[data-mkshade]').forEach((sw) => {
          sw.addEventListener('click', () => {
            bState[tab].shade = sw.getAttribute('data-mkshade');
            container.querySelectorAll('[data-mkshade]').forEach((s) => s.classList.remove('active'));
            sw.classList.add('active');
            MC.renderEditor();
          });
        });
      }

      renderMakeupUI();
    }
  });

  /* ==========================================================================
     8. REGISTER 'RESHAPE' TOOL (Face Slim, Body Slim, Height Stretch + Liquify)
     ========================================================================== */
  function initLiquifyTouchGesture() {
    const stage = document.getElementById('canvasStage');
    const canvasEl = document.getElementById('editorCanvas');
    if (!stage || !canvasEl) return;

    const cursor = document.createElement('div');
    cursor.className = 'liquify-cursor';
    stage.appendChild(cursor);

    let dragging = false;
    let prevPt = null;

    function getNormPt(e) {
      const t = e.touches ? e.touches[0] : e;
      const rect = canvasEl.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      cursor.style.left = `${t.clientX - stageRect.left}px`;
      cursor.style.top = `${t.clientY - stageRect.top}px`;
      return {
        x: (t.clientX - rect.left) / rect.width,
        y: (t.clientY - rect.top) / rect.height
      };
    }

    stage.addEventListener('touchstart', (e) => {
      if (MC.state.activeTool !== 'reshape' || !bState.liquifyMode || e.touches.length !== 1) return;
      dragging = true;
      cursor.style.display = 'block';
      prevPt = getNormPt(e);
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      if (!dragging || MC.state.activeTool !== 'reshape' || !bState.liquifyMode) return;
      const curPt = getNormPt(e);
      bState.liquifyStrokes.push({
        x0: prevPt.x,
        y0: prevPt.y,
        x1: curPt.x,
        y1: curPt.y,
        radius: 0.11
      });
      prevPt = curPt;
      MC.renderEditor();
    }, { passive: true });

    stage.addEventListener('touchend', () => {
      dragging = false;
      cursor.style.display = 'none';
    });
  }

  MC.registerTool('reshape', {
    title: MC.t('dock_reshape'),
    mount(container) {
      if (MC.state.sourceImage) {
        ensureFaceLandmarks(MC.state.sourceImage);
      }

      container.innerHTML = `
        <div class="rsh-top-bar">
          <button type="button" class="glass-chip ${bState.liquifyMode ? 'active' : ''}" id="toggleLiquifyBtn" style="padding:5px 11px;font-size:11.5px">
            Manual Touch Push
          </button>
          <button type="button" class="adj-reset-btn" id="resetReshapeBtn">Reset</button>
        </div>

        <div class="rsh-grid">
          <div class="slider-row">
            <span class="slider-label">Face Slim</span>
            <input type="range" class="mochi-slider" id="rshFaceSlider" min="0" max="100" value="${bState.faceSlim}" />
            <span class="slider-val" id="rshFaceVal">${bState.faceSlim}%</span>
          </div>
          <div class="slider-row">
            <span class="slider-label">Body Slim</span>
            <input type="range" class="mochi-slider" id="rshBodySlider" min="0" max="100" value="${bState.bodySlim}" />
            <span class="slider-val" id="rshBodyVal">${bState.bodySlim}%</span>
          </div>
          <div class="slider-row">
            <span class="slider-label">Height Stretch</span>
            <input type="range" class="mochi-slider" id="rshHeightSlider" min="0" max="100" value="${bState.heightStretch}" />
            <span class="slider-val" id="rshHeightVal">${bState.heightStretch}%</span>
          </div>
        </div>
      `;

      const liqBtn = container.querySelector('#toggleLiquifyBtn');
      liqBtn.addEventListener('click', () => {
        bState.liquifyMode = !bState.liquifyMode;
        liqBtn.classList.toggle('active', bState.liquifyMode);
        if (bState.liquifyMode) {
          MC.showToast('Drag finger on photo to slim/push');
        }
      });

      container.querySelector('#resetReshapeBtn').addEventListener('click', () => {
        bState.faceSlim = 0;
        bState.bodySlim = 0;
        bState.heightStretch = 0;
        bState.liquifyStrokes = [];
        container.querySelector('#rshFaceSlider').value = 0;
        container.querySelector('#rshBodySlider').value = 0;
        container.querySelector('#rshHeightSlider').value = 0;
        container.querySelector('#rshFaceVal').textContent = '0%';
        container.querySelector('#rshBodyVal').textContent = '0%';
        container.querySelector('#rshHeightVal').textContent = '0%';
        MC.renderEditor();
      });

      container.querySelector('#rshFaceSlider').addEventListener('input', (e) => {
        bState.faceSlim = Number(e.target.value);
        container.querySelector('#rshFaceVal').textContent = `${bState.faceSlim}%`;
        MC.renderEditor();
      });

      container.querySelector('#rshBodySlider').addEventListener('input', (e) => {
        bState.bodySlim = Number(e.target.value);
        container.querySelector('#rshBodyVal').textContent = `${bState.bodySlim}%`;
        MC.renderEditor();
      });

      container.querySelector('#rshHeightSlider').addEventListener('input', (e) => {
        bState.heightStretch = Number(e.target.value);
        container.querySelector('#rshHeightVal').textContent = `${bState.heightStretch}%`;
        MC.renderEditor();
      });
    }
  });

  /* ==========================================================================
     9. REGISTER 'REMOVEBG' TOOL
     ========================================================================== */
  const BG_MODES = [
    { id: 'original', label: 'Original' },
    { id: 'transparent', label: 'Transparent PNG' },
    { id: '#ffffff', label: 'Pure White' },
    { id: '#ffd6e7', label: 'Sakura Pink' },
    { id: '#fff6f2', label: 'Mochi Cream' },
    { id: '#e8dcff', label: 'Lavender' },
    { id: '#0b0c10', label: 'Obsidian' }
  ];

  MC.registerTool('removebg', {
    title: MC.t('tool_removebg'),
    mount(container) {
      if (MC.state.sourceImage) {
        ensurePersonMask(MC.state.sourceImage);
      }

      container.innerHTML = `
        <div class="slider-row">
          <span class="slider-label">Edge Softness</span>
          <input type="range" class="mochi-slider" id="bgFeatherSlider" min="0" max="100" value="${bState.bgFeather}" />
          <span class="slider-val" id="bgFeatherVal">${bState.bgFeather}%</span>
        </div>
        <div class="chip-row">
          ${BG_MODES.map((m) => `
            <button type="button" class="glass-chip ${bState.bgMode === m.id ? 'active' : ''}" data-bgmode="${m.id}">
              ${m.label}
            </button>
          `).join('')}
        </div>
      `;

      container.querySelector('#bgFeatherSlider').addEventListener('input', (e) => {
        bState.bgFeather = Number(e.target.value);
        container.querySelector('#bgFeatherVal').textContent = `${bState.bgFeather}%`;
        MC.renderEditor();
      });

      container.querySelectorAll('[data-bgmode]').forEach((chip) => {
        chip.addEventListener('click', () => {
          bState.bgMode = chip.getAttribute('data-bgmode');
          container.querySelectorAll('[data-bgmode]').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          if (MC.state.sourceImage) ensurePersonMask(MC.state.sourceImage);
          MC.renderEditor();
        });
      });
    }
  });

  /* ==========================================================================
     10. VIDEO STUDIO: VIDEO TO HD PHOTO & BOOMERANG GIF
     ========================================================================== */
  function encodeLoopGif(framesRgba, width, height, delayCs) {
    // 256-color palette: 216 RGB cube + 40 grayscale shades
    const palette = new Uint8Array(256 * 3);
    let idx = 0;
    for (let r = 0; r < 6; r++) {
      for (let g = 0; g < 6; g++) {
        for (let b = 0; b < 6; b++) {
          palette[idx++] = r * 51;
          palette[idx++] = g * 51;
          palette[idx++] = b * 51;
        }
      }
    }
    for (let i = 0; i < 40; i++) {
      const v = Math.round((i / 39) * 255);
      palette[idx++] = v;
      palette[idx++] = v;
      palette[idx++] = v;
    }

    function mapRgbaToIndexed(rgba) {
      const len = width * height;
      const out = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        const p = i * 4;
        const r = Math.round(rgba[p] / 51);
        const g = Math.round(rgba[p + 1] / 51);
        const b = Math.round(rgba[p + 2] / 51);
        out[i] = r * 36 + g * 6 + b;
      }
      return out;
    }

    function lzwEncode(indexed) {
      const minCodeSize = 8;
      const clearCode = 256;
      const eoiCode = 257;
      const bytes = [minCodeSize];
      let subBlock = [];
      let bitBuf = 0;
      let bitCnt = 0;

      function emitCode(code, codeSize) {
        bitBuf |= code << bitCnt;
        bitCnt += codeSize;
        while (bitCnt >= 8) {
          subBlock.push(bitBuf & 0xff);
          bitBuf >>= 8;
          bitCnt -= 8;
          if (subBlock.length === 255) {
            bytes.push(255, ...subBlock);
            subBlock = [];
          }
        }
      }

      let codeSize = 9;
      let nextCode = 258;
      let dict = new Map();
      emitCode(clearCode, codeSize);

      let prefix = indexed[0];
      for (let i = 1; i < indexed.length; i++) {
        const k = indexed[i];
        const key = (prefix << 8) | k;
        const hit = dict.get(key);
        if (hit !== undefined) {
          prefix = hit;
        } else {
          emitCode(prefix, codeSize);
          if (nextCode < 4096) {
            dict.set(key, nextCode++);
            if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
          } else {
            emitCode(clearCode, codeSize);
            dict = new Map();
            codeSize = 9;
            nextCode = 258;
          }
          prefix = k;
        }
      }
      emitCode(prefix, codeSize);
      emitCode(eoiCode, codeSize);
      if (bitCnt > 0) subBlock.push(bitBuf & 0xff);
      if (subBlock.length > 0) bytes.push(subBlock.length, ...subBlock);
      bytes.push(0);
      return new Uint8Array(bytes);
    }

    const chunks = [];
    const header = new Uint8Array([
      0x47, 0x49, 0x46, 0x38, 0x39, 0x61, // GIF89a
      width & 0xff, (width >> 8) & 0xff,
      height & 0xff, (height >> 8) & 0xff,
      0xf7, 0x00, 0x00
    ]);
    chunks.push(header, palette);

    // NETSCAPE2.0 infinite loop block
    chunks.push(new Uint8Array([
      0x21, 0xff, 0x0b,
      0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00
    ]));

    for (const rgba of framesRgba) {
      chunks.push(new Uint8Array([
        0x21, 0xf9, 0x04, 0x00,
        delayCs & 0xff, (delayCs >> 8) & 0xff,
        0x00, 0x00
      ]));
      chunks.push(new Uint8Array([
        0x2c, 0x00, 0x00, 0x00, 0x00,
        width & 0xff, (width >> 8) & 0xff,
        height & 0xff, (height >> 8) & 0xff,
        0x00
      ]));
      chunks.push(lzwEncode(mapRgbaToIndexed(rgba)));
    }
    chunks.push(new Uint8Array([0x3b]));
    return new Blob(chunks, { type: 'image/gif' });
  }

  function initVideoStudio() {
    // 1. Add Video Studio Entry Card on Home Screen
    const homeContainer = document.querySelector('.home-container');
    const historySection = document.querySelector('.history-section');
    if (homeContainer && historySection) {
      const vidBanner = document.createElement('button');
      vidBanner.type = 'button';
      vidBanner.className = 'hero-card';
      vidBanner.style.padding = '15px 18px';
      vidBanner.setAttribute('data-nav', 'videoView');
      vidBanner.innerHTML = `
        <div class="hero-card-info">
          <h2 style="font-size:16px">Video to HD Photo &amp; Live GIF</h2>
          <p style="font-size:12px">Extract Crisp HD Still or Boomerang Loop</p>
        </div>
        <div class="bento-icon-badge camera" style="width:42px;height:42px;border-radius:14px">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="23 7 16 12 23 17 23 7"/>
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
          </svg>
        </div>
      `;
      homeContainer.insertBefore(vidBanner, historySection);
      vidBanner.addEventListener('click', () => MC.switchView('videoView'));
    }

    // 2. Build Video Studio Sub-View (#videoView)
    const videoView = document.createElement('section');
    videoView.id = 'videoView';
    videoView.className = 'view';
    videoView.innerHTML = `
      <div class="subview-header">
        <button type="button" class="icon-pill-btn" id="videoBackBtn" aria-label="Back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h2>Video to HD &amp; Live GIF</h2>
        <button type="button" class="glass-chip" id="pickVideoFileBtn" style="padding:5px 12px;font-size:11.5px">+ Video</button>
      </div>

      <div class="video-workspace">
        <div class="video-stage-box" id="videoStageBox">
          <video id="studioVideoEl" playsinline muted controls></video>
          <p id="videoEmptyHint" style="position:absolute;font-size:13px;color:var(--text-secondary);pointer-events:none">Tap "+ Video" to load a clip</p>
        </div>

        <div class="slider-row" style="margin-bottom:0">
          <span class="slider-label" id="videoTimeLabel">0.00s</span>
          <input type="range" class="mochi-slider" id="videoScrubSlider" min="0" max="100" step="0.02" value="0" />
          <span class="slider-val" id="videoDurLabel">0.0s</span>
        </div>

        <div class="video-action-grid">
          <button type="button" class="vid-card-btn primary" id="extractHdEditBtn">
            <strong>Edit HD Frame</strong>
            <span>Send frame to Flash &amp; Makeup Studio</span>
          </button>

          <button type="button" class="vid-card-btn" id="extractHdSaveBtn">
            <strong>Save HD Photo</strong>
            <span>Export 100% original video frame</span>
          </button>

          <button type="button" class="vid-card-btn" id="makeBoomerangBtn" style="grid-column:1 / -1">
            <strong>Create Boomerang Loop GIF</strong>
            <span>Captures 1.2s forward &amp; reverse live motion loop</span>
          </button>
        </div>

        <div id="gifResultBox" class="hidden" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:4px">
          <img id="gifPreviewImg" alt="Live Boomerang" style="max-height:180px;border-radius:14px;border:1px solid rgba(255,255,255,0.16)" />
          <a id="gifDownloadLink" class="save-hd-btn" style="text-decoration:none">Download Live GIF</a>
        </div>
      </div>
    `;
    document.body.appendChild(videoView);

    const vInput = document.createElement('input');
    vInput.type = 'file';
    vInput.accept = 'video/*';
    vInput.className = 'hidden';
    document.body.appendChild(vInput);

    const videoEl = videoView.querySelector('#studioVideoEl');
    const scrub = videoView.querySelector('#videoScrubSlider');
    const timeLbl = videoView.querySelector('#videoTimeLabel');
    const durLbl = videoView.querySelector('#videoDurLabel');
    const emptyHint = videoView.querySelector('#videoEmptyHint');

    videoView.querySelector('#videoBackBtn').addEventListener('click', () => {
      videoEl.pause();
      MC.switchView('homeView');
    });

    videoView.querySelector('#pickVideoFileBtn').addEventListener('click', () => {
      vInput.value = '';
      vInput.click();
    });

    vInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      videoEl.src = URL.createObjectURL(file);
      emptyHint.classList.add('hidden');
      videoEl.onloadedmetadata = () => {
        scrub.max = videoEl.duration || 10;
        durLbl.textContent = `${(videoEl.duration || 0).toFixed(1)}s`;
      };
    });

    scrub.addEventListener('input', () => {
      const t = Number(scrub.value);
      videoEl.currentTime = t;
      timeLbl.textContent = `${t.toFixed(2)}s`;
    });

    videoEl.addEventListener('timeupdate', () => {
      scrub.value = videoEl.currentTime;
      timeLbl.textContent = `${videoEl.currentTime.toFixed(2)}s`;
    });

    function captureCurrentFrameUrl(mime = 'image/png') {
      if (!videoEl.videoWidth) return null;
      const c = document.createElement('canvas');
      c.width = videoEl.videoWidth;
      c.height = videoEl.videoHeight;
      c.getContext('2d').drawImage(videoEl, 0, 0, c.width, c.height);
      return c.toDataURL(mime, 0.98);
    }

    videoView.querySelector('#extractHdEditBtn').addEventListener('click', () => {
      const url = captureCurrentFrameUrl('image/png');
      if (!url) {
        MC.showToast('Please load a video first');
        return;
      }
      videoEl.pause();
      MC.loadPhotoIntoEditor(url);
    });

    videoView.querySelector('#extractHdSaveBtn').addEventListener('click', () => {
      const url = captureCurrentFrameUrl('image/jpeg');
      if (!url) {
        MC.showToast('Please load a video first');
        return;
      }
      MC.saveToHistory(url);
      const a = document.createElement('a');
      a.download = `MochiCam_Frame_${Date.now()}.jpg`;
      a.href = url;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      MC.showToast('Saved HD Video Frame');
    });

    videoView.querySelector('#makeBoomerangBtn').addEventListener('click', async () => {
      if (!videoEl.videoWidth) {
        MC.showToast('Please load a video first');
        return;
      }
      videoEl.pause();
      MC.showToast('Creating Boomerang Loop...');

      const targetW = 320;
      const targetH = Math.max(180, Math.round((videoEl.videoHeight / videoEl.videoWidth) * targetW));
      const tmpC = document.createElement('canvas');
      tmpC.width = targetW;
      tmpC.height = targetH;
      const tmpCtx = tmpC.getContext('2d', { willReadFrequently: true });

      const startT = videoEl.currentTime;
      const dur = videoEl.duration || 2;
      const step = 0.14;
      const forwardFrames = [];

      for (let i = 0; i < 7; i++) {
        const seekT = Math.min(dur - 0.05, startT + i * step);
        await new Promise((resolve) => {
          videoEl.onseeked = () => {
            tmpCtx.drawImage(videoEl, 0, 0, targetW, targetH);
            forwardFrames.push(new Uint8ClampedArray(tmpCtx.getImageData(0, 0, targetW, targetH).data));
            resolve();
          };
          videoEl.currentTime = seekT;
        });
      }

      // Build seamless forward + reverse Boomerang sequence
      const loopFrames = [...forwardFrames, ...forwardFrames.slice(1, -1).reverse()];
      const gifBlob = encodeLoopGif(loopFrames, targetW, targetH, 9);
      const gifUrl = URL.createObjectURL(gifBlob);

      const box = videoView.querySelector('#gifResultBox');
      const img = videoView.querySelector('#gifPreviewImg');
      const dl = videoView.querySelector('#gifDownloadLink');
      box.classList.remove('hidden');
      img.src = gifUrl;
      dl.href = gifUrl;
      dl.download = `MochiCam_Boomerang_${Date.now()}.gif`;
      MC.showToast('Boomerang Loop Ready');
    });
  }

  /* ==========================================================================
     11. BOOT PART 4 AI & VIDEO FEATURES
     ========================================================================== */
  initLiquifyTouchGesture();
  initVideoStudio();
})();
