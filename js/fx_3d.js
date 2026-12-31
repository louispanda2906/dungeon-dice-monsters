/**
 * Dungeon Dice Monsters v7.0 — Enhanced 3D Diorama Camera & VFX Controller
 * Manages GPU-accelerated CSS 3D board camera, ambient arena particles,
 * card tilt parallax, and 3D impact shockwave rings.
 */
(function () {
  'use strict';

  const STORAGE_MODE = 'ddm_graphics_mode_v7';
  const STORAGE_CAM = 'ddm_camera_preset_v7';

  const CAMERA_PRESETS = [
    { id: 'tactical',  label: '📐 Chiến thuật', pitch: 30, yaw: 0,   shiftY: -6,  persp: 1180 },
    { id: 'dramatic',  label: '🎥 Kịch tính',   pitch: 44, yaw: -10, shiftY: -12, persp: 980  },
    { id: 'isometric', label: '💎 Isometric',   pitch: 38, yaw: 16,  shiftY: -10, persp: 1120 },
    { id: 'top',       label: '🧭 Trên xuống',  pitch: 0,  yaw: 0,   shiftY: 0,   persp: 1600 }
  ];

  const state = {
    mode: localStorage.getItem(STORAGE_MODE) || '3d',
    presetIndex: 0,
    pitch: 30,
    yaw: 0,
    shiftY: -6,
    persp: 1180,
    orbiting: false,
    orbitStartX: 0,
    orbitStartY: 0,
    orbitBasePitch: 30,
    orbitBaseYaw: 0,
    rafId: null,
    particles: []
  };

  // Restore saved camera preset
  const savedCam = localStorage.getItem(STORAGE_CAM);
  if (savedCam) {
    const idx = CAMERA_PRESETS.findIndex(p => p.id === savedCam);
    if (idx >= 0) state.presetIndex = idx;
  }

  function applyRootVars() {
    const root = document.documentElement;
    root.style.setProperty('--cam-pitch', `${state.pitch.toFixed(1)}deg`);
    root.style.setProperty('--cam-yaw', `${state.yaw.toFixed(1)}deg`);
    root.style.setProperty('--cam-shift-y', `${state.shiftY}px`);
    root.style.setProperty('--cam-persp', `${state.persp}px`);
  }

  function syncButtons() {
    const is3d = state.mode === '3d';
    const setupBtn = document.getElementById('btn-toggle-3d');
    if (setupBtn) {
      setupBtn.textContent = is3d ? '🧊 3D' : '🗺️ 2D';
      setupBtn.classList.toggle('is-3d-active', is3d);
      setupBtn.title = is3d
        ? 'Đang bật đồ họa 3D Diorama v7.0 — Bấm để chuyển về 2D phẳng'
        : 'Đang dùng chế độ 2D phẳng — Bấm để bật đồ họa 3D Diorama v7.0';
    }

    const battleModeBtn = document.getElementById('btn-cam-mode-3d');
    if (battleModeBtn) {
      battleModeBtn.textContent = is3d ? '🧊 3D' : '🗺️ 2D';
      battleModeBtn.classList.toggle('active-3d', is3d);
    }

    const presetBtn = document.getElementById('btn-cam-preset');
    if (presetBtn) {
      const p = CAMERA_PRESETS[state.presetIndex] || CAMERA_PRESETS[0];
      presetBtn.textContent = p.label;
      presetBtn.disabled = !is3d;
      presetBtn.style.opacity = is3d ? '1' : '0.45';
    }

    const resetBtn = document.getElementById('btn-cam-reset');
    if (resetBtn) {
      resetBtn.disabled = !is3d;
      resetBtn.style.opacity = is3d ? '1' : '0.45';
    }
  }

  function applyPreset(idx, save = true) {
    state.presetIndex = ((idx % CAMERA_PRESETS.length) + CAMERA_PRESETS.length) % CAMERA_PRESETS.length;
    const p = CAMERA_PRESETS[state.presetIndex];
    const isMobile = window.innerWidth < 960;
    state.pitch = isMobile ? Math.round(p.pitch * 0.72) : p.pitch;
    state.yaw = isMobile ? Math.round(p.yaw * 0.5) : p.yaw;
    state.shiftY = isMobile ? Math.round(p.shiftY * 0.4) : p.shiftY;
    state.persp = isMobile ? Math.max(880, p.persp - 120) : p.persp;
    applyRootVars();
    if (save) localStorage.setItem(STORAGE_CAM, p.id);
    syncButtons();
  }

  function setMode(nextMode) {
    state.mode = nextMode === '2d' ? '2d' : '3d';
    document.body.classList.toggle('ddm-3d-on', state.mode === '3d');
    localStorage.setItem(STORAGE_MODE, state.mode);
    applyPreset(state.presetIndex, false);
    syncButtons();
    if (state.mode === '3d') startAmbientLoop();
  }

  function toggleMode() {
    setMode(state.mode === '3d' ? '2d' : '3d');
  }

  function cycleCamera() {
    if (state.mode !== '3d') setMode('3d');
    applyPreset(state.presetIndex + 1, true);
  }

  function resetCamera() {
    applyPreset(0, true);
  }

  function setCamera(pitch, yaw) {
    state.pitch = Math.max(0, Math.min(54, Number(pitch) || 0));
    state.yaw = Math.max(-28, Math.min(28, Number(yaw) || 0));
    applyRootVars();
  }

  // ── 3D Impact Shockwave Ring VFX ──────────────────────────────────────────
  function spawnShockwave(clientX, clientY, color = '#ffd166') {
    if (state.mode !== '3d') return;
    const layer = document.getElementById('vfx-layer') || document.body;
    const ring = document.createElement('div');
    ring.className = 'ddm-shockwave-3d';
    ring.style.left = `${clientX}px`;
    ring.style.top = `${clientY}px`;
    ring.style.setProperty('--sw-color', color);
    layer.appendChild(ring);
    setTimeout(() => ring.remove(), 680);
  }

  function spawnShockwaveOnCell(x, y, color = '#ffd166') {
    if (state.mode !== '3d') return;
    const cell = document.querySelector(`#dungeon-board .cell[data-x="${x}"][data-y="${y}"]`);
    if (!cell) return;
    const r = cell.getBoundingClientRect();
    spawnShockwave(r.left + r.width / 2, r.top + r.height / 2, color);
  }

  // ── Ambient Floating Dust / Arcane Motes Canvas ───────────────────────────
  function initAmbientCanvas() {
    const viewport = document.getElementById('board-viewport');
    if (!viewport || viewport.querySelector('.ddm-3d-ambient-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'ddm-3d-ambient-canvas';
    viewport.insertBefore(canvas, viewport.firstChild);

    const resize = () => {
      canvas.width = Math.max(1, viewport.clientWidth);
      canvas.height = Math.max(1, viewport.clientHeight);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = ['rgba(56,189,248,', 'rgba(255,209,102,', 'rgba(244,63,94,', 'rgba(192,132,252,'];
    state.particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.18 - Math.random() * 0.42,
      alpha: 0.2 + Math.random() * 0.55,
      color: palette[Math.floor(Math.random() * palette.length)]
    }));

    startAmbientLoop();
  }

  function startAmbientLoop() {
    if (state.rafId) return;
    const canvas = document.querySelector('.ddm-3d-ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = () => {
      const gameScreen = document.getElementById('game-screen');
      const isVisible = gameScreen && gameScreen.classList.contains('active');
      if (state.mode !== '3d' || document.hidden) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        state.rafId = null;
        return;
      }

      if (isVisible && canvas.width > 10 && canvas.height > 10) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < state.particles.length; i++) {
          const p = state.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -8) { p.y = canvas.height + 8; p.x = Math.random() * canvas.width; }
          if (p.x < -8) p.x = canvas.width + 8;
          if (p.x > canvas.width + 8) p.x = -8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${p.alpha.toFixed(2)})`;
          ctx.fill();
        }
      }
      state.rafId = requestAnimationFrame(tick);
    };
    state.rafId = requestAnimationFrame(tick);
  }

  // ── Orbit Camera (Shift + Drag or Middle-Mouse Drag on Viewport) ──────────
  function initOrbitControls() {
    const viewport = document.getElementById('board-viewport');
    if (!viewport) return;

    viewport.addEventListener('pointerdown', (e) => {
      if (state.mode !== '3d') return;
      if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        e.preventDefault();
        state.orbiting = true;
        state.orbitStartX = e.clientX;
        state.orbitStartY = e.clientY;
        state.orbitBasePitch = state.pitch;
        state.orbitBaseYaw = state.yaw;
        document.body.classList.add('ddm-3d-orbiting');
        viewport.setPointerCapture && viewport.setPointerCapture(e.pointerId);
      }
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!state.orbiting) return;
      const dx = e.clientX - state.orbitStartX;
      const dy = e.clientY - state.orbitStartY;
      setCamera(state.orbitBasePitch - dy * 0.22, state.orbitBaseYaw + dx * 0.22);
    });

    const endOrbit = () => {
      if (!state.orbiting) return;
      state.orbiting = false;
      document.body.classList.remove('ddm-3d-orbiting');
    };
    viewport.addEventListener('pointerup', endOrbit);
    viewport.addEventListener('pointercancel', endOrbit);
  }

  // ── Subtle 3D Hover Tilt for Character Cards on Setup Screen ──────────────
  function initCardTilt() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 960) return;

    document.addEventListener('pointermove', (e) => {
      if (state.mode !== '3d') return;
      const card = e.target && e.target.closest ? e.target.closest('.char-card') : null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(520px) rotateX(${(-py * 12).toFixed(2)}deg) rotateY(${(px * 12).toFixed(2)}deg) translateZ(6px)`;
    }, { passive: true });

    document.addEventListener('pointerout', (e) => {
      const card = e.target && e.target.closest ? e.target.closest('.char-card') : null;
      if (!card) return;
      if (!card.contains(e.relatedTarget)) {
        card.style.transform = '';
      }
    }, { passive: true });
  }

  // ── Wire DOM Buttons ──────────────────────────────────────────────────────
  function bindButtons() {
    const setupBtn = document.getElementById('btn-toggle-3d');
    if (setupBtn) setupBtn.addEventListener('click', toggleMode);

    const battleModeBtn = document.getElementById('btn-cam-mode-3d');
    if (battleModeBtn) battleModeBtn.addEventListener('click', toggleMode);

    const presetBtn = document.getElementById('btn-cam-preset');
    if (presetBtn) presetBtn.addEventListener('click', cycleCamera);

    const resetBtn = document.getElementById('btn-cam-reset');
    if (resetBtn) resetBtn.addEventListener('click', resetCamera);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.mode === '3d') startAmbientLoop();
    });

    window.addEventListener('resize', () => {
      if (state.mode === '3d') applyPreset(state.presetIndex, false);
    });
  }

  function init() {
    document.body.classList.toggle('ddm-3d-on', state.mode === '3d');
    applyPreset(state.presetIndex, false);
    bindButtons();
    initAmbientCanvas();
    initOrbitControls();
    initCardTilt();
    syncButtons();
  }

  // Expose public API for UI/VFX hooks
  window.DDM_3D = {
    getMode: () => state.mode,
    setMode,
    toggleMode,
    cycleCamera,
    resetCamera,
    setCamera,
    spawnShockwave,
    spawnShockwaveOnCell
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
