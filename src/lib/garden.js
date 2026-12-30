/**
 * The night sky, fireworks and tulip bouquet, painted on one canvas.
 * Everything is drawn small, then cut into tiny letters that spell the name.
 */
export function createGarden(cv, { name, reserve = () => 80, onReady = () => {}, onBurst = () => {} }) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* ---------- letter canvas: paint small, then cut every pixel into a letter ---------- */
  const c = cv.getContext('2d'),
    lo = document.createElement('canvas'),
    L = lo.getContext('2d'),
    hi = document.createElement('canvas'),
    H = hi.getContext('2d');
  let W, Hh, cw, ch, dpr, mask, U, cx, cy;
  function size() {
    W = innerWidth;
    Hh = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, W < 700 ? 3 : 2);
    const top = Math.max(24, Hh * 0.04) + Math.min(46, Math.max(28, W * 0.08)) + 42,
      bot = reserve(W),
      free = Hh - top - bot;
    U = Math.min(W * 0.77, free / 1.62, 560);
    cx = W / 2;
    cy = top + U * 1.3 + (free - U * 1.62) * 0.45;
    cw = Math.max(3, Math.round((U / 160) * dpr));
    ch = Math.round(cw * 1.3);
    cv.width = hi.width = (W * dpr) | 0;
    cv.height = hi.height = (Hh * dpr) | 0;
    lo.width = Math.ceil(cv.width / cw);
    lo.height = Math.ceil(cv.height / ch);
    const s = (name.toUpperCase() + '2027').split(''),
      n = s.length,
      t = document.createElement('canvas');
    t.width = cw * n;
    t.height = ch * n;
    const g = t.getContext('2d');
    g.font = `700 ${ch * 1.05}px "Courier New",monospace`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) g.fillText(s[(x + y * 3) % n], (x + 0.5) * cw, (y + 0.55) * ch);
    mask = H.createPattern(t, 'repeat');
  }
  size();
  addEventListener('resize', size);

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    ease = (v) => {
      v = clamp(v);
      return v * v * (3 - 2 * v);
    },
    back = (v) => {
      v = clamp(v) - 1;
      return 1 + 2.7 * v * v * v + 1.7 * v * v;
    };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
    rgb = (a) => `rgb(${a.map((v) => v | 0)})`;
  const TINT = [
    [
      [150, 28, 70],
      [236, 92, 138],
      [255, 184, 206],
    ],
    [
      [176, 38, 34],
      [244, 98, 84],
      [255, 178, 150],
    ],
    [
      [176, 140, 120],
      [250, 226, 214],
      [255, 252, 246],
    ],
    [
      [190, 118, 24],
      [250, 196, 72],
      [255, 236, 160],
    ],
    [
      [104, 66, 150],
      [176, 134, 220],
      [226, 202, 250],
    ],
  ];
  const GREEN = [
    [34, 74, 40],
    [84, 142, 78],
    [150, 196, 124],
  ];
  const F = [];
  [
    [3, -1, 0.19],
    [5, -0.885, 0.17],
    [6, -0.755, 0.16],
    [6, -0.62, 0.138],
    [5, -0.49, 0.122],
    [2, -0.385, 0.13],
  ].forEach(([n, y, d], r) => {
    for (let i = 0; i < n; i++) {
      const k = i - (n - 1) / 2;
      F.push({
        x: k * d + Math.sin(r * 9 + i * 5) * 0.012,
        y: y + Math.abs(k) * 0.022 + Math.cos(i * 7 + r) * 0.012,
        c: TINT[(2 * k + 2 * r + 10) % 5],
        d: ((i * 7 + r * 5) % 11) / 11,
        s: 0.2 - 0.004 * r,
      });
    }
  });
  const PUFF = [
    [-0.42, -0.93],
    [0.42, -0.93],
    [-0.1, -1.11],
    [0.1, -1.11],
    [-0.29, -1.05],
    [0.29, -1.05],
  ];

  function petal(w, h, a, col) {
    L.save();
    L.rotate(a);
    const g = L.createLinearGradient(-w, -h, w * 0.8, 0);
    g.addColorStop(0, rgb(col[2]));
    g.addColorStop(0.45, rgb(col[1]));
    g.addColorStop(1, rgb(col[0]));
    L.fillStyle = g;
    L.beginPath();
    L.moveTo(0, 0);
    L.bezierCurveTo(-w * 1.25, -h * 0.12, -w * 1.05, -h * 0.8, 0, -h);
    L.bezierCurveTo(w * 1.05, -h * 0.8, w * 1.25, -h * 0.12, 0, 0);
    L.fill();
    L.strokeStyle = rgb(col[0]);
    L.globalAlpha = 0.6;
    L.lineWidth = h * 0.04;
    L.stroke();
    L.strokeStyle = rgb(col[2]);
    L.globalAlpha = 0.55;
    L.lineWidth = h * 0.05;
    L.lineCap = 'round';
    L.beginPath();
    L.moveTo(-w * 0.42, -h * 0.38);
    L.quadraticCurveTo(-w * 0.5, -h * 0.62, -w * 0.22, -h * 0.82);
    L.stroke();
    L.globalAlpha = 1;
    L.restore();
  }
  function tint(f, t) {
    // every 9 seconds a new colour sweeps across, left to right
    const q = Math.max(0, (t - 10 - f.x * 2.2) / 9),
      n = Math.floor(q),
      m = ease((q - n) * 6),
      i = TINT.indexOf(f.c);
    return n < 0 || q === 0 ? f.c : TINT[(i + n) % 5].map((v, j) => mix(v, TINT[(i + n + 1) % 5][j], m));
  }
  function tulip(f, x, y, b, o, rot, t) {
    const s = f.s * (0.3 + 0.7 * b),
      k = clamp(b * 1.8),
      p = tint(f, t).map((v, i) => mix(GREEN[i], v, k)),
      dk = [p[0].map((v) => v * 0.7), mix(p[0], p[1], 0.45), p[1]];
    L.save();
    L.translate(x, y + f.s * 0.45);
    L.rotate(rot);
    petal(s * 0.3, s * (1.02 - 0.05 * o), -0.12 - 0.35 * o, dk);
    petal(s * 0.3, s * (1.02 - 0.05 * o), 0.12 + 0.35 * o, dk);
    petal(s * 0.31, s * 1.05, 0, dk);
    if (o > 0.3) {
      L.globalAlpha = clamp((o - 0.3) * 3);
      L.fillStyle = rgb(p[0].map((v) => v * 0.45));
      L.beginPath();
      L.ellipse(0, -s * 0.55, s * 0.24, s * 0.17, 0, 0, 7);
      L.fill();
      L.fillStyle = '#ffe28a';
      for (let i = -1; i < 2; i++)
        L.fillRect(i * s * 0.09 - s * 0.025, -s * (0.68 - 0.05 * Math.abs(i)), s * 0.05, s * 0.14);
      L.globalAlpha = 1;
    }
    petal(s * 0.27, s * (0.96 - 0.06 * o), -0.2 - 0.5 * o, p);
    petal(s * 0.27, s * (0.96 - 0.06 * o), 0.2 + 0.5 * o, p);
    petal(s * 0.31, s * (0.88 - 0.36 * o), 0, p);
    L.restore();
  }
  function poly(col, ...q) {
    L.fillStyle = col;
    L.beginPath();
    q.forEach((v, i) => (v.length > 2 ? L.quadraticCurveTo(...v) : i ? L.lineTo(...v) : L.moveTo(...v)));
    L.fill();
  }
  let boost = 0;
  function bouquet(t) {
    const grow = ease((t - 0.8) / 2.4),
      wrap = back((t - 3) / 1.1),
      bow = back((t - 4.2) / 0.7),
      sw = still ? 0 : Math.sin(t * 0.9) * 0.018;
    L.save();
    L.translate(cx, cy);
    L.scale(U, U);
    L.rotate(sw);
    if (t > 3) {
      L.save();
      L.scale(wrap, wrap);
      poly(
        '#f9c3d1',
        [0, 0.05],
        [-0.53, -0.66],
        [-0.56, -0.85, -0.42, -0.92],
        [-0.2, -1.1, 0, -1.08],
        [0.2, -1.1, 0.42, -0.92],
        [0.56, -0.85, 0.53, -0.66],
      );
      poly(
        '#6d1c3c',
        [0, 0.05],
        [-0.5, -0.64],
        [-0.52, -0.82, -0.4, -0.87],
        [0, -1.05, 0.4, -0.87],
        [0.52, -0.82, 0.5, -0.64],
      );
      L.restore();
    }
    const at = (f) => {
      const s = grow,
        w = still ? 0 : Math.sin(t * 1.3 + f.x * 6 + f.y * 4) * 0.008;
      return [f.x * (0.25 + 0.75 * s) + w * s, f.y * s + 0.02];
    };
    L.lineCap = 'round';
    for (const f of F) {
      const [x, y] = at(f);
      L.strokeStyle = f.d > 0.5 ? '#3f7a45' : '#5c9c58';
      L.lineWidth = 0.017;
      L.beginPath();
      L.moveTo(-f.x * 0.3, 0.02 + 0.27 * ease(t / 1.4));
      L.quadraticCurveTo(f.x * 0.1, -0.02, x, y + f.s * 0.4 * grow);
      L.stroke();
    }
    for (const [a, h] of [
      [-0.62, 0.72],
      [0.6, 0.74],
      [-0.32, 0.6],
      [0.34, 0.58],
      [-0.8, 0.55],
      [0.82, 0.52],
    ]) {
      L.save();
      L.rotate(a + sw);
      petal(0.05, h * grow + 0.001, 0, [
        [26, 66, 38],
        [62, 124, 70],
        [128, 178, 108],
      ]);
      L.restore();
    }
    for (const [i, [x, y]] of PUFF.entries()) {
      const b = back((t - 3.4 - i * 0.12) / 0.7);
      if (b <= 0) continue;
      L.save();
      L.translate(x * grow, y * grow);
      L.rotate(i + sw * 4);
      L.scale(b, b);
      L.fillStyle = '#fffaf2';
      for (let j = 0; j < 6; j++) {
        L.rotate(1.047);
        L.beginPath();
        L.ellipse(0, -0.036, 0.017, 0.03, 0, 0, 7);
        L.fill();
      }
      L.fillStyle = '#ffc93f';
      L.beginPath();
      L.arc(0, 0, 0.019, 0, 7);
      L.fill();
      L.restore();
    }
    boost *= 0.985;
    for (const f of F) {
      const [x, y] = at(f),
        b = ease((t - 2.4 - f.d * 1.6) / 1.5),
        o = clamp(
          ease((t - 4 - f.d * 1.5) / 1.8) *
            (0.58 + (still ? 0.25 : 0.36 * Math.sin(t * 0.9 - f.x * 4.5 - 1))) +
            boost * 0.5,
        );
      tulip(
        f,
        x,
        y - (still ? 0 : 0.022 * Math.max(0, Math.sin(t * 1.8 - f.x * 5 - f.y * 2)) ** 6 * (t > 8)),
        b,
        o,
        f.x * 1.05 + sw,
        t,
      );
    }
    if (t > 3) {
      L.save();
      L.scale(wrap, wrap);
      poly('#ffd0dc', [-0.5, -0.64], [-0.3, -0.4, 0.1, -0.24], [0.04, 0.06], [-0.05, 0.06]);
      poly('#e997b0', [-0.5, -0.64], [-0.44, -0.5], [-0.03, 0.06], [-0.05, 0.06]);
      poly('#f8b9ca', [0.5, -0.64], [0.28, -0.38, -0.06, -0.2], [-0.04, 0.06], [0.05, 0.06]);
      poly('#ffe4eb', [0.5, -0.64], [0.28, -0.38, -0.06, -0.2], [-0.055, -0.17], [0.28, -0.33, 0.47, -0.57]);
      poly('#e08ba6', [-0.05, 0.04], [-0.13, 0.24], [-0.02, 0.2], [0.1, 0.25], [0.05, 0.04]);
      L.restore();
    }
    if (t > 4.2) {
      L.save();
      L.translate(0, 0.03);
      L.scale(bow, bow);
      poly(
        '#a5173f',
        [0, 0],
        [-0.1, 0.12, -0.13, 0.3],
        [-0.075, 0.265],
        [-0.04, 0.3],
        [-0.02, 0.12, 0.02, 0],
      );
      poly('#c4204d', [0, 0], [0.1, 0.12, 0.14, 0.28], [0.085, 0.255], [0.05, 0.29], [0.03, 0.12, -0.02, 0]);
      for (const m of [-1, 1]) {
        L.save();
        L.scale(m, 1);
        poly('#e0315f', [0, 0], [0.08, -0.13, 0.19, -0.09], [0.23, 0, 0.18, 0.07], [0.08, 0.09, 0, 0]);
        poly(
          '#a5173f',
          [0.03, 0],
          [0.09, -0.05, 0.15, -0.04],
          [0.16, 0.01, 0.14, 0.03],
          [0.08, 0.04, 0.03, 0],
        );
        poly('#ff7d9d', [0.05, -0.055], [0.1, -0.11, 0.17, -0.085], [0.1, -0.09, 0.05, -0.055]);
        L.restore();
      }
      L.fillStyle = '#ff5c85';
      L.beginPath();
      L.ellipse(0, 0, 0.04, 0.045, 0, 0, 7);
      L.fill();
      L.restore();
    }
    L.restore();
  }

  /* ---------- particles ---------- */
  let P = [],
    drops = [],
    leaf = [];
  const R = (a, b) => a + Math.random() * (b - a),
    HUES = ['#ff8fb0', '#ffd66b', '#fff7f9', '#ff6f61', '#c9a2f2', '#ff4d7d'];
  function burst(x, y, z, heart) {
    const col = HUES[R(0, 6) | 0],
      n = 90;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283;
      let vx, vy;
      if (heart) {
        vx = (16 * Math.sin(a) ** 3) / 15;
        vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15;
      } else {
        const q = R(0.35, 1);
        vx = Math.cos(a) * q;
        vy = Math.sin(a) * q;
      }
      P.push({ x, y, vx: vx * z, vy: vy * z, l: 1, c: i % 5 ? col : '#fff7f9', d: R(0.45, 0.62) });
    }
  }
  // Rockets climb from the ground, then burst. Sounds are tied to both moments.
  let rockets = [];
  function launch() {
    const x = R(0.12, 0.88) * W;
    rockets.push({ x, from: x + R(-0.08, 0.08) * W, y: R(0.1, 0.55) * Hh, t: 0 });
  }
  function climb(dt) {
    for (const r of rockets) {
      r.t += dt / 0.75;
      for (let j = 0; j < 12; j++) {
        const at = (k) => 1 - (1 - clamp(k)) ** 2,
          a = at(r.t - j * 0.02),
          b = at(r.t - (j + 1) * 0.02);
        L.globalAlpha = 1 - j / 12;
        L.strokeStyle = j < 2 ? '#fffdf2' : '#ffd66b';
        L.lineWidth = (cw / dpr) * (j < 3 ? 1.8 : 1.1);
        L.beginPath();
        L.moveTo(r.from + (r.x - r.from) * a, Hh + (r.y - Hh) * a);
        L.lineTo(r.from + (r.x - r.from) * b, Hh + (r.y - Hh) * b + 0.1);
        L.stroke();
      }
      if (r.t >= 1) {
        const size = R(0.7, 1.15);
        burst(r.x, r.y, size * Math.min(W, 520), Math.random() < 0.35);
        onBurst({ pan: (r.x / W) * 2 - 1, size, scene });
      }
    }
    L.globalAlpha = 1;
    rockets = rockets.filter((r) => r.t < 1);
  }
  function parts(dt) {
    for (const p of P) {
      const ox = p.x,
        oy = p.y,
        k = Math.exp(-1.5 * dt);
      p.vx *= k;
      p.vy = p.vy * k + 34 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.l -= dt * p.d;
      L.globalAlpha = clamp(p.l * 1.5);
      L.strokeStyle = p.c;
      L.lineWidth = (cw / dpr) * 1.2;
      L.beginPath();
      L.moveTo(p.x - (p.x - ox) * 5, p.y - (p.y - oy) * 5);
      L.lineTo(p.x + 0.1, p.y);
      L.stroke();
    }
    L.globalAlpha = 1;
    P = P.filter((p) => p.l > 0);
  }
  function rain(t, dt) {
    if (t < 3) for (let i = 0; i < 2; i++) drops.push({ x: R(0, W), y: -20, g: R(0.62, 1) * Hh });
    L.strokeStyle = '#b9d4ff';
    L.lineWidth = cw / dpr;
    for (const d of drops) {
      d.y += Hh * 1.5 * dt;
      if (d.y < d.g) {
        L.globalAlpha = 0.65;
        L.beginPath();
        L.moveTo(d.x, d.y - 24);
        L.lineTo(d.x, d.y);
        L.stroke();
      } else {
        d.e = (d.e || 0) + dt * 3.5;
        L.globalAlpha = clamp(1 - d.e) * 0.7;
        L.beginPath();
        L.ellipse(d.x, d.g, 16 * d.e, 5 * d.e, 0, 0, 7);
        L.stroke();
      }
    }
    L.globalAlpha = 1;
    drops = drops.filter((d) => !(d.e > 1));
  }
  function drop(n, x, y, v = 0) {
    for (let i = 0; i < n; i++)
      leaf.push({
        x: x + R(-0.45, 0.45) * U,
        y: y + R(-0.2, 0.2) * U,
        vx: R(-v, v),
        vy: R(-v, 0),
        p: R(0, 6),
        c: TINT[R(0, 5) | 0],
      });
  }
  function petals(t, dt) {
    for (const q of leaf) {
      q.p += dt * 2;
      q.vx *= 0.985;
      q.vy += (38 - q.vy) * dt;
      q.x += (q.vx + Math.sin(q.p) * 26) * dt;
      q.y += q.vy * dt;
      L.save();
      L.translate(q.x, q.y);
      L.rotate(q.p * 0.6);
      L.scale(U, U);
      petal(0.016, 0.045, 0, q.c);
      L.restore();
    }
    leaf = leaf.filter((q) => q.y < Hh + 30);
  }
  function glints(t) {
    L.fillStyle = '#fffdf2';
    F.forEach((f, i) => {
      const k = Math.sin(t * 1.1 + i * 2.4);
      if (k < 0.94) return;
      const r = (k - 0.94) * 16 * U * 0.05,
        x = cx + f.x * U,
        y = cy + (f.y - 0.04) * U;
      L.fillRect(x - r, y - 1.3, r * 2, 2.6);
      L.fillRect(x - 1.3, y - r, 2.6, r * 2);
    });
  }

  const BOW = ['#ff7d8f', '#ffab6e', '#ffe07a', '#93dba0', '#86c5ff', '#c7a4f7'],
    STARS = Array.from({ length: 46 }, (_, i) => [(i * 0.618) % 1, (i * 0.7549 + 0.07) % 1, i]);
  let hearts = [],
    shoot = null,
    nextShoot = 0,
    nextHeart = 0;
  function heart(x, y, z, col, a) {
    L.save();
    L.translate(x, y);
    L.rotate(a);
    L.scale(z, z);
    L.fillStyle = col;
    L.beginPath();
    L.moveTo(0, 0.9);
    L.bezierCurveTo(-1.7, -0.2, -0.9, -1.3, 0, -0.5);
    L.bezierCurveTo(0.9, -1.3, 1.7, -0.2, 0, 0.9);
    L.fill();
    L.restore();
  }
  function cloud(x, y, z) {
    for (const [c, o] of [
      ['#d9a9c0', 0.07],
      ['#fff4f7', 0],
    ]) {
      L.fillStyle = c;
      for (const [a, b, q] of [
        [-0.55, 0.08, 0.3],
        [-0.15, -0.14, 0.42],
        [0.32, -0.04, 0.36],
        [0.68, 0.12, 0.24],
      ]) {
        L.beginPath();
        L.arc(x + a * z, y + (b + o) * z, q * z, 0, 7);
        L.fill();
      }
      L.fillRect(x - 0.55 * z, y + (0.05 + o) * z, 1.23 * z, 0.31 * z);
    }
  }
  function sky(t) {
    L.fillStyle = '#ffe9ef';
    for (const [x, y, i] of STARS) {
      L.globalAlpha = 0.2 + 0.45 * Math.abs(Math.sin(t * 0.8 + i));
      const z = (cw / dpr) * (i % 5 ? 1 : 2);
      L.fillRect(x * W, y * Hh, z, z);
    }
    const sun = ease((t - 4.5) / 2);
    if (sun > 0) {
      L.globalAlpha = sun;
      const g = L.createRadialGradient(cx, cy - U * 0.6, 0, cx, cy - U * 0.6, U * 1.05);
      g.addColorStop(0, 'rgba(255,170,120,.34)');
      g.addColorStop(1, 'rgba(255,150,130,0)');
      L.fillStyle = g;
      L.fillRect(0, 0, W, Hh);
    }
    L.globalAlpha = 1;
    const k = ease((t - 6) / 2.4),
      rx = Math.min(W * 0.49, U * 0.92),
      ry = U * 0.92,
      y0 = cy - U * 0.36,
      w = U * 0.026;
    if (k > 0) {
      L.lineCap = 'butt';
      L.lineWidth = w * 1.06;
      BOW.forEach((col, i) => {
        L.strokeStyle = col;
        L.beginPath();
        L.ellipse(cx, y0, rx - w * (i + 0.5), ry - w * (i + 0.5), 0, Math.PI, Math.PI * (1 + k));
        L.stroke();
      });
    }
    const dx = still ? 0 : Math.sin(t * 0.6) * U * 0.012,
      ex = rx - w * 3,
      z = U * 0.17;
    const c1 = back((t - 5.7) / 0.8),
      c2 = back((t - 8) / 0.8);
    if (c1 > 0) cloud(cx - ex + dx, y0 + z * 0.1, z * c1);
    if (c2 > 0) cloud(cx + ex - dx, y0 + z * 0.1, z * c2);
  }
  function butterfly(i, t) {
    const k = ease((t - 8.6 - i * 0.7) / 2.6);
    if (k <= 0) return;
    const s = i % 2 ? 1 : -1,
      q = t * (0.42 + i * 0.06) + i * 2.1;
    const X = cx + s * U * (0.42 + 0.13 * Math.sin(q * 1.3)) + s * (1 - k) * W * 0.6,
      Y = cy - U * ([0.98, 0.62, 0.2, 1.08][i] + 0.09 * Math.sin(q * 2.1)) - (1 - k) * U * 0.3,
      fl = still ? 0.8 : 0.25 + 0.75 * Math.abs(Math.sin(t * 8 + i)),
      z = U * 0.062,
      [a, b] = [
        ['#8fd0ff', '#e4f5ff'],
        ['#ffd66b', '#fff4c4'],
        ['#ff9ac0', '#ffe3ee'],
        ['#cda8ff', '#f1e6ff'],
      ][i];
    L.save();
    L.translate(X, Y);
    L.rotate(Math.sin(q * 1.7) * 0.35);
    L.scale(z, z);
    for (const m of [-1, 1]) {
      L.save();
      L.scale(m * fl, 1);
      L.fillStyle = a;
      L.beginPath();
      L.ellipse(0.62, -0.42, 0.62, 0.46, -0.6, 0, 7);
      L.fill();
      L.beginPath();
      L.ellipse(0.48, 0.38, 0.42, 0.34, 0.6, 0, 7);
      L.fill();
      L.fillStyle = b;
      L.beginPath();
      L.ellipse(0.68, -0.46, 0.32, 0.2, -0.6, 0, 7);
      L.fill();
      L.restore();
    }
    L.fillStyle = '#5b2440';
    L.beginPath();
    L.ellipse(0, 0, 0.12, 0.55, 0, 0, 7);
    L.fill();
    L.restore();
  }
  function extras(t, now, dt) {
    if (t > 7 && now > nextHeart) {
      hearts.push({
        x: cx + R(-0.35, 0.35) * U,
        y: cy - U * R(0, 0.25),
        z: R(0.018, 0.034) * U,
        p: R(0, 6),
        l: 1,
        c: HUES[[0, 3, 5, 2][R(0, 4) | 0]],
      });
      nextHeart = now + 900;
    }
    for (const h of hearts) {
      h.l -= dt * 0.2;
      h.p += dt * 2;
      h.y -= U * 0.17 * dt;
      h.x += Math.sin(h.p) * U * 0.05 * dt;
      L.globalAlpha = clamp(h.l * 2) * clamp((1 - h.l) * 6);
      heart(h.x, h.y, h.z, h.c, Math.sin(h.p) * 0.25);
    }
    hearts = hearts.filter((h) => h.l > 0);
    if (t > 10 && now > nextShoot) {
      const m = Math.random() < 0.5 ? 1 : -1;
      shoot = { x: m > 0 ? -20 : W + 20, y: R(0.04, 0.3) * Hh, m, l: 1 };
      nextShoot = now + (act(t)[0] == 'fall' ? 1300 : R(3200, 5200));
    }
    if (shoot) {
      shoot.l -= dt * 0.8;
      shoot.x += shoot.m * W * 1.1 * dt;
      shoot.y += Hh * 0.16 * dt;
      L.lineCap = 'round';
      for (let j = 0; j < 9; j++) {
        L.globalAlpha = clamp(shoot.l * 2) * (1 - j / 9);
        L.strokeStyle = j ? '#ffe6a8' : '#fff';
        L.lineWidth = (9 - j) * U * 0.0022;
        L.beginPath();
        L.moveTo(shoot.x - shoot.m * j * U * 0.035, shoot.y - j * U * 0.011);
        L.lineTo(shoot.x - shoot.m * (j + 1) * U * 0.035, shoot.y - (j + 1) * U * 0.011);
        L.stroke();
      }
      if (shoot.l <= 0) shoot = null;
    }
    L.globalAlpha = 1;
  }

  /* ---------- the light show: 300 petals that fly into shapes, on a loop ---------- */
  const N = 520,
    SHOW = 36,
    FIRST = 10,
    dots = Array.from({ length: N }, (_, i) => ({
      x: 0,
      y: 0,
      a: 0,
      i,
      c: HUES[i % 6],
      w: 0.06 + 0.06 * ((i * 0.618) % 1),
    }));
  const words = {};
  function word(txt) {
    // evenly spaced points inside the letters
    if (words[txt]) return words[txt];
    const k = document.createElement('canvas');
    k.width = 400;
    k.height = 150;
    const g = k.getContext('2d', { willReadFrequently: true });
    g.letterSpacing = '9px';
    g.font = '500 124px DynaPuff,"Arial Rounded MT Bold",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(txt, 200, 78, 390);
    const d = g.getImageData(0, 0, 400, 150).data;
    let pts,
      step = 4;
    do {
      // widen the grid until every point has a petal
      pts = [];
      for (let y = step / 2; y < 150; y += step)
        for (let x = step / 2; x < 400; x += step)
          if (d[((y | 0) * 400 + (x | 0)) * 4 + 3] > 128) pts.push([(x - 200) / 400, (y - 75) / 400]);
      step += 0.2;
    } while (pts.length > N);
    const list = Array.from({ length: N }, (_, i) => pts[i % pts.length] || [0, 0]);
    list.step = step;
    return (words[txt] = list);
  }
  function act(t) {
    if (t < FIRST) return ['', 0];
    const q = (t - FIRST) % SHOW;
    for (const [n, a, b] of [
      ['ring', 0, 7.5],
      ['heart', 7.5, 14.5],
      ['name', 14.5, 20.5],
      ['year', 20.5, 26],
    ])
      if (q < b) return [n, q - a, b - a];
    return ['fall', q - 26, 10];
  }
  function moveDots(t, dt) {
    const [n, q, len] = act(t),
      beat = 1 + 0.05 * Math.max(0, Math.sin(t * 4.2)) ** 3,
      ww = Math.min(W * 0.86, U * 1.35),
      my = cy - U * 0.5;
    for (const d of dots) {
      const u = d.i / N;
      let x,
        y,
        a = 1;
      if (!n) {
        d.x = cx + (u - 0.5) * U * 0.7;
        d.y = cy - U * (0.4 + ((0.5 * d.w * 10) % 0.5));
        d.a = 0;
        continue;
      }
      if (n == 'ring') {
        const g = u * 6.283 * 3 + t * 1.5,
          h = (u - 0.5) * U * 0.9;
        d.back = Math.sin(g) < 0;
        x = cx + Math.cos(g) * U * (0.6 - 0.12 * u);
        y = my - h * -1 + Math.sin(g) * U * 0.1;
      } else if (n == 'heart') {
        const g = u * 6.283 + t * 0.35,
          z = Math.min(U * 0.043, W * 0.029) * beat;
        d.back = false;
        x = cx + 16 * Math.sin(g) ** 3 * z;
        y =
          cy -
          U * 0.47 -
          (13 * Math.cos(g) - 5 * Math.cos(2 * g) - 2 * Math.cos(3 * g) - Math.cos(4 * g)) * z;
      } else if (n == 'fall') {
        d.back = false;
        d.y += U * (0.12 + d.w * 2) * dt;
        d.x += Math.sin(t * 2 + d.i) * U * 0.1 * dt;
        d.a = clamp(1 - q / 4);
        continue;
      } else {
        const p = word(n == 'name' ? name : '2027')[d.i];
        d.back = false;
        x = cx + p[0] * ww + Math.sin(t * 3 + d.i) * U * 0.003;
        y = my + p[1] * ww + Math.sin(t * 2.4 + p[0] * 9) * U * 0.018;
      }
      const k = 1 - Math.exp(-dt * 60 * d.w);
      d.x += (x - d.x) * k;
      d.y += (y - d.y) * k;
      d.a += (a - d.a) * Math.min(1, dt * 3);
    }
  }
  function drawDots(t, back) {
    const [n, q, len] = act(t);
    if (!back && (n == 'name' || n == 'year')) {
      L.globalAlpha = 0.62 * clamp(q * 1.5) * clamp((len - q) * 2);
      L.fillStyle = '#17050e';
      const g = L.createRadialGradient(cx, cy - U * 0.5, U * 0.2, cx, cy - U * 0.5, U * 0.95);
      g.addColorStop(0, '#17050e');
      g.addColorStop(1, 'rgba(23,5,14,0)');
      L.fillStyle = g;
      L.fillRect(0, 0, W, Hh);
    }
    const txt = n == 'name' || n == 'year';
    for (const d of dots) {
      if (!!d.back != back || d.a < 0.03) continue;
      L.globalAlpha = d.a;
      L.fillStyle = txt
        ? n == 'name'
          ? d.i % 7
            ? '#ffb3ca'
            : '#fff7f9'
          : d.i % 7
            ? '#ffd66b'
            : '#fff7f9'
        : n == 'heart'
          ? d.i % 4
            ? '#ff5c85'
            : '#ffd9e3'
          : d.c;
      const z =
        U *
        (txt ? word(n == 'name' ? name : '2027').step * 0.0019 : 0.011) *
        (1 + (txt ? 0.12 : 0.35) * Math.sin(t * 5 + d.i * 1.7));
      L.beginPath();
      L.arc(d.x, d.y, z, 0, 7);
      L.fill();
    }
    L.globalAlpha = 1;
  }
  let lamps = [],
    nextLamp = 0;
  function lanterns(t, now, dt) {
    // sky lanterns rise behind the bouquet
    if (t > 9 && now > nextLamp && lamps.length < 9) {
      lamps.push({ x: R(0.04, 0.96) * W, y: Hh + 40, z: R(0.05, 0.1) * U, p: R(0, 6) });
      nextLamp = now + 1500;
    }
    for (const l of lamps) {
      l.y -= (U * 0.05 + l.z * 0.9) * dt;
      l.p += dt;
      const x = l.x + Math.sin(l.p) * 8,
        z = l.z;
      L.globalAlpha = clamp((l.y + z) / (Hh * 0.2));
      const g = L.createRadialGradient(x, l.y + z * 0.3, 0, x, l.y, z * 2.2);
      g.addColorStop(0, 'rgba(255,170,80,.4)');
      g.addColorStop(1, 'rgba(255,150,70,0)');
      L.fillStyle = g;
      L.fillRect(x - z * 2.2, l.y - z * 2.2, z * 4.4, z * 4.4);
      L.fillStyle = '#ff9d55';
      L.beginPath();
      L.moveTo(x - z * 0.42, l.y + z * 0.7);
      L.quadraticCurveTo(x - z * 0.85, l.y - z * 0.5, x - z * 0.45, l.y - z * 0.75);
      L.quadraticCurveTo(x, l.y - z * 1.02, x + z * 0.45, l.y - z * 0.75);
      L.quadraticCurveTo(x + z * 0.85, l.y - z * 0.5, x + z * 0.42, l.y + z * 0.7);
      L.fill();
      L.fillStyle = '#ffe39a';
      L.beginPath();
      L.ellipse(x, l.y + z * 0.28, z * 0.33, z * 0.42, 0, 0, 7);
      L.fill();
    }
    L.globalAlpha = 1;
    lamps = lamps.filter((l) => l.y > -60);
  }

  let scene = 'open',
    told = false,
    raf = 0,
    T0 = 0,
    last = 0,
    nextFw = 0,
    nextLeaf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    c.clearRect(0, 0, cv.width, cv.height);
    if (!['night', 'note', 'bloom'].includes(scene)) return;
    L.setTransform(1, 0, 0, 1, 0, 0);
    L.clearRect(0, 0, lo.width, lo.height);
    L.setTransform(dpr / cw, 0, 0, dpr / ch, 0, 0);
    const t = still ? 13 : (now - T0) / 1000;
    if (
      !still &&
      now > nextFw &&
      (scene != 'bloom' || act(t)[0] == 'year' || (act(t)[0] == 'fall' && act(t)[1] < 4))
    ) {
      launch();
      nextFw = now + (scene == 'night' ? 620 : 1200);
    }
    if (scene == 'bloom') {
      sky(t);
      if (!still) lanterns(t, now, dt);
    }
    climb(dt);
    parts(dt);
    if (scene == 'bloom') {
      if (!still) {
        moveDots(t, dt);
        drawDots(t, true);
      }
      if (!still) rain(t, dt);
      bouquet(t);
      if (!still) extras(t, now, dt);
      for (let i = 0; i < 4; i++) butterfly(i, t);
      if (!still) {
        if (t > 5.5) {
          glints(t);
          if (now > nextLeaf) {
            drop(1, cx, cy - U * 0.7);
            nextLeaf = now + 650;
          }
        }
        petals(t, dt);
        drawDots(t, false);
      }
      if (t > 6) {
        if (!told) {
          told = true;
          onReady();
        }
      }
    }
    H.globalCompositeOperation = 'source-over';
    H.imageSmoothingEnabled = c.imageSmoothingEnabled = false;
    H.clearRect(0, 0, hi.width, hi.height);
    H.drawImage(lo, 0, 0, lo.width * cw, lo.height * ch);
    H.globalCompositeOperation = 'destination-in';
    H.fillStyle = mask;
    H.fillRect(0, 0, hi.width, hi.height);
    c.globalAlpha = 0.74;
    c.drawImage(lo, 0, 0, lo.width * cw, lo.height * ch);
    c.globalAlpha = 1;
    c.drawImage(hi, 0, 0);
  }
  raf = requestAnimationFrame(frame);
  const tap = () => {
    if (scene == 'bloom' && performance.now() - T0 > 5500) {
      boost = 1;
      if (!still) drop(14, cx, cy - U * 0.65, 90);
    }
  };
  cv.addEventListener('pointerdown', tap);
  return {
    show(s, restart) {
      scene = s;
      if (restart) {
        T0 = performance.now();
        P = [];
        rockets = [];
        leaf = [];
        drops = [];
        hearts = [];
        lamps = [];
        shoot = null;
        told = false;
      }
    },
    resize: size,
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', size);
      cv.removeEventListener('pointerdown', tap);
    },
  };
}
