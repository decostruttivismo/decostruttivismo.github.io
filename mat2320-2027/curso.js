// MAT2320 2027 — utilidades compartidas por las figuras interactivas.
const MAT = (() => {
  // generador pseudoaleatorio con semilla (mulberry32) y gaussiana (Box–Muller)
  function rng(seed) {
    let a = seed >>> 0;
    const u = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const g = () => { let x = 0, y = 0; while (x === 0) x = u(); y = u();
      return Math.sqrt(-2 * Math.log(x)) * Math.cos(2 * Math.PI * y); };
    return { u, g };
  }
  // dos medias lunas (como en el notebook de la clase 1)
  function moons(n, noise, R) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = Math.PI * R.u(), c = i % 2;
      const x = c ? 1 - Math.cos(t) : Math.cos(t), y = c ? 0.5 - Math.sin(t) : Math.sin(t);
      pts.push({ x: x + noise * R.g(), y: y + noise * R.g(), c });
    }
    return pts;
  }
  // canvas nítido en pantallas de alta densidad; devuelve contexto y tamaño en px CSS
  function fit(cv) {
    const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    const ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }
  const col = { b1: '#1d4ed8', b2: '#15803d', b3: '#b91c1c', b4: '#b45309', b5: '#6d28d9', ink: '#10131a', mute: '#5b6170', rule: '#dfe2e8' };
  function onResize(fn) { let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fn, 120); }); }
  return { rng, moons, fit, col, onResize };
})();

document.addEventListener('DOMContentLoaded', () => {
  if (window.renderMathInElement) renderMathInElement(document.body, {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
});

// ---------------------------------------------------------------------------------------------
// Animación "flujo": partículas gaussianas viajan en línea recta hacia puntos de dos medias lunas.
// x_t = (1-t) x0 + t x1 : el camino condicional de flow matching (clase 15).
MAT.flowHero = function (cv, label) {
  const R = MAT.rng(7), N = 520;
  const tgt = MAT.moons(N, 0.07, R);
  const P = tgt.map(p => ({ x0: 0.5 + 0.55 * R.g(), y0: 0.25 + 0.55 * R.g(), x1: p.x, y1: p.y, c: p.c }));
  let S = MAT.fit(cv); MAT.onResize(() => { S = MAT.fit(cv); });
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = s => s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
  function draw(t) {
    const { ctx, w, h } = S; ctx.clearRect(0, 0, w, h);
    const sc = Math.min(w / 4.2, h / 3.2), cx = w / 2 - 0.5 * sc, cy = h / 2 + 0.25 * sc;
    const X = x => cx + x * sc, Y = y => cy - y * sc;
    ctx.lineWidth = 0.6;
    for (let i = 0; i < N; i += 9) { const p = P[i];
      ctx.strokeStyle = p.c ? 'rgba(185,28,28,.13)' : 'rgba(29,78,216,.13)';
      ctx.beginPath(); ctx.moveTo(X(p.x0), Y(p.y0)); ctx.lineTo(X(p.x1), Y(p.y1)); ctx.stroke(); }
    for (const p of P) {
      const x = (1 - t) * p.x0 + t * p.x1, y = (1 - t) * p.y0 + t * p.y1;
      const mix = t; // del gris al color de la luna de destino
      const r = Math.round(120 + mix * ((p.c ? 185 : 29) - 120)), g = Math.round(125 + mix * ((p.c ? 28 : 78) - 125)), b = Math.round(140 + mix * ((p.c ? 28 : 216) - 140));
      ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.beginPath(); ctx.arc(X(x), Y(y), 2.3, 0, 7); ctx.fill(); }
    if (label) label.textContent = 't = ' + t.toFixed(2);
  }
  if (reduce) { draw(1); return; }
  const T = 7000; let t0 = null;
  function loop(ts) { if (t0 === null) t0 = ts; const s = ((ts - t0) % T) / T;
    // ida 0→1 (45 %), pausa, vuelta 1→0 (35 %), pausa
    let t = s < 0.08 ? 0 : s < 0.5 ? ease((s - 0.08) / 0.42) : s < 0.62 ? 1 : s < 0.95 ? 1 - ease((s - 0.62) / 0.33) : 0;
    draw(t); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
};

// ---------------------------------------------------------------------------------------------
// Laboratorio de descenso de gradiente en f(x,y) = (mu x^2 + L y^2)/2, con mu = 1.
// Controles: kappa = L/mu y eta*L. Clic en la figura para elegir el punto inicial.
MAT.gdPlate = function (root) {
  const cv = root.querySelector('canvas.traj'), cv2 = root.querySelector('canvas.err');
  const sK = root.querySelector('input.kappa'), sE = root.querySelector('input.eta');
  const oK = root.querySelector('output.kappa'), oE = root.querySelector('output.eta');
  const rSteps = root.querySelector('.steps'), rRate = root.querySelector('.rate'), rV = root.querySelector('.verdict');
  let start = [1.6, 1.1], S, S2;
  const resize = () => { S = MAT.fit(cv); S2 = MAT.fit(cv2); draw(); };
  function run(L, eta, n) { const xs = [start.slice()]; let [x, y] = start;
    for (let k = 0; k < n; k++) { x -= eta * x; y -= eta * L * y; xs.push([x, y]); if (Math.abs(y) > 1e6) break; } return xs; }
  function draw() {
    const K = +sK.value, L = K, etaL = +sE.value, eta = etaL / L;
    oK.textContent = K.toFixed(0); oE.textContent = etaL.toFixed(2) + ' / L';
    const { ctx, w, h } = S; ctx.clearRect(0, 0, w, h);
    const sc = Math.min(w, h) / 4.4, X = x => w / 2 + x * sc, Y = y => h / 2 - y * sc;
    // curvas de nivel (elipses)
    ctx.lineWidth = 1;
    for (let c = 1; c <= 9; c++) { const lev = 0.08 * c * c; ctx.strokeStyle = `rgba(16,19,26,${0.06 + 0.012 * c})`;
      ctx.beginPath(); ctx.ellipse(X(0), Y(0), Math.sqrt(2 * lev) * sc, Math.sqrt(2 * lev / L) * sc, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = MAT.col.ink; ctx.beginPath(); ctx.arc(X(0), Y(0), 3, 0, 7); ctx.fill();
    const xs = run(L, eta, 60);
    ctx.strokeStyle = MAT.col.b1; ctx.lineWidth = 1.6; ctx.beginPath();
    xs.slice(0, 40).forEach((p, i) => { const px = X(p[0]), py = Y(Math.max(-50, Math.min(50, p[1])));
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
    xs.slice(0, 40).forEach((p, i) => { ctx.fillStyle = i ? MAT.col.b1 : MAT.col.b3;
      ctx.beginPath(); ctx.arc(X(p[0]), Y(Math.max(-50, Math.min(50, p[1]))), i ? 2.4 : 5, 0, 7); ctx.fill(); });
    ctx.font = '12px Inter,system-ui,sans-serif'; ctx.fillStyle = MAT.col.mute;
    ctx.fillText('clic para mover el punto inicial', 10, h - 10);
    // error log ||x_k||
    const e = xs.map(p => Math.hypot(p[0], p[1]));
    const c2 = S2.ctx, W = S2.w, H = S2.h; c2.clearRect(0, 0, W, H);
    const lo = -8, hi = 4, LX = k => 34 + k / 60 * (W - 44), LY = v => 8 + (hi - Math.max(lo, Math.min(hi, Math.log10(v)))) / (hi - lo) * (H - 26);
    c2.strokeStyle = MAT.col.rule; c2.fillStyle = MAT.col.mute; c2.font = '11px Inter,system-ui,sans-serif';
    for (let v = lo; v <= hi; v += 4) { c2.beginPath(); c2.moveTo(34, LY(10 ** v)); c2.lineTo(W - 8, LY(10 ** v)); c2.stroke(); c2.fillText('1e' + v, 2, LY(10 ** v) + 4); }
    c2.fillText('k →', W - 30, H - 4);
    const rho = Math.max(Math.abs(1 - eta), Math.abs(1 - eta * L));
    c2.setLineDash([4, 4]); c2.strokeStyle = MAT.col.ink; c2.beginPath();
    for (let k = 0; k <= 60; k++) { const v = e[0] * rho ** k; k ? c2.lineTo(LX(k), LY(v)) : c2.moveTo(LX(k), LY(v)); } c2.stroke(); c2.setLineDash([]);
    c2.strokeStyle = MAT.col.b1; c2.lineWidth = 1.8; c2.beginPath();
    e.forEach((v, k) => k ? c2.lineTo(LX(k), LY(v)) : c2.moveTo(LX(k), LY(v))); c2.stroke();
    // lecturas
    const steps = e.findIndex(v => v < 1e-3 * e[0]);
    rSteps.textContent = steps < 0 ? '> 60' : steps;
    rRate.textContent = rho.toFixed(3);
    rV.textContent = etaL >= 2 ? 'diverge: η ≥ 2/L' : etaL > 1 ? 'converge oscilando' : 'converge';
    rV.style.color = etaL >= 2 ? MAT.col.b3 : MAT.col.b2;
  }
  cv.addEventListener('click', ev => { const r = cv.getBoundingClientRect(), sc = Math.min(r.width, r.height) / 4.4;
    start = [(ev.clientX - r.left - r.width / 2) / sc, -(ev.clientY - r.top - r.height / 2) / sc]; draw(); });
  sK.addEventListener('input', draw); sE.addEventListener('input', draw);
  MAT.onResize(resize); resize();
};

// ---------------------------------------------------------------------------------------------
// Perceptrón de Rosenblatt (clase 1). Etiquetas ±1, sesgo como coordenada constante.
MAT.perceptronPlate = function (root) {
  const cv = root.querySelector('canvas'), btns = root.querySelectorAll('[data-ds]');
  const rUpd = root.querySelector('.upd'), rBad = root.querySelector('.bad'), rEp = root.querySelector('.ep'), rB = root.querySelector('.bound'), rV = root.querySelector('.verdict');
  let S, data = [], w = [0, 0, 0], idx = 0, upd = 0, ep = 0, last = -1, ds = 'sep', bound = null;
  function make() {
    const R = MAT.rng(ds === 'sep' ? 11 : 12); data = [];
    if (ds === 'sep') {
      // separables por una recta que NO pasa por el origen: el sesgo importa
      const u = [1.4, 0.9], nu = Math.hypot(...u), sh = [0.9, 0.7];
      while (data.length < 60) { const c = data.length % 2 ? 1 : -1;
        const x0 = c * 1.0 + 0.6 * R.g(), y0 = c * 0.65 + 0.6 * R.g();
        if (c * (u[0] * x0 + u[1] * y0) / nu >= 0.12) data.push({ x: x0 + sh[0], y: y0 + sh[1], c }); }
      // vector separador aumentado (u, -u·sh), normalizado
      const ub = -(u[0] * sh[0] + u[1] * sh[1]), na = Math.hypot(u[0], u[1], ub);
      for (let i = data.length - 1; i > 0; i--) { const j = Math.floor(R.u() * (i + 1)); [data[i], data[j]] = [data[j], data[i]]; }
      const g = Math.min(...data.map(p => p.c * (u[0] * p.x + u[1] * p.y + ub) / na));
      const Rr = Math.max(...data.map(p => Math.hypot(p.x, p.y, 1)));
      bound = { g, R: Rr, B: Math.floor((Rr / g) ** 2) };
    } else {
      for (let i = 0; i < 60; i++) { const a = i % 2, b = (i >> 1) % 2;
        data.push({ x: (a ? 1 : -1) * 1.2 + 0.35 * R.g(), y: (b ? 1 : -1) * 1.2 + 0.35 * R.g(), c: a === b ? -1 : 1 }); }
      bound = null;
    }
    w = [0, 0, 0]; idx = 0; upd = 0; ep = 0; last = -1;
  }
  const score = p => w[0] * p.x + w[1] * p.y + w[2];
  function stepToMistake() { // avanza hasta el próximo error y actualiza; false si una época entera sin errores
    for (let k = 0; k < data.length; k++) {
      const p = data[idx]; const i = idx; idx = (idx + 1) % data.length; if (idx === 0) ep++;
      if (p.c * score(p) <= 0) { w[0] += p.c * p.x; w[1] += p.c * p.y; w[2] += p.c; upd++; last = i; return true; }
    }
    return false;
  }
  function epoch() { const e0 = ep; let guard = 0; while (ep === e0 && guard++ < 200) { const p = data[idx]; const i = idx; idx = (idx + 1) % data.length; if (idx === 0) ep++;
      if (p.c * score(p) <= 0) { w[0] += p.c * p.x; w[1] += p.c * p.y; w[2] += p.c; upd++; last = i; } } }
  function draw() {
    const { ctx, w: W, h: H } = S; ctx.clearRect(0, 0, W, H);
    const sc = Math.min(W, H) / 6.4, X = x => W / 2 + x * sc, Y = y => H / 2 - y * sc;
    // semiplanos
    if (w[0] || w[1]) {
      const img = ctx.createImageData(1, 1);
      const step = 6; for (let px = 0; px < W; px += step) for (let py = 0; py < H; py += step) {
        const x = (px - W / 2) / sc, y = -(py - H / 2) / sc, s = w[0] * x + w[1] * y + w[2];
        ctx.fillStyle = s > 0 ? 'rgba(185,28,28,.07)' : 'rgba(29,78,216,.07)'; ctx.fillRect(px, py, step, step); }
      // recta w·(x,1)=0
      ctx.strokeStyle = MAT.col.ink; ctx.lineWidth = 2; ctx.beginPath();
      if (Math.abs(w[1]) > 1e-9) { const yA = -(w[0] * -4 + w[2]) / w[1], yB = -(w[0] * 4 + w[2]) / w[1]; ctx.moveTo(X(-4), Y(yA)); ctx.lineTo(X(4), Y(yB)); }
      else { const x0 = -w[2] / w[0]; ctx.moveTo(X(x0), 0); ctx.lineTo(X(x0), H); }
      ctx.stroke();
    }
    let bad = 0;
    data.forEach((p, i) => { const ok = p.c * score(p) > 0; if (!ok) bad++;
      ctx.fillStyle = p.c > 0 ? MAT.col.b3 : MAT.col.b1; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 4.2, 0, 7); ctx.fill();
      if (!ok && (w[0] || w[1] || w[2])) { ctx.strokeStyle = MAT.col.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 7, 0, 7); ctx.stroke(); }
      if (i === last) { ctx.strokeStyle = MAT.col.b4; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 10, 0, 7); ctx.stroke(); } });
    rUpd.textContent = upd; rBad.textContent = bad + ' / ' + data.length; rEp.textContent = ep;
    rB.textContent = bound ? `≤ (R/γ)² = (${bound.R.toFixed(2)}/${bound.g.toFixed(2)})² ≈ ${bound.B}` : 'no aplica: XOR no es separable';
    rV.textContent = bad === 0 && upd ? 'separados: el perceptrón se detiene' : (ds === 'xor' && upd > 30 ? 'nunca termina: siempre queda un error' : '');
    rV.style.color = bad === 0 ? MAT.col.b2 : MAT.col.b3;
  }
  root.querySelector('[data-act=step]').onclick = () => { stepToMistake(); draw(); };
  root.querySelector('[data-act=epoch]').onclick = () => { epoch(); draw(); };
  root.querySelector('[data-act=reset]').onclick = () => { make(); draw(); };
  btns.forEach(b => b.onclick = () => { ds = b.dataset.ds; btns.forEach(x => x.setAttribute('aria-pressed', x === b)); make(); draw(); });
  const resize = () => { S = MAT.fit(cv); draw(); };
  make(); MAT.onResize(resize); resize();
};

// ---------------------------------------------------------------------------------------------
// Norma del gradiente por capa al inicializar (clase 3): red de D capas, ancho m, W ~ N(0, s²/m).
MAT.gradPlate = function (root) {
  const cv = root.querySelector('canvas'), sS = root.querySelector('input.s'), oS = root.querySelector('output.s');
  const btns = root.querySelectorAll('[data-act-fn]'), rF = root.querySelector('.factor'), rV = root.querySelector('.verdict');
  const D = 30, m = 64, B = 8; let act = 'relu', seed = 1, S, cache = {};
  const F = { sigm: [z => 1 / (1 + Math.exp(-z)), z => { const s = 1 / (1 + Math.exp(-z)); return s * (1 - s); }],
              tanh: [Math.tanh, z => 1 - Math.tanh(z) ** 2], relu: [z => Math.max(z, 0), z => z > 0 ? 1 : 0] };
  function norms(a, s) {
    const R = MAT.rng(seed * 1000 + 3), [phi, dphi] = F[a];
    let h = Array.from({ length: B }, () => Float64Array.from({ length: m }, () => R.g()));
    const Ws = [], Zs = [];
    for (let l = 0; l < D; l++) {
      const W = Array.from({ length: m }, () => Float64Array.from({ length: m }, () => R.g() * s / Math.sqrt(m)));
      const Z = h.map(hr => { const z = new Float64Array(m); for (let i = 0; i < m; i++) { let t = 0; const Wi = W[i]; for (let j = 0; j < m; j++) t += Wi[j] * hr[j]; z[i] = t; } return z; });
      Ws.push(W); Zs.push(Z); h = Z.map(z => z.map(phi));
    }
    let g = Array.from({ length: B }, () => Float64Array.from({ length: m }, () => R.g()));
    const out = [];
    for (let l = D - 1; l >= 0; l--) {
      const W = Ws[l], Z = Zs[l];
      g = g.map((gr, b) => { const t = gr.map((v, i) => v * dphi(Z[b][i])); const r = new Float64Array(m);
        for (let i = 0; i < m; i++) { const Wi = W[i], ti = t[i]; for (let j = 0; j < m; j++) r[j] += Wi[j] * ti; } return r; });
      let n2 = 0; g.forEach(r => r.forEach(v => n2 += v * v)); out.push(Math.sqrt(n2 / B));
    }
    return out.reverse();
  }
  function draw() {
    const s = +sS.value; oS.textContent = s.toFixed(2) + (Math.abs(s - Math.SQRT2) < 0.02 ? '  (He: √2)' : '');
    const key = act + s + ':' + seed; const ns = cache[key] || (cache[key] = norms(act, s));
    const { ctx, w: W, h: H } = S; ctx.clearRect(0, 0, W, H);
    const lo = -12, hi = 8, X = l => 46 + l / (D - 1) * (W - 62), Y = v => 14 + (hi - Math.max(lo, Math.min(hi, Math.log10(v)))) / (hi - lo) * (H - 46);
    ctx.font = '12px Inter,system-ui,sans-serif'; ctx.fillStyle = MAT.col.mute; ctx.strokeStyle = MAT.col.rule;
    for (let v = lo; v <= hi; v += 4) { ctx.beginPath(); ctx.moveTo(46, Y(10 ** v)); ctx.lineTo(W - 12, Y(10 ** v)); ctx.stroke(); ctx.fillText('1e' + v, 6, Y(10 ** v) + 4); }
    ctx.fillText('capa 1 (entrada)', 46, H - 8); ctx.textAlign = 'right'; ctx.fillText('capa ' + D + ' (salida)', W - 12, H - 8); ctx.textAlign = 'left';
    const colr = act === 'relu' ? MAT.col.b1 : act === 'tanh' ? MAT.col.b2 : MAT.col.b4;
    ctx.fillStyle = colr; const bw = Math.max(3, (W - 62) / D * 0.55);
    ns.forEach((v, l) => { const y = Y(v), y0 = Y(1); ctx.globalAlpha = .25; ctx.fillRect(X(l) - bw / 2, Math.min(y, y0), bw, Math.abs(y - y0)); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(X(l), y, 3.2, 0, 7); ctx.fill(); });
    ctx.strokeStyle = MAT.col.ink; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(46, Y(1)); ctx.lineTo(W - 12, Y(1)); ctx.stroke(); ctx.setLineDash([]);
    const fac = Math.pow(ns[0] / ns[D - 1], 1 / (D - 1));
    rF.textContent = fac.toFixed(3);
    rV.textContent = fac < 0.9 ? 'se desvanece hacia la entrada' : fac > 1.1 ? 'explota hacia la entrada' : 'estable';
    rV.style.color = fac < 0.9 || fac > 1.1 ? MAT.col.b3 : MAT.col.b2;
  }
  btns.forEach(b => b.onclick = () => { act = b.dataset.actFn; btns.forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  sS.addEventListener('input', draw);
  root.querySelector('[data-act=resample]').onclick = () => { seed++; draw(); };
  const resize = () => { S = MAT.fit(cv); draw(); };
  MAT.onResize(resize); resize();
};
