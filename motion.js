(() => {
  const PAPER = '#f6f6f6';
  const INK = '#101010';
  const tiles = Array.from(document.querySelectorAll('.tile')).map(button => ({
    button,
    mode: button.dataset.mode,
    canvas: button.querySelector('canvas'),
    ctx: button.querySelector('canvas').getContext('2d')
  }));
  const mosaic = document.querySelector('.mosaic');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const precisePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const narrowScreen = window.matchMedia('(max-width: 720px)');
  const pointer = { x: .5, y: .45 };
  const pattern = makeCellularPattern(160, 160);
  const layouts = {
    desktop: {
      columns: 12, rows: 3,
      positions: {
        epistemology: [1, 5, 1, 2], decision: [6, 3, 1, 1], agentic: [9, 4, 1, 1],
        behavioural: [6, 3, 2, 1], hci: [9, 2, 2, 1], meta: [11, 2, 2, 1],
        ux: [1, 3, 3, 1], ai: [4, 3, 3, 1], forecasting: [7, 6, 3, 1]
      }
    },
    mobile: {
      columns: 2, rows: 6,
      positions: {
        epistemology: [1, 2, 1, 2], decision: [1, 1, 3, 1], agentic: [2, 1, 3, 1],
        behavioural: [1, 1, 4, 1], hci: [2, 1, 4, 1], meta: [1, 1, 5, 1],
        ux: [2, 1, 5, 1], ai: [1, 1, 6, 1], forecasting: [2, 1, 6, 1]
      }
    }
  };
  let activeMode = null;
  let activeTile = null;
  let pinned = false;
  let lastPreview = 0;
  let lastActive = 0;

  function resizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return { width: rect.width, height: rect.height, dpr };
  }

  function renderCanvas(canvas, ctx, mode, time, compact, focused = false) {
    const { width, height, dpr } = resizeCanvas(canvas);
    if (width < 2 || height < 2) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(ctx, mode, width, height, time, compact, focused);
  }

  function drawScene(ctx, mode, w, h, t, compact, focused) {
    const dark = mode === 'behavioural' || mode === 'ai';
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = dark ? INK : PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = dark ? PAPER : INK;
    ctx.strokeStyle = dark ? PAPER : INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    switch (mode) {
      case 'epistemology': drawEpistemology(ctx, w, h, t, compact, focused); break;
      case 'decision': drawDecision(ctx, w, h, t, compact); break;
      case 'agentic': drawAgentic(ctx, w, h, t, compact); break;
      case 'behavioural': drawBehavioural(ctx, w, h, t, compact); break;
      case 'hci': drawHCI(ctx, w, h, t, compact, focused); break;
      case 'meta': drawMeta(ctx, w, h, t, compact); break;
      case 'ux': drawUX(ctx, w, h, t, compact); break;
      case 'ai': drawAI(ctx, w, h, t, compact); break;
      case 'forecasting': drawForecasting(ctx, w, h, t, compact); break;
    }
    ctx.restore();
  }

  // Two independently moving signals make a third structure at their overlap.
  function drawEpistemology(ctx, w, h, t, compact, focused) {
    const step = compact ? 15 : 19;
    const reach = compact ? .65 : 1;
    const cx = (focused ? pointer.x : .5) * w;
    const cy = (focused ? pointer.y : .45) * h;
    for (let y = step * .5; y < h; y += step) {
      for (let x = step * .5; x < w; x += step) {
        const px = x / w;
        const py = y / h;
        const a = Math.sin(px * 19 + py * 7 - t * .46);
        const b = Math.cos(px * 8 - py * 17 + t * .37);
        const proximity = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / ((w * .28) ** 2));
        const value = Math.max(0, ((a + 1) * (b + 1)) * .25 + proximity * .2);
        const radius = (.7 + Math.pow(value, 2.2) * step * .34) * reach;
        ctx.globalAlpha = .18 + Math.min(.82, value * .8);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // A set of plausible paths fans outward; one path gathers visual weight.
  function drawDecision(ctx, w, h, t, compact) {
    const count = compact ? 15 : 31;
    for (let i = 0; i < count; i++) {
      const n = (i - (count - 1) / 2) / ((count - 1) / 2);
      const certainty = Math.exp(-Math.abs(n) * 4);
      const sway = Math.sin(t * .55 + i * .38) * h * .025;
      const end = h * (.48 + n * .47) + sway;
      ctx.globalAlpha = .13 + certainty * .69;
      ctx.lineWidth = compact ? (i === Math.floor(count / 2) ? 2 : 1) : 1 + certainty * 2.6;
      ctx.beginPath();
      ctx.moveTo(-w * .04, h * .47);
      ctx.bezierCurveTo(w * .29, h * .47, w * .46, h * (.47 + n * .17), w * .72, h * (.48 + n * .38));
      ctx.quadraticCurveTo(w * .86, end + sway, w * 1.04, end);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Many autonomous units phase-align into a visible collective rhythm.
  function drawAgentic(ctx, w, h, t, compact) {
    const columns = compact ? 22 : Math.min(42, Math.round(w / 31));
    const rows = compact ? 12 : Math.min(26, Math.round(h / 28));
    const sx = w / columns;
    const sy = h / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const pulse = Math.sin(col * .38 + row * .22 - t * .66);
        const driftX = Math.sin(row * .72 + t * .45) * sx * .27;
        const driftY = Math.cos(col * .39 - t * .5) * sy * .42;
        const coherence = Math.sin((col / columns - row / rows) * 13 + t * .33);
        const size = Math.min(sx, sy) * (.13 + .22 * (pulse + 1) * .5);
        const x = (col + .5) * sx + driftX;
        const y = (row + .5) * sy + driftY;
        ctx.globalAlpha = .25 + .75 * (coherence + 1) * .5;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Repetition becomes a pattern, then a small deviation changes the whole field.
  function drawBehavioural(ctx, w, h, t, compact) {
    const columns = compact ? 39 : Math.min(95, Math.round(w / 16));
    const rows = compact ? 15 : Math.min(47, Math.round(h / 15));
    const sx = w / columns;
    const sy = h / rows;
    for (let row = 0; row < rows; row++) {
      const deviation = Math.sin(row * .21 + t * .38) * 3.2;
      for (let col = 0; col < columns; col++) {
        const beat = Math.sin(col * .52 + deviation + Math.sin(t * .6 + row * .15));
        if (beat > -.12) {
          const x = col * sx + sx * .33;
          const length = sy * (.22 + .49 * (beat + 1) * .5);
          ctx.globalAlpha = .36 + .64 * (beat + 1) * .5;
          ctx.fillRect(x, row * sy + (sy - length) / 2, Math.max(1, sx * .18), length);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  // The field makes room for the person moving through it.
  function drawHCI(ctx, w, h, t, compact, focused) {
    const lines = compact ? 17 : 36;
    const px = focused ? pointer.x * w : w * .62;
    const py = focused ? pointer.y * h : h * .37;
    const radius = Math.max(w, h) * (compact ? .35 : .23);
    ctx.lineWidth = compact ? 1 : 1.25;
    for (let i = 0; i < lines; i++) {
      const base = (i + .5) * h / lines;
      ctx.globalAlpha = .3 + (i % 5 === 0 ? .45 : .16);
      ctx.beginPath();
      for (let x = -6; x <= w + 12; x += compact ? 8 : 13) {
        const dx = x - px;
        const dy = base - py;
        const weight = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
        const sign = dy >= 0 ? 1 : -1;
        const y = base + sign * weight * radius * .34 + Math.sin(x * .011 + t * .45 + i * .14) * weight * 5;
        if (x === -6) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (focused) {
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Each enclosing frame adjusts in response to its predecessor.
  function drawMeta(ctx, w, h, t, compact) {
    const count = compact ? 13 : 26;
    const outer = Math.min(w * .82, h * .84);
    const cx = w * .5;
    const cy = h * (compact ? .39 : .43);
    ctx.lineWidth = compact ? 1 : 1.2;
    for (let i = 0; i < count; i++) {
      const size = outer * (1 - i / (count + 1));
      const angle = Math.sin(t * .28 + i * .22) * (.035 + i * .004);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.globalAlpha = .22 + (i % 4 === 0 ? .53 : .17);
      ctx.strokeRect(-size / 2, -size / 2, size, size);
      ctx.restore();
    }
  }

  // Loose parts repeatedly resolve into a legible system.
  function drawUX(ctx, w, h, t, compact) {
    const columns = compact ? 6 : 12;
    const rows = compact ? 5 : 8;
    const cycle = (1 - Math.cos(t * .68)) / 2;
    const align = cycle * cycle * (3 - 2 * cycle);
    const sx = w / (columns + 1);
    const sy = h / (rows + 1);
    for (let i = 0; i < columns * rows; i++) {
      const col = i % columns;
      const row = Math.floor(i / columns);
      const targetX = (col + 1) * sx;
      const targetY = (row + 1) * sy;
      const looseX = w * (.08 + .84 * noise(i * 3 + 2));
      const looseY = h * (.08 + .84 * noise(i * 7 + 4));
      const x = looseX + (targetX - looseX) * align;
      const y = looseY + (targetY - looseY) * align;
      const width = sx * (.22 + .4 * noise(i * 11 + 6));
      const height = Math.max(2, sy * .09);
      ctx.globalAlpha = .32 + .68 * align;
      ctx.fillRect(x - width / 2, y - height / 2, width, height);
    }
    ctx.globalAlpha = 1;
  }

  // A simple local rule creates a larger, surprising structure.
  function drawAI(ctx, w, h, t, compact) {
    const size = compact ? 11 : 17;
    const columns = Math.min(118, Math.ceil(w / size));
    const rows = Math.min(90, Math.ceil(h / size));
    const start = Math.floor(t * 3) % 70;
    const left = Math.floor((160 - columns) / 2);
    ctx.globalAlpha = compact ? .8 : .93;
    for (let row = 0; row < rows; row++) {
      const cells = pattern[(row + start) % pattern.length];
      for (let col = 0; col < columns; col++) {
        if (cells[col + left]) {
          ctx.fillRect(col * size, row * size, size * .72, size * .72);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  // Futures separate gently as the time horizon extends.
  function drawForecasting(ctx, w, h, t, compact) {
    const count = compact ? 15 : 39;
    const steps = compact ? 48 : 100;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) / ((count - 1) / 2);
      const center = 1 - Math.abs(spread);
      ctx.globalAlpha = .11 + center * .4;
      ctx.lineWidth = compact ? 1 : .9 + center * 1.5;
      ctx.beginPath();
      for (let j = 0; j <= steps; j++) {
        const progress = j / steps;
        const x = progress * w;
        const uncertainty = Math.pow(progress, 1.7);
        const wave = Math.sin(progress * 10 - t * .4 + i * .19) * h * .02 * progress;
        const y = h * .43 + spread * h * .47 * uncertainty + wave;
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function noise(n) {
    const value = Math.sin(n * 127.1 + 3.77) * 43758.5453;
    return value - Math.floor(value);
  }

  function makeCellularPattern(columns, rows) {
    const result = [];
    let current = new Uint8Array(columns);
    current[Math.floor(columns / 2)] = 1;
    for (let y = 0; y < rows; y++) {
      result.push(current);
      const next = new Uint8Array(columns);
      for (let x = 1; x < columns - 1; x++) {
        const left = current[x - 1];
        const center = current[x];
        const right = current[x + 1];
        next[x] = left ^ (center | right);
      }
      current = next;
    }
    return result;
  }

  function updateGrid() {
    const layout = narrowScreen.matches ? layouts.mobile : layouts.desktop;
    const columns = Array(layout.columns).fill(1);
    const rows = Array(layout.rows).fill(1);
    if (activeMode) {
      const [column, columnSpan, row, rowSpan] = layout.positions[activeMode];
      const columnWeight = narrowScreen.matches ? 1.12 : 1.65;
      const rowWeight = narrowScreen.matches ? (rowSpan > 1 ? 1.4 : 1.7) : (rowSpan > 1 ? 1.32 : 1.58);
      for (let i = column - 1; i < column - 1 + columnSpan; i++) columns[i] = columnWeight;
      for (let i = row - 1; i < row - 1 + rowSpan; i++) rows[i] = rowWeight;
    }
    mosaic.style.gridTemplateColumns = columns.map(weight => weight + 'fr').join(' ');
    mosaic.style.gridTemplateRows = rows.map(weight => weight + 'fr').join(' ');
    mosaic.classList.toggle('has-active', Boolean(activeMode));
    for (const tile of tiles) {
      const selected = tile.mode === activeMode;
      tile.button.classList.toggle('is-active', selected);
      tile.button.setAttribute('aria-pressed', String(selected));
    }
  }

  function activate(mode, button, pin) {
    if (pinned && !pin) return;
    if (pinned && pin && activeMode === mode) {
      clearActive();
      return;
    }
    activeMode = mode;
    activeTile = button;
    pinned = Boolean(pin);
    updateGrid();
    if (reducedMotion.matches) renderStatic();
  }

  function clearActive() {
    activeMode = null;
    activeTile = null;
    pinned = false;
    updateGrid();
    if (reducedMotion.matches) renderStatic();
  }

  for (const tile of tiles) {
    tile.button.addEventListener('pointerenter', event => {
      if (precisePointer.matches && (event.pointerType === 'mouse' || event.pointerType === 'pen')) activate(tile.mode, tile.button, false);
    });
    tile.button.addEventListener('focus', () => {
      if (!pinned) activate(tile.mode, tile.button, false);
    });
    tile.button.addEventListener('click', () => activate(tile.mode, tile.button, true));
  }
  mosaic.addEventListener('pointerleave', () => {
    if (!pinned && activeMode) clearActive();
  });
  mosaic.addEventListener('focusout', event => {
    if (!pinned && !mosaic.contains(event.relatedTarget)) clearActive();
  });
  document.addEventListener('pointerdown', event => {
    if (pinned && !mosaic.contains(event.target)) clearActive();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activeMode) clearActive();
  });
  window.addEventListener('pointermove', event => {
    if (!activeTile) return;
    const rect = activeTile.getBoundingClientRect();
    pointer.x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    pointer.y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  }, { passive: true });
  window.addEventListener('resize', () => {
    updateGrid();
    lastPreview = 0;
    lastActive = 0;
    if (reducedMotion.matches) renderStatic();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) renderStatic();
  });

  function renderStatic() {
    for (const tile of tiles) renderCanvas(tile.canvas, tile.ctx, tile.mode, 1.3, true, tile.mode === activeMode);
  }

  function animate(now) {
    if (!reducedMotion.matches && document.visibilityState === 'visible') {
      if (now - lastPreview > 65) {
        for (const tile of tiles) {
          if (tile.mode !== activeMode) renderCanvas(tile.canvas, tile.ctx, tile.mode, now / 1000, true);
        }
        lastPreview = now;
      }
      if (activeMode && now - lastActive > 32) {
        const tile = tiles.find(item => item.mode === activeMode);
        renderCanvas(tile.canvas, tile.ctx, tile.mode, now / 1000, true, true);
        lastActive = now;
      }
    }
    requestAnimationFrame(animate);
  }

  updateGrid();
  renderStatic();
  requestAnimationFrame(animate);
})();
