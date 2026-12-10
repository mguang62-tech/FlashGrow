(function () {
  'use strict';

  const MC = window.MochiCam;
  if (!MC) {
    console.error('MochiCam core (index.html) must load before filters.js');
    return;
  }

  /* ==========================================================================
     1. INJECT COMPACT STYLES FOR FILTERS, IPHONE ADJUST & HSL MIXER
     ========================================================================== */
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    /* Adjust Drawer Height Slightly for Thumbnails & Dials while keeping 75%+ Photo Visible */
    .compact-drawer.open {
      padding-top: 10px;
    }
    .drawer-body {
      max-height: 196px;
    }

    /* Filter Top Bar: Color Fix + Intensity Slider */
    .flt-top-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }
    .color-fix-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: rgba(255, 255, 255, 0.78);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.16s ease;
    }
    .color-fix-pill.active {
      background: rgba(255, 111, 165, 0.22);
      border-color: #ff6fa5;
      color: #ffffff;
    }
    .color-fix-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.35);
    }
    .color-fix-pill.active .color-fix-dot {
      background: #ff6fa5;
      box-shadow: 0 0 8px #ff6fa5;
    }

    /* Category Tabs Row */
    .flt-cat-row {
      display: flex;
      align-items: center;
      gap: 14px;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 2px 2px 6px;
      margin-bottom: 6px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.07);
    }
    .flt-cat-row::-webkit-scrollbar { display: none; }

    .flt-cat-tab {
      position: relative;
      flex: 0 0 auto;
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.5);
      font-size: 12.5px;
      font-weight: 600;
      padding: 4px 2px 6px;
      cursor: pointer;
      transition: color 0.15s ease;
    }
    .flt-cat-tab.active {
      color: #ffffff;
    }
    .flt-cat-tab.active::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: 0;
      transform: translateX(-50%);
      width: 16px;
      height: 2.5px;
      border-radius: 999px;
      background: #ff6fa5;
    }

    /* Live Photo Thumbnail Strip */
    .flt-thumb-strip {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 2px 2px 4px;
    }
    .flt-thumb-strip::-webkit-scrollbar { display: none; }

    .flt-card {
      flex: 0 0 auto;
      width: 58px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
    }
    .flt-thumb-box {
      position: relative;
      width: 56px;
      height: 56px;
      border-radius: 13px;
      overflow: hidden;
      background: #1a1a24;
      border: 2px solid transparent;
      transition: border-color 0.16s ease, transform 0.14s ease;
    }
    .flt-card:active .flt-thumb-box {
      transform: scale(0.94);
    }
    .flt-card.active .flt-thumb-box {
      border-color: #ff6fa5;
      box-shadow: 0 4px 14px rgba(255, 111, 165, 0.35);
    }
    .flt-thumb-box canvas,
    .flt-thumb-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .flt-badge {
      position: absolute;
      top: 3px;
      right: 3px;
      padding: 1px 4px;
      border-radius: 5px;
      background: rgba(255, 79, 139, 0.9);
      color: #fff;
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 0.2px;
    }
    .flt-name {
      font-size: 10.5px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.68);
      text-align: center;
      width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .flt-card.active .flt-name {
      color: #ff9ec4;
      font-weight: 600;
    }

    /* iPhone-Style Adjust Dials & HSL Panel */
    .adj-mode-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .adj-pills {
      display: flex;
      gap: 6px;
    }
    .adj-sub-pill {
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.7);
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .adj-sub-pill.active {
      background: rgba(255, 111, 165, 0.22);
      border-color: #ff6fa5;
      color: #ffffff;
    }
    .adj-reset-btn {
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.55);
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      padding: 4px 6px;
    }
    .adj-reset-btn:active { color: #ff6fa5; }

    .iphone-dial-strip {
      display: flex;
      align-items: center;
      gap: 10px;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 2px 2px 4px;
    }
    .iphone-dial-strip::-webkit-scrollbar { display: none; }

    .iphone-dial-item {
      flex: 0 0 auto;
      min-width: 58px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 2px;
    }
    .dial-ring {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.06);
      border: 2px solid rgba(255, 255, 255, 0.16);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-size: 11px;
      font-weight: 600;
      transition: all 0.15s ease;
    }
    .iphone-dial-item.modified .dial-ring {
      border-color: rgba(255, 214, 10, 0.75);
      color: #ffd60a;
    }
    .iphone-dial-item.active .dial-ring {
      border-color: #ff6fa5;
      background: rgba(255, 111, 165, 0.2);
      color: #ffffff;
      box-shadow: 0 0 12px rgba(255, 111, 165, 0.35);
    }
    .dial-ring svg {
      width: 18px;
      height: 18px;
    }
    .dial-name {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.65);
      white-space: nowrap;
    }
    .iphone-dial-item.active .dial-name {
      color: #ff9ec4;
      font-weight: 600;
    }

    /* 8-Color HSL Dots */
    .hsl-color-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 8px;
      padding: 2px 4px;
    }
    .hsl-dot-btn {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 2px solid transparent;
      padding: 2px;
      background: transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .hsl-dot-btn.active {
      border-color: #ffffff;
      transform: scale(1.12);
    }
    .hsl-dot-fill {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      display: block;
    }
    .hsl-sliders-compact {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .hsl-sliders-compact .slider-row {
      margin-bottom: 0;
    }

    /* Batch HD View UI */
    .batch-workspace {
      flex: 1;
      width: 100%;
      max-width: 520px;
      margin: 0 auto;
      padding: 16px 16px calc(96px + env(safe-area-inset-bottom));
      display: flex;
      flex-direction: column;
      gap: 14px;
      overflow-y: auto;
    }
    .batch-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    .batch-thumb {
      aspect-ratio: 3 / 4;
      border-radius: 14px;
      overflow: hidden;
      background: #161620;
      border: 1px solid rgba(255, 255, 255, 0.12);
    }
    .batch-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  `;
  document.head.appendChild(styleEl);

  /* ==========================================================================
     2. FILTER DEFINITIONS (Flash 1 & 2, iPhone, K-Beauty, Basic, Film, Vintage, B&W)
     ========================================================================== */
  const FILTER_CATEGORIES = [
    { id: 'flash', label: 'Flash' },
    { id: 'iphone', label: 'iPhone' },
    { id: 'kbeauty', label: 'K-Beauty' },
    { id: 'basic', label: 'Basic' },
    { id: 'film', label: 'Film' },
    { id: 'vintage', label: 'Vintage' },
    { id: 'bw', label: 'B&W' }
  ];

  const FILTERS = [
    // --- FLASH CATEGORY (Flash 1 & Flash 2 + 6 Flash Styles) ---
    { id: 'none', cat: 'flash', name: 'Original' },
    { id: 'flash1', cat: 'flash', name: 'Flash 1', badge: 'HD', flashType: 'flash1' },
    { id: 'flash2', cat: 'flash', name: 'Flash 2', badge: 'PRO', flashType: 'flash2' },
    { id: 'snow_flash', cat: 'flash', name: 'Snow Flash', flashType: 'snow', temp: -12, tint: 6, lift: 0.22, contrast: 1.07 },
    { id: 'flash_g12', cat: 'flash', name: 'Flash G12', flashType: 'g12', temp: 6, tint: 4, lift: 0.20, contrast: 1.11, sat: 1.06 },
    { id: 'hard_flash', cat: 'flash', name: 'Hard Flash', flashType: 'hard', temp: -4, lift: 0.26, contrast: 1.16, vignette: 0.22 },
    { id: 'soft_peach', cat: 'flash', name: 'Soft Peach', flashType: 'peach', temp: 14, tint: 12, lift: 0.21, contrast: 1.04 },
    { id: 'ccd_flash', cat: 'flash', name: 'CCD Flash', flashType: 'ccd', temp: -16, tint: -6, lift: 0.19, contrast: 1.09, sat: 1.08 },
    { id: 'cream_flash', cat: 'flash', name: 'Cream Flash', flashType: 'cream', temp: 10, tint: 5, lift: 0.23, contrast: 0.98, fade: 0.04 },

    // --- IPHONE FILTERS & PHOTOGRAPHIC STYLES ---
    { id: 'ip_vivid', cat: 'iphone', name: 'Vivid', sat: 1.24, contrast: 1.12, lift: 0.05 },
    { id: 'ip_vivid_warm', cat: 'iphone', name: 'Vivid Warm', sat: 1.22, contrast: 1.10, temp: 18, lift: 0.05 },
    { id: 'ip_vivid_cool', cat: 'iphone', name: 'Vivid Cool', sat: 1.20, contrast: 1.11, temp: -18, lift: 0.05 },
    { id: 'ip_dramatic', cat: 'iphone', name: 'Dramatic', contrast: 1.26, sat: 0.88, shadows: -0.14, highlights: -0.08 },
    { id: 'ip_dramatic_warm', cat: 'iphone', name: 'Dramatic Warm', contrast: 1.24, sat: 0.90, temp: 16, shadows: -0.12 },
    { id: 'ip_dramatic_cool', cat: 'iphone', name: 'Dramatic Cool', contrast: 1.24, sat: 0.88, temp: -16, shadows: -0.12 },
    { id: 'ip_mono', cat: 'iphone', name: 'Mono', bw: true, contrast: 1.06 },
    { id: 'ip_silvertone', cat: 'iphone', name: 'Silvertone', bw: true, contrast: 1.16, highlights: 0.08, shadows: -0.06 },
    { id: 'ip_noir', cat: 'iphone', name: 'Noir', bw: true, contrast: 1.34, shadows: -0.18 },
    { id: 'ip_rich_contrast', cat: 'iphone', name: 'Rich Contrast', contrast: 1.18, shadows: -0.10, sat: 1.08 },
    { id: 'ip_vibrant', cat: 'iphone', name: 'Vibrant', sat: 1.18, vibrance: 0.22, lift: 0.04 },
    { id: 'ip_warm_style', cat: 'iphone', name: 'Warm Style', temp: 20, tint: 4, sat: 1.06 },
    { id: 'ip_cool_style', cat: 'iphone', name: 'Cool Style', temp: -20, tint: -2, sat: 1.04 },

    // --- K-BEAUTY & POPULAR AESTHETIC FILTERS ---
    { id: 'kb_mochi', cat: 'kbeauty', name: 'Mochi Skin', lift: 0.16, temp: 5, tint: 10, sat: 0.96, contrast: 1.02 },
    { id: 'kb_peach', cat: 'kbeauty', name: 'Peach Soda', temp: 16, tint: 14, sat: 1.12, lift: 0.09 },
    { id: 'kb_seoul', cat: 'kbeauty', name: 'Seoul Milk', temp: -6, tint: 4, lift: 0.15, sat: 0.90, fade: 0.05 },
    { id: 'kb_rosetea', cat: 'kbeauty', name: 'Rose Tea', temp: 8, tint: 18, sat: 1.05, contrast: 1.04 },
    { id: 'kb_tokyo', cat: 'kbeauty', name: 'Tokyo Air', temp: -16, tint: -4, lift: 0.11, sat: 0.95, highlights: 0.06 },
    { id: 'kb_honey', cat: 'kbeauty', name: 'Honey Dew', temp: 22, tint: 6, lift: 0.08, sat: 1.10 },
    { id: 'kb_sakura', cat: 'kbeauty', name: 'Sakura', temp: 4, tint: 22, lift: 0.12, sat: 1.04 },
    { id: 'kb_clear', cat: 'kbeauty', name: 'Clear Ice', temp: -14, lift: 0.12, contrast: 1.08, sat: 1.06 },

    // --- BASIC ---
    { id: 'bs_natural', cat: 'basic', name: 'Natural', contrast: 1.05, sat: 1.06, lift: 0.04 },
    { id: 'bs_bright', cat: 'basic', name: 'Brighten', lift: 0.15, contrast: 1.03 },
    { id: 'bs_warmth', cat: 'basic', name: 'Warmth', temp: 18, sat: 1.06 },
    { id: 'bs_breeze', cat: 'basic', name: 'Cool Breeze', temp: -16, sat: 1.04 },
    { id: 'bs_clear', cat: 'basic', name: 'Clear HD', contrast: 1.14, sat: 1.10, sharp: 0.22 },
    { id: 'bs_fade', cat: 'basic', name: 'Soft Fade', fade: 0.09, contrast: 0.94, sat: 0.92 },

    // --- FILM ---
    { id: 'fm_portra', cat: 'film', name: 'Portra 400', temp: 12, tint: 6, fade: 0.05, sat: 1.05, contrast: 1.04 },
    { id: 'fm_fuji400', cat: 'film', name: 'Fuji 400H', temp: -6, tint: -8, fade: 0.04, sat: 1.08, lift: 0.06 },
    { id: 'fm_cinestill', cat: 'film', name: 'Cine 800T', temp: -20, tint: 8, contrast: 1.14, sat: 1.12 },
    { id: 'fm_gold200', cat: 'film', name: 'Gold 200', temp: 22, tint: 4, contrast: 1.08, sat: 1.14 },
    { id: 'fm_agfa', cat: 'film', name: 'Agfa Vista', temp: 8, tint: 10, contrast: 1.12, sat: 1.15 },
    { id: 'fm_superia', cat: 'film', name: 'Superia', temp: -4, tint: -6, contrast: 1.09, sat: 1.10 },

    // --- VINTAGE ---
    { id: 'vt_1998', cat: 'vintage', name: '1998 Retro', temp: 16, fade: 0.08, contrast: 0.96, sat: 0.88, vignette: 0.18 },
    { id: 'vt_polaroid', cat: 'vintage', name: 'Polaroid', temp: 10, tint: -6, fade: 0.09, lift: 0.06, sat: 0.90 },
    { id: 'vt_sepia', cat: 'vintage', name: 'Sepia Cream', sepia: 0.48, temp: 14, fade: 0.05 },
    { id: 'vt_memo', cat: 'vintage', name: 'Faded Memo', fade: 0.12, contrast: 0.90, sat: 0.82 },
    { id: 'vt_vhs', cat: 'vintage', name: 'Warm VHS', temp: 18, tint: 10, fade: 0.07, contrast: 1.05, vignette: 0.24 },
    { id: 'vt_amber', cat: 'vintage', name: 'Amber Dusk', temp: 26, tint: 8, shadows: -0.08, vignette: 0.20 },

    // --- B&W ---
    { id: 'bw_leica', cat: 'bw', name: 'Leica Mono', bw: true, contrast: 1.24, shadows: -0.08 },
    { id: 'bw_ilford', cat: 'bw', name: 'Ilford HP5', bw: true, contrast: 1.14, fade: 0.05 },
    { id: 'bw_matte', cat: 'bw', name: 'Soft Matte', bw: true, contrast: 0.96, fade: 0.10 },
    { id: 'bw_hc', cat: 'bw', name: 'High Contrast', bw: true, contrast: 1.38, shadows: -0.16 }
  ];

  /* ==========================================================================
     3. IPHONE ADJUST PARAMETERS & 8-COLOR HSL DEFINITIONS
     ========================================================================== */
  const ADJUST_PARAMS = [
    { key: 'exposure', label: 'Exposure', min: -100, max: 100, def: 0 },
    { key: 'brilliance', label: 'Brilliance', min: -100, max: 100, def: 0 },
    { key: 'highlights', label: 'Highlights', min: -100, max: 100, def: 0 },
    { key: 'shadows', label: 'Shadows', min: -100, max: 100, def: 0 },
    { key: 'contrast', label: 'Contrast', min: -100, max: 100, def: 0 },
    { key: 'brightness', label: 'Brightness', min: -100, max: 100, def: 0 },
    { key: 'blackPoint', label: 'Black Point', min: -100, max: 100, def: 0 },
    { key: 'saturation', label: 'Saturation', min: -100, max: 100, def: 0 },
    { key: 'vibrance', label: 'Vibrance', min: -100, max: 100, def: 0 },
    { key: 'warmth', label: 'Warmth', min: -100, max: 100, def: 0 },
    { key: 'tint', label: 'Tint', min: -100, max: 100, def: 0 },
    { key: 'sharpness', label: 'Sharpness', min: 0, max: 100, def: 0 },
    { key: 'definition', label: 'Definition', min: 0, max: 100, def: 0 },
    { key: 'vignette', label: 'Vignette', min: -100, max: 100, def: 0 }
  ];

  const HSL_COLORS = [
    { id: 'red', name: 'Red', hex: '#ff3b5c', center: 0 },
    { id: 'orange', name: 'Orange (Skin)', hex: '#ff8c3b', center: 30 },
    { id: 'yellow', name: 'Yellow', hex: '#ffd43b', center: 60 },
    { id: 'green', name: 'Green', hex: '#38d973', center: 120 },
    { id: 'aqua', name: 'Aqua', hex: '#3bc9db', center: 180 },
    { id: 'blue', name: 'Blue', hex: '#4dabf7', center: 225 },
    { id: 'purple', name: 'Purple', hex: '#9775fa', center: 275 },
    { id: 'magenta', name: 'Magenta', hex: '#f06595', center: 325 }
  ];

  /* ==========================================================================
     4. MODULE STATE
     ========================================================================== */
  const fState = {
    category: 'flash',
    filterId: 'flash1',
    filterIntensity: 80,
    colorFix: true,
    adjustSubTab: 'dials', // 'dials' | 'hsl'
    activeAdjustKey: 'exposure',
    activeHslColor: 'orange',
    adjust: {},
    hsl: {},
    thumbCacheSrc: null,
    thumbUrls: {}
  };

  function resetAllAdjustments() {
    ADJUST_PARAMS.forEach((p) => {
      fState.adjust[p.key] = p.def;
    });
    HSL_COLORS.forEach((c) => {
      fState.hsl[c.id] = { h: 0, s: 0, l: 0 };
    });
  }
  resetAllAdjustments();

  /* ==========================================================================
     5. COLOR SPACE HELPERS & PIXEL PROCESSING ENGINE
     ========================================================================== */
  function rgbToHsl(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) * 0.5;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h *= 60;
    }
    return [h, s, l];
  }

  function hue2rgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }

  function hslToRgb(h, s, l) {
    if (s === 0) return [l, l, l];
    const hNorm = (((h % 360) + 360) % 360) / 360;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [
      hue2rgb(p, q, hNorm + 1 / 3),
      hue2rgb(p, q, hNorm),
      hue2rgb(p, q, hNorm - 1 / 3)
    ];
  }

  function hueWeight(h, center) {
    let diff = Math.abs(h - center);
    if (diff > 180) diff = 360 - diff;
    if (diff >= 42) return 0;
    const x = 1 - diff / 42;
    return x * x * (3 - 2 * x);
  }

  function hasActiveHsl() {
    for (const c of HSL_COLORS) {
      const v = fState.hsl[c.id];
      if (v && (v.h !== 0 || v.s !== 0 || v.l !== 0)) return true;
    }
    return false;
  }

  function applySharpenAndDefinition(imageData, sharpAmt, defAmt) {
    const k = sharpAmt * 0.35 + defAmt * 0.22;
    if (k <= 0.005) return;
    const w = imageData.width;
    const h = imageData.height;
    const src = new Uint8ClampedArray(imageData.data);
    const dst = imageData.data;

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4;
        for (let c = 0; c < 3; c++) {
          const val =
            src[i + c] * (1 + 4 * k) -
            (src[i - 4 + c] + src[i + 4 + c] + src[i - w * 4 + c] + src[i + w * 4 + c]) * k;
          dst[i + c] = val < 0 ? 0 : val > 255 ? 255 : val;
        }
      }
    }
  }

  function processImageData(imageData, options = {}) {
    const d = imageData.data;
    const w = imageData.width;
    const h = imageData.height;
    const cx = w * 0.5;
    const cy = h * 0.44;
    const maxDist = Math.hypot(cx, cy) || 1;

    const filterObj = options.overrideFilter || FILTERS.find((f) => f.id === fState.filterId) || FILTERS[0];
    const fAmt = (options.overrideIntensity !== undefined ? options.overrideIntensity : fState.filterIntensity) / 100;
    const useColorFix = options.skipColorFix ? false : fState.colorFix;

    const adj = options.skipAdjust ? {} : fState.adjust;
    const exp = (adj.exposure || 0) / 100;
    const bril = (adj.brilliance || 0) / 100;
    const high = (adj.highlights || 0) / 100;
    const shad = (adj.shadows || 0) / 100;
    const cont = (adj.contrast || 0) / 100;
    const bright = (adj.brightness || 0) / 100;
    const blackPt = (adj.blackPoint || 0) / 100;
    const satAdj = (adj.saturation || 0) / 100;
    const vibAdj = (adj.vibrance || 0) / 100;
    const warmAdj = (adj.warmth || 0) / 100;
    const tintAdj = (adj.tint || 0) / 100;
    const vigAdj = (adj.vignette || 0) / 100;
    const useHsl = !options.skipAdjust && hasActiveHsl();

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        let r = d[i] / 255;
        let g = d[i + 1] / 255;
        let b = d[i + 2] / 255;

        // 1. Smart Color Fix (Auto white-balance & dynamic clarity)
        if (useColorFix) {
          const lum0 = 0.299 * r + 0.587 * g + 0.114 * b;
          const midLift = Math.sin(lum0 * Math.PI) * 0.045;
          r = (r - 0.5) * 1.05 + 0.5 + midLift;
          g = (g - 0.5) * 1.05 + 0.5 + midLift;
          b = (b - 0.5) * 1.05 + 0.5 + midLift * 0.96;
        }

        // 2. Active Filter Effect (Blended by fAmt)
        if (filterObj.id !== 'none' && fAmt > 0) {
          let fr = r;
          let fg = g;
          let fb = b;
          const lum = 0.299 * fr + 0.587 * fg + 0.114 * fb;
          const shadowGuard = Math.min(1, Math.max(0, (lum - 0.07) / 0.34));
          const highlightRoll = 1 - Math.pow(Math.min(1, lum), 2.3) * 0.52;
          const distRatio = Math.hypot(x - cx, y - cy) / maxDist;

          // Flash Family Engines
          if (filterObj.flashType === 'flash1') {
            const lift = 0.25 * shadowGuard * highlightRoll;
            fr = (fr + lift * 1.04 - 0.5) * 1.06 + 0.5;
            fg = (fg + lift * 0.99 - 0.5) * 1.06 + 0.5;
            fb = (fb + lift * 0.97 - 0.5) * 1.06 + 0.5;
          } else if (filterObj.flashType === 'flash2') {
            // Flash 2 (Pro): Direct center flash spotlight + darker ambient background
            const centerSpot = Math.max(0, 1 - distRatio * 1.22);
            const vignette = Math.max(0, distRatio - 0.30) * 1.22;
            const centerLift = 0.32 * centerSpot * shadowGuard * highlightRoll;
            const bgDim = 1 - 0.38 * vignette;
            fr = ((fr + centerLift * 1.05) * bgDim - 0.5) * 1.08 + 0.5;
            fg = ((fg + centerLift * 1.0) * bgDim - 0.5) * 1.08 + 0.5;
            fb = ((fb + centerLift * 0.98) * bgDim - 0.5) * 1.08 + 0.5;
          } else if (filterObj.flashType) {
            const lift = (filterObj.lift || 0.2) * shadowGuard * highlightRoll;
            fr += lift;
            fg += lift;
            fb += lift;
          } else if (filterObj.lift) {
            const lift = filterObj.lift * (1 - lum * 0.65);
            fr += lift;
            fg += lift;
            fb += lift;
          }

          // Temperature & Tint
          if (filterObj.temp) {
            const tShift = filterObj.temp * 0.0022;
            fr += tShift;
            fb -= tShift;
          }
          if (filterObj.tint) {
            const tintShift = filterObj.tint * 0.0018;
            fr += tintShift * 0.5;
            fg -= tintShift;
            fb += tintShift * 0.5;
          }

          // Highlights & Shadows inside Filter
          if (filterObj.highlights) {
            const hMask = Math.max(0, (lum - 0.5) * 2);
            const delta = filterObj.highlights * hMask;
            fr += delta; fg += delta; fb += delta;
          }
          if (filterObj.shadows) {
            const sMask = Math.max(0, (0.5 - lum) * 2);
            const delta = filterObj.shadows * sMask;
            fr += delta; fg += delta; fb += delta;
          }

          // Contrast & Fade
          if (filterObj.contrast) {
            fr = (fr - 0.5) * filterObj.contrast + 0.5;
            fg = (fg - 0.5) * filterObj.contrast + 0.5;
            fb = (fb - 0.5) * filterObj.contrast + 0.5;
          }
          if (filterObj.fade) {
            fr = fr * (1 - filterObj.fade) + filterObj.fade * 0.95;
            fg = fg * (1 - filterObj.fade) + filterObj.fade * 0.94;
            fb = fb * (1 - filterObj.fade) + filterObj.fade * 0.96;
          }

          // Saturation / Vibrance / Sepia / B&W
          if (filterObj.bw) {
            const gray = 0.299 * fr + 0.587 * fg + 0.114 * fb;
            fr = fg = fb = gray;
          } else {
            if (filterObj.sepia) {
              const sr = fr * 0.393 + fg * 0.769 + fb * 0.189;
              const sg = fr * 0.349 + fg * 0.686 + fb * 0.168;
              const sb = fr * 0.272 + fg * 0.534 + fb * 0.131;
              fr = fr * (1 - filterObj.sepia) + sr * filterObj.sepia;
              fg = fg * (1 - filterObj.sepia) + sg * filterObj.sepia;
              fb = fb * (1 - filterObj.sepia) + sb * filterObj.sepia;
            }
            if (filterObj.sat && filterObj.sat !== 1) {
              const gray = 0.299 * fr + 0.587 * fg + 0.114 * fb;
              fr = gray + (fr - gray) * filterObj.sat;
              fg = gray + (fg - gray) * filterObj.sat;
              fb = gray + (fb - gray) * filterObj.sat;
            }
            if (filterObj.vibrance) {
              const maxC = Math.max(fr, fg, fb);
              const minC = Math.min(fr, fg, fb);
              const curSat = maxC - minC;
              const vBoost = 1 + filterObj.vibrance * (1 - curSat);
              const gray = 0.299 * fr + 0.587 * fg + 0.114 * fb;
              fr = gray + (fr - gray) * vBoost;
              fg = gray + (fg - gray) * vBoost;
              fb = gray + (fb - gray) * vBoost;
            }
          }

          if (filterObj.vignette) {
            const vMask = Math.max(0, distRatio - 0.35) * 1.25;
            const vMul = 1 - filterObj.vignette * vMask;
            fr *= vMul; fg *= vMul; fb *= vMul;
          }

          r = r + (fr - r) * fAmt;
          g = g + (fg - g) * fAmt;
          b = b + (fb - b) * fAmt;
        }

        // 3. iPhone-Style Adjust Parameters
        if (!options.skipAdjust) {
          if (exp !== 0) {
            const expMul = Math.pow(2, exp * 0.85);
            r *= expMul; g *= expMul; b *= expMul;
          }
          if (bright !== 0) {
            const bShift = bright * 0.24;
            r += bShift; g += bShift; b += bShift;
          }
          const lumA = 0.299 * r + 0.587 * g + 0.114 * b;
          if (bril !== 0) {
            const midCurve = Math.sin(Math.min(1, Math.max(0, lumA)) * Math.PI);
            const brilDelta = bril * 0.28 * midCurve;
            r += brilDelta; g += brilDelta; b += brilDelta;
          }
          if (high !== 0) {
            const hWeight = Math.pow(Math.min(1, Math.max(0, lumA)), 1.6);
            const hDelta = high * 0.30 * hWeight;
            r += hDelta; g += hDelta; b += hDelta;
          }
          if (shad !== 0) {
            const sWeight = Math.pow(1 - Math.min(1, Math.max(0, lumA)), 1.8);
            const sDelta = shad * 0.30 * sWeight;
            r += sDelta; g += sDelta; b += sDelta;
          }
          if (blackPt !== 0) {
            const bp = blackPt * 0.16;
            r = (r - bp) / Math.max(0.2, 1 - bp);
            g = (g - bp) / Math.max(0.2, 1 - bp);
            b = (b - bp) / Math.max(0.2, 1 - bp);
          }
          if (cont !== 0) {
            const cFactor = 1 + cont * 0.55;
            r = (r - 0.5) * cFactor + 0.5;
            g = (g - 0.5) * cFactor + 0.5;
            b = (b - 0.5) * cFactor + 0.5;
          }
          if (warmAdj !== 0) {
            r += warmAdj * 0.12;
            b -= warmAdj * 0.12;
          }
          if (tintAdj !== 0) {
            r += tintAdj * 0.06;
            g -= tintAdj * 0.10;
            b += tintAdj * 0.06;
          }
          if (satAdj !== 0 || vibAdj !== 0) {
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const curS = maxC - minC;
            const mult = (1 + satAdj) * (1 + vibAdj * (1 - curS));
            r = gray + (r - gray) * mult;
            g = gray + (g - gray) * mult;
            b = gray + (b - gray) * mult;
          }
          if (vigAdj !== 0) {
            const vDist = Math.max(0, Math.hypot(x - cx, y - cy) / maxDist - 0.32) * 1.3;
            const vFactor = 1 - vigAdj * 0.55 * vDist;
            r *= vFactor; g *= vFactor; b *= vFactor;
          }
        }

        // 4. Full 8-Color HSL Color Mixer
        if (useHsl) {
          const cr = Math.min(1, Math.max(0, r));
          const cg = Math.min(1, Math.max(0, g));
          const cb = Math.min(1, Math.max(0, b));
          let [hue, sat, lum] = rgbToHsl(cr, cg, cb);
          if (sat > 0.03) {
            let dH = 0;
            let dS = 0;
            let dL = 0;
            for (const cObj of HSL_COLORS) {
              const adjC = fState.hsl[cObj.id];
              if (!adjC || (adjC.h === 0 && adjC.s === 0 && adjC.l === 0)) continue;
              const wt = hueWeight(hue, cObj.center);
              if (wt > 0) {
                dH += (adjC.h / 100) * 32 * wt;
                dS += (adjC.s / 100) * 0.65 * wt;
                dL += (adjC.l / 100) * 0.35 * wt;
              }
            }
            if (dH !== 0 || dS !== 0 || dL !== 0) {
              hue = (hue + dH + 360) % 360;
              sat = Math.min(1, Math.max(0, sat * (1 + dS)));
              lum = Math.min(1, Math.max(0, lum + dL * lum * (1 - lum * 0.45) * 2));
              [r, g, b] = hslToRgb(hue, sat, lum);
            }
          }
        }

        d[i] = r < 0 ? 0 : r > 1 ? 255 : r * 255;
        d[i + 1] = g < 0 ? 0 : g > 1 ? 255 : g * 255;
        d[i + 2] = b < 0 ? 0 : b > 1 ? 255 : b * 255;
      }
    }

    // 5. Sharpness, Definition & Export Micro-Sharpen
    const userSharp = (adj.sharpness || 0) / 100;
    const userDef = (adj.definition || 0) / 100;
    const exportBoost = options.isExport ? 0.38 : 0;
    applySharpenAndDefinition(imageData, Math.max(userSharp, exportBoost), userDef);
  }

  /* ==========================================================================
     6. REGISTER RENDER PIPELINE INTO MOCHICAM CORE
     ========================================================================== */
  MC.registerRenderPipeline(function (tCtx, w, h, meta) {
    const imgData = tCtx.getImageData(0, 0, w, h);
    processImageData(imgData, { isExport: !!(meta && meta.isExport) });
    tCtx.putImageData(imgData, 0, 0);
  });

  /* ==========================================================================
     7. LIVE PHOTO THUMBNAIL GENERATOR (Uses User's Actual Photo)
     ========================================================================== */
  function buildLiveThumbnailsForCategory(catId, containerEl) {
    const srcImg = MC.state.sourceImage;
    if (!srcImg) return;

    if (fState.thumbCacheSrc !== srcImg.src) {
      fState.thumbCacheSrc = srcImg.src;
      fState.thumbUrls = {};
    }

    const baseCanvas = document.createElement('canvas');
    const size = 112;
    baseCanvas.width = size;
    baseCanvas.height = size;
    const bCtx = baseCanvas.getContext('2d', { willReadFrequently: true });

    // Center square crop of user photo for crisp thumbnail preview
    const sw = srcImg.naturalWidth;
    const sh = srcImg.naturalHeight;
    const side = Math.min(sw, sh);
    const sx = (sw - side) * 0.5;
    const sy = (sh - side) * 0.35;
    bCtx.drawImage(srcImg, sx, sy, side, side, 0, 0, size, size);
    const baseData = bCtx.getImageData(0, 0, size, size);

    const list = FILTERS.filter((f) => f.cat === catId);
    containerEl.innerHTML = list.map((f) => `
      <button type="button" class="flt-card ${fState.filterId === f.id ? 'active' : ''}" data-filter-id="${f.id}">
        <div class="flt-thumb-box">
          <img id="thumb_img_${f.id}" alt="${f.name}" />
          ${f.badge ? `<span class="flt-badge">${f.badge}</span>` : ''}
        </div>
        <span class="flt-name">${f.name}</span>
      </button>
    `).join('');

    list.forEach((f) => {
      const imgTag = containerEl.querySelector(`#thumb_img_${f.id}`);
      if (!imgTag) return;
      if (fState.thumbUrls[f.id]) {
        imgTag.src = fState.thumbUrls[f.id];
      } else {
        const clone = new ImageData(new Uint8ClampedArray(baseData.data), size, size);
        processImageData(clone, {
          overrideFilter: f,
          overrideIntensity: 85,
          skipAdjust: true,
          skipColorFix: true
        });
        bCtx.putImageData(clone, 0, 0);
        const url = baseCanvas.toDataURL('image/jpeg', 0.82);
        fState.thumbUrls[f.id] = url;
        imgTag.src = url;
      }
    });

    containerEl.querySelectorAll('.flt-card').forEach((card) => {
      card.addEventListener('click', () => {
        fState.filterId = card.getAttribute('data-filter-id');
        containerEl.querySelectorAll('.flt-card').forEach((c) => c.classList.remove('active'));
        card.classList.add('active');
        MC.renderEditor();
      });
    });
  }

  /* ==========================================================================
     8. REGISTER 'FILTERS' TOOL (Category Tabs + Color Fix + Live Thumbnails)
     ========================================================================== */
  MC.registerTool('filters', {
    title: MC.t('dock_filters'),
    mount(container) {
      const activeObj = FILTERS.find((f) => f.id === fState.filterId);
      if (activeObj) fState.category = activeObj.cat;

      container.innerHTML = `
        <div class="flt-top-bar">
          <button type="button" class="color-fix-pill ${fState.colorFix ? 'active' : ''}" id="colorFixToggle">
            <span class="color-fix-dot"></span>
            <span>Color Fix</span>
          </button>
          <input type="range" class="mochi-slider" id="fltIntensitySlider" min="0" max="100" value="${fState.filterIntensity}" />
          <span class="slider-val" id="fltIntensityVal">${fState.filterIntensity}%</span>
        </div>

        <div class="flt-cat-row" id="fltCatRow">
          ${FILTER_CATEGORIES.map((c) => `
            <button type="button" class="flt-cat-tab ${fState.category === c.id ? 'active' : ''}" data-cat="${c.id}">
              ${c.label}
            </button>
          `).join('')}
        </div>

        <div class="flt-thumb-strip" id="fltThumbStrip"></div>
      `;

      const colorFixBtn = container.querySelector('#colorFixToggle');
      const slider = container.querySelector('#fltIntensitySlider');
      const valEl = container.querySelector('#fltIntensityVal');
      const stripEl = container.querySelector('#fltThumbStrip');

      colorFixBtn.addEventListener('click', () => {
        fState.colorFix = !fState.colorFix;
        colorFixBtn.classList.toggle('active', fState.colorFix);
        MC.renderEditor();
      });

      slider.addEventListener('input', () => {
        fState.filterIntensity = Number(slider.value);
        valEl.textContent = `${fState.filterIntensity}%`;
        MC.renderEditor();
      });

      container.querySelectorAll('.flt-cat-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          fState.category = tab.getAttribute('data-cat');
          container.querySelectorAll('.flt-cat-tab').forEach((t) => t.classList.remove('active'));
          tab.classList.add('active');
          buildLiveThumbnailsForCategory(fState.category, stripEl);
        });
      });

      buildLiveThumbnailsForCategory(fState.category, stripEl);
    }
  });

  /* ==========================================================================
     9. REGISTER 'ADJUST' TOOL (iPhone Circular Dials + 8-Color HSL Mixer)
     ========================================================================== */
  MC.registerTool('adjust', {
    title: MC.t('dock_adjust'),
    mount(container) {
      function renderAdjustBody() {
        const isHsl = fState.adjustSubTab === 'hsl';
        const curParam = ADJUST_PARAMS.find((p) => p.key === fState.activeAdjustKey) || ADJUST_PARAMS[0];
        const curVal = fState.adjust[curParam.key] || 0;
        const curHsl = fState.hsl[fState.activeHslColor] || { h: 0, s: 0, l: 0 };

        container.innerHTML = `
          <div class="adj-mode-bar">
            <div class="adj-pills">
              <button type="button" class="adj-sub-pill ${!isHsl ? 'active' : ''}" data-subtab="dials">iPhone Adjust</button>
              <button type="button" class="adj-sub-pill ${isHsl ? 'active' : ''}" data-subtab="hsl">HSL Colors (8)</button>
            </div>
            <button type="button" class="adj-reset-btn" id="adjResetAllBtn">Reset</button>
          </div>

          ${!isHsl ? `
            <div class="slider-row">
              <span class="slider-label" id="adjCurLabel">${curParam.label}</span>
              <input type="range" class="mochi-slider" id="adjParamSlider" min="${curParam.min}" max="${curParam.max}" value="${curVal}" />
              <span class="slider-val" id="adjCurVal">${curVal > 0 ? '+' + curVal : curVal}</span>
            </div>
            <div class="iphone-dial-strip" id="iphoneDialStrip">
              ${ADJUST_PARAMS.map((p) => {
                const v = fState.adjust[p.key] || 0;
                const isActive = p.key === fState.activeAdjustKey;
                const isMod = v !== 0;
                return `
                  <button type="button" class="iphone-dial-item ${isActive ? 'active' : ''} ${isMod ? 'modified' : ''}" data-adj-key="${p.key}">
                    <div class="dial-ring">${v !== 0 ? (v > 0 ? '+' + v : v) : '0'}</div>
                    <span class="dial-name">${p.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="hsl-color-row">
              ${HSL_COLORS.map((c) => `
                <button type="button" class="hsl-dot-btn ${fState.activeHslColor === c.id ? 'active' : ''}" data-hsl-id="${c.id}" title="${c.name}">
                  <span class="hsl-dot-fill" style="background:${c.hex}"></span>
                </button>
              `).join('')}
            </div>
            <div class="hsl-sliders-compact">
              <div class="slider-row">
                <span class="slider-label">Hue</span>
                <input type="range" class="mochi-slider" data-hsl-axis="h" min="-100" max="100" value="${curHsl.h}" />
                <span class="slider-val" id="hslValH">${curHsl.h}</span>
              </div>
              <div class="slider-row">
                <span class="slider-label">Saturation</span>
                <input type="range" class="mochi-slider" data-hsl-axis="s" min="-100" max="100" value="${curHsl.s}" />
                <span class="slider-val" id="hslValS">${curHsl.s}</span>
              </div>
              <div class="slider-row">
                <span class="slider-label">Luminance</span>
                <input type="range" class="mochi-slider" data-hsl-axis="l" min="-100" max="100" value="${curHsl.l}" />
                <span class="slider-val" id="hslValL">${curHsl.l}</span>
              </div>
            </div>
          `}
        `;

        // Sub-tab switch
        container.querySelectorAll('[data-subtab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            fState.adjustSubTab = btn.getAttribute('data-subtab');
            renderAdjustBody();
          });
        });

        // Reset button
        container.querySelector('#adjResetAllBtn').addEventListener('click', () => {
          resetAllAdjustments();
          MC.renderEditor();
          renderAdjustBody();
          MC.showToast('Adjust & HSL Reset');
        });

        if (!isHsl) {
          const slider = container.querySelector('#adjParamSlider');
          const valBadge = container.querySelector('#adjCurVal');
          slider.addEventListener('input', () => {
            const v = Number(slider.value);
            fState.adjust[fState.activeAdjustKey] = v;
            valBadge.textContent = v > 0 ? `+${v}` : `${v}`;
            const activeRing = container.querySelector(`.iphone-dial-item[data-adj-key="${fState.activeAdjustKey}"] .dial-ring`);
            const activeItem = container.querySelector(`.iphone-dial-item[data-adj-key="${fState.activeAdjustKey}"]`);
            if (activeRing) activeRing.textContent = v !== 0 ? (v > 0 ? `+${v}` : `${v}`) : '0';
            if (activeItem) activeItem.classList.toggle('modified', v !== 0);
            MC.renderEditor();
          });

          container.querySelectorAll('[data-adj-key]').forEach((item) => {
            item.addEventListener('click', () => {
              fState.activeAdjustKey = item.getAttribute('data-adj-key');
              renderAdjustBody();
            });
          });
        } else {
          container.querySelectorAll('[data-hsl-id]').forEach((dot) => {
            dot.addEventListener('click', () => {
              fState.activeHslColor = dot.getAttribute('data-hsl-id');
              renderAdjustBody();
            });
          });

          container.querySelectorAll('[data-hsl-axis]').forEach((sl) => {
            sl.addEventListener('input', () => {
              const axis = sl.getAttribute('data-hsl-axis');
              const val = Number(sl.value);
              fState.hsl[fState.activeHslColor][axis] = val;
              const labelMap = { h: '#hslValH', s: '#hslValS', l: '#hslValL' };
              const out = container.querySelector(labelMap[axis]);
              if (out) out.textContent = `${val}`;
              MC.renderEditor();
            });
          });
        }
      }

      renderAdjustBody();
    }
  });

  /* ==========================================================================
     10. BATCH HD FILTER WORKSPACE (#batchMount)
     ========================================================================== */
  function initBatchWorkspace() {
    const mountEl = document.getElementById('batchMount');
    const batchInput = document.getElementById('batchFileInput');
    if (!mountEl || !batchInput) return;

    let batchFiles = [];
    let selectedBatchFilter = 'flash1';

    mountEl.className = 'batch-workspace';
    mountEl.innerHTML = `
      <div class="hero-card" id="pickBatchPhotosBtn" style="padding:16px 18px">
        <div class="hero-card-info">
          <h2 style="font-size:17px">Select Multiple Photos</h2>
          <p id="batchCountText">Apply Flash 1, Flash 2 or iPhone Filters in HD</p>
        </div>
        <div class="hero-action-orb" style="width:44px;height:44px">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </div>
      </div>

      <div class="chip-row" id="batchFilterChips">
        ${['flash1', 'flash2', 'snow_flash', 'ip_vivid', 'kb_mochi', 'kb_peach', 'fm_portra'].map((fid) => {
          const fo = FILTERS.find((x) => x.id === fid);
          return `<button type="button" class="glass-chip ${fid === selectedBatchFilter ? 'active' : ''}" data-bf="${fid}">${fo ? fo.name : fid}</button>`;
        }).join('')}
      </div>

      <div class="batch-grid" id="batchPreviewGrid"></div>

      <button type="button" class="save-hd-btn hidden" id="runBatchExportBtn" style="width:100%;height:44px;justify-content:center;font-size:14px">
        <span>Export All True HD Photos</span>
      </button>
    `;

    mountEl.querySelector('#pickBatchPhotosBtn').addEventListener('click', () => {
      batchInput.value = '';
      batchInput.click();
    });

    mountEl.querySelectorAll('[data-bf]').forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedBatchFilter = chip.getAttribute('data-bf');
        mountEl.querySelectorAll('[data-bf]').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });

    batchInput.addEventListener('change', (e) => {
      batchFiles = Array.from(e.target.files || []);
      const grid = mountEl.querySelector('#batchPreviewGrid');
      const runBtn = mountEl.querySelector('#runBatchExportBtn');
      const countText = mountEl.querySelector('#batchCountText');

      if (!batchFiles.length) return;
      countText.textContent = `${batchFiles.length} photos ready for HD processing`;
      runBtn.classList.remove('hidden');
      grid.innerHTML = '';

      batchFiles.forEach((file) => {
        const url = URL.createObjectURL(file);
        const div = document.createElement('div');
        div.className = 'batch-thumb';
        div.innerHTML = `<img src="${url}" alt="Batch Item" />`;
        grid.appendChild(div);
      });
    });

    mountEl.querySelector('#runBatchExportBtn').addEventListener('click', async () => {
      if (!batchFiles.length) return;
      const filterObj = FILTERS.find((f) => f.id === selectedBatchFilter) || FILTERS[1];
      MC.showToast(`Processing ${batchFiles.length} HD photos...`);

      for (let idx = 0; idx < batchFiles.length; idx++) {
        const file = batchFiles[idx];
        await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const cCtx = c.getContext('2d', { willReadFrequently: true });
            cCtx.drawImage(img, 0, 0);
            const data = cCtx.getImageData(0, 0, c.width, c.height);
            processImageData(data, {
              overrideFilter: filterObj,
              overrideIntensity: 80,
              skipAdjust: true,
              isExport: true
            });
            cCtx.putImageData(data, 0, 0);
            const outUrl = c.toDataURL('image/jpeg', 0.98);
            MC.saveToHistory(outUrl);

            const a = document.createElement('a');
            a.download = `MochiCam_Batch_${idx + 1}_${Date.now()}.jpg`;
            a.href = outUrl;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            resolve();
          };
          img.src = URL.createObjectURL(file);
        });
      }
      MC.showToast(`Saved ${batchFiles.length} True HD photos`);
    });
  }

  initBatchWorkspace();
})();
