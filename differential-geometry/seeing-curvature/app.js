const LANG = document.documentElement.lang || 'en';
const ES = {
"They converge: positive curvature": "Se acercan: curvatura positiva",
"They diverge: negative curvature": "Se alejan: curvatura negativa",
"They stay parallel: zero curvature": "Siguen paralelos: curvatura cero",
"The fan bends back together": "El abanico se vuelve a juntar",
"The fan spreads ever wider": "El abanico se abre cada vez más",
"Straight rays, evenly spaced": "Rayos rectos, igualmente espaciados",
"finish the loop": "completa el lazo",
"Arrows along the way are drawn faint": "Las flechas intermedias se dibujan tenues",
"Angle at the pole": "Ángulo en el polo",
"Latitude": "Latitud",
"Play": "Animar",
"Pause": "Pausa",
"Volume shrinks: geodesics focus": "El volumen se encoge: las geodésicas se enfocan",
"Volume grows: geodesics spread": "El volumen crece: las geodésicas se abren",
"Volume is kept": "El volumen se conserva",
"Drag a, b, c. Hyperbolic triangles are always thin, spherical ones fat, flat ones exactly match.": "Arrastra a, b, c. Los triángulos hiperbólicos son siempre delgados, los esféricos gordos y los planos coinciden exactamente.",
"Push the points towards the boundary: sums grow without bound, but δ stays small. The space is tree-like.": "Empuja los puntos hacia el borde: las sumas crecen sin cota, pero δ se mantiene pequeño. El espacio parece un árbol.",
"Make a big square: δ grows with its size. The flat plane is not δ-hyperbolic.": "Haz un cuadrado grande: δ crece con su tamaño. El plano euclidiano no es δ-hiperbólico.",
"The sphere is bounded, so some δ always works, but nothing tree-like is going on.": "La esfera es acotada, así que algún δ siempre sirve, pero no hay nada parecido a un árbol.",
"Drag the two blobs apart. Each point of A₀ is joined to the matching point of A₁; green dots are the midpoints. On the sphere, try putting the blobs at opposite sides of the equator circle.": "Separa las dos manchas. Cada punto de A₀ se une con el punto correspondiente de A₁; los puntos verdes son los puntos medios. En la esfera, prueba a poner las manchas en lados opuestos del círculo del ecuador.",
"Balls are closer than their centres": "Las bolas están más cerca que sus centros",
"Balls are further apart than their centres": "Las bolas están más lejos que sus centros",
"Flat: balls as far apart as their centres": "Plano: las bolas están tan lejos como sus centros",
"start": "inicio",
"end": "fin",
"area ratio": "razón de áreas",
"boundary at infinity": "borde en el infinito",
"equator": "ecuador",
"flat comparison": "comparación plana",
"Midpoints spread out": "Los puntos medios se esparcen",
"Midpoints contract": "Los puntos medios se contraen",
"Same size": "Mismo tamaño",
"Sides": "Lados",
"d(a, x) here": "d(a, x) aquí",
"Same in flat comparison": "Lo mismo en la comparación plana",
"The triangle is": "El triángulo es",
"thin": "delgado",
"fat": "gordo",
"flat": "plano",
"Gap between two largest ÷ 2 (δ needed)": "Diferencia entre las dos mayores ÷ 2 (δ necesario)",
"Distance A₀ to A₁": "Distancia de A₀ a A₁",
"Radius of midpoint cloud ÷ radius of A₀": "Radio de la nube de puntos medios ÷ radio de A₀",
"and": "y",
"Rotation": "Rotación",
"area": "área"
};
const TR = (s) => (LANG === 'es' && ES[s]) || s;
{
// keep label text in one flex item so inline math is not split apart
for (const lab of document.querySelectorAll('.ctl label')) {
  const span = document.createElement('span');
  for (const n of [...lab.childNodes]) if (!(n.nodeType === 1 && n.tagName === 'OUTPUT')) span.appendChild(n);
  lab.insertBefore(span, lab.firstChild);
}
// ------------------------------------------------------------ math rendering
const renderMath = () => {
  if (window.renderMathInElement) {
    renderMathInElement(document.body, {delimiters: [
      {left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}], throwOnError: false, macros: {'\\R': '\\mathbb{R}', '\\Ric': '\\operatorname{Ric}', '\\diam': '\\operatorname{diam}', '\\vol': '\\operatorname{vol}'}});
  }
};
renderMath();

// ------------------------------------------------------------ shared helpers
const probe = document.createElement('span');
probe.style.display = 'none';
document.body.appendChild(probe);
const col = (v) => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
const rgbOf = (s) => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
const fmt = (x, d = 2) => (Math.abs(x) < 5e-13 ? 0 : x).toFixed(d);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function setup(cv) {
  const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  cv.width = Math.max(1, Math.round(r.width * d));
  cv.height = Math.max(1, Math.round(r.height * d));
  const c = cv.getContext('2d');
  c.setTransform(d, 0, 0, d, 0, 0);
  return {c, W: r.width, H: r.height};
}
function arrowTo(c, x0, y0, x1, y1, color, w = 2, head = 8) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = w;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a) * head * 0.6, y1 - Math.sin(a) * head * 0.6); c.stroke();
  c.beginPath(); c.moveTo(x1, y1);
  c.lineTo(x1 - head * Math.cos(a - 0.4), y1 - head * Math.sin(a - 0.4));
  c.lineTo(x1 - head * Math.cos(a + 0.4), y1 - head * Math.sin(a + 0.4));
  c.closePath(); c.fill();
}
function label(c, text, x, y, color, align = 'left', size = 14) {
  c.font = `500 ${size}px Inter, system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = 4; c.strokeStyle = col('--bg'); c.strokeText(text, x, y);
  c.fillStyle = color; c.fillText(text, x, y);
}
function segButtons(id, attr, onpick) {
  const box = document.getElementById(id);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    for (const o of box.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
    onpick(b.dataset[attr]);
  });
}
// 3D vectors
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit: (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; },
};
function camera(az, el) {
  const A = az * Math.PI / 180, E = el * Math.PI / 180;
  return {
    d: [Math.cos(E) * Math.cos(A), Math.cos(E) * Math.sin(A), Math.sin(E)],
    r: [-Math.sin(A), Math.cos(A), 0],
    u: [-Math.sin(E) * Math.cos(A), -Math.sin(E) * Math.sin(A), Math.cos(E)],
  };
}
function dragRotate(cv, st, redraw, elMin = -80, elMax = 85) {
  let last = null;
  cv.addEventListener('pointerdown', (e) => { last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', (e) => {
    if (!last) return;
    st.az -= (e.clientX - last[0]) * 0.5;
    st.el = Math.max(elMin, Math.min(elMax, st.el + (e.clientY - last[1]) * 0.4));
    last = [e.clientX, e.clientY]; redraw();
  });
  const end = () => { last = null; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
}
const redrawers = [];
function onResize(el, fn) { const ro = new ResizeObserver(() => fn()); ro.observe(el); redrawers.push(fn); }
const themeObs = new MutationObserver(() => redrawers.forEach((f) => f()));
themeObs.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'class']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => redrawers.forEach((f) => f()));

// ============================================================ 1. surface + geodesics
try {
  const cv = document.getElementById('s-cv');
  const st = {a: -0.38, b: -0.38, g: 0.32, mode: 'pair', az: -68, el: 30};
  const ia = document.getElementById('s-a'), ib = document.getElementById('s-b'), ig = document.getElementById('s-g');
  const presets = {dome: [-0.38, -0.38], saddle: [-0.38, 0.38], cyl: [-0.38, 0], flat: [0, 0]};
  const L = 1.6;

  function geodesic(x, y, vx, vy) {
    const {a, b} = st;
    const fx = (x) => 2 * a * x, fy = (y) => 2 * b * y;
    const acc = (x, y, vx, vy) => {
      const W = 1 + fx(x) ** 2 + fy(y) ** 2, Q = 2 * a * vx * vx + 2 * b * vy * vy;
      return [-fx(x) * Q / W, -fy(y) * Q / W];
    };
    const sp = Math.hypot(vx, vy, fx(x) * vx + fy(y) * vy);
    vx /= sp; vy /= sp;
    const pts = [[x, y]], h = 0.01;
    for (let i = 0; i < 1500; i++) {
      const F = (s) => { const q = acc(s[0], s[1], s[2], s[3]); return [s[2], s[3], q[0], q[1]]; };
      const s = [x, y, vx, vy];
      const k1 = F(s), k2 = F(s.map((v, j) => v + h / 2 * k1[j])), k3 = F(s.map((v, j) => v + h / 2 * k2[j])), k4 = F(s.map((v, j) => v + h * k3[j]));
      [x, y, vx, vy] = s.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      pts.push([x, y]);
      if (Math.abs(x) > L || Math.abs(y) > L) break;
    }
    return pts;
  }
  const P3 = (x, y) => [x, y, st.a * x * x + st.b * y * y];

  function draw() {
    const {c, W, H} = setup(cv);
    const cam = camera(st.az, st.el);
    let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
      const p = P3(-L + 2 * L * i / 12, -L + 2 * L * j / 12), u = V.dot(p, cam.r), w = V.dot(p, cam.u);
      bx0 = Math.min(bx0, u); bx1 = Math.max(bx1, u); by0 = Math.min(by0, w); by1 = Math.max(by1, w);
    }
    const s = Math.min((W - 40) / (bx1 - bx0), (H - 56) / (by1 - by0));
    const cx = W / 2 - s * (bx0 + bx1) / 2, cy = H / 2 + s * (by0 + by1) / 2;
    const proj = (p) => [cx + s * V.dot(p, cam.r), cy - s * V.dot(p, cam.u)];
    const car = rgbOf(col('--car')), pru = rgbOf(col('--pru')), base = rgbOf(col('--panel')), ink = col('--ink');
    const dark = rgbOf(col('--bg'))[0] < 100;
    const grey = dark ? [70, 76, 88] : [214, 218, 226];
    const items = [], n = 30, Lgt = V.unit([0.4, -0.3, 1]);
    const Kmax = Math.max(0.05, Math.abs(4 * st.a * st.b));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x0 = -L + 2 * L * i / n, x1 = -L + 2 * L * (i + 1) / n, y0 = -L + 2 * L * j / n, y1 = -L + 2 * L * (j + 1) / n;
      const q = [P3(x0, y0), P3(x1, y0), P3(x1, y1), P3(x0, y1)];
      const cen = V.mul(V.add(V.add(q[0], q[1]), V.add(q[2], q[3])), 0.25);
      const nn = V.unit(V.cross(V.sub(q[2], q[0]), V.sub(q[3], q[1])));
      const sh = 0.55 + 0.45 * Math.abs(V.dot(nn, Lgt));
      const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
      const K = 4 * st.a * st.b / (1 + 4 * st.a * st.a * xm * xm + 4 * st.b * st.b * ym * ym) ** 2;
      const t = Math.min(1, Math.abs(K) / Kmax) * 0.75, tint = K > 0 ? car : pru;
      const rgb = grey.map((g, k) => Math.round((g * (1 - t) + tint[k] * t) * sh));
      const edge = (i % 3 === 0) || (j % 3 === 0);
      items.push({d: V.dot(cen, cam.d), q, fill: `rgb(${rgb})`, edge});
    }
    const curves = [];
    if (st.mode === 'pair') {
      curves.push(geodesic(-1.45, -st.g, 1, 0), geodesic(-1.45, st.g, 1, 0));
    } else {
      for (let k = 0; k < 16; k++) { const t = 2 * Math.PI * k / 16 + 0.1; curves.push(geodesic(0, 0, Math.cos(t), Math.sin(t))); }
    }
    for (const g of curves) for (let k = 0; k + 1 < g.length; k += 2) {
      const p = P3(g[k][0], g[k][1]), q = P3(g[Math.min(k + 2, g.length - 1)][0], g[Math.min(k + 2, g.length - 1)][1]);
      items.push({d: V.dot(V.mul(V.add(p, q), 0.5), cam.d) + 0.06, seg: [p, q]});
    }
    items.sort((A, B) => A.d - B.d);
    for (const it of items) {
      if (it.q) {
        const pts = it.q.map(proj);
        c.beginPath(); pts.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
        c.fillStyle = it.fill; c.fill(); c.strokeStyle = it.fill; c.lineWidth = 0.6; c.stroke();
        if (it.edge) { c.strokeStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; c.stroke(); }
      } else {
        const a = proj(it.seg[0]), b = proj(it.seg[1]);
        c.strokeStyle = ink; c.lineWidth = 2.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      }
    }
    let ratio = null;
    if (st.mode === 'pair') {
      const [g0, g1] = curves;
      const e0 = g0[g0.length - 1], e1 = g1[g1.length - 1];
      for (const [p, q, txt] of [[g0[0], g1[0], TR('start')], [e0, e1, TR('end')]]) {
        const A = proj(P3(p[0], p[1])), B = proj(P3(q[0], q[1]));
        c.strokeStyle = col('--och'); c.lineWidth = 3; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
        label(c, txt, (A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 14, col('--och'), 'center', 13);
      }
      const len = (p, q) => Math.hypot(...V.sub(P3(p[0], p[1]), P3(q[0], q[1])));
      ratio = len(e0, e1) / len(g0[0], g1[0]);
    } else {
      const o = proj(P3(0, 0)); c.fillStyle = ink; c.beginPath(); c.arc(o[0], o[1], 4, 0, 7); c.fill();
    }
    const K = 4 * st.a * st.b;
    document.getElementById('s-ao').textContent = fmt(st.a);
    document.getElementById('s-bo').textContent = fmt(st.b);
    document.getElementById('s-go').textContent = fmt(st.g);
    document.getElementById('s-k').textContent = fmt(K, 3);
    document.getElementById('s-r').textContent = ratio === null ? '–' : fmt(ratio, 2);
    const v = document.getElementById('s-v');
    if (st.mode === 'pair') {
      v.className = 'verdict ' + (ratio < 0.98 ? 'pos' : ratio > 1.02 ? 'neg' : '');
      v.textContent = ratio < 0.98 ? TR('They converge: positive curvature') : ratio > 1.02 ? TR('They diverge: negative curvature') : TR('They stay parallel: zero curvature');
    } else {
      v.className = 'verdict ' + (K > 0.005 ? 'pos' : K < -0.005 ? 'neg' : '');
      v.textContent = K > 0.005 ? TR('The fan bends back together') : K < -0.005 ? TR('The fan spreads ever wider') : TR('Straight rays, evenly spaced');
    }
  }
  const sync = () => { ia.value = st.a; ib.value = st.b; };
  ia.addEventListener('input', () => { st.a = +ia.value; draw(); });
  ib.addEventListener('input', () => { st.b = +ib.value; draw(); });
  ig.addEventListener('input', () => { st.g = +ig.value; draw(); });
  segButtons('s-pre', 'p', (p) => { [st.a, st.b] = presets[p]; sync(); draw(); });
  segButtons('s-mode', 'm', (m) => { st.mode = m; draw(); });
  dragRotate(cv, st, draw, 5, 85);
  onResize(cv, draw);
} catch (e) { console.error('surface applet', e); }

// ============================================================ 2. parallel transport on sphere
try {
  const cv = document.getElementById('t-cv');
  const st = {mode: 'tri', p: 90, lat: 45, t: 1, az: 35, el: 22, playing: false};
  const ip = document.getElementById('t-p'), it = document.getElementById('t-t'), play = document.getElementById('t-play');
  const S = (lat, lon) => { const a = lat * Math.PI / 180, o = lon * Math.PI / 180; return [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)]; };
  function slerp(p, q, n) {
    const om = Math.acos(Math.max(-1, Math.min(1, V.dot(p, q)))), out = [];
    for (let k = 0; k <= n; k++) { const t = k / n; out.push(V.add(V.mul(p, Math.sin((1 - t) * om) / Math.sin(om)), V.mul(q, Math.sin(t * om) / Math.sin(om)))); }
    return out;
  }
  function loop() {
    if (st.mode === 'tri') {
      const N = [0, 0, 1], A = S(0, 0), B = S(0, st.p);
      const l1 = slerp(N, A, 120), l3 = slerp(B, N, 120);
      const l2 = []; for (let k = 0; k <= 160; k++) l2.push(S(0, st.p * k / 160));
      return l1.concat(l2.slice(1), l3.slice(1));
    }
    const out = []; for (let k = 0; k <= 400; k++) out.push(S(st.lat, 360 * k / 400)); return out;
  }
  function transport(pts, upto) {
    const p0 = pts[0];
    let w = st.mode === 'tri' ? [1, 0, 0] : V.unit(V.sub([0, 0, 1], V.mul(p0, p0[2])));
    const w0 = w, trail = [[p0, w]];
    for (let k = 1; k <= upto; k++) {
      const p = pts[k];
      w = V.unit(V.sub(w, V.mul(p, V.dot(w, p))));
      if (k % 24 === 0) trail.push([p, w]);
    }
    return {w0, w, trail};
  }
  const angleAt = (p, a, b) => Math.atan2(V.dot(V.cross(a, b), p), V.dot(a, b)) * 180 / Math.PI;
  function draw() {
    const {c, W, H} = setup(cv);
    const cam = camera(st.az, st.el), R = Math.min(W, H) * 0.4, cx = W / 2, cy = H / 2;
    const proj = (p) => [cx + R * V.dot(p, cam.r), cy - R * V.dot(p, cam.u)];
    const front = (p) => V.dot(p, cam.d) >= 0;
    const pru = col('--pru'), car = col('--car'), mute = col('--mute'), dark = rgbOf(col('--bg'))[0] < 100;
    const g = c.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, dark ? '#2b3a52' : '#f4f8ff'); g.addColorStop(1, dark ? '#141c29' : '#c9d8ee');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    c.strokeStyle = mute; c.lineWidth = 1; c.stroke();
    const poly = (pts, style, width, dash, backToo) => {
      c.lineWidth = width;
      for (const vis of backToo ? [false, true] : [true]) {
        c.strokeStyle = style; c.setLineDash(vis ? dash : [3, 4]); c.globalAlpha = vis ? 1 : 0.35;
        c.beginPath(); let on = false;
        for (const p of pts) { const q = proj(p); if (front(p) === vis) { on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } else on = false; }
        c.stroke();
      }
      c.setLineDash([]); c.globalAlpha = 1;
    };
    for (let la = -60; la <= 60; la += 30) { const q = []; for (let k = 0; k <= 120; k++) q.push(S(la, 3 * k)); poly(q, mute, la === 0 ? 1.1 : 0.5, [], false); }
    for (let lo = 0; lo < 180; lo += 30) { const q = []; for (let k = 0; k <= 120; k++) q.push(S(-90 + 3 * k, lo)); q.push(...q.map((p) => [-p[0], -p[1], p[2]]).reverse()); poly(q, mute, 0.5, [], false); }
    const pts = loop(), upto = Math.round(st.t * (pts.length - 1));
    const vis = pts.filter(front).length / pts.length;
    if (vis > 0.6) {
      c.fillStyle = car; c.globalAlpha = 0.12; c.beginPath();
      pts.forEach((p, k) => { const q = proj(p); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); });
      if (st.mode === 'lat') { const top = []; for (let k = 0; k <= 60; k++) top.push(S(st.lat + (90 - st.lat) * k / 60, 0)); }
      c.closePath(); c.fill(); c.globalAlpha = 1;
    }
    poly(pts, car, 2.4, [], true);
    const {w0, w, trail} = transport(pts, upto);
    const Lv = 0.32;
    const arr = (p, v, color, width) => { if (!front(p)) return; const a = proj(p), b = proj(V.add(p, V.mul(v, Lv))); arrowTo(c, a[0], a[1], b[0], b[1], color, width, 9); };
    c.globalAlpha = 0.45; for (const [p, v] of trail) arr(p, v, pru, 1.4); c.globalAlpha = 1;
    arr(pts[0], w0, mute, 2);
    arr(pts[upto], w, pru, 3);
    const P = pts[upto]; if (front(P)) { const q = proj(P); c.fillStyle = col('--ink'); c.beginPath(); c.arc(q[0], q[1], 4, 0, 7); c.fill(); }
    if (st.mode === 'tri') {
      for (const [p, t] of [[[0, 0, 1], 'N'], [S(0, 0), 'A'], [S(0, st.p), 'B']]) if (front(p)) { const q = proj(V.mul(p, 1.09)); label(c, t, q[0], q[1], col('--ink'), 'center', 15); }
    }
    // readouts
    const area = st.mode === 'tri' ? st.p : (360 * (1 - Math.sin(st.lat * Math.PI / 180)));
    const rot = angleAt(pts[upto], transport(pts, upto).trail[0][1], w);
    const wrap = (a) => ((a + 180) % 360 + 360) % 360 - 180;
    document.getElementById('t-ar').textContent = st.mode === 'tri' ? `${fmt(st.p * Math.PI / 180, 3)} = ${st.p}°` : `${fmt(area * Math.PI / 180, 3)} = ${fmt(area, 1)}°`;
    document.getElementById('t-po').textContent = st.mode === 'tri' ? `${st.p}°` : `${st.lat}°`;
    document.getElementById('t-to').textContent = `${Math.round(st.t * 100)}%`;
    const v = document.getElementById('t-v');
    if (upto === pts.length - 1) {
      const meas = wrap(angleAt(pts[0], w0, w));
      document.getElementById('t-rot').textContent = `${fmt(Math.abs(meas), 1)}°`;
      v.textContent = `${TR('Rotation')} ${fmt(Math.abs(meas), 1)}° = ${TR('area')} ${st.mode === 'tri' ? st.p : fmt(Math.abs(wrap(area)), 1)}°${st.mode === 'lat' ? ' (mod 360°)' : ''}`;
      v.className = 'verdict pos';
    } else {
      document.getElementById('t-rot').textContent = TR('finish the loop');
      v.textContent = TR('Arrows along the way are drawn faint'); v.className = 'verdict';
      void rot;
    }
  }
  function setMode(m) {
    st.mode = m;
    const lab = document.getElementById('t-pl');
    if (m === 'tri') { ip.min = 10; ip.max = 170; ip.value = st.p; lab.firstChild.textContent = TR('Angle at the pole'); }
    else { ip.min = 0; ip.max = 85; ip.value = st.lat; lab.firstChild.textContent = TR('Latitude'); }
    draw();
  }
  ip.addEventListener('input', () => { if (st.mode === 'tri') st.p = +ip.value; else st.lat = +ip.value; draw(); });
  it.addEventListener('input', () => { st.t = +it.value; draw(); });
  let raf = 0;
  const step = () => { st.t = Math.min(1, st.t + 0.004); it.value = st.t; draw(); if (st.t < 1 && st.playing) raf = requestAnimationFrame(step); else { st.playing = false; play.textContent = TR('Play'); } };
  play.addEventListener('click', () => {
    if (st.playing) { st.playing = false; cancelAnimationFrame(raf); play.textContent = TR('Play'); return; }
    if (st.t >= 1) st.t = 0;
    if (reduce) { st.t = 1; it.value = 1; draw(); return; }
    st.playing = true; play.textContent = TR('Pause'); raf = requestAnimationFrame(step);
  });
  segButtons('t-mode', 'm', setMode);
  dragRotate(cv, st, draw);
  onResize(cv, draw);
} catch (e) { console.error('transport applet', e); }

// ============================================================ 3. Ricci blob flow
try {
  const cv = document.getElementById('r-cv');
  const st = {K: 1, t: 1};
  const ik = document.getElementById('r-k'), itt = document.getElementById('r-t');
  const cf = (K, s) => K > 0 ? Math.cos(Math.sqrt(K) * s) : K < 0 ? Math.cosh(Math.sqrt(-K) * s) : 1;
  const blob = []; for (let k = 0; k < 90; k++) { const a = 2 * Math.PI * k / 90; blob.push([0.28 * (1 + 0.15 * Math.sin(3 * a + 0.5)) * Math.cos(a), 0.34 * (1 + 0.15 * Math.cos(2 * a)) * Math.sin(a)]); }
  function areaRatio(K, t) {
    let a0 = 0, a1 = 0;
    for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) {
      const x = i / 20 * 0.33, y = j / 20 * 0.4;
      let inside = false;
      for (let k = 0, m = blob.length - 1; k < blob.length; m = k++) {
        const [xi, yi] = blob[k], [xj, yj] = blob[m];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) { a0 += cf(K, x); a1 += cf(K, x + t); }
    }
    return a1 / a0;
  }
  function draw() {
    const {c, W, H} = setup(cv);
    const narrow = W < 520;
    const gw = narrow ? W : W * 0.62, gh = narrow ? H * 0.62 : H;
    const sx = (gw - 40) / 2.1, sy = gh / 2.6, x0 = 0.42 * sx + 12, y0 = gh / 2;
    const mute = col('--mute'), ink = col('--ink'), och = col('--och'), car = col('--car'), pru = col('--pru');
    const tone = st.K > 0 ? car : st.K < 0 ? pru : och;
    const M = (s, y) => [x0 + s * sx, y0 - y * cf(st.K, s) * sy];
    c.lineWidth = 1;
    for (let k = -5; k <= 5; k++) {
      const y = k * 0.18; c.strokeStyle = mute; c.globalAlpha = 0.6; c.beginPath();
      for (let i = 0; i <= 80; i++) { const s = -0.4 + 2.05 * i / 80; const p = M(s, y); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
      c.stroke(); c.globalAlpha = 1;
    }
    const shape = (dt, fillA) => {
      c.beginPath(); blob.forEach(([x, y], k) => { const p = M(x + dt, y); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath();
      c.globalAlpha = fillA; c.fillStyle = tone; c.fill(); c.globalAlpha = 1; c.strokeStyle = tone; c.lineWidth = 2; c.stroke();
    };
    shape(0, 0.18); shape(st.t, 0.35);
    label(c, 'C', M(0, 0)[0], M(0, 0)[1], ink, 'center', 15);
    label(c, 'Cₜ', M(st.t, 0)[0], M(st.t, 0)[1], ink, 'center', 15);
    // graph
    const gx = narrow ? 40 : gw + 34, gy = narrow ? gh + 14 : 30, GW = narrow ? W - 56 : W - gw - 50, GH = narrow ? H - gh - 34 : H - 74;
    const X = (t) => gx + t / 1.5 * GW, Y = (r) => gy + GH - (r / 2) * GH;
    c.strokeStyle = mute; c.lineWidth = 1; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, gy + GH); c.lineTo(gx + GW, gy + GH); c.stroke();
    c.setLineDash([2, 4]); c.beginPath(); c.moveTo(gx, Y(1)); c.lineTo(gx + GW, Y(1)); c.stroke(); c.setLineDash([]);
    label(c, '1', gx - 10, Y(1), mute, 'right', 13); label(c, '0', gx - 10, Y(0), mute, 'right', 13); label(c, '2', gx - 10, Y(2), mute, 'right', 13);
    label(c, 't', gx + GW, gy + GH + 14, mute, 'right', 13);
    label(c, TR('area ratio'), gx + 4, gy - 12, mute, 'left', 13);
    c.save(); c.beginPath(); c.rect(gx, gy, GW, GH); c.clip();
    c.strokeStyle = tone; c.lineWidth = 2.2; c.beginPath();
    for (let i = 0; i <= 60; i++) { const t = 1.5 * i / 60, r = areaRatio(st.K, t); i ? c.lineTo(X(t), Y(r)) : c.moveTo(X(t), Y(r)); }
    c.stroke();
    c.setLineDash([6, 5]); c.strokeStyle = ink; c.lineWidth = 1.4; c.beginPath();
    for (let i = 0; i <= 60; i++) { const t = 1.5 * i / 60, r = 1 - t * t / 2 * st.K; i ? c.lineTo(X(t), Y(r)) : c.moveTo(X(t), Y(r)); }
    c.stroke(); c.setLineDash([]); c.restore();
    const r = areaRatio(st.K, st.t);
    c.fillStyle = tone; c.beginPath(); c.arc(X(st.t), Y(r), 5, 0, 7); c.fill();
    document.getElementById('r-ko').textContent = fmt(st.K);
    document.getElementById('r-to').textContent = fmt(st.t);
    document.getElementById('r-a').textContent = fmt(r, 3);
    document.getElementById('r-p').textContent = fmt(1 - st.t * st.t / 2 * st.K, 3);
    const v = document.getElementById('r-v');
    v.className = 'verdict ' + (st.K > 0 ? 'pos' : st.K < 0 ? 'neg' : '');
    v.textContent = st.K > 0 ? TR('Volume shrinks: geodesics focus') : st.K < 0 ? TR('Volume grows: geodesics spread') : TR('Volume is kept');
  }
  ik.addEventListener('input', () => { st.K = +ik.value; draw(); });
  itt.addEventListener('input', () => { st.t = +itt.value; draw(); });
  onResize(cv, draw);
} catch (e) { console.error('ricci applet', e); }

// ============================================================ 4. model spaces playground
try {
  const cv = document.getElementById('m-cv');
  const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    conj: (a) => [a[0], -a[1]], abs: (a) => Math.hypot(a[0], a[1]), sc: (a, s) => [a[0] * s, a[1] * s],
  };
  const st = {K: -1, mode: 'tri', s: 0.5,
    tri: [[0.05, 0.62], [-0.6, -0.4], [0.62, -0.38]],
    four: [[-0.62, -0.45], [-0.62, 0.45], [0.62, 0.45], [0.62, -0.45]],
    mid: [[-0.45, 0.05], [0.45, 0.05]]};
  const T = (p, z) => { const n = C.sub(z, p); if (st.K === 0) return n; const pz = C.mul(C.conj(p), z); return C.div(n, st.K < 0 ? [1 - pz[0], -pz[1]] : [1 + pz[0], pz[1]]); };
  const Ti = (p, u) => { const n = C.add(u, p); if (st.K === 0) return n; const pu = C.mul(C.conj(p), u); return C.div(n, st.K < 0 ? [1 + pu[0], pu[1]] : [1 - pu[0], -pu[1]]); };
  const rOf = (t) => st.K < 0 ? Math.tanh(t / 2) : st.K > 0 ? Math.tan(t / 2) : t / 2;
  const dist = (p, q) => { const r = C.abs(T(p, q)); return st.K < 0 ? 2 * Math.atanh(Math.min(r, 0.999999)) : st.K > 0 ? 2 * Math.atan(r) : 2 * r; };
  const along = (p, q, s) => { const w = T(p, q), a = C.abs(w); if (a < 1e-12) return p; const D = dist(p, q); return Ti(p, C.sc(w, rOf(s * D) / a)); };
  const lim = () => st.K < 0 ? 0.95 : 1.3;
  let view = {};
  function draw() {
    const {c, W, H} = setup(cv);
    const R = Math.min(W, H) * 0.42 / (st.K < 0 ? 1 : 1.3), cx = W / 2, cy = H / 2;
    view = {R, cx, cy};
    const S = (z) => [cx + z[0] * R, cy - z[1] * R];
    const ink = col('--ink'), mute = col('--mute'), car = col('--car'), pru = col('--pru'), grn = col('--grn'), och = col('--och'), panel = col('--panel');
    if (st.K < 0) { c.fillStyle = panel; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.strokeStyle = mute; c.lineWidth = 1.2; c.stroke(); label(c, TR('boundary at infinity'), cx, cy + R + 14, mute, 'center', 13); }
    else if (st.K > 0) { c.fillStyle = panel; c.fillRect(0, 0, W, H); c.setLineDash([4, 5]); c.strokeStyle = mute; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); c.setLineDash([]); label(c, TR('equator'), cx + R * 0.72, cy - R * 0.72 - 8, mute, 'left', 13); }
    else { c.fillStyle = panel; c.fillRect(0, 0, W, H); c.strokeStyle = col('--rule'); c.lineWidth = 1; for (let g = -3; g <= 3; g++) { c.beginPath(); c.moveTo(cx + g * R / 2, 0); c.lineTo(cx + g * R / 2, H); c.moveTo(0, cy + g * R / 2); c.lineTo(W, cy + g * R / 2); c.stroke(); } }
    const geo = (p, q, color, w, dash = []) => { c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); for (let k = 0; k <= 60; k++) { const z = S(along(p, q, k / 60)); k ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]); } c.stroke(); c.setLineDash([]); };
    const dot = (z, color, r = 6) => { const p = S(z); c.fillStyle = color; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); };
    const read = document.getElementById('m-read'), hint = document.getElementById('m-hint');
    document.getElementById('m-s-w').style.display = st.mode === 'tri' ? '' : 'none';
    if (st.mode === 'tri') {
      const [a, b, cc] = st.tri;
      geo(a, b, car, 2.4); geo(b, cc, car, 2.4); geo(cc, a, car, 2.4);
      const x = along(b, cc, st.s);
      geo(a, x, pru, 2.4);
      [[a, 'a'], [b, 'b'], [cc, 'c']].forEach(([z, n]) => { dot(z, ink); const p = S(z); label(c, n, p[0] + 12, p[1] - 12, ink, 'left', 15); });
      dot(x, pru, 5); { const p = S(x); label(c, 'x', p[0] + 10, p[1] + 12, pru, 'left', 15); }
      const A = dist(b, cc), B = dist(cc, a), Cc = dist(a, b), dax = dist(a, x);
      // flat comparison: B'=(0,0), C'=(A,0), A' from law of cosines
      const ax = (Cc * Cc + A * A - B * B) / (2 * A), ay = Math.sqrt(Math.max(0, Cc * Cc - ax * ax));
      const flat = Math.hypot(ax - st.s * A, ay);
      // inset
      const ins = Math.min(W, H) * 0.3, sc = ins / Math.max(A, B, Cc, 1e-6), ox = W - ins - 18, oy = H - 22;
      c.fillStyle = col('--bg'); c.globalAlpha = 0.9; c.fillRect(ox - 10, oy - ins * 0.95 - 28, ins + 22, ins * 0.95 + 42); c.globalAlpha = 1;
      const F = (u, v) => [ox + u * sc, oy - v * sc];
      c.strokeStyle = ink; c.lineWidth = 1.6; c.beginPath(); c.moveTo(...F(0, 0)); c.lineTo(...F(A, 0)); c.lineTo(...F(ax, ay)); c.closePath(); c.stroke();
      c.strokeStyle = pru; c.beginPath(); c.moveTo(...F(ax, ay)); c.lineTo(...F(st.s * A, 0)); c.stroke();
      label(c, TR('flat comparison'), ox, oy - ins * 0.95 - 16, mute, 'left', 13);
      const verdict = dax < flat - 1e-3 ? [TR('thin'), 'neg'] : dax > flat + 1e-3 ? [TR('fat'), 'pos'] : [TR('flat'), ''];
      read.innerHTML = `<div><span>${TR('Sides')}</span><b>${fmt(A)}, ${fmt(B)}, ${fmt(Cc)}</b></div><div><span>${TR('d(a, x) here')}</span><b>${fmt(dax, 3)}</b></div><div><span>${TR('Same in flat comparison')}</span><b>${fmt(flat, 3)}</b></div><div class="verdict ${verdict[1]}">${TR('The triangle is')} ${verdict[0]}</div>`;
      hint.textContent = TR('Drag a, b, c. Hyperbolic triangles are always thin, spherical ones fat, flat ones exactly match.');
    } else if (st.mode === 'four') {
      const [x, y, z, w] = st.four, nm = ['x', 'y', 'z', 'w'];
      geo(x, z, mute, 1, [4, 4]); geo(y, w, mute, 1, [4, 4]);
      geo(x, y, car, 2.4); geo(y, z, car, 2.4); geo(z, w, car, 2.4); geo(w, x, car, 2.4);
      st.four.forEach((p, k) => { dot(p, ink); const q = S(p); label(c, nm[k], q[0] + 12, q[1] - 12, ink, 'left', 15); });
      const sums = [['xy + zw', dist(x, y) + dist(z, w)], ['xz + yw', dist(x, z) + dist(y, w)], ['xw + yz', dist(x, w) + dist(y, z)]];
      const sorted = sums.map((s) => s[1]).sort((p, q) => q - p);
      const delta = (sorted[0] - sorted[1]) / 2, mx = sorted[0];
      read.innerHTML = '<div class="bars">' + sums.map(([n, v]) => `<div class="bar"><span>${n}</span><i style="width:${(100 * v / mx).toFixed(1)}%"></i><span>${fmt(v)}</span></div>`).join('') + `</div><div><span>${TR('Gap between two largest ÷ 2 (δ needed)')}</span><b>${fmt(delta, 3)}</b></div>`;
      hint.textContent = st.K < 0 ? TR('Push the points towards the boundary: sums grow without bound, but δ stays small. The space is tree-like.') : st.K === 0 ? TR('Make a big square: δ grows with its size. The flat plane is not δ-hyperbolic.') : TR('The sphere is bounded, so some δ always works, but nothing tree-like is going on.');
    } else {
      const [p0, p1] = st.mid, rho = 0.42, n = 48, pts0 = [], pts1 = [], mids = [];
      for (let k = 0; k < n; k++) {
        const ring = k < 16 ? 1 : k < 32 ? 0.66 : 0.33, a = 2 * Math.PI * (k % 16) / 16 + ring;
        const u = [Math.cos(a), Math.sin(a)], r = rOf(rho * ring);
        const a0 = Ti(p0, C.sc(u, r)), a1 = Ti(p1, C.sc(u, r));
        pts0.push(a0); pts1.push(a1); mids.push(along(a0, a1, 0.5));
      }
      for (let k = 0; k < 16; k += 2) geo(pts0[k], pts1[k], mute, 0.8);
      pts0.forEach((p) => dot(p, pru, 3.2)); pts1.forEach((p) => dot(p, car, 3.2)); mids.forEach((p) => dot(p, grn, 3.2));
      const m = along(p0, p1, 0.5);
      const spread = mids.slice(0, 16).reduce((s, p) => s + dist(m, p), 0) / 16;
      const s0 = pts0.slice(0, 16).reduce((s, p) => s + dist(p0, p), 0) / 16;
      [[p0, 'A₀', pru], [p1, 'A₁', car]].forEach(([z, t, cl]) => { const q = S(z); label(c, t, q[0], q[1] - R * 0.25 - 12, cl, 'center', 15); });
      { const q = S(m); label(c, 'A½', q[0], q[1] + R * 0.25 + 14, grn, 'center', 15); }
      const ratio = spread / s0;
      read.innerHTML = `<div><span>${TR('Distance A₀ to A₁')}</span><b>${fmt(dist(p0, p1))}</b></div><div><span>${TR('Radius of midpoint cloud ÷ radius of A₀')}</span><b>${fmt(ratio, 3)}</b></div><div class="verdict ${ratio > 1.005 ? 'pos' : ratio < 0.995 ? 'neg' : ''}">${ratio > 1.005 ? TR('Midpoints spread out') : ratio < 0.995 ? TR('Midpoints contract') : TR('Same size')}</div>`;
      hint.textContent = TR('Drag the two blobs apart. Each point of A₀ is joined to the matching point of A₁; green dots are the midpoints. On the sphere, try putting the blobs at opposite sides of the equator circle.');
    }
    void och;
  }
  const pick = (e) => {
    const r = cv.getBoundingClientRect(), z = [(e.clientX - r.left - view.cx) / view.R, -(e.clientY - r.top - view.cy) / view.R];
    const arr = st[st.mode]; let best = -1, bd = 1e9;
    arr.forEach((p, k) => { const d = Math.hypot(p[0] - z[0], p[1] - z[1]); if (d < bd) { bd = d; best = k; } });
    return {z, k: bd * view.R < 34 ? best : -1};
  };
  let drag = -1;
  cv.addEventListener('pointerdown', (e) => { const h = pick(e); drag = h.k; if (drag >= 0) { cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; } });
  cv.addEventListener('pointermove', (e) => {
    if (drag < 0) return;
    let {z} = pick(e); const m = C.abs(z), L = lim();
    if (m > L) z = C.sc(z, L / m);
    st[st.mode][drag] = z; draw();
  });
  const up = () => { drag = -1; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const clampAll = () => { for (const key of ['tri', 'four', 'mid']) st[key] = st[key].map((z) => { const m = C.abs(z), L = lim(); return m > L ? C.sc(z, L / m) : z; }); };
  segButtons('m-k', 'k', (k) => { st.K = +k; clampAll(); draw(); });
  segButtons('m-mode', 'm', (m) => { st.mode = m; draw(); });
  const is = document.getElementById('m-s');
  is.addEventListener('input', () => { st.s = +is.value; document.getElementById('m-so').textContent = fmt(st.s); draw(); });
  document.getElementById('m-so').textContent = fmt(st.s);
  onResize(cv, draw);
} catch (e) { console.error('model applet', e); }

// ============================================================ 5. Gaussian shell
try {
  const cv = document.getElementById('g-cv'), id = document.getElementById('g-d');
  let samples = [];
  const dim = () => Math.max(1, Math.round(10 ** +id.value));
  const gauss = () => { let u = 0; while (u === 0) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
  function sample() { const d = dim(); samples = []; for (let i = 0; i < 3000; i++) { let s = 0; for (let k = 0; k < d; k++) { const g = gauss(); s += g * g; } samples.push(Math.sqrt(s / d)); } }
  function lgamma(x) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const v of g) s += v / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function draw() {
    const {c, W, H} = setup(cv), d = dim();
    const m = {l: 40, r: 16, t: 20, b: 34}, w = W - m.l - m.r, h = H - m.t - m.b, bins = 60, hist = new Array(bins).fill(0);
    for (const s of samples) { const k = Math.floor(s / 2 * bins); if (k >= 0 && k < bins) hist[k]++; }
    const dens = (x) => Math.exp(Math.log(2) + (d / 2) * Math.log(d / 2) - lgamma(d / 2) + (d - 1) * Math.log(x) - d * x * x / 2);
    let ymax = Math.max(...hist.map((v) => v / samples.length * bins / 2)); for (let i = 1; i < 200; i++) ymax = Math.max(ymax, dens(2 * i / 200));
    const X = (x) => m.l + x / 2 * w, Y = (y) => m.t + h - y / ymax * h * 0.95;
    const pru = col('--pru'), car = col('--car'), mute = col('--mute');
    c.fillStyle = pru; c.globalAlpha = 0.35;
    hist.forEach((v, k) => { const y = v / samples.length * bins / 2; c.fillRect(X(2 * k / bins) + 0.5, Y(y), w / bins - 1, m.t + h - Y(y)); });
    c.globalAlpha = 1; c.strokeStyle = car; c.lineWidth = 2.2; c.beginPath();
    for (let i = 1; i <= 300; i++) { const x = 2 * i / 300; i > 1 ? c.lineTo(X(x), Y(dens(x))) : c.moveTo(X(x), Y(dens(x))); } c.stroke();
    c.strokeStyle = mute; c.lineWidth = 1; c.beginPath(); c.moveTo(m.l, m.t + h); c.lineTo(m.l + w, m.t + h); c.stroke();
    for (const x of [0, 0.5, 1, 1.5, 2]) label(c, String(x), X(x), m.t + h + 16, mute, 'center', 13);
    label(c, '|v| / √d', m.l + w, m.t + h - 12, mute, 'right', 13);
    c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X(1), m.t); c.lineTo(X(1), m.t + h); c.stroke(); c.setLineDash([]);
    document.getElementById('g-do').textContent = d;
    document.getElementById('g-in').textContent = `${(100 * samples.filter((s) => Math.abs(s - 1) < 0.1).length / samples.length).toFixed(1)}%`;
  }
  id.addEventListener('input', () => { sample(); draw(); });
  document.getElementById('g-re').addEventListener('click', () => { sample(); draw(); });
  sample(); onResize(cv, draw);
} catch (e) { console.error('gauss applet', e); }

// ============================================================ 6. coarse Ricci on graphs
try {
  const cv = document.getElementById('c-cv');
  function build(kind) {
    const pos = [], E = [];
    const edge = (a, b) => E.push([a, b]);
    if (kind === 'cube') {
      const P = [[0, 0], [2, 0], [0.8, 0.8], [2.8, 0.8], [0, 2], [2, 2], [0.8, 2.8], [2.8, 2.8]];
      P.forEach((p) => pos.push([p[0], -p[1]]));
      for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const x = a ^ b; if (x === 1 || x === 2 || x === 4) edge(a, b); }
      return {pos, E, x: 0, y: 1};
    }
    if (kind === 'grid') {
      const w = 7, h = 5; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pos.push([i, -j]);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (i + 1 < w) edge(k, k + 1); if (j + 1 < h) edge(k, k + w); }
      return {pos, E, x: 2 * 7 + 3, y: 2 * 7 + 4};
    }
    if (kind === 'cycle') {
      const n = 10; for (let k = 0; k < n; k++) pos.push([Math.cos(2 * Math.PI * k / n), Math.sin(2 * Math.PI * k / n)]);
      for (let k = 0; k < n; k++) edge(k, (k + 1) % n);
      return {pos, E, x: 0, y: 1};
    }
    if (kind === 'complete') {
      const n = 5; for (let k = 0; k < n; k++) pos.push([Math.cos(2 * Math.PI * k / n + Math.PI / 2), Math.sin(2 * Math.PI * k / n + Math.PI / 2)]);
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) edge(a, b);
      return {pos, E, x: 0, y: 1};
    }
    // 3-regular tree grown from a central edge, depth 3 on each side
    pos.push([-0.5, 0], [0.5, 0]); edge(0, 1);
    const grow = (v, dir, ang, spread, depth) => {
      if (!depth) return;
      for (const s of [-1, 1]) {
        const a = ang + s * spread, p = pos[v], len = 0.95 * 0.62 ** (3 - depth);
        pos.push([p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len]); const k = pos.length - 1; edge(v, k);
        grow(k, dir, a, spread * 0.55, depth - 1);
      }
    };
    grow(0, -1, Math.PI, 0.9, 3); grow(1, 1, 0, 0.9, 3);
    return {pos, E, x: 0, y: 1};
  }
  let G = build('cube');
  const adj = () => { const A = G.pos.map(() => []); for (const [a, b] of G.E) { A[a].push(b); A[b].push(a); } return A; };
  const bfs = (A, s) => { const d = A.map(() => Infinity); d[s] = 0; const q = [s]; while (q.length) { const v = q.shift(); for (const u of A[v]) if (d[u] === Infinity) { d[u] = d[v] + 1; q.push(u); } } return d; };
  // exact transport by successive shortest paths (Bellman-Ford), tiny instances
  function transport(src, snk, cost) {
    const m = src.length, n = snk.length, N = m + n + 2, S = m + n, T = S + 1, edges = [], g = Array.from({length: N}, () => []);
    const add = (u, v, cap, c) => { g[u].push(edges.length); edges.push({u, v, cap, c, f: 0}); g[v].push(edges.length); edges.push({u: v, v: u, cap: 0, c: -c, f: 0}); };
    src.forEach((s, i) => add(S, i, s[1], 0)); snk.forEach((t, j) => add(m + j, T, t[1], 0));
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) add(i, m + j, 10, cost(src[i][0], snk[j][0]));
    let total = 0;
    for (let it = 0; it < 200; it++) {
      const dist = new Array(N).fill(Infinity), prev = new Array(N).fill(-1); dist[S] = 0;
      for (let r = 0; r < N; r++) { let ch = false; for (let e = 0; e < edges.length; e++) { const E = edges[e]; if (E.cap - E.f > 1e-12 && dist[E.u] + E.c < dist[E.v] - 1e-12) { dist[E.v] = dist[E.u] + E.c; prev[E.v] = e; ch = true; } } if (!ch) break; }
      if (dist[T] === Infinity) break;
      let push = Infinity; for (let v = T; v !== S; v = edges[prev[v]].u) push = Math.min(push, edges[prev[v]].cap - edges[prev[v]].f);
      if (push < 1e-12) break;
      for (let v = T; v !== S; v = edges[prev[v]].u) { edges[prev[v]].f += push; edges[prev[v] ^ 1].f -= push; }
      total += push * dist[T];
    }
    const flows = [];
    for (let i = 0; i < m; i++) for (const e of g[i]) { const E = edges[e]; if (E.v >= m && E.v < m + n && E.f > 1e-9) flows.push([src[i][0], snk[E.v - m][0], E.f]); }
    return {total, flows};
  }
  let view = null;
  function draw() {
    const {c, W, H} = setup(cv), A = adj();
    const xs = G.pos.map((p) => p[0]), ys = G.pos.map((p) => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const sc = Math.min((W - 70) / (maxx - minx || 1), (H - 70) / (maxy - miny || 1));
    const ox = (W - (maxx - minx) * sc) / 2, oy = (H - (maxy - miny) * sc) / 2;
    const S = (k) => [ox + (G.pos[k][0] - minx) * sc, oy + (maxy - G.pos[k][1]) * sc];
    view = {S};
    const ball = (v) => [v, ...A[v]];
    const bx = ball(G.x), by = ball(G.y);
    const mx = 1 / bx.length, my = 1 / by.length;
    const D = G.pos.map((_, k) => bfs(A, k));
    const res = transport(bx.map((v) => [v, mx]), by.map((v) => [v, my]), (a, b) => D[a][b]);
    const ink = col('--ink'), mute = col('--mute'), car = col('--car'), pru = col('--pru'), grn = col('--grn');
    c.strokeStyle = mute; c.lineWidth = 1.2; c.globalAlpha = 0.6;
    for (const [a, b] of G.E) { const p = S(a), q = S(b); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    c.globalAlpha = 1;
    { const p = S(G.x), q = S(G.y); c.strokeStyle = ink; c.lineWidth = 4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    for (const [a, b, f] of res.flows) {
      if (a === b) continue;
      const p = S(a), q = S(b), mxp = (p[0] + q[0]) / 2, myp = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      const cx = mxp - dy / L * L * 0.18, cy = myp + dx / L * L * 0.18;
      c.strokeStyle = col('--och'); c.lineWidth = 1 + 5 * f; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(cx, cy, q[0] - dx / L * 10, q[1] - dy / L * 10); c.stroke();
      { const ex = q[0] - dx / L * 9, ey = q[1] - dy / L * 9, a = Math.atan2(ey - cy, ex - cx);
        c.fillStyle = col('--och'); c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 10 * Math.cos(a - 0.4), ey - 10 * Math.sin(a - 0.4)); c.lineTo(ex - 10 * Math.cos(a + 0.4), ey - 10 * Math.sin(a + 0.4)); c.closePath(); c.fill(); }
    }
    G.pos.forEach((_, k) => {
      const inx = bx.includes(k), iny = by.includes(k), p = S(k);
      const fill = inx && iny ? grn : inx ? pru : iny ? car : col('--panel');
      c.fillStyle = fill; c.strokeStyle = ink; c.lineWidth = 1.2; c.beginPath(); c.arc(p[0], p[1], inx || iny ? 9 : 5, 0, 7); c.fill(); if (inx || iny) c.stroke();
    });
    for (const [k, t] of [[G.x, 'x'], [G.y, 'y']]) { const p = S(k); label(c, t, p[0] + 13, p[1] + 15, ink, 'left', 15); }
    const W1 = res.total, kap = 1 - W1 / D[G.x][G.y];
    const frac = (v) => { for (let q = 1; q <= 12; q++) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-9) return q === 1 ? String(p) : `${p}/${q}`; } return fmt(v, 3); };
    document.getElementById('c-m').textContent = bx.length === by.length ? `1/${bx.length}` : `1/${bx.length} ${TR('and')} 1/${by.length}`;
    document.getElementById('c-w').textContent = `${frac(W1)} ≈ ${fmt(W1, 3)}`;
    document.getElementById('c-k').textContent = `${frac(kap)} ≈ ${fmt(kap, 3)}`;
    const v = document.getElementById('c-v');
    v.className = 'verdict ' + (kap > 1e-9 ? 'pos' : kap < -1e-9 ? 'neg' : '');
    v.textContent = kap > 1e-9 ? TR('Balls are closer than their centres') : kap < -1e-9 ? TR('Balls are further apart than their centres') : TR('Flat: balls as far apart as their centres');
  }
  cv.addEventListener('pointerdown', (e) => {
    if (!view) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bd = 26;
    G.pos.forEach((_, k) => { const p = view.S(k), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = k; } });
    if (best < 0) return;
    const A = adj();
    if (A[G.x].includes(best)) G.y = best;
    else if (best !== G.x) { G.x = best; G.y = A[best][0]; }
    draw();
  });
  segButtons('c-g', 'g', (k) => { G = build(k); draw(); });
  onResize(cv, draw);
} catch (e) { console.error('graph applet', e); }
}
