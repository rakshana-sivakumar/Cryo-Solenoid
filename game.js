/**
 * CRYO SOLENOID — Core Game Engine, Physics, Renderer & UI Controller
 */
(() => {
  'use strict';

  const TILE = 48;
  const COLS = 20;
  const ROWS = 12;
  const CANVAS_W = COLS * TILE; // 960
  const CANVAS_H = ROWS * TILE; // 576
  const ROVER_RADIUS = 14;
  const PULSE_RANGE = 118;
  const STORAGE_KEY = 'cryo_solenoid_progress_v1';

  // ==================== DOM REFERENCES ====================
  const screens = {
    menu: document.getElementById('screen-menu'),
    levels: document.getElementById('screen-levels'),
    instructions: document.getElementById('screen-instructions'),
    game: document.getElementById('screen-game')
  };

  const modals = {
    pause: document.getElementById('modal-pause'),
    complete: document.getElementById('modal-complete'),
    gameover: document.getElementById('modal-gameover')
  };

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const bgCanvas = document.getElementById('bgParticles');
  const bgCtx = bgCanvas.getContext('2d');

  const ui = {
    menuProgressText: document.getElementById('menu-progress-text'),
    menuProgressFill: document.getElementById('menu-progress-fill'),
    menuTotalScore: document.getElementById('menu-total-score'),
    menuTotalStars: document.getElementById('menu-total-stars'),
    menuNextPhase: document.getElementById('menu-next-phase'),
    btnPlayLabel: document.getElementById('btn-play-label'),
    btnMenuSound: document.getElementById('btn-menu-sound'),
    btnHudSound: document.getElementById('btn-hud-sound'),
    levelsContainer: document.getElementById('levels-container'),
    levelsSummaryText: document.getElementById('levels-summary-text'),

    hudPhaseBadge: document.getElementById('hud-phase-badge'),
    hudPhaseName: document.getElementById('hud-phase-name'),
    hudHullBars: document.getElementById('hud-hull-bars'),
    hudScore: document.getElementById('hud-score'),
    hudTime: document.getElementById('hud-time'),
    hudPulses: document.getElementById('hud-pulses'),
    hudHintPill: document.getElementById('hud-hint-pill'),
    toastBanner: document.getElementById('toast-banner'),

    pauseSubtitle: document.getElementById('pause-phase-subtitle'),
    completeEyebrow: document.getElementById('complete-eyebrow'),
    completeTitle: document.getElementById('complete-title'),
    completeSubtitle: document.getElementById('complete-subtitle'),
    completeStars: document.getElementById('complete-stars'),
    scBase: document.getElementById('sc-base'),
    scTime: document.getElementById('sc-time'),
    scHull: document.getElementById('sc-hull'),
    scPulse: document.getElementById('sc-pulse'),
    scTotal: document.getElementById('sc-total'),
    highscoreBadge: document.getElementById('complete-highscore-badge'),
    btnNextLevel: document.getElementById('btn-next-level'),

    gameoverReason: document.getElementById('gameover-reason'),
    goPhase: document.getElementById('go-phase'),
    goTime: document.getElementById('go-time'),
    goScore: document.getElementById('go-score')
  };

  // ==================== PROGRESS PERSISTENCE ====================
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            completed: parsed.completed || {},
            sound: parsed.sound !== false
          };
        }
      }
    } catch (_) {
      // Ignore storage errors
    }
    return { completed: {}, sound: true };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {
      // Ignore storage errors
    }
  }

  let progress = loadProgress();
  window.cryoAudio.setEnabled(progress.sound);

  function getProgressStats() {
    const levels = window.CRYO_LEVELS;
    let completedCount = 0;
    let totalScore = 0;
    let totalStars = 0;
    let nextPhase = 1;

    for (const lvl of levels) {
      const rec = progress.completed[lvl.id];
      if (rec) {
        completedCount++;
        totalScore += rec.bestScore || 0;
        totalStars += rec.stars || 0;
      }
    }

    for (const lvl of levels) {
      if (!progress.completed[lvl.id]) {
        nextPhase = lvl.id;
        break;
      }
      nextPhase = 20;
    }

    return { completedCount, totalScore, totalStars, nextPhase };
  }

  function updateSoundButtons() {
    const on = progress.sound;
    ui.btnMenuSound.innerHTML = `<span class="btn-icon">${on ? '🔊' : '🔇'}</span> SOUND: ${on ? 'ON' : 'OFF'}`;
    ui.btnHudSound.textContent = on ? '🔊' : '🔇';
  }

  function refreshMenuUI() {
    const stats = getProgressStats();
    const total = window.CRYO_LEVELS.length;
    const pct = Math.round((stats.completedCount / total) * 100);
    const pad = String(stats.nextPhase).padStart(2, '0');

    ui.menuProgressText.textContent = `${stats.completedCount} / ${total} PHASES`;
    ui.menuProgressFill.style.width = `${pct}%`;
    ui.menuTotalScore.textContent = stats.totalScore.toLocaleString();
    ui.menuTotalStars.textContent = `${stats.totalStars} / ${total * 3}`;
    ui.menuNextPhase.textContent = `PHASE ${pad}`;
    ui.btnPlayLabel.textContent = stats.completedCount === 0
      ? 'PLAY PHASE 01'
      : stats.completedCount >= total
        ? 'REPLAY PHASE 20'
        : `CONTINUE PHASE ${pad}`;

    updateSoundButtons();
  }

  function renderLevelSelect() {
    const stats = getProgressStats();
    ui.levelsSummaryText.textContent =
      `${stats.completedCount} / 20 Phases Completed • ${stats.totalScore.toLocaleString()} Total Score • ${stats.totalStars} / 60 ★`;

    ui.levelsContainer.innerHTML = '';

    for (const tier of window.CRYO_TIERS) {
      const section = document.createElement('div');
      section.className = 'tier-section';

      const header = document.createElement('div');
      header.className = 'tier-header';
      header.innerHTML = `
        <span class="tier-title">${tier.title}</span>
        <span class="tier-desc">${tier.desc}</span>
      `;
      section.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'tier-grid';

      const tierLevels = window.CRYO_LEVELS.filter(l => l.tier === tier.tier);
      for (const lvl of tierLevels) {
        const rec = progress.completed[lvl.id];
        const isCurrent = lvl.id === stats.nextPhase && !rec;
        const card = document.createElement('button');
        card.className = `level-card${rec ? ' completed' : ''}${isCurrent ? ' current' : ''}`;

        const stars = rec ? rec.stars : 0;
        const starHtml = [1, 2, 3]
          .map(i => `<span class="${i <= stars ? 'lit' : ''}">★</span>`)
          .join('');

        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-num">PHASE ${String(lvl.id).padStart(2, '0')}</span>
            <span class="level-stars">${starHtml}</span>
          </div>
          <div class="level-name">${lvl.name}</div>
          <div class="level-meta">
            <span>${rec ? `Best: ${rec.bestScore}` : isCurrent ? 'NEXT' : 'READY'}</span>
            <span>${rec && rec.bestTime ? `${rec.bestTime.toFixed(1)}s` : `Par ${lvl.parTime}s`}</span>
          </div>
        `;

        card.addEventListener('click', () => {
          window.cryoAudio.playClick();
          startLevel(lvl.id);
        });
        grid.appendChild(card);
      }

      section.appendChild(grid);
      ui.levelsContainer.appendChild(section);
    }
  }

  // ==================== SCREEN & MODAL NAVIGATION ====================
  let currentScreen = 'menu';
  let returnToPauseFromInstructions = false;

  function showScreen(name) {
    currentScreen = name;
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
    if (name === 'menu') refreshMenuUI();
    if (name === 'levels') renderLevelSelect();
  }

  function closeAllModals() {
    Object.values(modals).forEach(m => m.classList.remove('active'));
  }

  // ==================== GAME STATE ====================
  let state = null;
  let rafId = null;
  let lastTimestamp = 0;
  let toastTimeout = null;

  const keys = {
    up: false,
    down: false,
    left: false,
    right: false
  };

  function showToast(msg, duration = 2000) {
    ui.toastBanner.textContent = msg;
    ui.toastBanner.classList.add('visible');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      ui.toastBanner.classList.remove('visible');
    }, duration);
  }

  function initLevelState(levelId) {
    const def = window.CRYO_LEVELS.find(l => l.id === levelId) || window.CRYO_LEVELS[0];

    const grid = def.grid.map(row => row.split(''));
    let startPos = { x: TILE * 2.5, y: TILE * 5.5 };
    let destPos = { x: TILE * 17.5, y: TILE * 5.5 };
    const frostTiles = new Set();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const ch = grid[r][c];
        if (ch === 'S') {
          startPos = { x: (c + 0.5) * TILE, y: (r + 0.5) * TILE };
        } else if (ch === 'D') {
          destPos = { x: (c + 0.5) * TILE, y: (r + 0.5) * TILE };
        } else if (ch === 'F') {
          frostTiles.add(`${c},${r}`);
        }
      }
    }

    const plungers = (def.plungers || []).map((p, idx) => ({
      ...p,
      idx,
      cx: (p.x + 0.5) * TILE,
      cy: (p.y + 0.5) * TILE,
      active: false,
      timer: 0,
      animThrust: 0
    }));

    const gates = (def.gates || []).map(g => ({
      ...g,
      openProgress: g.invert ? 1 : 0
    }));

    const bridges = (def.bridges || []).map(b => ({
      ...b,
      active: false,
      animProgress: 0
    }));

    const barriers = (def.barriers || []).map(b => ({
      ...b,
      durations: b.durations || { CYAN: 2.5, AMBER: 1.1, RED: 2.3 },
      offset: b.offset || 0,
      phase: 'CYAN',
      phaseProgress: 0,
      stabilized: false
    }));

    const magnets = (def.magnets || []).map(m => ({
      ...m,
      cx: m.x * TILE,
      cy: m.y * TILE,
      enabled: true
    }));

    const sentinels = (def.sentinels || []).map(s => {
      const pts = s.waypoints.map(wp => ({
        x: (wp.x + 0.5) * TILE,
        y: (wp.y + 0.5) * TILE
      }));
      return {
        waypoints: pts,
        speed: s.speed || 130,
        radius: s.radius || 14,
        x: pts[0].x,
        y: pts[0].y,
        targetIdx: 1,
        dir: 1,
        angle: 0
      };
    });

    return {
      levelDef: def,
      levelId: def.id,
      grid,
      frostTiles,
      shatteredTiles: new Set(),
      startPos,
      destPos,
      rover: {
        x: startPos.x,
        y: startPos.y,
        vx: 0,
        vy: 0,
        angle: 0,
        hull: 3,
        maxHull: 3,
        invulnTimer: 0,
        pulseCooldown: 0,
        lastSafeX: startPos.x,
        lastSafeY: startPos.y
      },
      plungers,
      gates,
      bridges,
      barriers,
      magnets,
      sentinels,
      pulseWaves: [],
      particles: [],
      elapsed: 0,
      pulsesUsed: 0,
      liveScore: 1000,
      paused: false,
      ended: false,
      screenShake: 0,
      hitFlash: 0
    };
  }

  function startLevel(levelId) {
    closeAllModals();
    state = initLevelState(levelId);
    showScreen('game');
    updateHUD();
    showToast(`PHASE ${String(levelId).padStart(2, '0')} — ${state.levelDef.name.toUpperCase()}`, 2200);
    lastTimestamp = performance.now();
    if (!rafId) {
      rafId = requestAnimationFrame(gameLoop);
    }
  }

  // ==================== TARGET LINK RESOLUTION ====================
  function isTargetEnergized(targetId) {
    if (!state || !targetId) return false;
    for (const p of state.plungers) {
      if (p.active && p.targets && p.targets.includes(targetId)) {
        return true;
      }
    }
    return false;
  }

  // ==================== MAGNETIC PULSE ====================
  function triggerPulse() {
    if (!state || state.paused || state.ended) return;
    const r = state.rover;
    if (r.pulseCooldown > 0) return;

    r.pulseCooldown = 0.35;
    state.pulsesUsed += 1;
    window.cryoAudio.playPulse();

    state.pulseWaves.push({
      x: r.x,
      y: r.y,
      radius: 10,
      maxRadius: PULSE_RANGE + 14,
      alpha: 1
    });

    // Spawn cyan electromagnetic sparks
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      state.particles.push({
        x: r.x + Math.cos(a) * 12,
        y: r.y + Math.sin(a) * 12,
        vx: Math.cos(a) * 150,
        vy: Math.sin(a) * 150,
        life: 0.4,
        maxLife: 0.4,
        size: 2.5,
        color: '#67e8f9'
      });
    }

    let triggeredAny = false;
    for (const p of state.plungers) {
      const dist = Math.hypot(p.cx - r.x, p.cy - r.y);
      if (dist <= PULSE_RANGE) {
        let triggeredThis = false;
        if (p.mode === 'latch') {
          if (!p.active) {
            p.active = true;
            triggeredThis = true;
          }
        } else if (p.mode === 'toggle') {
          p.active = !p.active;
          triggeredThis = true;
        } else if (p.mode === 'timed') {
          p.active = true;
          p.timer = p.duration || 6.0;
          triggeredThis = true;
        }

        if (triggeredThis) {
          triggeredAny = true;
          p.animThrust = 1;
          for (let i = 0; i < 14; i++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 45 + Math.random() * 90;
            state.particles.push({
              x: p.cx,
              y: p.cy,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              life: 0.45,
              maxLife: 0.45,
              size: 3,
              color: '#22d3ee'
            });
          }
        }
      }
    }

    if (triggeredAny) {
      window.cryoAudio.playPlunger();
      showToast('SOLENOID PLUNGER ENERGIZED!', 1400);
    }
  }

  // ==================== COLLISION HELPERS ====================
  function isTileSolid(col, row) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return true;
    const ch = state.grid[row][col];
    if (ch === '#') return true;

    // Check unbridged Cryo-Abyss (X) or shattered frost
    if (ch === 'X' || state.shatteredTiles.has(`${col},${row}`)) {
      const bridged = state.bridges.some(
        b => b.active && col >= b.x && col < b.x + b.w && row >= b.y && row < b.y + b.h
      );
      if (!bridged) return true;
    }

    // Check closed Cryo-Gates
    for (const g of state.gates) {
      if (col >= g.x && col < g.x + g.w && row >= g.y && row < g.y + g.h) {
        const isOpen = g.openProgress > 0.65;
        if (!isOpen) return true;
      }
    }

    // Check RED Phase Barriers
    for (const b of state.barriers) {
      if (b.phase === 'RED' && col >= b.x && col < b.x + b.w && row >= b.y && row < b.y + b.h) {
        return true;
      }
    }

    return false;
  }

  function resolveCircleTileCollisions() {
    const r = state.rover;
    const minCol = Math.max(0, Math.floor((r.x - ROVER_RADIUS) / TILE) - 1);
    const maxCol = Math.min(COLS - 1, Math.floor((r.x + ROVER_RADIUS) / TILE) + 1);
    const minRow = Math.max(0, Math.floor((r.y - ROVER_RADIUS) / TILE) - 1);
    const maxRow = Math.min(ROWS - 1, Math.floor((r.y + ROVER_RADIUS) / TILE) + 1);

    let hitRedBarrier = false;
    let pushX = 0;
    let pushY = 0;

    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        if (!isTileSolid(col, row)) continue;

        const rx = col * TILE;
        const ry = row * TILE;
        const closestX = Math.max(rx, Math.min(r.x, rx + TILE));
        const closestY = Math.max(ry, Math.min(r.y, ry + TILE));
        const dx = r.x - closestX;
        const dy = r.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < ROVER_RADIUS * ROVER_RADIUS) {
          const dist = Math.sqrt(distSq);
          let nx = 0;
          let ny = 0;
          let overlap = 0;

          if (dist > 0.0001) {
            nx = dx / dist;
            ny = dy / dist;
            overlap = ROVER_RADIUS - dist;
          } else {
            // Center is inside solid tile: push out along nearest edge
            const leftD = r.x - rx;
            const rightD = rx + TILE - r.x;
            const topD = r.y - ry;
            const botD = ry + TILE - r.y;
            const minD = Math.min(leftD, rightD, topD, botD);
            if (minD === leftD) { nx = -1; overlap = leftD + ROVER_RADIUS; }
            else if (minD === rightD) { nx = 1; overlap = rightD + ROVER_RADIUS; }
            else if (minD === topD) { ny = -1; overlap = topD + ROVER_RADIUS; }
            else { ny = 1; overlap = botD + ROVER_RADIUS; }
          }

          r.x += nx * overlap;
          r.y += ny * overlap;

          // Cancel inward velocity component
          const vn = r.vx * nx + r.vy * ny;
          if (vn < 0) {
            r.vx -= vn * nx;
            r.vy -= vn * ny;
          }

          // Check if this solid tile is a RED phase barrier
          const isRed = state.barriers.some(
            b => b.phase === 'RED' && col >= b.x && col < b.x + b.w && row >= b.y && row < b.y + b.h
          );
          if (isRed) {
            hitRedBarrier = true;
            pushX += nx;
            pushY += ny;
          }
        }
      }
    }

    if (hitRedBarrier && r.invulnTimer <= 0) {
      const len = Math.hypot(pushX, pushY) || 1;
      r.vx = (pushX / len) * 230;
      r.vy = (pushY / len) * 230;
      damageHull('RED PHASE BARRIER IMPACT! -1 HULL', '#ef4444');
    }
  }

  function damageHull(message, sparkColor = '#f87171', resetToSafe = false) {
    const r = state.rover;
    if (r.invulnTimer > 0 || state.ended) return;

    r.hull = Math.max(0, r.hull - 1);
    r.invulnTimer = 1.15;
    state.screenShake = 0.25;
    state.hitFlash = 0.3;

    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 140;
      state.particles.push({
        x: r.x,
        y: r.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45,
        maxLife: 0.45,
        size: 3,
        color: sparkColor
      });
    }

    if (resetToSafe) {
      r.x = r.lastSafeX;
      r.y = r.lastSafeY;
      r.vx = 0;
      r.vy = 0;
    }

    updateHUD();

    if (r.hull <= 0) {
      triggerGameOver(message.replace('! -1 HULL', ''));
    } else {
      window.cryoAudio.playHullHit();
      showToast(message, 1700);
    }
  }

  // ==================== UPDATE LOOP ====================
  function updateGame(dt) {
    if (!state || state.paused || state.ended) return;

    state.elapsed += dt;
    const r = state.rover;
    if (r.invulnTimer > 0) r.invulnTimer = Math.max(0, r.invulnTimer - dt);
    if (r.pulseCooldown > 0) r.pulseCooldown = Math.max(0, r.pulseCooldown - dt);
    if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt);
    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - dt);

    // 1. Update Plunger Timers & Animations
    for (const p of state.plungers) {
      if (p.mode === 'timed' && p.active) {
        p.timer -= dt;
        if (p.timer <= 0) {
          p.timer = 0;
          p.active = false;
          showToast('TIMED SOLENOID DE-ENERGIZED', 1200);
        }
      }
      if (p.animThrust > 0) {
        p.animThrust = Math.max(0, p.animThrust - dt * 2.5);
      }
    }

    // 2. Update Gates, Bridges, Magnets
    for (const g of state.gates) {
      const energized = isTargetEnergized(g.id);
      const shouldOpen = g.invert ? !energized : energized;
      const target = shouldOpen ? 1 : 0;
      g.openProgress += (target - g.openProgress) * Math.min(1, dt * 10);
    }

    for (const b of state.bridges) {
      b.active = isTargetEnergized(b.id);
      const target = b.active ? 1 : 0;
      b.animProgress += (target - b.animProgress) * Math.min(1, dt * 10);
    }

    for (const m of state.magnets) {
      m.enabled = m.id ? !isTargetEnergized(m.id) : true;
    }

    // 3. Update Tri-Colour Phase Barriers (CYAN -> AMBER -> RED)
    for (const b of state.barriers) {
      b.stabilized = b.id ? isTargetEnergized(b.id) : false;
      if (b.stabilized) {
        b.phase = 'CYAN';
        b.phaseProgress = 0;
        continue;
      }
      const dC = b.durations.CYAN;
      const dA = b.durations.AMBER;
      const dR = b.durations.RED;
      const total = dC + dA + dR;
      const t = (state.elapsed + b.offset) % total;

      if (t < dC) {
        b.phase = 'CYAN';
        b.phaseProgress = t / dC;
      } else if (t < dC + dA) {
        b.phase = 'AMBER';
        b.phaseProgress = (t - dC) / dA;
      } else {
        b.phase = 'RED';
        b.phaseProgress = (t - dC - dA) / dR;
      }
    }

    // 4. Update Patrolling Mag-Sentinels
    for (const s of state.sentinels) {
      s.angle += dt * 3.8;
      if (s.waypoints.length >= 2) {
        const target = s.waypoints[s.targetIdx];
        const dx = target.x - s.x;
        const dy = target.y - s.y;
        const dist = Math.hypot(dx, dy);
        const step = s.speed * dt;
        if (dist <= step) {
          s.x = target.x;
          s.y = target.y;
          if (s.targetIdx === s.waypoints.length - 1) s.dir = -1;
          else if (s.targetIdx === 0) s.dir = 1;
          s.targetIdx += s.dir;
        } else {
          s.x += (dx / dist) * step;
          s.y += (dy / dist) * step;
        }
      }
    }

    // 5. Rover Input & Physics
    let ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let ay = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    if (ax !== 0 && ay !== 0) {
      const inv = 1 / Math.SQRT2;
      ax *= inv;
      ay *= inv;
    }

    const col = Math.floor(r.x / TILE);
    const row = Math.floor(r.y / TILE);
    const currentTile = (row >= 0 && row < ROWS && col >= 0 && col < COLS) ? state.grid[row][col] : '.';
    const onIceSlick = currentTile === '~';

    const accel = onIceSlick ? 860 : 1280;
    const damping = onIceSlick ? Math.exp(-2.1 * dt) : Math.exp(-7.8 * dt);

    r.vx += ax * accel * dt;
    r.vy += ay * accel * dt;

    // Magnetic Flux Coils force
    for (const m of state.magnets) {
      if (!m.enabled) continue;
      const dx = r.x - m.cx;
      const dy = r.y - m.cy;
      const dist = Math.hypot(dx, dy);
      if (dist > 4 && dist < m.radius) {
        const falloff = 1 - dist / m.radius;
        const sign = m.polarity === 'repel' ? 1 : -1;
        const force = m.strength * (0.4 + 0.6 * falloff);
        r.vx += (dx / dist) * force * sign * dt;
        r.vy += (dy / dist) * force * sign * dt;
      }
    }

    r.vx *= damping;
    r.vy *= damping;

    const maxSpd = onIceSlick ? 290 : 240;
    const spd = Math.hypot(r.vx, r.vy);
    if (spd > maxSpd) {
      r.vx = (r.vx / spd) * maxSpd;
      r.vy = (r.vy / spd) * maxSpd;
    }

    r.x += r.vx * dt;
    r.y += r.vy * dt;

    if (spd > 15) {
      const targetAngle = Math.atan2(r.vy, r.vx);
      let diff = targetAngle - r.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      r.angle += diff * Math.min(1, dt * 14);

      if (Math.random() < 0.45) {
        state.particles.push({
          x: r.x - Math.cos(r.angle) * 12 + (Math.random() - 0.5) * 6,
          y: r.y - Math.sin(r.angle) * 12 + (Math.random() - 0.5) * 6,
          vx: -r.vx * 0.25 + (Math.random() - 0.5) * 20,
          vy: -r.vy * 0.25 + (Math.random() - 0.5) * 20,
          life: 0.28,
          maxLife: 0.28,
          size: 2.2,
          color: onIceSlick ? '#bae6fd' : '#38bdf8'
        });
      }
    }

    // 6. Wall / Gate / Abyss / RED Barrier Collisions
    resolveCircleTileCollisions();

    // 7. Update Safe Respawn Position if standing cleanly on safe tile
    const curCol = Math.floor(r.x / TILE);
    const curRow = Math.floor(r.y / TILE);
    if (curCol >= 0 && curCol < COLS && curRow >= 0 && curRow < ROWS) {
      const ch = state.grid[curRow][curCol];
      const onBarrier = state.barriers.some(
        b => curCol >= b.x && curCol < b.x + b.w && curRow >= b.y && curRow < b.y + b.h
      );
      const onGate = state.gates.some(
        g => curCol >= g.x && curCol < g.x + g.w && curRow >= g.y && curRow < g.y + g.h
      );
      if ((ch === '.' || ch === 'S' || ch === '~') && !onBarrier && !onGate) {
        r.lastSafeX = (curCol + 0.5) * TILE;
        r.lastSafeY = (curRow + 0.5) * TILE;
      }
    }

    // 8. Check Brittle Frost Fractures (F)
    for (const key of state.frostTiles) {
      if (state.shatteredTiles.has(key)) continue;
      const [fc, fr] = key.split(',').map(Number);
      const fx = (fc + 0.5) * TILE;
      const fy = (fr + 0.5) * TILE;
      if (Math.abs(r.x - fx) < 20 && Math.abs(r.y - fy) < 20) {
        state.shatteredTiles.add(key);
        window.cryoAudio.playFrostCrack();
        for (let i = 0; i < 18; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 40 + Math.random() * 110;
          state.particles.push({
            x: fx,
            y: fy,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 0.55,
            maxLife: 0.55,
            size: 3.5,
            color: '#e0f2fe'
          });
        }
        damageHull('FROST FRACTURE SHATTERED! -1 HULL', '#bae6fd', true);
        break;
      }
    }

    // 9. Check Mag-Sentinel Collisions
    for (const s of state.sentinels) {
      const d = Math.hypot(r.x - s.x, r.y - s.y);
      if (d < ROVER_RADIUS + s.radius - 2 && r.invulnTimer <= 0) {
        const nx = (r.x - s.x) / (d || 1);
        const ny = (r.y - s.y) / (d || 1);
        r.vx = nx * 240;
        r.vy = ny * 240;
        damageHull('MAG-SENTINEL COLLISION! -1 HULL', '#f472b6');
        break;
      }
    }

    // 10. Update Pulse Waves & Particles
    for (let i = state.pulseWaves.length - 1; i >= 0; i--) {
      const pw = state.pulseWaves[i];
      pw.radius += dt * 420;
      pw.alpha = Math.max(0, 1 - pw.radius / pw.maxRadius);
      if (pw.radius >= pw.maxRadius) state.pulseWaves.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // 11. Live Score Estimate & HUD Update
    const timePenalty = Math.floor(state.elapsed * 8);
    const hullBonus = r.hull * 150;
    state.liveScore = Math.max(100, 600 + hullBonus - timePenalty);
    updateHUD();

    // 12. Check Destination Reached
    const distToDest = Math.hypot(r.x - state.destPos.x, r.y - state.destPos.y);
    if (distToDest < 22) {
      triggerLevelComplete();
    }
  }

  // ==================== HUD & END STATES ====================
  function updateHUD() {
    if (!state) return;
    const def = state.levelDef;
    ui.hudPhaseBadge.textContent = `PHASE ${String(def.id).padStart(2, '0')} / 20`;
    ui.hudPhaseName.textContent = def.name.toUpperCase();
    ui.hudScore.textContent = state.liveScore.toLocaleString();
    ui.hudTime.textContent = `${state.elapsed.toFixed(1)}s`;
    ui.hudPulses.textContent = String(state.pulsesUsed);
    ui.hudHintPill.textContent = def.hint;

    const pips = ui.hudHullBars.querySelectorAll('.hull-pip');
    pips.forEach((pip, idx) => {
      pip.classList.remove('active', 'danger');
      if (idx < state.rover.hull) {
        pip.classList.add(state.rover.hull === 1 ? 'danger' : 'active');
      }
    });
  }

  function triggerLevelComplete() {
    if (state.ended) return;
    state.ended = true;
    window.cryoAudio.playComplete();

    const def = state.levelDef;
    const baseScore = 500 + def.id * 50;
    const timeBonus = Math.max(0, Math.round((def.parTime * 1.8 - state.elapsed) * 20));
    const hullBonus = state.rover.hull * 150;
    const extraPulses = Math.max(0, state.pulsesUsed - (def.parPulses || 0));
    const pulseBonus = Math.max(0, 150 - extraPulses * 35);
    const total = baseScore + timeBonus + hullBonus + pulseBonus;

    let stars = 1;
    if (state.rover.hull >= 2 && state.elapsed <= def.parTime * 1.45) stars = 2;
    if (state.rover.hull === 3 && state.elapsed <= def.parTime * 1.15) stars = 3;

    const prev = progress.completed[def.id];
    const isNewRecord = !prev || total > prev.bestScore;
    progress.completed[def.id] = {
      stars: Math.max(prev ? prev.stars : 0, stars),
      bestScore: Math.max(prev ? prev.bestScore : 0, total),
      bestTime: prev && prev.bestTime ? Math.min(prev.bestTime, state.elapsed) : state.elapsed
    };
    saveProgress();

    const isFinal = def.id === window.CRYO_LEVELS.length;
    ui.completeEyebrow.textContent = isFinal ? 'ALL 20 VAULT SECTORS MASTERED!' : 'EXTRACTION CONFIRMED';
    ui.completeTitle.textContent = isFinal ? 'VAULT MASTERED' : 'PHASE CLEARED';
    ui.completeSubtitle.textContent = `Phase ${String(def.id).padStart(2, '0')} — ${def.name} (${state.elapsed.toFixed(1)}s)`;

    const starEls = ui.completeStars.querySelectorAll('.star');
    starEls.forEach((el, idx) => el.classList.toggle('lit', idx < stars));

    ui.scBase.textContent = `+${baseScore}`;
    ui.scTime.textContent = `+${timeBonus}`;
    ui.scHull.textContent = `+${hullBonus}`;
    ui.scPulse.textContent = `+${pulseBonus}`;
    ui.scTotal.textContent = total.toLocaleString();
    ui.highscoreBadge.classList.toggle('hidden', !isNewRecord);

    ui.btnNextLevel.classList.toggle('hidden', isFinal);
    modals.complete.classList.add('active');
  }

  function triggerGameOver(reason) {
    if (state.ended) return;
    state.ended = true;
    window.cryoAudio.playGameOver();

    ui.gameoverReason.textContent = reason || 'Rover hull integrity depleted.';
    ui.goPhase.textContent = String(state.levelId).padStart(2, '0');
    ui.goTime.textContent = `${state.elapsed.toFixed(1)}s`;
    ui.goScore.textContent = state.liveScore.toLocaleString();
    modals.gameover.classList.add('active');
  }

  function togglePause(forcePause) {
    if (!state || state.ended || currentScreen !== 'game') return;
    state.paused = typeof forcePause === 'boolean' ? forcePause : !state.paused;
    if (state.paused) {
      ui.pauseSubtitle.textContent = `Phase ${String(state.levelId).padStart(2, '0')} — ${state.levelDef.name}`;
      modals.pause.classList.add('active');
    } else {
      modals.pause.classList.remove('active');
      lastTimestamp = performance.now();
    }
  }

  // ==================== RENDERER ====================
  function renderGame() {
    if (!state) return;
    ctx.save();

    if (state.screenShake > 0) {
      const mag = state.screenShake * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Background floor
    ctx.fillStyle = '#051122';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // 1. Draw Tiles
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * TILE;
        const y = r * TILE;
        const ch = state.grid[r][c];
        const key = `${c},${r}`;

        // Base cryo floor grid
        ctx.fillStyle = ((c + r) % 2 === 0) ? '#08182e' : '#0a1c36';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);

        if (ch === '#') {
          // Cryo Wall
          const grad = ctx.createLinearGradient(x, y, x + TILE, y + TILE);
          grad.addColorStop(0, '#133154');
          grad.addColorStop(1, '#091b33');
          ctx.fillStyle = grad;
          ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);

          ctx.strokeStyle = 'rgba(103, 232, 249, 0.28)';
          ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);

          // Metallic corner rivets
          ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
          ctx.fillRect(x + 5, y + 5, 3, 3);
          ctx.fillRect(x + TILE - 8, y + TILE - 8, 3, 3);
        } else if (ch === '~') {
          // Cryo-Ice Slick
          ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
          ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.4)';
          ctx.beginPath();
          ctx.moveTo(x + 8, y + 14);
          ctx.lineTo(x + 22, y + 8);
          ctx.moveTo(x + 18, y + 38);
          ctx.lineTo(x + 38, y + 22);
          ctx.stroke();
        } else if (ch === 'X' || state.shatteredTiles.has(key)) {
          // Cryo-Abyss Pit
          ctx.fillStyle = '#02060d';
          ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.18)';
          ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
        } else if (ch === 'F') {
          // Brittle Frost Fracture (intact)
          const pulse = 0.65 + 0.35 * Math.sin(state.elapsed * 4 + c + r);
          ctx.fillStyle = `rgba(186, 230, 253, ${0.14 * pulse})`;
          ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
          ctx.strokeStyle = `rgba(224, 242, 254, ${0.75 * pulse})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x + 7, y + 9);
          ctx.lineTo(x + 22, y + 21);
          ctx.lineTo(x + 17, y + 36);
          ctx.moveTo(x + 22, y + 21);
          ctx.lineTo(x + 39, y + 15);
          ctx.moveTo(x + 25, y + 23);
          ctx.lineTo(x + 37, y + 39);
          ctx.stroke();
          ctx.lineWidth = 1;
        }
      }
    }

    // 2. Draw Power Conduits (Plungers -> Targets)
    for (const p of state.plungers) {
      for (const tid of p.targets || []) {
        const targetPos = findTargetCenter(tid);
        if (!targetPos) continue;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p.cx, p.cy);
        ctx.lineTo(targetPos.x, targetPos.y);
        if (p.active) {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.62)';
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 6]);
          ctx.lineDashOffset = -state.elapsed * 45;
        } else {
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 6]);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Draw Cryo-Bridges
    for (const b of state.bridges) {
      const bx = b.x * TILE;
      const by = b.y * TILE;
      const bw = b.w * TILE;
      const bh = b.h * TILE;
      if (b.animProgress > 0.05) {
        ctx.save();
        ctx.fillStyle = `rgba(34, 211, 238, ${0.34 * b.animProgress})`;
        ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.85 * b.animProgress})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 3, by + 3, bw - 6, bh - 6);
        ctx.restore();
      }
    }

    // 4. Draw Magnetic Flux Coils
    for (const m of state.magnets) {
      ctx.save();
      const isRepel = m.polarity === 'repel';
      const baseColor = !m.enabled
        ? '100, 116, 139'
        : isRepel
          ? '244, 63, 94'
          : '168, 85, 247';

      // Field rings
      if (m.enabled) {
        for (let i = 0; i < 3; i++) {
          const prog = ((state.elapsed * (isRepel ? 0.8 : -0.8) + i / 3) % 1 + 1) % 1;
          const rad = 16 + prog * (m.radius - 16);
          ctx.beginPath();
          ctx.arc(m.cx, m.cy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${baseColor}, ${(1 - prog) * 0.42})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(m.cx, m.cy, 15, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${baseColor}, ${m.enabled ? 0.3 : 0.15})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${baseColor}, ${m.enabled ? 0.95 : 0.4})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = '700 11px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.enabled ? (isRepel ? 'REP' : 'ATR') : 'OFF', m.cx, m.cy);
      ctx.restore();
    }

    // 5. Draw Start & Destination Pads
    drawStartPad(state.startPos.x, state.startPos.y);
    drawDestinationPad(state.destPos.x, state.destPos.y);

    // 6. Draw Cryo-Gates
    for (const g of state.gates) {
      const gx = g.x * TILE;
      const gy = g.y * TILE;
      const gw = g.w * TILE;
      const gh = g.h * TILE;
      const closedFrac = 1 - g.openProgress;

      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.strokeRect(gx + 2, gy + 2, gw - 4, gh - 4);
      if (closedFrac > 0.04) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
        ctx.fillRect(gx + 4, gy + 4, (gw - 8), (gh - 8) * closedFrac);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(gx + 4, gy + 4, gw - 8, (gh - 8) * closedFrac);
      }
      ctx.restore();
    }

    // 7. Draw Tri-Colour Phase Barriers
    for (const b of state.barriers) {
      const bx = b.x * TILE;
      const by = b.y * TILE;
      const bw = b.w * TILE;
      const bh = b.h * TILE;

      let rgb = '34, 211, 238';
      let label = 'OPEN';
      if (b.phase === 'AMBER') {
        rgb = '245, 158, 11';
        label = 'SHIFT';
      } else if (b.phase === 'RED') {
        rgb = '239, 68, 68';
        label = 'LOCK';
      }

      ctx.save();
      if (b.phase === 'RED') {
        ctx.fillStyle = `rgba(${rgb}, 0.38)`;
        ctx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
        ctx.strokeStyle = `rgba(${rgb}, 0.95)`;
        ctx.lineWidth = 3;
        ctx.strokeRect(bx + 4, by + 4, bw - 8, bh - 8);
      } else if (b.phase === 'AMBER') {
        const flicker = 0.45 + 0.45 * Math.sin(state.elapsed * 22);
        ctx.fillStyle = `rgba(${rgb}, ${0.2 * flicker})`;
        ctx.fillRect(bx + 4, by + 4, bw - 8, bh - 8);
        ctx.strokeStyle = `rgba(${rgb}, ${0.9 * flicker})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(bx + 4, by + 4, bw - 8, bh - 8);
      } else {
        ctx.fillStyle = `rgba(${rgb}, 0.1)`;
        ctx.fillRect(bx + 6, by + 6, bw - 12, bh - 12);
        ctx.strokeStyle = `rgba(${rgb}, 0.45)`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 6]);
        ctx.strokeRect(bx + 6, by + 6, bw - 12, bh - 12);
      }

      // Phase indicator badge & progress bar
      const cx = bx + bw / 2;
      const cy = by + bh / 2;
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(4, 12, 24, 0.86)';
      ctx.fillRect(cx - 19, cy - 10, 38, 20);
      ctx.strokeStyle = `rgb(${rgb})`;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cx - 19, cy - 10, 38, 20);

      ctx.fillStyle = `rgb(${rgb})`;
      ctx.font = '700 9px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.stabilized ? 'SYNC' : label, cx, cy - 1);

      if (!b.stabilized) {
        ctx.fillStyle = `rgba(${rgb}, 0.9)`;
        ctx.fillRect(cx - 17, cy + 6, 34 * (1 - b.phaseProgress), 2.5);
      }
      ctx.restore();
    }

    // 8. Draw Magnetic Plungers
    for (const p of state.plungers) {
      const dist = Math.hypot(p.cx - state.rover.x, p.cy - state.rover.y);
      const inRange = dist <= PULSE_RANGE;

      ctx.save();
      // Pulse activation range ring
      ctx.beginPath();
      ctx.arc(p.cx, p.cy, 22, 0, Math.PI * 2);
      ctx.strokeStyle = inRange
        ? 'rgba(103, 232, 249, 0.95)'
        : p.active
          ? 'rgba(34, 211, 238, 0.6)'
          : 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = inRange ? 2.5 : 1.5;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Plunger housing
      ctx.beginPath();
      ctx.arc(p.cx, p.cy, 15, 0, Math.PI * 2);
      ctx.fillStyle = p.active ? '#0891b2' : '#1e293b';
      ctx.fill();
      ctx.strokeStyle = p.active ? '#67e8f9' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Inner piston core
      const coreR = 7 + p.animThrust * 4;
      ctx.beginPath();
      ctx.arc(p.cx, p.cy, coreR, 0, Math.PI * 2);
      ctx.fillStyle = p.active ? '#a5f3fc' : '#fbbf24';
      ctx.fill();

      // Timed arc if timed plunger is active
      if (p.mode === 'timed' && p.active) {
        const frac = p.timer / (p.duration || 6);
        ctx.beginPath();
        ctx.arc(p.cx, p.cy, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      if (inRange) {
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '700 9px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SPACE', p.cx, p.cy - 28);
      } else if (p.mode === 'timed') {
        ctx.fillStyle = p.active ? '#67e8f9' : '#fbbf24';
        ctx.font = '700 9px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.active ? `${p.timer.toFixed(1)}s` : 'TIMER', p.cx, p.cy - 27);
      } else if (p.mode === 'toggle') {
        ctx.fillStyle = '#bae6fd';
        ctx.font = '700 9px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TOGGLE', p.cx, p.cy - 27);
      }
      ctx.restore();
    }

    // 9. Draw Mag-Sentinels & Rail Tracks
    for (const s of state.sentinels) {
      ctx.save();
      if (s.waypoints.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(s.waypoints[0].x, s.waypoints[0].y);
        for (let i = 1; i < s.waypoints.length; i++) {
          ctx.lineTo(s.waypoints[i].x, s.waypoints[i].y);
        }
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.28)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.beginPath();
      ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(219, 39, 119, 0.35)';
      ctx.fill();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Spinning blades
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.lineTo(s.radius + 3, 0);
        ctx.strokeStyle = '#fbcfe8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 10. Draw Pulse Waves & Particles
    for (const pw of state.pulseWaves) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pw.x, pw.y, pw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(103, 232, 249, ${pw.alpha})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 11. Draw Magnetic Vehicle (Rover)
    drawRover();

    // Damage screen tint
    if (state.hitFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${state.hitFlash * 0.55})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    ctx.restore();
  }

  function findTargetCenter(targetId) {
    const g = state.gates.find(item => item.id === targetId);
    if (g) return { x: (g.x + g.w / 2) * TILE, y: (g.y + g.h / 2) * TILE };
    const b = state.bridges.find(item => item.id === targetId);
    if (b) return { x: (b.x + b.w / 2) * TILE, y: (b.y + b.h / 2) * TILE };
    const bar = state.barriers.find(item => item.id === targetId);
    if (bar) return { x: (bar.x + bar.w / 2) * TILE, y: (bar.y + bar.h / 2) * TILE };
    const m = state.magnets.find(item => item.id === targetId);
    if (m) return { x: m.cx, y: m.cy };
    return null;
  }

  function drawStartPad(x, y) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fill();
    ctx.restore();
  }

  function drawDestinationPad(x, y) {
    ctx.save();
    const pulse = 0.75 + 0.25 * Math.sin(state.elapsed * 5);
    ctx.translate(x, y);

    // Outer rotating ring
    ctx.save();
    ctx.rotate(state.elapsed * 1.4);
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.85 * pulse})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 5]);
    ctx.stroke();
    ctx.restore();

    // Inner beacon
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 17);
    grad.addColorStop(0, '#ecfeff');
    grad.addColorStop(0.5, '#22d3ee');
    grad.addColorStop(1, 'rgba(6, 182, 212, 0.08)');
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.fillStyle = '#031526';
    ctx.font = '700 9px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', 0, 0.5);
    ctx.restore();
  }

  function drawRover() {
    const r = state.rover;
    if (r.invulnTimer > 0 && Math.floor(r.invulnTimer * 16) % 2 === 0) {
      return; // Blink during invulnerability
    }

    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.angle);

    // Magnetic aura ring
    ctx.beginPath();
    ctx.arc(0, 0, ROVER_RADIUS + 3, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Wheels / Magnetic Treads
    ctx.fillStyle = '#0f2947';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-11, -13, 22, 5);
    ctx.strokeRect(-11, -13, 22, 5);
    ctx.fillRect(-11, 8, 22, 5);
    ctx.strokeRect(-11, 8, 22, 5);

    // Main Chassis
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(6, -10);
    ctx.lineTo(-12, -8);
    ctx.lineTo(-12, 8);
    ctx.lineTo(6, 10);
    ctx.closePath();
    const chassisGrad = ctx.createLinearGradient(-12, 0, 14, 0);
    chassisGrad.addColorStop(0, '#0284c7');
    chassisGrad.addColorStop(1, '#67e8f9');
    ctx.fillStyle = chassisGrad;
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Solenoid Coil Core
    ctx.beginPath();
    ctx.arc(-1, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#041428';
    ctx.fill();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.restore();
  }

  // ==================== MAIN GAME LOOP ====================
  function gameLoop(timestamp) {
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;

    if (currentScreen === 'game' && state) {
      updateGame(dt);
      renderGame();
    }
    rafId = requestAnimationFrame(gameLoop);
  }

  // ==================== BACKGROUND CRYO PARTICLES ====================
  const bgParticles = [];
  function resizeBg() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);

  for (let i = 0; i < 42; i++) {
    bgParticles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1 + Math.random() * 2.2,
      vy: 12 + Math.random() * 24,
      vx: (Math.random() - 0.5) * 12,
      alpha: 0.15 + Math.random() * 0.35
    });
  }

  function animateBg() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    for (const p of bgParticles) {
      p.y += p.vy * 0.016;
      p.x += p.vx * 0.016;
      if (p.y > bgCanvas.height) { p.y = -4; p.x = Math.random() * bgCanvas.width; }
      if (p.x < 0) p.x = bgCanvas.width;
      if (p.x > bgCanvas.width) p.x = 0;
      bgCtx.fillStyle = `rgba(125, 211, 252, ${p.alpha})`;
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bgCtx.fill();
    }
    requestAnimationFrame(animateBg);
  }
  animateBg();

  // ==================== INPUT HANDLING ====================
  function setKeyFromCode(code, down) {
    if (code === 'KeyW' || code === 'ArrowUp') keys.up = down;
    if (code === 'KeyS' || code === 'ArrowDown') keys.down = down;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.left = down;
    if (code === 'KeyD' || code === 'ArrowRight') keys.right = down;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (currentScreen === 'game') e.preventDefault();
    }

    setKeyFromCode(e.code, true);

    if (currentScreen === 'game' && state) {
      if ((e.code === 'Space' || e.code === 'KeyE') && !e.repeat) {
        triggerPulse();
      } else if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) {
        togglePause();
      } else if (e.code === 'KeyR' && !e.repeat && !state.ended) {
        startLevel(state.levelId);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    setKeyFromCode(e.code, false);
  });

  window.addEventListener('blur', () => {
    keys.up = keys.down = keys.left = keys.right = false;
  });

  // Touch D-pad & Pulse controls
  document.querySelectorAll('.dpad-btn').forEach(btn => {
    const dir = btn.dataset.dir;
    const press = (e) => { e.preventDefault(); keys[dir] = true; };
    const release = (e) => { e.preventDefault(); keys[dir] = false; };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
  });

  document.getElementById('btn-touch-pulse').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerPulse();
  });

  // ==================== UI BUTTON BINDINGS ====================
  document.getElementById('btn-play').addEventListener('click', () => {
    window.cryoAudio.playClick();
    const stats = getProgressStats();
    startLevel(stats.nextPhase);
  });

  document.getElementById('btn-level-select').addEventListener('click', () => {
    window.cryoAudio.playClick();
    showScreen('levels');
  });

  document.getElementById('btn-instructions').addEventListener('click', () => {
    window.cryoAudio.playClick();
    returnToPauseFromInstructions = false;
    showScreen('instructions');
  });

  document.getElementById('btn-levels-back').addEventListener('click', () => {
    window.cryoAudio.playClick();
    showScreen('menu');
  });

  document.getElementById('btn-inst-back').addEventListener('click', () => {
    window.cryoAudio.playClick();
    if (returnToPauseFromInstructions && state) {
      showScreen('game');
      modals.pause.classList.add('active');
    } else {
      showScreen('menu');
    }
  });

  document.getElementById('btn-inst-play').addEventListener('click', () => {
    window.cryoAudio.playClick();
    if (returnToPauseFromInstructions && state) {
      showScreen('game');
      togglePause(false);
    } else {
      startLevel(getProgressStats().nextPhase);
    }
  });

  function handleToggleSound() {
    progress.sound = !progress.sound;
    window.cryoAudio.setEnabled(progress.sound);
    saveProgress();
    updateSoundButtons();
    if (progress.sound) window.cryoAudio.playClick();
  }

  ui.btnMenuSound.addEventListener('click', handleToggleSound);
  ui.btnHudSound.addEventListener('click', handleToggleSound);

  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    if (window.confirm('Reset all 20 phases progress, stars, and high scores?')) {
      progress.completed = {};
      saveProgress();
      refreshMenuUI();
      window.cryoAudio.playClick();
    }
  });

  // HUD Controls
  document.getElementById('btn-hud-pause').addEventListener('click', () => {
    window.cryoAudio.playClick();
    togglePause();
  });

  document.getElementById('btn-hud-restart').addEventListener('click', () => {
    window.cryoAudio.playClick();
    if (state) startLevel(state.levelId);
  });

  // Pause Modal
  document.getElementById('btn-resume').addEventListener('click', () => {
    window.cryoAudio.playClick();
    togglePause(false);
  });

  document.getElementById('btn-pause-restart').addEventListener('click', () => {
    window.cryoAudio.playClick();
    if (state) startLevel(state.levelId);
  });

  document.getElementById('btn-pause-instructions').addEventListener('click', () => {
    window.cryoAudio.playClick();
    closeAllModals();
    returnToPauseFromInstructions = true;
    showScreen('instructions');
  });

  document.getElementById('btn-pause-levels').addEventListener('click', () => {
    window.cryoAudio.playClick();
    closeAllModals();
    showScreen('levels');
  });

  document.getElementById('btn-pause-menu').addEventListener('click', () => {
    window.cryoAudio.playClick();
    closeAllModals();
    showScreen('menu');
  });

  // Level Complete Modal
  ui.btnNextLevel.addEventListener('click', () => {
    window.cryoAudio.playClick();
    if (state && state.levelId < window.CRYO_LEVELS.length) {
      startLevel(state.levelId + 1);
    }
  });

  document.getElementById('btn-complete-replay').addEventListener('click', () => {
    window.cryoAudio.playClick();
    if (state) startLevel(state.levelId);
  });

  document.getElementById('btn-complete-levels').addEventListener('click', () => {
    window.cryoAudio.playClick();
    closeAllModals();
    showScreen('levels');
  });

  document.getElementById('btn-complete-menu').addEventListener('click', () => {
    window.cryoAudio.playClick();
    closeAllModals();
    showScreen('menu');
  });

  // Game Over Modal
  document.getElementById('btn-gameover-retry').addEventListener('click', () => {
    window.cryoAudio.playClick();
    if (state) startLevel(state.levelId);
  });

  document.getElementById('btn-gameover-levels').addEventListener('click', () => {
    window.cryoAudio.playClick();
    closeAllModals();
    showScreen('levels');
  });

  document.getElementById('btn-gameover-menu').addEventListener('click', () => {
    window.cryoAudio.playClick();
    closeAllModals();
    showScreen('menu');
  });

  // Initial UI render
  refreshMenuUI();
})();
