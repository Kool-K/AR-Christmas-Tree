/* ==========================================================================
   AR Holiday Tree Lab — Standalone Interactive WebAR Logic
   Zero dependencies • Ready for static Vercel deployment
   ========================================================================== */

const LIGHTING_PRESETS = {
  warm: {
    exposure: '1.15',
    shadowIntensity: '1',
    particleSpeed: 1,
    particleAlpha: 0.78,
    palette: [
      'rgba(255, 248, 231, 0.82)',
      'rgba(253, 230, 138, 0.62)',
      'rgba(248, 250, 252, 0.55)',
    ],
  },
  night: {
    exposure: '0.65',
    shadowIntensity: '1.5',
    particleSpeed: 0.55,
    particleAlpha: 0.52,
    palette: [
      'rgba(186, 230, 253, 0.75)',
      'rgba(125, 211, 252, 0.55)',
      'rgba(226, 232, 240, 0.45)',
    ],
  },
  studio: {
    exposure: '1.45',
    shadowIntensity: '0.6',
    particleSpeed: 1.05,
    particleAlpha: 0.9,
    palette: [
      'rgba(255, 255, 255, 0.92)',
      'rgba(241, 245, 249, 0.78)',
      'rgba(226, 232, 240, 0.65)',
    ],
  },
};

const SCALE_PRESETS = {
  compact: '0.82 0.82 0.82',
  standard: '1 1 1',
  tall: '1.22 1.22 1.22',
};

let currentLighting = 'warm';

function applyLighting(presetKey) {
  const preset = LIGHTING_PRESETS[presetKey];
  const viewerEl = document.getElementById('tree-viewer');
  if (!preset || !viewerEl) return;

  currentLighting = presetKey;
  document.documentElement.setAttribute('data-lighting', presetKey);
  viewerEl.setAttribute('exposure', preset.exposure);
  viewerEl.setAttribute('shadow-intensity', preset.shadowIntensity);

  document.querySelectorAll('[data-lighting]').forEach((btn) => {
    if (btn.tagName !== 'BUTTON') return;
    const active = btn.getAttribute('data-lighting') === presetKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

/* --------------------------------------------------------------------------
   1. Standalone Interactive Controls (Rotate, Reset, Lighting, Scale)
   -------------------------------------------------------------------------- */
function initViewerControls() {
  const viewer = document.getElementById('tree-viewer');
  const rotateBtn = document.getElementById('toggle-rotate-btn');
  const rotateLabel = document.getElementById('rotate-btn-label');
  const pauseIcon = document.getElementById('rotate-icon-pause');
  const playIcon = document.getElementById('rotate-icon-play');
  const resetBtn = document.getElementById('reset-view-btn');
  const lightingBtns = document.querySelectorAll('button[data-lighting]');
  const scaleBtns = document.querySelectorAll('[data-scale]');

  if (!viewer) return;

  // Capture initial camera settings once ready
  let isRotating = true;

  if (rotateBtn) {
    rotateBtn.addEventListener('click', () => {
      isRotating = !isRotating;
      if (isRotating) {
        viewer.setAttribute('auto-rotate', '');
      } else {
        viewer.removeAttribute('auto-rotate');
      }
      rotateBtn.classList.toggle('is-active', isRotating);
      rotateBtn.setAttribute('aria-pressed', String(isRotating));
      if (rotateLabel) rotateLabel.textContent = isRotating ? 'Pause' : 'Play';
      if (pauseIcon) pauseIcon.hidden = !isRotating;
      if (playIcon) playIcon.hidden = isRotating;
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      viewer.cameraOrbit = '0deg 78deg auto';
      viewer.cameraTarget = 'auto auto auto';
      viewer.fieldOfView = 'auto';
      if (typeof viewer.resetTurntableRotation === 'function') {
        viewer.resetTurntableRotation();
      }
      if (typeof viewer.jumpCameraToGoal === 'function') {
        viewer.jumpCameraToGoal();
      }
    });
  }

  lightingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLighting(btn.getAttribute('data-lighting'));
    });
  });

  scaleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-scale');
      const scaleValue = SCALE_PRESETS[key];
      if (!scaleValue) return;
      viewer.setAttribute('scale', scaleValue);
      scaleBtns.forEach((b) => {
        const active = b.getAttribute('data-scale') === key;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });
}

/* --------------------------------------------------------------------------
   3. Share Experience (Web Share API with Clipboard Fallback)
   -------------------------------------------------------------------------- */
function initShareButton() {
  const shareBtn = document.getElementById('share-btn');
  const shareLabel = shareBtn?.querySelector('.share-btn-label');
  if (!shareBtn) return;

  shareBtn.addEventListener('click', async () => {
    const url = window.location.href;
    const shareData = {
      title: 'AR Holiday Tree Lab',
      text: 'Place a 3D holiday tree in your room using AR!',
      url,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      if (shareLabel) shareLabel.textContent = 'Copied!';
    } catch {
      if (shareLabel) shareLabel.textContent = 'Copy URL';
    }

    window.setTimeout(() => {
      if (shareLabel) shareLabel.textContent = 'Share';
    }, 2000);
  });
}

/* --------------------------------------------------------------------------
   4. Subtle Falling Snow / Sparkle Canvas
   -------------------------------------------------------------------------- */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(Math.max(Math.floor(width / 22), 28), 64);
    particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.9 + 0.7,
      speedY: Math.random() * 0.42 + 0.16,
      driftX: (Math.random() - 0.5) * 0.28,
      phase: Math.random() * Math.PI * 2,
      colorIndex: i % 3,
      sparkle: i % 4 === 0,
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const lighting = LIGHTING_PRESETS[currentLighting] || LIGHTING_PRESETS.warm;

    for (const p of particles) {
      if (!prefersReducedMotion) {
        p.phase += 0.015 * lighting.particleSpeed;
        p.y += p.speedY * lighting.particleSpeed;
        p.x += (p.driftX + Math.sin(p.phase) * 0.18) * lighting.particleSpeed;

        if (p.y > height + 8) {
          p.y = -8;
          p.x = Math.random() * width;
        }
        if (p.x > width + 8) p.x = -8;
        if (p.x < -8) p.x = width + 8;
      }

      const twinkle = p.sparkle && !prefersReducedMotion
        ? 0.5 + Math.sin(p.phase * 2.2) * 0.35
        : 0.78;

      ctx.globalAlpha = twinkle * lighting.particleAlpha;
      ctx.fillStyle = lighting.palette[p.colorIndex];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  resize();
  drawFrame();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      if (prefersReducedMotion) drawFrame();
    }, 150);
  });

  document.addEventListener('visibilitychange', () => {
    if (prefersReducedMotion) return;
    if (document.hidden && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && rafId === null) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  });
}

/* --------------------------------------------------------------------------
   5. <model-viewer> Progress Bar, Status & Missing Asset Fallback
   -------------------------------------------------------------------------- */
function initModelViewer() {
  const viewer = document.getElementById('tree-viewer');
  const fallback = document.getElementById('model-fallback');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-bar-fill');
  const progressPercent = document.getElementById('progress-percent');
  const statusEl = document.getElementById('viewer-status');
  const arBadge = document.getElementById('ar-status-badge');
  const arButton = document.getElementById('ar-button');

  if (!viewer || !fallback) return;

  let loaded = false;
  let badgeTimer = null;

  function showArBadge(message, { anchored = false, autoHideMs = 0 } = {}) {
    if (!arBadge) return;
    window.clearTimeout(badgeTimer);
    arBadge.textContent = message;
    arBadge.classList.toggle('is-anchored', anchored);
    arBadge.hidden = false;
    if (autoHideMs > 0) {
      badgeTimer = window.setTimeout(() => {
        arBadge.hidden = true;
      }, autoHideMs);
    }
  }

  function setProgress(fraction) {
    if (!progressBar || !progressFill || !progressPercent) return;
    const pct = Math.max(0, Math.min(100, Math.round(fraction * 100)));
    progressFill.style.width = `${pct}%`;
    progressPercent.textContent = `${pct}%`;
    progressBar.setAttribute('aria-valuenow', String(pct));
    if (pct >= 100) {
      window.setTimeout(() => {
        progressBar.classList.remove('is-visible');
      }, 220);
    } else {
      progressBar.classList.add('is-visible');
    }
  }

  function showFallback() {
    fallback.hidden = false;
    if (progressBar) progressBar.classList.remove('is-visible');
    if (statusEl) {
      statusEl.textContent =
        'Placeholder shown because ./models/tree.glb is not added yet. Drop your model files into ./models/.';
    }
  }

  function hideFallback() {
    fallback.hidden = true;
    if (statusEl) {
      statusEl.textContent =
        'Tap the button above on an AR-capable phone to anchor the tree in your room. Scale adjusts preview framing; AR matches your space.';
    }
  }

  viewer.addEventListener('load', () => {
    loaded = true;
    setProgress(1);
    hideFallback();
  });

  viewer.addEventListener('error', () => {
    showFallback();
  });

  viewer.addEventListener('progress', (event) => {
    if (loaded) return;
    const progress = event.detail?.totalProgress ?? 0;
    setProgress(progress);
  });

  viewer.addEventListener('ar-status', (event) => {
    const status = event.detail?.status;
    if (status === 'session-started') {
      showArBadge('Opening AR… point at a flat floor surface to place your tree.', { autoHideMs: 4500 });
      if (statusEl) {
        statusEl.textContent = 'Opening AR… point at a flat floor surface to place your tree.';
      }
    } else if (status === 'object-placed') {
      showArBadge('✓ Tree anchored — drag with 1 finger to move', { anchored: true });
      if (statusEl) {
        statusEl.textContent = '✓ Tree anchored — drag with 1 finger to move, pinch to resize.';
      }
    } else if (status === 'not-presenting') {
      if (arBadge) arBadge.hidden = true;
    } else if (status === 'failed') {
      showArBadge('AR unavailable in this browser', { autoHideMs: 4500 });
      if (statusEl) {
        statusEl.textContent =
          'AR is not available in this browser. Try opening this link on iOS Safari or Android Chrome.';
      }
    }
  });

  if (arButton) {
    const prepOverlay = document.getElementById('ar-prep-overlay');
    const prepFill = document.getElementById('ar-prep-progress-fill');
    const prepCountdown = document.getElementById('ar-prep-countdown');
    const prepGoBtn = document.getElementById('ar-prep-go-btn');
    const prepCancelBtn = document.getElementById('ar-prep-cancel-btn');
    const prepDontShow = document.getElementById('ar-prep-dont-show');

    const SESSION_KEY = 'ar_prep_seen';
    const STORAGE_KEY = 'ar_prep_skip';
    let prepTimer = null;
    let prepTick = null;
    let bypassIntercept = false;

    function shouldSkipPrep() {
      try {
        return (
          window.localStorage.getItem(STORAGE_KEY) === '1' ||
          window.sessionStorage.getItem(SESSION_KEY) === '1'
        );
      } catch {
        return false;
      }
    }

    function markPrepSeen() {
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
        if (prepDontShow && prepDontShow.checked) {
          window.localStorage.setItem(STORAGE_KEY, '1');
        }
      } catch {
        // Ignore storage errors in private browsing
      }
    }

    function clearPrepTimers() {
      window.clearTimeout(prepTimer);
      window.clearInterval(prepTick);
      prepTimer = null;
      prepTick = null;
    }

    function closePrepOverlay() {
      clearPrepTimers();
      if (prepOverlay) prepOverlay.hidden = true;
      if (prepFill) {
        prepFill.style.transition = 'none';
        prepFill.style.width = '0%';
      }
    }

    function launchAR(fromDirectTap = false) {
      markPrepSeen();
      showArBadge('Opening AR… point at a flat floor surface to place your tree.', { autoHideMs: 4500 });
      if (statusEl) {
        statusEl.textContent = 'Opening AR… point at a flat floor surface to place your tree.';
      }

      if (typeof viewer.activateAR === 'function') {
        try {
          const result = viewer.activateAR();
          if (result && typeof result.then === 'function') {
            result
              .then(() => {
                closePrepOverlay();
              })
              .catch(() => {
                if (!fromDirectTap && prepCountdown) {
                  prepCountdown.textContent = 'Tap "I\'m ready — Open AR" above to launch.';
                } else {
                  closePrepOverlay();
                }
              });
          } else {
            closePrepOverlay();
          }
        } catch {
          if (!fromDirectTap && prepCountdown) {
            prepCountdown.textContent = 'Tap "I\'m ready — Open AR" above to launch.';
          } else {
            closePrepOverlay();
          }
        }
      } else {
        closePrepOverlay();
        bypassIntercept = true;
        arButton.click();
        bypassIntercept = false;
      }
    }

    function openPrepOverlay() {
      if (!prepOverlay) {
        launchAR(true);
        return;
      }
      clearPrepTimers();
      prepOverlay.hidden = false;

      if (prepFill) {
        prepFill.style.transition = 'none';
        prepFill.style.width = '0%';
        void prepFill.offsetWidth;
        prepFill.style.transition = 'width 2s linear';
        prepFill.style.width = '100%';
      }

      let remaining = 2;
      if (prepCountdown) prepCountdown.textContent = `Launching AR in ${remaining}s…`;
      prepTick = window.setInterval(() => {
        remaining -= 1;
        if (remaining > 0 && prepCountdown) {
          prepCountdown.textContent = `Launching AR in ${remaining}s…`;
        } else {
          window.clearInterval(prepTick);
          prepTick = null;
          if (prepCountdown) prepCountdown.textContent = 'Launching AR…';
        }
      }, 1000);

      prepTimer = window.setTimeout(() => {
        launchAR(false);
      }, 2000);
    }

    arButton.addEventListener('click', (event) => {
      if (bypassIntercept) return;

      if (fallback.hidden === false) {
        if (statusEl) {
          statusEl.textContent =
            'Add ./models/tree.glb and ./models/tree.usdz first to launch live AR placement.';
        }
        return;
      }

      if (!shouldSkipPrep() && prepOverlay) {
        event.preventDefault();
        event.stopPropagation();
        openPrepOverlay();
        return;
      }

      showArBadge('Opening AR… point at a flat floor surface to place your tree.', { autoHideMs: 4500 });
      if (statusEl) {
        statusEl.textContent = 'Opening AR… point at a flat floor surface to place your tree.';
      }
    }, true);

    if (prepGoBtn) {
      prepGoBtn.addEventListener('click', () => {
        clearPrepTimers();
        launchAR(true);
      });
    }

    if (prepCancelBtn) {
      prepCancelBtn.addEventListener('click', () => {
        closePrepOverlay();
      });
    }

    if (prepOverlay) {
      prepOverlay.addEventListener('click', (event) => {
        if (event.target === prepOverlay) closePrepOverlay();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && prepOverlay && !prepOverlay.hidden) {
        closePrepOverlay();
      }
    });
  }

  // Proactively check if ./models/tree.glb exists when served over HTTP(S)
  if (window.location.protocol.startsWith('http')) {
    fetch('./models/tree.glb', { method: 'HEAD' })
      .then((res) => {
        if (!res.ok) showFallback();
      })
      .catch(() => {
        showFallback();
      });
  } else {
    showFallback();
  }

  // Ensure lighting stays synced with initial mode preset
  applyLighting(currentLighting);
}

/* --------------------------------------------------------------------------
   6. Desktop QR Code Generator (Pure JS, Byte mode, ECC Level L, V1–V6)
   -------------------------------------------------------------------------- */
const QR_CAPACITIES_L = [
  null,
  { ver: 1, size: 21, dataCodewords: 19, ecCodewords: 7, blocks: 1, align: [] },
  { ver: 2, size: 25, dataCodewords: 34, ecCodewords: 10, blocks: 1, align: [6, 18] },
  { ver: 3, size: 29, dataCodewords: 55, ecCodewords: 15, blocks: 1, align: [6, 22] },
  { ver: 4, size: 33, dataCodewords: 80, ecCodewords: 20, blocks: 1, align: [6, 26] },
  { ver: 5, size: 37, dataCodewords: 108, ecCodewords: 26, blocks: 1, align: [6, 30] },
  { ver: 6, size: 41, dataCodewords: 136, ecCodewords: 18, blocks: 2, align: [6, 34] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return Array.from(res.slice(data.length));
}

function buildQrMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const spec = QR_CAPACITIES_L.find((c) => c && bytes.length + 2 <= c.dataCodewords);
  if (!spec) return null;

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = spec.dataCodewords * 8;
  const termLen = Math.min(4, maxBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }

  let padIdx = 0;
  while (data.length < spec.dataCodewords) {
    data.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx++;
  }

  const blockDataLen = spec.dataCodewords / spec.blocks;
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < spec.blocks; b++) {
    const slice = data.slice(b * blockDataLen, (b + 1) * blockDataLen);
    dataBlocks.push(slice);
    ecBlocks.push(rsEncode(slice, spec.ecCodewords));
  }

  const finalBytes = [];
  for (let i = 0; i < blockDataLen; i++) {
    for (let b = 0; b < spec.blocks; b++) finalBytes.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < spec.ecCodewords; i++) {
    for (let b = 0; b < spec.blocks; b++) finalBytes.push(ecBlocks[b][i]);
  }

  const size = spec.size;
  const mat = Array.from({ length: size }, () => new Array(size).fill(null));
  const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

  const setModule = (r, c, val, isReserved = true) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    mat[r][c] = val;
    if (isReserved) reserved[r][c] = true;
  };

  const placeFinder = (row, col) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        const onOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6);
        const onInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setModule(rr, cc, onOuter || onInner ? 1 : 0, true);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setModule(6, i, i % 2 === 0 ? 1 : 0, true);
    setModule(i, 6, i % 2 === 0 ? 1 : 0, true);
  }

  for (const ar of spec.align) {
    for (const ac of spec.align) {
      if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) {
        continue;
      }
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
          setModule(ar + r, ac + c, dark ? 1 : 0, true);
        }
      }
    }
  }

  setModule(size - 8, 8, 1, true);

  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      if (!reserved[8][i]) setModule(8, i, 0, true);
      if (!reserved[i][8]) setModule(i, 8, 0, true);
    }
  }
  for (let i = size - 8; i < size; i++) {
    if (!reserved[8][i]) setModule(8, i, 0, true);
  }
  for (let i = size - 7; i < size; i++) {
    if (!reserved[i][8]) setModule(i, 8, 0, true);
  }

  const bitStream = [];
  for (const b of finalBytes) {
    for (let i = 7; i >= 0; i--) bitStream.push((b >> i) & 1);
  }

  let bitIdx = 0;
  let goingUp = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = goingUp ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!reserved[r][c]) {
          const rawBit = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0;
          const masked = (r + c) % 2 === 0 ? rawBit ^ 1 : rawBit;
          mat[r][c] = masked;
        }
      }
    }
    goingUp = !goingUp;
  }

  const formatBits = 0x77c4;
  const fBit = (i) => (formatBits >> i) & 1;

  const fmtCoordsA = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  const fmtCoordsB = [
    [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8],
    [size - 5, 8], [size - 6, 8], [size - 7, 8],
    [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5],
    [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1],
  ];

  for (let i = 0; i < 15; i++) {
    const bit = fBit(14 - i);
    const [ra, ca] = fmtCoordsA[i];
    const [rb, cb] = fmtCoordsB[i];
    mat[ra][ca] = bit;
    mat[rb][cb] = bit;
  }

  return mat;
}

function initDesktopHelper() {
  const qrBox = document.getElementById('qr-box');
  const copyBtn = document.getElementById('copy-link-btn');
  const url = window.location.href;

  if (qrBox) {
    const matrix = buildQrMatrix(url);
    if (matrix) {
      const size = matrix.length;
      const rects = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (matrix[r][c] === 1) {
            rects.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
          }
        }
      }
      qrBox.innerHTML = `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR code linking to this page" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#F8FAFC"/><g fill="#030306">${rects.join('')}</g></svg>`;
    } else {
      qrBox.textContent = 'AR';
      qrBox.style.color = '#030306';
      qrBox.style.fontWeight = '700';
      qrBox.style.fontSize = '1.25rem';
    }
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url);
        copyBtn.textContent = 'Copied!';
      } catch {
        copyBtn.textContent = 'Copy from address bar';
      }
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy Link';
      }, 2000);
    });
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
initViewerControls();
initShareButton();
initParticles();
initModelViewer();
initDesktopHelper();
