// Extra interactive gadgets: each fills a <div class="plate" data-gadget="..."> placeholder.
// Bilingual: the page language (<html lang>) chooses the strings.
(() => {
const ES_ = (document.documentElement.lang || 'en') === 'es';
const tx = (en, es) => (ES_ ? es : en);
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#000';
const f = (x, d = 2) => (Math.abs(x) < 1e-12 ? 0 : x).toFixed(d);

function plate(el, title, sub, controls, readouts, hint) {
  el.innerHTML = `<div class="ph"><h4>${title}</h4><span>${sub}</span></div><div class="pbody"><div class="fig"><canvas></canvas></div>
  <div class="ctl">${controls}<div class="read">${readouts}</div>${hint ? `<p class="hint">${hint}</p>` : ''}</div></div>`;
  for (const lab of el.querySelectorAll('.ctl label')) {   // keep label text in one flex item
    const span = document.createElement('span');
    for (const n of [...lab.childNodes]) if (!(n.nodeType === 1 && n.tagName === 'OUTPUT')) span.appendChild(n);
    lab.insertBefore(span, lab.firstChild);
  }
  if (window.renderMathInElement) renderMathInElement(el, {delimiters: [{left: '$', right: '$', display: false}], throwOnError: false});
  return el.querySelector('canvas');
}
function fit(cv) {
  const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [c, r.width, r.height];
}
function text(c, s, x, y, color, align = 'left', size = 13) {
  c.font = `500 ${size}px "LM Sans", Inter, system-ui, sans-serif`; c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = 4; c.strokeStyle = css('--bg'); c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
}
const onResize = (fn) => { let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fn, 60); }); };

// ---------------------------------------------------------------- 1. the gap between two parallel geodesics
function gap(el) {
  const cv = plate(el,
    tx('How fast does the gap change?', '¿Qué tan rápido cambia la brecha?'),
    tx('Two walkers start $\\delta$ apart, both heading the same way, in a space of constant curvature $K$. The gap is computed exactly.',
       'Dos caminantes parten a distancia $\\delta$, mirando en la misma dirección, en un espacio de curvatura constante $K$. La brecha se calcula exactamente.'),
    `<label>${tx('Curvature', 'Curvatura')} $K$ <output id="gp-ko"></output></label><input id="gp-k" type="range" min="-1" max="1" step="0.05" value="1">
     <label>${tx('Starting gap', 'Brecha inicial')} $\\delta$ <output id="gp-do"></output></label><input id="gp-d" type="range" min="0.05" max="1" step="0.01" value="0.3">
     <label>${tx('Distance walked', 'Distancia recorrida')} $\\varepsilon$ <output id="gp-eo"></output></label><input id="gp-e" type="range" min="0" max="1.5" step="0.01" value="0.9">`,
    `<div><span>${tx('Gap', 'Brecha')} ÷ $\\delta$</span><b id="gp-r"></b></div>
     <div><span>${tx('Prediction', 'Predicción')} $1-\\tfrac{\\varepsilon^2}{2}K$</span><b id="gp-p"></b></div>
     <div><span>${tx('$K$ read off the gap', '$K$ leído de la brecha')}, $2(1-\\mathrm{gap}/\\delta)/\\varepsilon^2$</span><b id="gp-kk"></b></div>`,
    tx('Make $\\varepsilon$ and $\\delta$ small: the value of $K$ read off the gap approaches the true $K$. That is the definition of sectional curvature.',
       'Haz $\\varepsilon$ y $\\delta$ pequeños: el valor de $K$ leído de la brecha se acerca al verdadero $K$. Esa es la definición de curvatura seccional.'));
  const q = (id) => el.querySelector('#' + id);
  // exact gap between two geodesics that start perpendicular to a common geodesic, delta apart, after walking eps
  const G = (K, d, e) => {
    if (Math.abs(K) < 1e-9) return d;
    if (K > 0) { const s = Math.sqrt(K); const v = Math.cos(s * e) * Math.sin(s * d / 2); return 2 * Math.asin(Math.max(-1, Math.min(1, Math.abs(v)))) / s; }
    const s = Math.sqrt(-K); return 2 * Math.asinh(Math.cosh(s * e) * Math.sinh(s * d / 2)) / s;
  };
  const draw = () => {
    const K = +q('gp-k').value, d = +q('gp-d').value, e = +q('gp-e').value;
    q('gp-ko').textContent = f(K); q('gp-do').textContent = f(d); q('gp-eo').textContent = f(e);
    const r = G(K, d, e) / d;
    q('gp-r').textContent = f(r, 3); q('gp-p').textContent = f(1 - e * e / 2 * K, 3);
    q('gp-kk').textContent = e > 0.02 ? f(2 * (1 - r) / (e * e), 3) : '–';
    const [c, W, H] = fit(cv);
    const ink = css('--ink'), mute = css('--mute'), car = css('--car'), pru = css('--pru'), rule = css('--rule');
    const tone = K > 0 ? car : K < 0 ? pru : ink;
    // left: the two walkers, drawn as a ladder (gap horizontal, distance walked vertical)
    const lw = W * 0.42, base = H - 46, top = 34, sy = (base - top) / 1.5, cx = lw / 2 + 10, sx = (lw - 40) / 2 / 1.6;
    c.strokeStyle = rule; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, top - 6); c.lineTo(cx, base + 6); c.stroke();
    for (const sgn of [-1, 1]) {
      c.strokeStyle = tone; c.lineWidth = 2.6; c.beginPath();
      for (let k = 0; k <= 150; k++) { const t = 1.5 * k / 150, g = G(K, d, t); const X = cx + sgn * g / 2 * sx * 2.2, Y = base - t * sy; k ? c.lineTo(X, Y) : c.moveTo(X, Y); }
      c.stroke();
    }
    c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - d / 2 * sx * 2.2, base); c.lineTo(cx + d / 2 * sx * 2.2, base); c.stroke();
    const ge = G(K, d, e);
    c.strokeStyle = css('--och'); c.lineWidth = 2.2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(cx - ge / 2 * sx * 2.2, base - e * sy); c.lineTo(cx + ge / 2 * sx * 2.2, base - e * sy); c.stroke(); c.setLineDash([]);
    for (const sgn of [-1, 1]) { c.fillStyle = ink; c.beginPath(); c.arc(cx + sgn * ge / 2 * sx * 2.2, base - e * sy, 4, 0, 7); c.fill(); }
    text(c, 'x', cx - d / 2 * sx * 2.2 - 6, base + 14, ink, 'right', 15); text(c, 'y', cx + d / 2 * sx * 2.2 + 6, base + 14, ink, 'left', 15);
    text(c, 'δ', cx, base + 16, ink, 'center', 15);
    text(c, tx('gap', 'brecha'), cx + ge / 2 * sx * 2.2 + 8, base - e * sy - 12, css('--och'), 'left', 13);
    // right: gap / delta as a function of the distance walked
    const gx = lw + 46, gw = W - gx - 18, gy = top, gh = base - top;
    const X = (t) => gx + gw * t / 1.5, Y = (v) => gy + gh * (1 - (v - 0.2) / 1.8);
    c.strokeStyle = mute; c.lineWidth = 1; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, gy + gh); c.lineTo(gx + gw, gy + gh); c.stroke();
    for (const v of [0.5, 1, 1.5, 2]) text(c, String(v), gx - 8, Y(v), mute, 'right', 12);
    for (const t of [0, 0.5, 1, 1.5]) text(c, String(t), X(t), gy + gh + 14, mute, 'center', 12);
    text(c, 'ε', gx + gw, gy + gh + 30, mute, 'right', 14); text(c, tx('gap ÷ δ', 'brecha ÷ δ'), gx + 6, gy - 14, mute, 'left', 13);
    c.strokeStyle = rule; c.beginPath(); c.moveTo(gx, Y(1)); c.lineTo(gx + gw, Y(1)); c.stroke();
    c.save(); c.beginPath(); c.rect(gx, gy, gw, gh); c.clip();
    c.strokeStyle = mute; c.setLineDash([6, 5]); c.lineWidth = 1.6; c.beginPath();
    for (let k = 0; k <= 100; k++) { const t = 1.5 * k / 100, v = 1 - t * t / 2 * K; k ? c.lineTo(X(t), Y(v)) : c.moveTo(X(t), Y(v)); }
    c.stroke(); c.setLineDash([]);
    c.strokeStyle = tone; c.lineWidth = 2.6; c.beginPath();
    for (let k = 0; k <= 150; k++) { const t = 1.5 * k / 150, v = G(K, d, t) / d; k ? c.lineTo(X(t), Y(v)) : c.moveTo(X(t), Y(v)); }
    c.stroke(); c.restore();
    c.fillStyle = css('--och'); c.beginPath(); c.arc(X(e), Y(r), 5, 0, 7); c.fill();
    text(c, tx('exact', 'exacta'), gx + gw - 4, Math.max(gy + 10, Math.min(gy + gh - 10, Y(G(K, d, 1.5) / d) + (K > 0 ? -14 : 14))), tone, 'right', 12);
  };
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw));
  onResize(draw); draw();
}

// ---------------------------------------------------------------- 2. the earth mover on a line
function emd(el) {
  const cv = plate(el,
    tx('Move sand along a line', 'Mover arena en una recta'),
    tx('Drag the piles left and right. The transport distance $W_1$ is the shaded area between the two cumulative distributions.',
       'Arrastra los montones a izquierda y derecha. La distancia de transporte $W_1$ es el área sombreada entre las dos distribuciones acumuladas.'),
    `<div class="seg" id="em-pre"><button data-p="text" aria-pressed="true">${tx('Example of the text', 'Ejemplo del texto')}</button><button data-p="shift">${tx('A translation', 'Una traslación')}</button><button data-p="split">${tx('Split a pile', 'Dividir un montón')}</button></div>`,
    `<div><span>$W_1(\\mu_1,\\mu_2)$</span><b id="em-w"></b></div><div><span>${tx('Mass moved', 'Masa movida')}</span><b>1</b></div>`,
    tx('The best plan never makes paths cross: it fills the target from left to right with the sand taken from left to right (arcs above).',
       'El mejor plan nunca cruza caminos: llena el destino de izquierda a derecha con la arena tomada de izquierda a derecha (arcos de arriba).'));
  const P = {
    text: [[[1, 0.5], [2, 0.5]], [[5, 0.25], [6, 0.75]]],
    shift: [[[1, 0.25], [2, 0.5], [3, 0.25]], [[4.5, 0.25], [5.5, 0.5], [6.5, 0.25]]],
    split: [[[2, 1]], [[1, 0.5], [6, 0.5]]],
  };
  let st = JSON.parse(JSON.stringify(P.text)), drag = null, geom = null;
  const plan = () => {   // monotone (north-west corner) coupling on the line
    const a = st[0].map((p) => [...p]).sort((u, v) => u[0] - v[0]), b = st[1].map((p) => [...p]).sort((u, v) => u[0] - v[0]);
    const out = []; let i = 0, j = 0, ra = a[0][1], rb = b[0][1];
    while (i < a.length && j < b.length) {
      const m = Math.min(ra, rb); if (m > 1e-12) out.push([a[i][0], b[j][0], m]);
      ra -= m; rb -= m; if (ra <= 1e-12) { i++; if (i < a.length) ra = a[i][1]; } if (rb <= 1e-12) { j++; if (j < b.length) rb = b[j][1]; }
    }
    return out;
  };
  const draw = () => {
    const [c, W, H] = fit(cv);
    const ink = css('--ink'), mute = css('--mute'), car = css('--car'), pru = css('--pru'), och = css('--och');
    const l = 34, r = W - 20, X = (t) => l + (r - l) * t / 8, T = (x) => (x - l) / (r - l) * 8;
    const yAx = H * 0.48, bh = H * 0.26, cTop = H * 0.58, cBot = H - 30, Yc = (v) => cBot - (cBot - cTop) * v;
    geom = {X, T, yAx, bh};
    c.strokeStyle = mute; c.lineWidth = 1; c.beginPath(); c.moveTo(l, yAx); c.lineTo(r, yAx); c.stroke();
    for (let t = 0; t <= 8; t++) { c.beginPath(); c.moveTo(X(t), yAx); c.lineTo(X(t), yAx + 4); c.stroke(); text(c, String(t), X(t), yAx + 14, mute, 'center', 11); }
    const pl = plan(); let W1 = 0;
    for (const [x, y, m] of pl) {
      W1 += m * Math.abs(x - y);
      if (Math.abs(x - y) < 1e-6) continue;
      const xm = (X(x) + X(y)) / 2, hgt = Math.min(yAx - 16, 18 + Math.abs(X(y) - X(x)) * 0.35);
      c.strokeStyle = ink; c.globalAlpha = 0.65; c.lineWidth = 1 + 9 * m; c.beginPath(); c.moveTo(X(x), yAx - bh * 0.2); c.quadraticCurveTo(xm, yAx - bh * 0.2 - hgt * 1.6, X(y), yAx - bh * 0.2); c.stroke(); c.globalAlpha = 1;
    }
    st.forEach((side, k) => side.forEach(([x, m]) => {
      c.fillStyle = k ? car : pru; c.globalAlpha = 0.8; c.fillRect(X(x) - 7 + (k ? 3 : -3), yAx - bh * m, 14, bh * m); c.globalAlpha = 1;
    }));
    text(c, 'μ₁', X(st[0][0][0]) - 4, yAx - bh * st[0][0][1] - 12, pru, 'center', 14);
    text(c, 'μ₂', X(st[1][st[1].length - 1][0]) + 4, yAx - bh * st[1][st[1].length - 1][1] - 12, car, 'center', 14);
    // cumulative distributions and the area between them
    const F = (side, t) => side.reduce((s, [x, m]) => s + (x <= t ? m : 0), 0);
    c.fillStyle = och; c.globalAlpha = 0.3; c.beginPath();
    const N = 400;
    for (let k = 0; k <= N; k++) { const t = 8 * k / N; const v = F(st[0], t); k ? c.lineTo(X(t), Yc(v)) : c.moveTo(X(t), Yc(v)); }
    for (let k = N; k >= 0; k--) { const t = 8 * k / N; c.lineTo(X(t), Yc(F(st[1], t))); }
    c.fill(); c.globalAlpha = 1;
    for (const [side, cl] of [[st[0], pru], [st[1], car]]) {
      c.strokeStyle = cl; c.lineWidth = 2.2; c.beginPath();
      for (let k = 0; k <= N; k++) { const t = 8 * k / N; const v = F(side, t); k ? c.lineTo(X(t), Yc(v)) : c.moveTo(X(t), Yc(v)); }
      c.stroke();
    }
    c.strokeStyle = mute; c.lineWidth = 1; c.beginPath(); c.moveTo(l, Yc(0)); c.lineTo(r, Yc(0)); c.moveTo(l, Yc(0)); c.lineTo(l, Yc(1)); c.stroke();
    text(c, '1', l - 6, Yc(1), mute, 'right', 11); text(c, '0', l - 6, Yc(0), mute, 'right', 11);
    text(c, 'F₁', X(0.2), Yc(0.08) - 12, pru, 'left', 13); text(c, 'F₂', X(7.9), Yc(0.85), car, 'right', 13);
    el.querySelector('#em-w').textContent = f(W1, 3);
  };
  const pos = (ev) => { const b = cv.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
  cv.addEventListener('pointerdown', (ev) => {
    const [x, y] = pos(ev); if (!geom) return; let best = 1e9;
    st.forEach((side, k) => side.forEach((p, i) => { const dx = Math.abs(geom.X(p[0]) - x); if (y < geom.yAx + 10 && dx < 22 && dx < best) { best = dx; drag = [k, i]; } }));
    if (drag) cv.setPointerCapture(ev.pointerId);
  });
  cv.addEventListener('pointermove', (ev) => { if (!drag) return; const [x] = pos(ev); st[drag[0]][drag[1]][0] = Math.round(Math.max(0, Math.min(8, geom.T(x))) * 4) / 4; draw(); });
  cv.addEventListener('pointerup', () => { drag = null; });
  el.querySelectorAll('#em-pre button').forEach((b) => b.addEventListener('click', () => {
    el.querySelectorAll('#em-pre button').forEach((o) => o.setAttribute('aria-pressed', o === b)); st = JSON.parse(JSON.stringify(P[b.dataset.p])); draw();
  }));
  cv.style.cursor = 'ew-resize'; cv.style.touchAction = 'none';
  onResize(draw); draw();
}

// ---------------------------------------------------------------- 3. two coupled random walks on the cube of coins
function coins(el) {
  const cv = plate(el,
    tx('Two walkers on the cube of coins', 'Dos caminantes en el cubo de monedas'),
    tx('Each step: pick one of the $N$ coins at random and set it to heads or tails. Both walkers use the same coin and the same side, so once a coin agrees it agrees for ever.',
       'En cada paso: elige al azar una de las $N$ monedas y ponla en cara o sello. Ambos caminantes usan la misma moneda y el mismo lado, así que una moneda que coincide coincide para siempre.'),
    `<label>${tx('Number of coins', 'Número de monedas')} $N$ <output id="co-no"></output></label><input id="co-n" type="range" min="4" max="24" step="1" value="12">
     <div class="seg"><button class="btn" id="co-step">${tx('One step', 'Un paso')}</button><button class="btn" id="co-run">${tx('Run', 'Correr')}</button><button class="btn" id="co-reset">${tx('Restart', 'Reiniciar')}</button></div>`,
    `<div><span>${tx('Step', 'Paso')} $t$</span><b id="co-t"></b></div><div><span>${tx('Coins that differ', 'Monedas distintas')}</span><b id="co-d"></b></div>
     <div><span>${tx('Expected', 'Esperado')}: $N(1-\\kappa)^t$, $\\kappa=1/N$</span><b id="co-e"></b></div>`,
    tx('Grey dots: the average distance over 400 simulated pairs. It follows the curve $N(1-1/N)^t$: positive coarse Ricci curvature makes the walk forget where it started.',
       'Puntos grises: la distancia promedio sobre 400 pares simulados. Sigue la curva $N(1-1/N)^t$: la curvatura de Ricci gruesa positiva hace que el paseo olvide dónde partió.'));
  const q = (id) => el.querySelector('#' + id);
  let N, a, b, t, hist, avg, timer = null, Tmax;
  const reset = () => {
    N = +q('co-n').value; q('co-no').textContent = N; Tmax = 6 * N;
    a = Array.from({length: N}, (_, i) => (i % 3 === 1 ? 1 : 0)); b = a.map((x) => 1 - x); t = 0; hist = [N];
    avg = new Array(Tmax + 1).fill(0);
    for (let s = 0; s < 400; s++) { let d = N; const diff = new Array(N).fill(true); avg[0] += d; for (let k = 1; k <= Tmax; k++) { const i = (Math.random() * N) | 0; if (diff[i]) { diff[i] = false; d--; } avg[k] += d; } }
    avg = avg.map((v) => v / 400); draw();
  };
  const step = () => { if (t >= Tmax) return stop(); const i = (Math.random() * N) | 0, side = Math.random() < 0.5 ? 0 : 1; a[i] = side; b[i] = side; t++; hist.push(a.reduce((s, v, k) => s + (v !== b[k]), 0)); draw(); };
  const stop = () => { clearInterval(timer); timer = null; q('co-run').textContent = tx('Run', 'Correr'); };
  const draw = () => {
    const [c, W, H] = fit(cv);
    const ink = css('--ink'), mute = css('--mute'), car = css('--car'), rule = css('--rule');
    const cw = Math.min(26, (W - 40) / N), x0 = (W - cw * N) / 2;
    [[a, 22], [b, 22 + cw + 10]].forEach(([row, y], r) => row.forEach((v, i) => {
      const differ = a[i] !== b[i];
      c.fillStyle = v ? ink : css('--bg'); c.fillRect(x0 + i * cw + 2, y, cw - 4, cw - 4);
      c.strokeStyle = differ ? car : rule; c.lineWidth = differ ? 2.2 : 1; c.strokeRect(x0 + i * cw + 2, y, cw - 4, cw - 4);
    }));
    const d = hist[hist.length - 1];
    q('co-t').textContent = t; q('co-d').textContent = d; q('co-e').textContent = f(N * Math.pow(1 - 1 / N, t), 2);
    const gx = 44, gy = 22 + 2 * cw + 40, gw = W - gx - 16, gh = H - gy - 34;
    const X = (k) => gx + gw * k / Tmax, Y = (v) => gy + gh * (1 - v / N);
    c.strokeStyle = mute; c.lineWidth = 1; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, gy + gh); c.lineTo(gx + gw, gy + gh); c.stroke();
    text(c, String(N), gx - 6, Y(N), mute, 'right', 11); text(c, '0', gx - 6, Y(0), mute, 'right', 11);
    text(c, String(Tmax), X(Tmax), gy + gh + 13, mute, 'center', 11); text(c, 't', gx + gw / 2, gy + gh + 13, mute, 'center', 12);
    text(c, tx('coins that differ', 'monedas distintas'), gx + 6, gy - 10, mute, 'left', 12);
    c.fillStyle = mute; for (let k = 0; k <= Tmax; k += Math.max(1, Math.round(Tmax / 60))) { c.beginPath(); c.arc(X(k), Y(avg[k]), 2, 0, 7); c.fill(); }
    c.strokeStyle = car; c.lineWidth = 1.6; c.beginPath(); for (let k = 0; k <= Tmax; k++) { const v = N * Math.pow(1 - 1 / N, k); k ? c.lineTo(X(k), Y(v)) : c.moveTo(X(k), Y(v)); } c.stroke();
    c.strokeStyle = ink; c.lineWidth = 2.2; c.beginPath(); hist.forEach((v, k) => (k ? c.lineTo(X(k), Y(v)) : c.moveTo(X(k), Y(v)))); c.stroke();
  };
  q('co-n').addEventListener('input', () => { stop(); reset(); });
  q('co-step').addEventListener('click', () => { stop(); step(); });
  q('co-reset').addEventListener('click', () => { stop(); reset(); });
  q('co-run').addEventListener('click', () => { if (timer) return stop(); q('co-run').textContent = tx('Pause', 'Pausa'); timer = setInterval(step, 120); });
  onResize(draw); reset();
}

const G = {gap, emd, coins};
const start = () => document.querySelectorAll('[data-gadget]').forEach((el) => { try { G[el.dataset.gadget](el); } catch (e) { console.error('gadget', el.dataset.gadget, e); } });
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
