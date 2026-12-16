/* Geometry Playground: interactive drawings inside notes.

   In a note, write a code block with the language "playground" and one word inside:

       ```playground
       icp
       ```

   Words: distortion, triangulation, icp.
   Words: distortion, triangulation, icp, undistort, pivot, and formula <name> (see FORMULAS for the names).
   Also: a "review" block (spaced review of one note) and a "review-list" block (what is due).
   Written for this vault only. No network access. The only file it writes is its own data.json (review dates). */
const { Plugin } = require('obsidian');

function make(tag, parent, props) { const e = document.createElement(tag); if (props) Object.assign(e, props); if (parent) parent.appendChild(e); return e; }
function palette() {
  const dark = document.body.classList.contains('theme-dark'), cs = getComputedStyle(document.body);
  return { ink: cs.getPropertyValue('--text-normal').trim() || (dark ? '#e8ebf1' : '#1c2330'), soft: cs.getPropertyValue('--text-muted').trim() || '#777',
    faint: dark ? '#556073' : '#b6bdc9', blue: dark ? '#6ea4ff' : '#2f6fdb', orange: dark ? '#ff9350' : '#d9590c', green: dark ? '#4bd0a2' : '#0f8a63', red: dark ? '#ff7b7b' : '#cc2f2f' };
}
function begin(c) { const w = c.clientWidth, h = c.clientHeight, d = window.devicePixelRatio || 1; if (!w || !h) return null;
  c.width = Math.round(w * d); c.height = Math.round(h * d); const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round'; return [g, w, h]; }
function seg(g, a, b, col, w) { g.beginPath(); g.strokeStyle = col; g.lineWidth = w; g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
function disc(g, p, r, col) { g.beginPath(); g.fillStyle = col; g.arc(p[0], p[1], r, 0, 6.2832); g.fill(); }
function label(g, s, x, y, col, align) { g.font = '13px sans-serif'; g.fillStyle = col; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); }

function frame(el, ratio) {
  const box = make('div', el); box.className = 'gp-box';
  const canvas = make('canvas', box); canvas.style.cssText = 'width:100%;aspect-ratio:' + ratio + ';display:block;border:1px solid var(--background-modifier-border);border-radius:6px;background:var(--background-primary);';
  const controls = make('div', box); controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;margin:10px 0 6px;';
  const out = make('div', box); out.style.cssText = 'font-family:var(--font-monospace);font-size:14px;line-height:1.7;border-left:3px solid var(--background-modifier-border);padding:2px 0 2px 12px;margin-bottom:8px;height:5.4em;overflow:hidden;box-sizing:border-box;';
  return { canvas, controls, out };
}
function slider(parent, text, min, max, step, value, fmt, onChange) {
  const wrap = make('label', parent); wrap.style.cssText = 'display:flex;flex-direction:column;gap:2px;flex:1 1 220px;min-width:0;font-size:14px;color:var(--text-muted);';
  const head = make('span', wrap); head.style.cssText = 'display:block;height:1.5em;overflow:hidden;white-space:nowrap;'; const inp = make('input', wrap, { type: 'range', min, max, step, value }); inp.style.width = '100%';
  const show = () => { head.textContent = text + '  ' + fmt(+inp.value); }; show();
  inp.addEventListener('input', () => { show(); onChange(); }); return inp;
}
function button(parent, text, onClick) { const b = make('button', parent, { textContent: text }); b.addEventListener('click', onClick); return b; }
function watch(canvas, draw) { draw(); if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(canvas); }

/* 1 lens distortion */
function distortion(el) {
  const ui = frame(el, '4 / 3');
  const k = slider(ui.controls, 'k1', -0.4, 0.4, 0.01, -0.2, v => (v > 0 ? '+' : '') + v.toFixed(2), () => draw());
  function draw() {
    const b = begin(ui.canvas); if (!b) return; const [g, W, H] = b, C = palette(), k1 = +k.value, s = Math.min(W / 1.6, H / 1.2), cx = W / 2, cy = H / 2;
    const P = (x, y, kk) => { const L = 1 + kk * (x * x + y * y); return [cx + s * x * L, cy + s * y * L]; };
    const grid = (kk, col, w) => { g.strokeStyle = col; g.lineWidth = w;
      for (let i = 0; i <= 8; i++) { g.beginPath(); for (let j = 0; j <= 40; j++) { const p = P(-0.4 + i * 0.1, -0.3 + j * 0.015, kk); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
      for (let i = 0; i <= 6; i++) { g.beginPath(); for (let j = 0; j <= 40; j++) { const p = P(-0.4 + j * 0.02, -0.3 + i * 0.1, kk); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); } };
    grid(0, C.faint, 1); grid(k1, C.blue, 1.8);
    const a = P(0.4, 0.3, 0), c = P(0.4, 0.3, k1); seg(g, a, c, C.orange, 2.5); disc(g, a, 4, C.faint); disc(g, c, 5, C.orange); disc(g, [cx, cy], 3.5, C.ink);
    const L = 1 + k1 * 0.25, kind = k1 < 0 ? 'barrel: points pulled towards the centre' : k1 > 0 ? 'pincushion: points pushed outwards' : 'no distortion';
    ui.out.textContent = kind + '\ncorner pixel (640, 480) lands on (' + (320 + 320 * L).toFixed(0) + ', ' + (240 + 240 * L).toFixed(0) + ')\nshift = ' + (100 * Math.abs(k1)).toFixed(1) + ' pixels';
    ui.out.style.whiteSpace = 'pre-wrap';
  }
  watch(ui.canvas, draw);
}

/* 2 depth from two photos */
function triangulation(el) {
  const ui = frame(el, '16 / 10');
  const zs = slider(ui.controls, 'depth of the point', 1, 10, 0.1, 2, v => v.toFixed(1) + ' m', () => draw());
  const bs = slider(ui.controls, 'step between the photos', 0.05, 1, 0.01, 0.5, v => v.toFixed(2) + ' m', () => draw());
  function draw() {
    const b0 = begin(ui.canvas); if (!b0) return; const [g, W, H] = b0, C = palette(), Z = +zs.value, b = +bs.value, f = 800;
    const base = H - 46, top = 26, sy = (base - top) / 10.6, sx = Math.min(W * 0.42, 300), mx = W * 0.42, X = (x, z) => [mx + sx * x, base - sy * z];
    for (let z = 0; z <= 10; z += 2) { seg(g, [W - 54, base - sy * z], [W - 46, base - sy * z], C.faint, 1); label(g, z + ' m', W - 40, base - sy * z, C.soft); }
    seg(g, [W - 50, base], [W - 50, base - sy * 10], C.faint, 1);
    const c1 = X(-b / 2, 0), c2 = X(b / 2, 0), p = X(0, Z), d = f * b / Z, zn = d > 1.05 ? f * b / (d + 1) : Z, zf = Math.min(d > 1.05 ? f * b / (d - 1) : 10.6, 10.6);
    seg(g, [W - 50, base - sy * zf], [W - 50, base - sy * zn], C.green, 7); seg(g, X(0, zn), X(0, zf), C.green, 5);
    const ext = c => [c[0] + (p[0] - c[0]) * 1.12, c[1] + (p[1] - c[1]) * 1.12];
    seg(g, c1, ext(c1), C.blue, 1.8); seg(g, c2, ext(c2), C.orange, 1.8); disc(g, c1, 6, C.blue); disc(g, c2, 6, C.orange); disc(g, p, 5.5, C.ink);
    label(g, 'photo 1', c1[0] - 10, base - 2, C.blue, 'right'); label(g, 'photo 2', c2[0] + 10, base - 2, C.orange, 'left');
    const err = Z * Z / (f * b);
    ui.out.textContent = 'shift between the two pixels = 800 x ' + b.toFixed(2) + ' / ' + Z.toFixed(1) + ' = ' + d.toFixed(1) + ' pixels\none pixel of error moves the depth by ' + (err >= 1 ? err.toFixed(2) + ' m' : (err * 100).toFixed(1) + ' cm') + '  (green bar)';
    ui.out.style.whiteSpace = 'pre-wrap';
  }
  watch(ui.canvas, draw);
}

/* 3 lining up two point clouds */
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function chair(seed) { const r = rng(seed), segs = [[0, 0, 0, .45], [0, .45, .45, .45], [.45, .45, .45, 0], [0, .45, -.06, .95]], pts = [], nz = () => (r() + r() + r() - 1.5) * 0.02;
  for (const [x0, y0, x1, y1] of segs) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.035); for (let i = 0; i < n; i++) { const t = r(); pts.push([x0 + (x1 - x0) * t + nz(), y0 + (y1 - y0) * t + nz()]); } } return pts; }
function icp(el, plugin) {
  const ui = frame(el, '16 / 10'), fixed = chair(11); let moving = [], pairs = [], rounds = 0, settled = false, timer = null;
  const ang = slider(ui.controls, 'starting turn of the second scan', 0, 170, 1, 22, v => v + ' degrees', () => { stop(); reset(); });
  const row = make('div', ui.controls); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
  button(row, 'One round', () => { stop(); if (!settled) step(); }).classList.add('mod-cta');
  const play = button(row, 'Play', () => { if (timer) return stop(); if (settled) reset(); play.textContent = 'Pause'; timer = window.setInterval(() => { if (settled || rounds > 60 || !ui.canvas.isConnected) return stop(); step(); }, 420); plugin.registerInterval(timer); });
  button(row, 'Start again', () => { stop(); reset(); });
  function stop() { if (timer) { window.clearInterval(timer); timer = null; play.textContent = 'Play'; } }
  function match() { pairs = moving.map(p => { let best = 0, bd = 1e9; for (let j = 0; j < fixed.length; j++) { const d = (p[0] - fixed[j][0]) ** 2 + (p[1] - fixed[j][1]) ** 2; if (d < bd) { bd = d; best = j; } } return best; }); }
  function gap() { let s = 0; moving.forEach((p, i) => s += Math.hypot(p[0] - fixed[pairs[i]][0], p[1] - fixed[pairs[i]][1])); return s / moving.length; }
  function reset() { const a = +ang.value * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = [0.2, 0.42];
    moving = chair(29).map(p => { const x = p[0] - m[0], y = p[1] - m[1]; return [c * x - s * y + m[0] + 0.2, s * x + c * y + m[1] + 0.08]; }); rounds = 0; settled = false; match(); draw(); }
  function step() { const n = moving.length; let cs = [0, 0], ct = [0, 0];
    moving.forEach((p, i) => { cs[0] += p[0]; cs[1] += p[1]; ct[0] += fixed[pairs[i]][0]; ct[1] += fixed[pairs[i]][1]; }); cs = [cs[0] / n, cs[1] / n]; ct = [ct[0] / n, ct[1] / n];
    let sd = 0, sc = 0; moving.forEach((p, i) => { const ax = p[0] - cs[0], ay = p[1] - cs[1], bx = fixed[pairs[i]][0] - ct[0], by = fixed[pairs[i]][1] - ct[1]; sd += ax * bx + ay * by; sc += ax * by - ay * bx; });
    const th = Math.atan2(sc, sd), c = Math.cos(th), s = Math.sin(th), before = gap();
    moving = moving.map(p => { const x = p[0] - cs[0], y = p[1] - cs[1]; return [c * x - s * y + ct[0], s * x + c * y + ct[1]]; }); rounds++; match(); if (Math.abs(before - gap()) < 0.0002) settled = true; draw(); }
  function draw() { const b = begin(ui.canvas); if (!b) return; const [g, W, H] = b, C = palette(), s = Math.min(W / 1.9, H / 1.5), ox = W / 2 - s * 0.32, oy = H / 2 + s * 0.52, P = p => [ox + s * p[0], oy - s * p[1]];
    if (!settled) moving.forEach((p, i) => seg(g, P(p), P(fixed[pairs[i]]), C.faint, 1));
    fixed.forEach(p => disc(g, P(p), 3.4, C.blue)); moving.forEach(p => disc(g, P(p), 3.4, C.orange));
    const gp = gap() * 100, verdict = !settled ? (rounds ? 'still moving' : 'not started') : gp < 3 ? 'lined up' : 'stuck in a wrong position';
    ui.out.textContent = 'round ' + rounds + '    average gap between partners ' + gp.toFixed(1) + ' cm\n' + verdict; ui.out.style.whiteSpace = 'pre-wrap';
    ui.out.style.color = !settled ? '' : gp < 3 ? C.green : C.red; }
  reset(); watch(ui.canvas, draw);
}

/* ---- formulas you can touch ------------------------------------------------------------------------------------------
   A formula is shown with coloured terms. Each term has a slider. Click a term (or move its slider) and the part of
   the drawing that this term controls is drawn thick, with one line that says what the term means. */
const TERM_COLOURS = ['orange', 'green', 'blue', 'red', 'purple'];
function hw(g, s, x, y, col, align, size) { g.font = (size || 15) + 'px PrashantHandwriting, sans-serif'; g.fillStyle = col; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function arrow2(g, a, b, col, w) { seg(g, a, b, col, w); const t = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 7 + w;
  for (const [p, q] of [[b, t + Math.PI], [a, t]]) { seg(g, p, [p[0] + h * Math.cos(q + 0.45), p[1] + h * Math.sin(q + 0.45)], col, w); seg(g, p, [p[0] + h * Math.cos(q - 0.45), p[1] + h * Math.sin(q - 0.45)], col, w); } }
function tint(hex, a) { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ''); return m ? 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')' : hex; }
/* Draws 3D items (lines, points, see-through polygons, labels; z is up) as seen from a camera circling 'target'.
   Items with key === active are drawn thick with a glow. */
function drawScene(g, W, H, items, view, sc, C, title, active) {
  const T = sc.target, eye = [T[0] + sc.dist * Math.cos(view.el) * Math.sin(view.az), T[1] - sc.dist * Math.cos(view.el) * Math.cos(view.az), T[2] + sc.dist * Math.sin(view.el)];
  const fw = V3.unit(V3.sub(T, eye)), rt = V3.unit(V3.cross(fw, [0, 0, 1])), up = V3.cross(rt, fw), F = H * 1.55;
  const pr = p => { const q = V3.sub(p, eye), z = Math.max(V3.dot(q, fw), 0.05); return [W / 2 + F * V3.dot(q, rt) / z, H / 2 - F * V3.dot(q, up) / z, z]; };
  const list = items.filter(i => i.t !== 'label').map(i => { const ps = i.t === 'line' ? [pr(i.a), pr(i.b)] : i.t === 'pt' ? [pr(i.p)] : i.pts.map(pr); return { i, ps, z: ps.reduce((s0, q) => s0 + q[2], 0) / ps.length + (i.t === 'poly' ? 0.02 : 0) - (active && i.key === active ? 100 : 0) }; }).sort((x, y) => y.z - x.z);
  for (const { i, ps } of list) { const hot = active && i.key === active;
    if (i.t === 'line') { if (hot) seg(g, ps[0], ps[1], tint(i.col, 0.28), i.w + 12); if (i.dash) g.setLineDash([6, 5]); seg(g, ps[0], ps[1], i.col, hot ? i.w * 1.9 : i.w); g.setLineDash([]); }
    else if (i.t === 'pt') { const k = Math.min(sc.dist / ps[0][2], 1.8); if (hot) disc(g, ps[0], i.r * k + 8, tint(i.col, 0.28)); if (i.shade) g.globalAlpha = Math.max(0.35, Math.min(1, 1.7 - ps[0][2] / sc.dist)); disc(g, ps[0], i.r * k * (hot ? 1.3 : 1), i.col); g.globalAlpha = 1; }
    else { g.beginPath(); ps.forEach((q, n) => n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = i.fill; g.fill(); } }
  items.filter(i => i.t === 'label').forEach(i => { const q = pr(i.p), hot = active && i.key === active; hw(g, i.s, q[0] + (i.dx || 0), q[1] + (i.dy || 0), i.col, 'center', hot ? 18 : 15); });
  if (title) hw(g, title, W / 2, 16, C.ink, 'center', 17);
}
function dragToTurn(canvas, view, redraw) { let drag = null; canvas.style.touchAction = 'none'; canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, view.az, view.el]; canvas.style.cursor = 'grabbing'; if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; view.az = drag[2] - (e.clientX - drag[0]) * 0.008; view.el = Math.max(-0.15, Math.min(1.5, drag[3] + (e.clientY - drag[1]) * 0.006)); redraw(); });
  const end = () => { drag = null; canvas.style.cursor = 'grab'; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); }

/* A formula as a row of coloured chips (symbol on top, its current number below), fractions stacked like in a book,
   a drawing, one line that explains the chosen term, and one coloured slider per term.
   three = true: the drawing is a 3D scene (spec.scene) that turns by dragging. */
function formulaWidget(el, spec, three) {
  const box = make('div', el), v = {}, col = {}, byKey = {}; let active = spec.terms[0].key; const view = { az: 0.5, el: 0.32 };
  box.style.cssText = 'margin:10px 0 18px;padding:14px 16px 12px;border:1px solid var(--background-modifier-border);border-radius:14px;background:var(--background-primary);';
  spec.terms.forEach((t, i) => { v[t.key] = t.value; col[t.key] = TERM_COLOURS[i % TERM_COLOURS.length]; byKey[t.key] = t; });
  const head = make('div', box); head.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;min-height:74px;';
  const chips = [], op = (parent, text) => { const o = make('span', parent, { textContent: text.replace(/ x /g, ' × ') }); o.style.cssText = 'font-family:var(--font-interface);font-size:22px;color:var(--text-muted);white-space:pre;'; return o; };
  const chip = (parent, key) => { const c = make('span', parent); c.style.cssText = 'display:inline-flex;flex-direction:column;align-items:center;min-width:3.1em;padding:3px 10px 4px;border-radius:12px;border:2px solid transparent;cursor:pointer;transition:transform .12s, box-shadow .12s;';
    const sym = make('span', c, { textContent: key }); sym.style.cssText = 'font-size:26px;line-height:1.15;'; const val = make('span', c); val.style.cssText = 'font-size:14px;line-height:1.2;color:var(--text-muted);white-space:nowrap;';
    c.addEventListener('click', () => { active = key; draw(); }); chips.push({ c, sym, val, key }); };
  const put = (parent, parts) => parts.forEach(part => { if (typeof part === 'string') { op(parent, part); return; } if (part.t) { chip(parent, part.t); return; }
    const fr = make('span', parent); fr.style.cssText = 'display:inline-flex;flex-direction:column;align-items:stretch;'; const num = make('span', fr), den = make('span', fr);
    num.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:4px;padding:0 6px 4px;'; den.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:4px;padding:4px 6px 0;border-top:2px solid var(--text-muted);'; put(num, part.frac[0]); put(den, part.frac[1]); });
  const lhs = make('span', head, { textContent: spec.left }); lhs.style.cssText = 'font-size:28px;'; op(head, ' = '); put(head, spec.parts); op(head, ' = ');
  const big = make('span', head); big.style.cssText = 'font-size:26px;padding:6px 14px;border-radius:12px;background:var(--background-secondary);white-space:nowrap;';
  const rest = make('div', box); rest.style.cssText = 'height:3.1em;line-height:1.45;overflow:hidden;margin:6px 2px 8px;color:var(--text-muted);font-size:17px;';
  const canvas = make('canvas', box); canvas.style.cssText = 'width:100%;aspect-ratio:' + (spec.ratio || '16 / 9') + ';display:block;border-radius:12px;border:1px solid var(--background-modifier-border);background:linear-gradient(180deg, var(--background-primary), var(--background-secondary));';
  const meaning = make('div', box); meaning.style.cssText = 'margin:12px 0 10px;padding:8px 14px;border-radius:10px;border-left:5px solid transparent;line-height:1.4;height:6.4em;overflow:hidden;box-sizing:border-box;';
  const controls = make('div', box); controls.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit, minmax(230px, 1fr));gap:10px 26px;';
  const rows = {}; spec.terms.forEach(t => { const wrap = make('label', controls); wrap.style.cssText = 'display:flex;flex-direction:column;gap:1px;min-width:0;cursor:pointer;';
    const top = make('span', wrap); top.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:8px;height:1.5em;overflow:hidden;white-space:nowrap;';
    const name = make('span', top, { textContent: t.key }); name.style.cssText = 'font-size:20px;'; const val = make('span', top); val.style.cssText = 'font-size:18px;';
    const inp = make('input', wrap, { type: 'range', min: t.min, max: t.max, step: t.step, value: t.value }); inp.style.cssText = 'width:100%;margin:2px 0;';
    const unit = make('span', wrap, { textContent: t.unit || '' }); unit.style.cssText = 'font-size:13px;color:var(--text-muted);height:1.4em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;';
    inp.addEventListener('input', () => { v[t.key] = +inp.value; active = t.key; draw(); }); wrap.addEventListener('click', () => { if (active !== t.key) { active = t.key; draw(); } }); rows[t.key] = { name, val, inp }; });
  if (three) { const bar = make('div', box); bar.style.cssText = 'display:flex;align-items:center;gap:14px;margin-top:10px;color:var(--text-muted);font-size:14px;'; make('span', bar, { textContent: 'drag the drawing to turn it' }); button(bar, 'Front view', () => { view.az = 0.5; view.el = 0.32; draw(); }); dragToTurn(canvas, view, () => draw()); }
  function draw() { const C = palette(); C.purple = document.body.classList.contains('theme-dark') ? '#c79bff' : '#8a4fd3'; const cc = {}; spec.terms.forEach(t => cc[t.key] = C[col[t.key]]);
    chips.forEach(({ c, sym, val, key }) => { const on = key === active; sym.style.color = cc[key]; val.textContent = byKey[key].fmt(v[key]); c.style.background = tint(cc[key], on ? 0.22 : 0.10); c.style.borderColor = on ? cc[key] : 'transparent'; c.style.transform = on ? 'translateY(-2px)' : 'none'; c.style.boxShadow = on ? '0 4px 10px ' + tint(cc[key], 0.35) : 'none'; });
    spec.terms.forEach(t => { const r = rows[t.key]; r.name.style.color = cc[t.key]; r.val.textContent = t.fmt(v[t.key]); r.val.style.color = t.key === active ? cc[t.key] : ''; r.inp.style.accentColor = cc[t.key]; });
    const res = spec.result(v), cut = res.text.search(/\s{2,}/), headTxt = (cut < 0 ? res.text : res.text.slice(0, cut)).replace(/[.:]$/, ''), short = headTxt.length <= 24; big.textContent = short ? headTxt : 'no answer'; big.style.color = res.ok === false ? C.red : C.ink; rest.textContent = short ? (cut < 0 ? '' : res.text.slice(cut).trim()) : res.text;
    meaning.textContent = active + ': ' + byKey[active].meaning; meaning.style.borderLeftColor = cc[active]; meaning.style.background = tint(cc[active], 0.08);
    const b = begin(canvas); if (!b) return; if (three) { const sc = spec.scene(v, C, cc); drawScene(b[0], b[1], b[2], sc, view, spec, C, null, active); } else spec.draw(b[0], b[1], b[2], v, active, C, cc); }
  watch(canvas, draw);
}

const FORMULAS = {
  pinhole: { left: 'u', ratio: '16 / 9', parts: [{ t: 'fx' }, ' x ', { frac: [[{ t: 'X' }], [{ t: 'Z' }]] }, ' + ', { t: 'cx' }],
    terms: [
      { key: 'fx', min: 300, max: 1500, step: 10, value: 800, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the focal length. It is how far the picture plane is from the camera centre. Bigger fx: the plane moves away, the picture is zoomed in, the point lands further from the middle.' },
      { key: 'X', min: -1.2, max: 1.2, step: 0.01, value: 0.2, unit: 'm', fmt: x => x.toFixed(2), meaning: 'how far the point is to the side of the axis. More to the side in the world means more to the side in the picture.' },
      { key: 'Z', min: 0.6, max: 6, step: 0.05, value: 2, unit: 'm', fmt: x => x.toFixed(2), meaning: 'the depth: how far away the point is, straight ahead. It divides. Twice as far away means half as far from the middle of the picture.' },
      { key: 'cx', min: 200, max: 440, step: 1, value: 320, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the pixel where the axis hits the sensor. It only slides the counting: pixels are counted from the edge of the sensor, not from the axis.' }],
    result: v => { const u = v.fx * v.X / v.Z + v.cx; return { text: u.toFixed(0) + (u < 0 || u > 640 ? '   outside the picture (0 to 640)' : ''), ok: u >= 0 && u <= 640 }; },
    draw: (g, W, H, v, act, C, cc) => { const O = [56, H * 0.56], m = (W - 110) / 6.3, df = v.fx / 800, px = O[0] + m * df, P = [O[0] + m * v.Z, O[1] - m * v.X];
      const yOf = u => O[1] - m * (u - v.cx) / v.fx * df, hit = [px, O[1] - m * df * v.X / v.Z], u = v.fx * v.X / v.Z + v.cx, th = k => act === k ? 5 : 2;
      seg(g, [O[0] - 20, O[1]], [W - 12, O[1]], C.faint, 1); hw(g, 'axis', W - 14, O[1] - 12, C.soft, 'right', 13);
      seg(g, [px, 14], [px, H - 14], C.faint, 1); seg(g, [px, yOf(0)], [px, yOf(640)], C.ink, 5);
      hw(g, 'pixel 0', px + 8, yOf(0), C.soft, 'left', 13); hw(g, 'pixel 640', px + 8, yOf(640), C.soft, 'left', 13); hw(g, 'sensor', px, Math.min(H - 10, yOf(0) + 16), C.soft, 'center', 13);
      seg(g, O, P, C.ink, 1.6); disc(g, O, 6, C.ink); hw(g, 'camera', O[0], O[1] + 18, C.soft, 'center', 13);
      arrow2(g, [O[0], O[1] + 34], [px, O[1] + 34], cc.fx, th('fx')); hw(g, 'fx', (O[0] + px) / 2, O[1] + 50, cc.fx, 'center');
      arrow2(g, [O[0], H - 16], [P[0], H - 16], cc.Z, th('Z')); hw(g, 'Z', (O[0] + P[0]) / 2, H - 30, cc.Z, 'center');
      if (Math.abs(v.X) > 0.03) arrow2(g, [P[0], O[1]], P, cc.X, th('X')); hw(g, 'X', P[0] + 12, (O[1] + P[1]) / 2, cc.X, 'left');
      disc(g, [px, O[1]], act === 'cx' ? 8 : 5, cc.cx); hw(g, 'pixel cx', px - 10, O[1] - 14, cc.cx, 'right', 14);
      disc(g, P, 7, C.ink); hw(g, 'the point', P[0], P[1] - 16 * Math.sign(v.X || 1), C.ink, 'center', 14);
      disc(g, hit, 6, C.red); hw(g, 'u = ' + u.toFixed(0), px - 10, hit[1] - 12 * Math.sign(v.X || 1), C.red, 'right', 15); } },

  depth: { left: 'Z', ratio: '16 / 9', parts: [{ frac: [[{ t: 'f' }, ' x ', { t: 'b' }], [{ t: 'd' }]] }],
    terms: [
      { key: 'f', min: 300, max: 1500, step: 10, value: 800, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the focal length. A longer lens magnifies the shift, so the same shift then belongs to a point that is further away.' },
      { key: 'b', min: 0.05, max: 1, step: 0.01, value: 0.5, unit: 'm', fmt: x => x.toFixed(2), meaning: 'the baseline: the step between the two photos. A bigger step makes every shift bigger, so depth is easier to measure.' },
      { key: 'd', min: 40, max: 400, step: 1, value: 200, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the shift: how far the point moved between the two photos. It divides. A big shift means near, a small shift means far.' }],
    result: v => ({ text: (v.f * v.b / v.d).toFixed(2) + ' m' }),
    draw: (g, W, H, v, act, C, cc) => { const Z = v.f * v.b / v.d, base = H - 64, zmax = 8, sy = (base - 20) / zmax, sx = Math.min(W * 0.36, 280), mx = W * 0.40, th = k => act === k ? 5 : 2;
      const c1 = [mx - sx * v.b / 2, base], c2 = [mx + sx * v.b / 2, base], zz = Math.min(Z, zmax * 1.5), P = [mx, base - sy * zz], hf = 34 * v.f / 800;
      for (let z = 0; z <= zmax; z += 2) { seg(g, [W - 58, base - sy * z], [W - 50, base - sy * z], C.faint, 1); hw(g, z + ' m', W - 44, base - sy * z, C.soft, 'left', 13); }
      seg(g, [W - 54, base], [W - 54, base - sy * zmax], C.faint, 1); arrow2(g, [W - 54, base], [W - 54, Math.max(8, base - sy * Z)], C.ink, 3); hw(g, 'Z', W - 66, base - sy * Math.min(Z, zmax) / 2, C.ink, 'right');
      for (const [c, colr, sgn] of [[c1, C.blue, 1], [c2, C.orange, -1]]) { const half = 46; seg(g, [c[0] - half, c[1] - hf], [c[0] + half, c[1] - hf], colr, 3); seg(g, c, P, colr, 1.6);
        const t = hf / (c[1] - P[1]), hx = c[0] + (P[0] - c[0]) * t; seg(g, [c[0], c[1] - hf - 6], [c[0], c[1] - hf + 6], C.faint, 1.5); disc(g, [hx, c[1] - hf], 4.5, C.red); disc(g, c, 6, colr); }
      arrow2(g, [c1[0], c1[1] - hf - 22], [c1[0], c1[1] - 2], cc.f, th('f')); hw(g, 'f', c1[0] - 12, c1[1] - hf / 2 - 12, cc.f, 'right');
      arrow2(g, [c1[0], base + 18], [c2[0], base + 18], cc.b, th('b')); hw(g, 'b', mx, base + 34, cc.b, 'center');
      const bw = Math.min(W * 0.5, v.d * 0.6), bx = 20, by = 26; seg(g, [bx, by], [bx + bw, by], cc.d, act === 'd' ? 9 : 5); hw(g, 'd = ' + v.d.toFixed(0) + ' pixels of shift', bx, by + 18, cc.d, 'left', 14);
      disc(g, P, 6, C.ink); if (Z > zmax) hw(g, 'the point is off the drawing: ' + Z.toFixed(1) + ' m', mx, 60, C.red, 'center', 14); } },

  radial: { left: 'r-d', ratio: '16 / 9', parts: [{ t: 'r' }, ' x ( 1 + ', { t: 'k1' }, ' r^2 + ', { t: 'k2' }, ' r^4 )'],
    terms: [
      { key: 'r', min: 0, max: 0.8, step: 0.01, value: 0.5, unit: '', fmt: x => x.toFixed(2), meaning: 'how far the point is from the centre of the picture, before distortion. 0 is the centre. 0.5 is the corner of our example picture.' },
      { key: 'k1', min: -0.4, max: 0.4, step: 0.01, value: -0.2, unit: '', fmt: x => (x < 0 ? '(' + x.toFixed(2) + ')' : x.toFixed(2)), meaning: 'the main bend. It is multiplied by r squared, so it does nothing in the centre and more and more towards the edge. Negative pulls points in (barrel), positive pushes them out.' },
      { key: 'k2', min: -0.4, max: 0.4, step: 0.01, value: 0.05, unit: '', fmt: x => (x < 0 ? '(' + x.toFixed(2) + ')' : x.toFixed(2)), meaning: 'the fine tuning for the far edge. It is multiplied by r to the power 4, which is tiny near the centre. It only matters far out.' }],
    result: v => { const rd = v.r * (1 + v.k1 * v.r ** 2 + v.k2 * v.r ** 4); return { text: rd.toFixed(3) + '   (moved by ' + ((rd - v.r) * 800).toFixed(1) + ' pixels)' }; },
    draw: (g, W, H, v, act, C, cc) => { const ox = 60, oy = H - 44, sx = (W - 250) / 0.8, sy = (H - 70) / 0.95, X = r => ox + sx * r, Y = y => oy - sy * y;
      seg(g, [ox, oy], [X(0.82), oy], C.ink, 1.5); seg(g, [ox, oy], [ox, Y(0.95)], C.ink, 1.5); hw(g, 'r (before)', X(0.41), oy + 22, C.soft, 'center', 13); hw(g, 'r-d', ox - 10, Y(0.9), C.soft, 'right', 13);
      const curve = (fn, colr, w, dash) => { g.beginPath(); g.setLineDash(dash || []); g.strokeStyle = colr; g.lineWidth = w; let first = true; for (let i = 0; i <= 80; i++) { const r = i * 0.01, y = fn(r); if (y < 0 || y > 0.95) { first = true; continue; } first ? g.moveTo(X(r), Y(y)) : g.lineTo(X(r), Y(y)); first = false; } g.stroke(); g.setLineDash([]); };
      curve(r => r, C.faint, 1.5, [6, 5]);
      if (act === 'k1') curve(r => r * (1 + v.k1 * r * r), cc.k1, 2, [3, 5]); if (act === 'k2') curve(r => r * (1 + v.k2 * r ** 4), cc.k2, 2, [3, 5]);
      curve(r => r * (1 + v.k1 * r * r + v.k2 * r ** 4), C.ink, 2.6);
      const rd = v.r * (1 + v.k1 * v.r ** 2 + v.k2 * v.r ** 4); seg(g, [X(v.r), oy], [X(v.r), Y(Math.max(rd, v.r))], cc.r, act === 'r' ? 4 : 1.5); disc(g, [X(v.r), Y(v.r)], 4, C.faint); disc(g, [X(v.r), Y(rd)], 6, C.red);
      const bx = W - 170, parts = [['r', v.r, cc.r], ['k1 part', v.k1 * v.r ** 3, cc.k1], ['k2 part', v.k2 * v.r ** 5, cc.k2]]; hw(g, 'what each term adds here:', bx - 6, 20, C.soft, 'left', 13);
      parts.forEach(([name, val, colr], i) => { const y = 48 + i * 34, len = val * 150; seg(g, [bx + 60, y], [bx + 60 + len, y], colr, 9); seg(g, [bx + 60, y - 10], [bx + 60, y + 10], C.faint, 1); hw(g, name, bx + 52, y, colr, 'right', 13); hw(g, (val >= 0 ? '+' : '') + val.toFixed(3), bx + 60 + Math.max(len, 0) + 8, y + (len < 0 ? 14 : 0), colr, 'left', 12); }); } },
};

/* ---- more formulas: the camera model set ----------------------------------------------------------------------------- */
const RAD = Math.PI / 180;
function arc(g, c, r, a0, a1, col, w) { g.beginPath(); g.strokeStyle = col; g.lineWidth = w; g.arc(c[0], c[1], r, Math.min(a0, a1), Math.max(a0, a1)); g.stroke(); }
function poly(g, pts, stroke, w, fill) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); }
function dashed(g, a, b, col, w) { g.setLineDash([6, 5]); seg(g, a, b, col, w); g.setLineDash([]); }
const HOUSE = [[-0.2, 0.2], [0.2, 0.2], [0.2, -0.1], [0, -0.25], [-0.2, -0.1]];

Object.assign(FORMULAS, {
  kmatrix: { left: 'u', ratio: '16 / 10', parts: [{ t: 'fx' }, ' x + ', { t: 's' }, ' y + ', { t: 'cx' }],
    terms: [
      { key: 'fx', min: 300, max: 1500, step: 10, value: 800, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'stretches the picture sideways around the principal point. Bigger fx: everything is wider, as if zoomed in sideways.' },
      { key: 's', min: -400, max: 400, step: 10, value: 0, unit: '', fmt: x => (x < 0 ? '(' + x.toFixed(0) + ')' : x.toFixed(0)), meaning: 'the skew. It pushes higher rows sideways, so a rectangle leans over like a parallelogram. It is 0 for nearly every real camera.' },
      { key: 'cx', min: 120, max: 520, step: 1, value: 320, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'slides the whole picture left or right. It is the column where the axis hits the sensor.' },
      { key: 'fy', min: 300, max: 1500, step: 10, value: 800, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'stretches the picture up and down (second row of K: v = fy y + cy). If fx and fy differ, the pixels are not square.' },
      { key: 'cy', min: 100, max: 380, step: 1, value: 240, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'slides the whole picture up or down (second row of K: v = fy y + cy).' }],
    result: v => ({ text: (v.fx * 0.2 + v.s * -0.1 + v.cx).toFixed(0) + '   for the house corner x = 0.2, y = -0.1.   v = ' + (v.fy * -0.1 + v.cy).toFixed(0) }),
    draw: (g, W, H, v, act, C, cc) => { const sc = Math.min((W - 30) / 980, (H - 30) / 700), ox = (W - 640 * sc) / 2, oy = (H - 480 * sc) / 2, S = (u, w) => [ox + u * sc, oy + w * sc];
      const K = (p, f) => S(f.fx * p[0] + f.s * p[1] + f.cx, f.fy * p[1] + f.cy), base = { fx: 800, s: 0, cx: 320, fy: 800, cy: 240 };
      poly(g, [S(0, 0), S(640, 0), S(640, 480), S(0, 480)], C.ink, 2); hw(g, 'the picture, 640 x 480', ox, oy - 12, C.soft, 'left', 13);
      g.setLineDash([5, 5]); poly(g, HOUSE.map(p => K(p, base)), C.faint, 1.5); g.setLineDash([]);
      poly(g, HOUSE.map(p => K(p, v)), C.ink, 2.4, 'rgba(120,150,200,0.18)');
      const pp = S(v.cx, v.cy), big = act === 'cx' || act === 'cy'; seg(g, [pp[0] - 10, pp[1]], [pp[0] + 10, pp[1]], cc.cx, big ? 4 : 2); seg(g, [pp[0], pp[1] - 10], [pp[0], pp[1] + 10], cc.cy, big ? 4 : 2); hw(g, '(cx, cy)', pp[0] + 12, pp[1] + 14, C.soft, 'left', 13);
      const a = K([-0.2, 0.2], v), b = K([0.2, 0.2], v), c = K([0.2, -0.1], v); arrow2(g, [a[0], a[1] + 16], [b[0], b[1] + 16], cc.fx, act === 'fx' ? 5 : 2); arrow2(g, [b[0] + 16, b[1]], [c[0] + 16, c[1]], cc.fy, act === 'fy' ? 5 : 2);
      if (v.s !== 0) seg(g, K([-0.2, 0.2], v), K([-0.2, -0.1], v), cc.s, act === 's' ? 5 : 3); disc(g, c, 5, C.red); } },

  extrinsic: { left: 'Xc', ratio: '16 / 10', parts: ['R( ', { t: 'turn' }, ' ) x ( Xw - ( ', { t: 'Cx' }, ', ', { t: 'Cz' }, ' ) )'],
    terms: [
      { key: 'turn', min: -60, max: 60, step: 1, value: 10, unit: 'degrees', fmt: x => x.toFixed(0), meaning: 'how far the camera is turned to the right. This is R. Turning the camera right makes the point slide left in the picture.' },
      { key: 'Cx', min: -1.5, max: 1.5, step: 0.05, value: 0, unit: 'm', fmt: x => x.toFixed(2), meaning: 'where the camera stands, sideways. This is part of C, the camera position. It is subtracted first: we measure the point from the camera.' },
      { key: 'Cz', min: -1, max: 1.5, step: 0.05, value: 0, unit: 'm', fmt: x => x.toFixed(2), meaning: 'where the camera stands, forward or back. Moving towards the point makes it nearer, so it moves away from the middle of the picture.' }],
    calc: v => { const t = v.turn * RAD, dx = 0.2 - v.Cx, dz = 2 - v.Cz, xc = Math.cos(t) * dx - Math.sin(t) * dz, zc = Math.sin(t) * dx + Math.cos(t) * dz; return { xc, zc, u: 800 * xc / zc + 320 }; },
    result: v => { const r = FORMULAS.extrinsic.calc(v); return r.zc <= 0.05 ? { text: 'the point is behind the camera', ok: false } : { text: '( ' + r.xc.toFixed(2) + ', ' + r.zc.toFixed(2) + ' )   pixel u = ' + r.u.toFixed(0) + (r.u < 0 || r.u > 640 ? '   outside the picture' : ''), ok: r.u >= 0 && r.u <= 640 }; },
    draw: (g, W, H, v, act, C, cc) => { const m = Math.min(W / 5.4, H / 3.9), o = [W * 0.44, H - 40 - m * 1.0], P = (x, z) => [o[0] + m * x, o[1] - m * z], t = v.turn * RAD, cam = P(v.Cx, v.Cz), pt = P(0.2, 2), half = Math.atan(320 / 800);
      seg(g, P(-2.2, 0), P(2.2, 0), C.faint, 1); seg(g, P(0, -0.9), P(0, 2.6), C.faint, 1); hw(g, 'world X', P(2.2, 0)[0], o[1] + 14, C.soft, 'right', 13); hw(g, 'world Z', o[0] + 8, P(0, 2.6)[1] + 4, C.soft, 'left', 13);
      for (const s of [-1, 1]) { const a = t + s * half; seg(g, cam, [cam[0] + m * 2.6 * Math.sin(a), cam[1] - m * 2.6 * Math.cos(a)], C.blue, 1.2); }
      dashed(g, cam, [cam[0] + m * 2.4 * Math.sin(t), cam[1] - m * 2.4 * Math.cos(t)], C.blue, 1.2); seg(g, cam, pt, C.ink, 1.6);
      if (Math.abs(v.turn) > 0) arc(g, cam, 46, -Math.PI / 2, -Math.PI / 2 + t, cc.turn, act === 'turn' ? 5 : 2.5);
      if (Math.abs(v.Cx) > 0.02) arrow2(g, P(0, 0), P(v.Cx, 0), cc.Cx, act === 'Cx' ? 5 : 2.5); if (Math.abs(v.Cz) > 0.02) arrow2(g, P(v.Cx, 0), cam, cc.Cz, act === 'Cz' ? 5 : 2.5);
      disc(g, cam, 7, C.blue); hw(g, 'camera C', cam[0] - 12, cam[1] + 16, C.blue, 'right', 14); disc(g, pt, 7, C.red); hw(g, 'the point (0.2, 2.0)', pt[0] + 12, pt[1] - 4, C.red, 'left', 14);
      const r = FORMULAS.extrinsic.calc(v), bx = W - 250, by = 26, bw = 220; seg(g, [bx, by], [bx + bw, by], C.ink, 5); hw(g, 'the picture, pixel 0 to 640', bx, by + 20, C.soft, 'left', 13);
      if (r.zc > 0.05 && r.u >= 0 && r.u <= 640) disc(g, [bx + bw * r.u / 640, by], 7, C.red); } },

  back: { left: 'X', ratio: '16 / 9', parts: ['( ', { t: 'u' }, ' - ', { t: 'cx' }, ' ) / ', { t: 'fx' }, ' x ', { t: 'Z' }],
    terms: [
      { key: 'u', min: 0, max: 640, step: 1, value: 400, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the pixel you clicked. It fixes the direction of the ray, and nothing else.' },
      { key: 'cx', min: 200, max: 440, step: 1, value: 320, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the pixel on the axis. Subtracting it says how far the pixel is from the middle.' },
      { key: 'fx', min: 300, max: 1500, step: 10, value: 800, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the focal length. Dividing by it turns "pixels from the middle" into a slope: metres sideways per metre of depth.' },
      { key: 'Z', min: 0.6, max: 6, step: 0.05, value: 2, unit: 'm', fmt: x => x.toFixed(2), meaning: 'the depth. The picture does not give it. Slide it and the point runs along the ray while the pixel stays the same.' }],
    result: v => ({ text: ((v.u - v.cx) / v.fx * v.Z).toFixed(2) + ' m   (slope ' + ((v.u - v.cx) / v.fx).toFixed(3) + ')' }),
    draw: (g, W, H, v, act, C, cc) => { const O = [56, H * 0.56], m = (W - 110) / 6.3, df = v.fx / 800, px = O[0] + m * df, sl = (v.u - v.cx) / v.fx, yOf = u => O[1] - m * (u - v.cx) / v.fx * df, th = k => act === k ? 5 : 2;
      seg(g, [O[0] - 20, O[1]], [W - 12, O[1]], C.faint, 1); seg(g, [px, yOf(0)], [px, yOf(640)], C.ink, 5); hw(g, 'pixel 0', px + 8, yOf(0), C.soft, 'left', 13); hw(g, 'pixel 640', px + 8, yOf(640), C.soft, 'left', 13);
      seg(g, O, [O[0] + m * 6.2, O[1] - m * 6.2 * sl], C.orange, 1.6); for (const z of [1, 2, 3, 4, 5, 6]) disc(g, [O[0] + m * z, O[1] - m * z * sl], 3, C.faint);
      const P = [O[0] + m * v.Z, O[1] - m * v.Z * sl]; arrow2(g, [O[0], O[1] + 34], [px, O[1] + 34], cc.fx, th('fx')); hw(g, 'fx', (O[0] + px) / 2, O[1] + 50, cc.fx, 'center');
      arrow2(g, [O[0], H - 16], [P[0], H - 16], cc.Z, th('Z')); hw(g, 'Z', (O[0] + P[0]) / 2, H - 30, cc.Z, 'center'); if (Math.abs(sl * v.Z) > 0.03) arrow2(g, [P[0], O[1]], P, C.ink, 2.5); hw(g, 'X', P[0] + 12, (O[1] + P[1]) / 2, C.ink, 'left');
      disc(g, [px, O[1]], act === 'cx' ? 8 : 5, cc.cx); disc(g, [px, yOf(v.u)], act === 'u' ? 9 : 6, cc.u); hw(g, 'pixel u', px - 10, yOf(v.u) - 12, cc.u, 'right', 14); disc(g, O, 6, C.ink); disc(g, P, 7, C.red); hw(g, 'every dot on this ray gives the same pixel', W - 14, 18, C.orange, 'right', 14); } },

  tangential: { left: 'dx', ratio: '16 / 10', parts: ['2 x ', { t: 'p1' }, ' x y + ', { t: 'p2' }, ' ( r^2 + 2 x^2 )'],
    terms: [
      { key: 'p1', min: -0.02, max: 0.02, step: 0.001, value: 0.008, unit: '', fmt: x => (x < 0 ? '(' + x.toFixed(3) + ')' : x.toFixed(3)), meaning: 'the up-down tilt of the lens against the sensor. It shifts points mostly up or down, more at the top and bottom edges.' },
      { key: 'p2', min: -0.02, max: 0.02, step: 0.001, value: -0.004, unit: '', fmt: x => (x < 0 ? '(' + x.toFixed(3) + ')' : x.toFixed(3)), meaning: 'the left-right tilt of the lens. It shifts points mostly sideways, more at the left and right edges.' },
      { key: 'x', min: -0.4, max: 0.4, step: 0.01, value: 0.4, unit: '', fmt: x => x.toFixed(2), meaning: 'where the point is, sideways (normalised). 0 is the middle, 0.4 is the right edge of our picture.' },
      { key: 'y', min: -0.3, max: 0.3, step: 0.01, value: 0.3, unit: '', fmt: x => x.toFixed(2), meaning: 'where the point is, up or down (normalised). 0.3 is the bottom edge of our picture.' }],
    shift: (v, x, y) => { const r2 = x * x + y * y; return [2 * v.p1 * x * y + v.p2 * (r2 + 2 * x * x), v.p1 * (r2 + 2 * y * y) + 2 * v.p2 * x * y]; },
    result: v => { const d = FORMULAS.tangential.shift(v, v.x, v.y); return { text: d[0].toFixed(5) + '  =  ' + (d[0] * 800).toFixed(1) + ' pixels sideways.   dy = ' + (d[1] * 800).toFixed(1) + ' pixels' }; },
    draw: (g, W, H, v, act, C, cc) => { const sc = Math.min((W - 40) / 0.98, (H - 40) / 0.74), o = [W / 2, H / 2], P = (x, y) => [o[0] + sc * x, o[1] + sc * y], k = 6;
      poly(g, [P(-0.4, -0.3), P(0.4, -0.3), P(0.4, 0.3), P(-0.4, 0.3)], C.ink, 2); disc(g, o, 3.5, C.ink);
      for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) { const x = i * 0.1, y = j * 0.1, d = FORMULAS.tangential.shift(v, x, y), a = P(x, y), b = P(x + k * d[0], y + k * d[1]); seg(g, a, b, C.blue, 1.6); disc(g, a, 2, C.faint); disc(g, b, 2.6, C.blue); }
      const d = FORMULAS.tangential.shift(v, v.x, v.y), a = P(v.x, v.y), b = P(v.x + k * d[0], v.y + k * d[1]); seg(g, a, b, C.red, 4); disc(g, a, 5, C.ink); disc(g, b, 6, C.red);
      seg(g, [a[0], o[1]], a, cc.y, act === 'y' ? 4 : 1); seg(g, [o[0], a[1]], a, cc.x, act === 'x' ? 4 : 1); hw(g, 'the shifts are drawn 6 times too long', W / 2, H - 12, C.soft, 'center', 13); } },

  fisheye: { left: 'r', ratio: '16 / 10', parts: [{ t: 'f' }, ' x ', { t: 'a' }],
    terms: [
      { key: 'f', min: 200, max: 600, step: 10, value: 400, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the focal length. It scales every curve by the same amount. It does not change their shape.' },
      { key: 'a', min: 0, max: 100, step: 1, value: 60, unit: 'degrees from the axis', fmt: x => (x * RAD).toFixed(3), meaning: 'the angle between the ray and the axis, in radians in the formula. The formula shown is the equidistant fisheye: distance in the picture goes straight with the angle.' }],
    models: [['perspective  f tan(a)', 'red', a => a < Math.PI / 2 ? Math.tan(a) : Infinity], ['stereographic  2 f tan(a/2)', 'orange', a => 2 * Math.tan(a / 2)], ['equidistant  f a', 'blue', a => a], ['equisolid  2 f sin(a/2)', 'green', a => 2 * Math.sin(a / 2)], ['orthographic  f sin(a)', 'purple', a => a <= Math.PI / 2 ? Math.sin(a) : NaN]],
    result: v => ({ text: (v.f * v.a * RAD).toFixed(0) + ' pixels from the centre (equidistant), at ' + v.a.toFixed(0) + ' degrees' }),
    draw: (g, W, H, v, act, C, cc) => { const ox = 54, oy = H - 40, pw = W - 330, ph = H - 64, rmax = 1000, X = d => ox + pw * d / 100, Y = r => oy - ph * r / rmax;
      seg(g, [ox, oy], [X(102), oy], C.ink, 1.5); seg(g, [ox, oy], [ox, Y(rmax)], C.ink, 1.5); for (const d of [0, 30, 60, 90]) { hw(g, d + '', X(d), oy + 14, C.soft, 'center', 12); } for (const r of [250, 500, 750, 1000]) hw(g, r + '', ox - 6, Y(r), C.soft, 'right', 12);
      hw(g, 'angle a (degrees)', X(50), oy + 30, C.soft, 'center', 13); dashed(g, [X(90), oy], [X(90), Y(rmax)], C.faint, 1);
      FORMULAS.fisheye.models.forEach(([name, colr, fn], i) => { g.beginPath(); g.strokeStyle = C[colr]; g.lineWidth = colr === 'blue' ? 3 : 1.8; let first = true; for (let d = 0; d <= 100; d += 1) { const r = v.f * fn(d * RAD); if (!(r <= rmax)) { first = true; continue; } first ? g.moveTo(X(d), Y(r)) : g.lineTo(X(d), Y(r)); first = false; } g.stroke();
        const r = v.f * fn(v.a * RAD), ty = 28 + i * 44; if (r <= rmax) disc(g, [X(v.a), Y(r)], 5, C[colr]); hw(g, name, W - 250, ty, C[colr], 'left', 14); hw(g, isFinite(r) ? r.toFixed(0) + ' pixels' : (isNaN(r) ? 'does not exist past 90' : 'infinite'), W - 250, ty + 18, C[colr], 'left', 14); });
      seg(g, [X(v.a), oy], [X(v.a), Y(rmax)], cc.a, act === 'a' ? 3 : 1.2); } },

  ucm: { left: 'x', ratio: '16 / 10', parts: ['X / ( Z + ', { t: 'xi' }, ' x d )'],
    terms: [
      { key: 'xi', min: 0, max: 2, step: 0.05, value: 1, unit: '', fmt: x => x.toFixed(2), meaning: 'how far the second viewpoint is pushed back behind the middle of the ball. 0 gives the plain pinhole. 1 gives a stereographic fisheye. Bigger xi squeezes wide angles more.' },
      { key: 'a', min: 0, max: 170, step: 1, value: 45, unit: 'degrees: where the point is', fmt: x => x.toFixed(0), meaning: 'the direction of the point, measured from the axis. On the ball of radius 1 the point has X = sin(a), Z = cos(a) and d = 1.' }],
    result: v => { const X = Math.sin(v.a * RAD), Z = Math.cos(v.a * RAD), den = Z + v.xi; return den <= 0.02 ? { text: 'this direction cannot be seen with this xi', ok: false } : { text: X.toFixed(3) + ' / ( ' + Z.toFixed(3) + ' + ' + v.xi.toFixed(2) + ' )  =  ' + (X / den).toFixed(3) }; },
    draw: (g, W, H, v, act, C, cc) => { const R = H * 0.2, O = [W * 0.36, H * 0.44], a = v.a * RAD, S = [O[0] + R * Math.sin(a), O[1] - R * Math.cos(a)], C2 = [O[0], O[1] + R * v.xi], py = C2[1] - R, den = Math.cos(a) + v.xi;
      dashed(g, [O[0], 8], [O[0], H - 8], C.faint, 1); g.beginPath(); g.strokeStyle = C.blue; g.lineWidth = 2; g.arc(O[0], O[1], R, 0, 6.2832); g.stroke();
      seg(g, [20, py], [W - 20, py], C.ink, 3); hw(g, 'picture plane', 24, py - 12, C.soft, 'left', 13);
      seg(g, O, [O[0] + 2.6 * R * Math.sin(a), O[1] - 2.6 * R * Math.cos(a)], C.orange, 1.6); hw(g, 'to the point', O[0] + 2.7 * R * Math.sin(a), O[1] - 2.7 * R * Math.cos(a), C.orange, Math.sin(a) > 0.5 ? 'left' : 'center', 13);
      arc(g, O, 30, -Math.PI / 2, -Math.PI / 2 + a, cc.a, act === 'a' ? 5 : 2.5); if (v.xi > 0.02) arrow2(g, O, C2, cc.xi, act === 'xi' ? 5 : 2.5); hw(g, 'xi', O[0] - 12, (O[1] + C2[1]) / 2, cc.xi, 'right');
      if (den > 0.02) { const hit = [O[0] + R * Math.sin(a) / den, py]; seg(g, C2, hit, C.red, 1.8); if (hit[0] < W - 10) { disc(g, hit, 6, C.red); hw(g, 'x', hit[0], py - 14, C.red, 'center'); } }
      disc(g, O, 5, C.ink); disc(g, C2, 6, C.red); disc(g, S, 6, C.orange); hw(g, 'on the ball', S[0] + 10, S[1] + 14, C.orange, 'left', 13); hw(g, 'second viewpoint', C2[0] + 12, C2[1] + 4, C.red, 'left', 13); } },

  weak: { left: 'x', ratio: '16 / 9', parts: [{ frac: [[{ t: 'f' }, ' x 0.2'], [{ t: 'Z-avg' }]] }],
    terms: [
      { key: 'f', min: 300, max: 1500, step: 10, value: 800, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the focal length, as in the pinhole.' },
      { key: 'Z-avg', min: 1, max: 6, step: 0.05, value: 2, unit: 'm', fmt: x => x.toFixed(2), meaning: 'ONE depth for the whole object: the depth of its middle. Weak perspective pretends every part of the object is this far away.' },
      { key: 'thick', min: 0, max: 1.6, step: 0.02, value: 0.2, unit: 'm: how deep the object is', fmt: x => x.toFixed(2), meaning: 'not in the formula at all, and that is the point. The deeper the object, the more its front and back really differ, and the more wrong the formula is.' }],
    calc: v => { const z = v['Z-avg'], t = Math.min(v.thick, 2 * z - 0.8); return { w: v.f * 0.2 / z, fr: v.f * 0.2 / (z - t / 2), bk: v.f * 0.2 / (z + t / 2), t }; },
    result: v => { const r = FORMULAS.weak.calc(v), e = Math.max(Math.abs(r.fr - r.w), Math.abs(r.bk - r.w)); return { text: r.w.toFixed(1) + ' pixels.   Truly: front ' + r.fr.toFixed(1) + ', back ' + r.bk.toFixed(1) + '.   Error up to ' + e.toFixed(1) + ' pixels', ok: e < 1 }; },
    draw: (g, W, H, v, act, C, cc) => { const O = [50, H * 0.7], m = (W - 100) / 7, sx = m * 4.2, z = v['Z-avg'], r = FORMULAS.weak.calc(v), df = v.f / 800 * 0.8, px = O[0] + m * df, top = O[1] - sx * 0.2, zf = z - r.t / 2, zb = z + r.t / 2;
      seg(g, [O[0] - 16, O[1]], [W - 10, O[1]], C.faint, 1); seg(g, [px, 16], [px, O[1] + 16], C.ink, 3);
      poly(g, [[O[0] + m * zf, O[1]], [O[0] + m * zb, O[1]], [O[0] + m * zb, top], [O[0] + m * zf, top]], C.ink, 2, 'rgba(120,150,200,0.18)');
      dashed(g, [O[0] + m * z, 16], [O[0] + m * z, O[1] + 16], cc['Z-avg'], act === 'Z-avg' ? 3 : 1.5); hw(g, 'Z-avg', O[0] + m * z, O[1] + 30, cc['Z-avg'], 'center', 14);
      for (const zz of [zf, zb]) { seg(g, O, [O[0] + m * zz, top], C.blue, 1.4); disc(g, [px, O[1] - sx * 0.2 * df / zz], 5, C.blue); }
      seg(g, O, [O[0] + m * z, top], C.orange, 1.6); disc(g, [px, O[1] - sx * 0.2 * df / z], 5, C.orange);
      if (r.t > 0.01) arrow2(g, [O[0] + m * zf, top - 16], [O[0] + m * zb, top - 16], cc.thick, act === 'thick' ? 5 : 2.5); disc(g, O, 6, C.ink);
      hw(g, 'blue: where the front and back corners really land', W - 12, 20, C.blue, 'right', 14); hw(g, 'orange: where weak perspective puts both', W - 12, 42, C.orange, 'right', 14); } },

  rolling: { left: 'slant', ratio: '16 / 10', parts: [{ t: 'speed' }, ' x ', { t: 'time' }],
    terms: [
      { key: 'speed', min: 0, max: 2000, step: 10, value: 500, unit: 'pixels per second', fmt: x => x.toFixed(0), meaning: 'how fast the thing moves across the picture. A faster thing gets further while the rows are being read.' },
      { key: 'time', min: 1, max: 40, step: 1, value: 20, unit: 'thousandths of a second to read all rows', fmt: x => (x / 1000).toFixed(3), meaning: 'how long the sensor needs from the top row to the bottom row. A global shutter has 0 here: all rows at once.' }],
    result: v => ({ text: (v.speed * v.time / 1000).toFixed(1) + ' pixels between the top and the bottom of the pole' }),
    draw: (g, W, H, v, act, C, cc) => { const sc = Math.min((W - 160) / 640, (H - 40) / 480), ox = 30, oy = (H - 480 * sc) / 2, S = (u, w) => [ox + u * sc, oy + w * sc], sl = v.speed * v.time / 1000, x0 = 200;
      poly(g, [S(0, 0), S(640, 0), S(640, 480), S(0, 480)], C.ink, 2); for (let r = 60; r < 480; r += 60) seg(g, S(0, r), S(640, r), C.faint, 0.7);
      dashed(g, S(x0 + 15, 40), S(x0 + 15, 440), C.faint, 1.5); const cl = u => Math.min(u, 640);
      poly(g, [S(cl(x0 + sl * 40 / 480), 40), S(cl(x0 + 30 + sl * 40 / 480), 40), S(cl(x0 + 30 + sl * 440 / 480), 440), S(cl(x0 + sl * 440 / 480), 440)], C.blue, 2, 'rgba(90,140,230,0.3)');
      arrow2(g, S(x0, 462), S(cl(x0 + sl), 462), C.red, 3); hw(g, 'slant', S(x0, 462)[0], S(0, 462)[1] + 16, C.red, 'left', 13);
      const ax = ox + 640 * sc + 26; arrow2(g, [ax, oy + 8], [ax, oy + 480 * sc - 8], cc.time, act === 'time' ? 5 : 2.5); hw(g, 'rows are read', ax + 12, oy + 200 * sc, cc.time, 'left', 13); hw(g, 'top to bottom', ax + 12, oy + 200 * sc + 18, cc.time, 'left', 13);
      arrow2(g, S(x0 + 60, 20), S(x0 + 60 + Math.min(v.speed / 6, 300), 20), cc.speed, act === 'speed' ? 5 : 2.5); hw(g, 'the pole moves', S(x0 + 60, 20)[0], S(0, 20)[1] - 14, cc.speed, 'left', 13); } },

  port: { left: 'sin(a2)', ratio: '16 / 10', parts: ['sin( ', { t: 'a1' }, ' ) / ', { t: 'n' }],
    terms: [
      { key: 'a1', min: 0, max: 80, step: 1, value: 30, unit: 'degrees', fmt: x => x.toFixed(0), meaning: 'the angle of the ray in air, inside the housing, measured from the axis.' },
      { key: 'n', min: 1, max: 1.6, step: 0.01, value: 1.33, unit: '(water is 1.33, air is 1)', fmt: x => x.toFixed(2), meaning: 'how strongly the stuff outside bends light. Set it to 1 (air on both sides) and nothing bends: all rays meet in one point again.' },
      { key: 'gap', min: 0.02, max: 0.15, step: 0.005, value: 0.05, unit: 'm from the camera to the window', fmt: x => x.toFixed(3), meaning: 'the distance from the camera centre to the flat window. It does not change the angles, only where the bent ray seems to come from.' }],
    calc: v => { const a1 = v.a1 * RAD, a2 = Math.asin(Math.sin(a1) / v.n); return { a1, a2, app: v.a1 < 0.5 ? v.gap * v.n : v.gap * Math.tan(a1) / Math.tan(a2) }; },
    result: v => { const r = FORMULAS.port.calc(v); return { text: Math.sin(r.a2).toFixed(3) + ',  so a2 = ' + (r.a2 / RAD).toFixed(1) + ' degrees.   The ray seems to start ' + (r.app * 100).toFixed(1) + ' cm behind the window' }; },
    draw: (g, W, H, v, act, C, cc) => { const m = Math.min((W * 0.36) / 0.3, 1500), px = W * 0.42, oy = H * 0.78, r = FORMULAS.port.calc(v), cam = [px - m * v.gap, oy], hit = [px, oy - m * v.gap * Math.tan(r.a1)], L = W;
      g.fillStyle = 'rgba(90,160,230,0.16)'; g.fillRect(px, 0, W - px, H); seg(g, [px, 0], [px, H], C.ink, 4); hw(g, 'air', px - 12, 16, C.soft, 'right', 14); hw(g, 'water', px + 12, 16, C.blue, 'left', 14);
      dashed(g, [10, oy], [W - 10, oy], C.faint, 1);
      for (const d of [10, 25, 40, 55, 70]) { const b1 = d * RAD, b2 = Math.asin(Math.sin(b1) / v.n), h = [px, oy - m * v.gap * Math.tan(b1)]; if (h[1] < 0) continue; seg(g, cam, h, C.faint, 1); seg(g, h, [h[0] + L * Math.cos(b2), h[1] - L * Math.sin(b2)], C.faint, 1); }
      if (hit[1] > -400) { seg(g, cam, hit, cc.a1, act === 'a1' ? 4 : 2.2); seg(g, hit, [hit[0] + L * Math.cos(r.a2), hit[1] - L * Math.sin(r.a2)], C.orange, 2.4);
        const ap = [px - m * r.app, oy]; dashed(g, ap, hit, C.red, 1.6); disc(g, ap, 6, C.red); hw(g, 'seems to start here', ap[0], oy + 18, C.red, 'center', 13); dashed(g, [hit[0] - 40, hit[1]], [hit[0] + 70, hit[1]], C.faint, 1); }
      arrow2(g, [cam[0], oy + 40], [px, oy + 40], cc.gap, act === 'gap' ? 5 : 2.5); disc(g, cam, 7, C.ink); hw(g, 'camera', cam[0], oy - 16, C.soft, 'center', 13); } },
});

/* ---- more formulas: the camera basics set ("The camera itself") ------------------------------------------------------- */
Object.assign(FORMULAS, {
  box: { left: 'picture', ratio: '16 / 9', parts: [{ frac: [[{ t: 'box' }, ' x ', { t: 'H' }], [{ t: 'dist' }]] }],
    terms: [
      { key: 'box', min: 0.1, max: 1, step: 0.01, value: 0.3, unit: 'm: from the hole to the back wall', fmt: x => x.toFixed(2), meaning: 'the depth of the dark box. A deeper box lets the rays spread further before they hit the wall, so the picture is bigger. This is the focal length.' },
      { key: 'H', min: 0.2, max: 2, step: 0.05, value: 1, unit: 'm: how tall the thing is', fmt: x => x.toFixed(2), meaning: 'the real size of the thing. Twice as tall in the world, twice as tall on the wall.' },
      { key: 'dist', min: 0.5, max: 3, step: 0.05, value: 2, unit: 'm: from the thing to the hole', fmt: x => x.toFixed(2), meaning: 'how far away the thing is. It divides: twice as far away, half as big on the wall.' }],
    result: v => ({ text: (v.box * v.H / v.dist * 100).toFixed(1) + ' cm tall on the back wall, upside down' }),
    draw: (g, W, H, v, act, C, cc) => { const mx = (W - 70) / 4.1, my = (H * 0.4) / 2, xh = 40 + mx * 3, yc = H * 0.52, xo = xh - mx * v.dist, xw = xh + mx * v.box, top = [xo, yc - my * v.H], img = [xw, yc + my * v.H * v.box / v.dist];
      dashed(g, [10, yc], [W - 10, yc], C.faint, 1); g.fillStyle = 'rgba(60,60,70,0.10)'; g.fillRect(xh, yc - H * 0.4, xw - xh, H * 0.8);
      seg(g, [xh, yc - H * 0.4], [xh, yc - 7], C.ink, 4); seg(g, [xh, yc + 7], [xh, yc + H * 0.4], C.ink, 4); seg(g, [xw, yc - H * 0.4], [xw, yc + H * 0.4], C.ink, 4); seg(g, [xh, yc - H * 0.4], [xw, yc - H * 0.4], C.ink, 2); seg(g, [xh, yc + H * 0.4], [xw, yc + H * 0.4], C.ink, 2);
      seg(g, top, img, C.orange, 1.6); seg(g, [xo, yc], [xw, yc], C.orange, 1); arrow2(g, [xo, yc], top, cc.H, act === 'H' ? 5 : 3); arrow2(g, [xw, yc], img, C.red, 3);
      arrow2(g, [xo, H - 16], [xh, H - 16], cc.dist, act === 'dist' ? 5 : 2.5); arrow2(g, [xh, H - 16], [xw, H - 16], cc.box, act === 'box' ? 5 : 2.5);
      hw(g, 'the hole', xh, yc - H * 0.4 - 12, C.soft, 'center', 13); hw(g, 'back wall', xw + 8, yc - H * 0.3, C.soft, 'left', 13); hw(g, 'the thing', xo, top[1] - 12, cc.H, 'center', 13); hw(g, 'its picture', xw + 8, img[1], C.red, 'left', 13); } },

  depthdist: { left: 'distance', ratio: '16 / 9', parts: ['sqrt( ', { t: 'X' }, '^2 + ', { t: 'Z' }, '^2 )'],
    terms: [
      { key: 'X', min: -2, max: 2, step: 0.05, value: 0.8, unit: 'm to the side of the axis', fmt: x => (x < 0 ? '(' + x.toFixed(2) + ')' : x.toFixed(2)), meaning: 'how far the point is from the principal axis, sideways. On the axis (X = 0) depth and distance are the same.' },
      { key: 'Z', min: 0.5, max: 6, step: 0.05, value: 2, unit: 'm along the axis: the depth', fmt: x => x.toFixed(2), meaning: 'the depth: how far the point is along the principal axis. This is the Z of every camera formula. It is not the length of the ray.' }],
    result: v => { const d = Math.hypot(v.X, v.Z); return { text: d.toFixed(2) + ' m along the ray.   The depth is ' + v.Z.toFixed(2) + ' m.   Difference ' + ((d - v.Z) * 100).toFixed(0) + ' cm' }; },
    draw: (g, W, H, v, act, C, cc) => { const O = [50, H * 0.5], m = Math.min((W - 110) / 6.3, (H - 40) / 4.2), P = [O[0] + m * v.Z, O[1] - m * v.X];
      seg(g, [O[0] - 20, O[1]], [W - 12, O[1]], C.faint, 1.5); hw(g, 'principal axis', W - 14, O[1] + 14, C.soft, 'right', 13);
      arrow2(g, O, [P[0], O[1]], cc.Z, act === 'Z' ? 5 : 3); if (Math.abs(v.X) > 0.04) arrow2(g, [P[0], O[1]], P, cc.X, act === 'X' ? 5 : 3); seg(g, O, P, C.red, 3);
      hw(g, 'depth Z', (O[0] + P[0]) / 2, O[1] + 16, cc.Z, 'center', 14); hw(g, 'X', P[0] + 12, (O[1] + P[1]) / 2, cc.X, 'left', 14); hw(g, 'distance', (O[0] + P[0]) / 2 - 10, (O[1] + P[1]) / 2 - 14 * Math.sign(v.X || 1), C.red, 'center', 14);
      disc(g, O, 6, C.ink); disc(g, P, 7, C.ink); hw(g, 'camera centre', O[0], O[1] - 16, C.soft, 'left', 13); } },

  plane: { left: 'x', ratio: '16 / 9', parts: [{ frac: [[{ t: 'f' }, ' x ', { t: 'X' }], [{ t: 'Z' }]] }],
    terms: [
      { key: 'f', min: 2, max: 12, step: 0.5, value: 4, unit: 'mm', fmt: x => x.toFixed(1), meaning: 'the focal length in millimetres: how far the image plane is from the camera centre. Both planes in the drawing move with it.' },
      { key: 'X', min: -1, max: 1, step: 0.02, value: 0.2, unit: 'm to the side', fmt: x => (x < 0 ? '(' + x.toFixed(2) + ')' : x.toFixed(2)), meaning: 'how far the point is to the side of the axis.' },
      { key: 'Z', min: 0.8, max: 6, step: 0.05, value: 2, unit: 'm deep', fmt: x => x.toFixed(2), meaning: 'the depth of the point. It divides.' }],
    result: v => { const x = v.f * v.X / v.Z; return { text: x.toFixed(3) + ' mm from the principal point.   With pixels of 0.005 mm that is ' + (x / 0.005).toFixed(0) + ' pixels' }; },
    draw: (g, W, H, v, act, C, cc) => { const O = [W * 0.3, H * 0.52], m = (W * 0.64) / 6.2, my = (H * 0.4), pf = v.f * 11, P = [O[0] + m * v.Z, O[1] - my * v.X], sl = (P[1] - O[1]) / (P[0] - O[0]), back = [O[0] - pf, O[1] - sl * pf], front = [O[0] + pf, O[1] + sl * pf];
      dashed(g, [10, O[1]], [W - 10, O[1]], C.faint, 1); seg(g, [O[0] - pf, 30], [O[0] - pf, H - 30], C.ink, 4); dashed(g, [O[0] + pf, 30], [O[0] + pf, H - 30], C.blue, 2.5);
      seg(g, back, P, C.orange, 1.6); arrow2(g, [O[0], H - 14], [O[0] + pf, H - 14], cc.f, act === 'f' ? 5 : 2.5); arrow2(g, [O[0] - pf, H - 14], [O[0], H - 14], cc.f, act === 'f' ? 5 : 2.5);
      if (Math.abs(v.X) > 0.03) arrow2(g, [P[0], O[1]], P, cc.X, act === 'X' ? 5 : 2.5); arrow2(g, [O[0], O[1] + 22], [P[0], O[1] + 22], cc.Z, act === 'Z' ? 5 : 2.5);
      disc(g, O, 6, C.ink); disc(g, P, 7, C.ink); disc(g, back, 6, C.red); disc(g, front, 6, C.red);
      hw(g, 'real image plane', O[0] - pf, 16, C.ink, 'center', 13); hw(g, 'front copy', O[0] + pf, 16, C.blue, 'center', 13); hw(g, 'upside down here', back[0] - 8, back[1], C.red, 'right', 13); hw(g, 'same place, upright', front[0] + 8, front[1] - 12 * Math.sign(v.X || 1), C.red, 'left', 13); } },

  pp: { left: 'error', ratio: '16 / 9', parts: [{ frac: [[{ t: 'off' }], [{ t: 'f' }]] }, ' x ', { t: 'Z' }],
    terms: [
      { key: 'off', min: 0, max: 30, step: 1, value: 5, unit: 'pixels: how wrong the principal point is', fmt: x => x.toFixed(0), meaning: 'the gap between where the axis really hits the sensor and where you assumed it. Assuming "the middle of the picture" is the usual mistake.' },
      { key: 'f', min: 300, max: 1500, step: 10, value: 800, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the focal length. Dividing the pixel gap by it gives the angle by which every direction is off.' },
      { key: 'Z', min: 0.5, max: 10, step: 0.1, value: 2, unit: 'm away', fmt: x => x.toFixed(1), meaning: 'how far away you measure. A small wrong angle grows into a bigger sideways error the further you go.' }],
    result: v => { const e = v.off / v.f * v.Z; return { text: (e * 1000).toFixed(1) + ' mm sideways.   Every direction is off by ' + (Math.atan(v.off / v.f) / RAD).toFixed(2) + ' degrees' }; },
    draw: (g, W, H, v, act, C, cc) => { const O = [50, H * 0.6], m = (W - 110) / 10.3, k = 12, ang = Math.atan(v.off / v.f * k), ex = O[0] + m * v.Z, ey = O[1] - m * v.Z * Math.tan(ang);
      seg(g, O, [W - 14, O[1]], C.green, 2); seg(g, O, [W - 14, O[1] - (W - 14 - O[0]) * Math.tan(ang)], C.red, 2); arrow2(g, [O[0], O[1] + 24], [ex, O[1] + 24], cc.Z, act === 'Z' ? 5 : 2.5);
      if (v.off > 0) { seg(g, [ex, O[1]], [ex, ey], cc.off, act === 'off' ? 7 : 5); hw(g, (v.off / v.f * v.Z * 1000).toFixed(1) + ' mm', ex + 10, (O[1] + ey) / 2, cc.off, 'left', 15); }
      disc(g, O, 6, C.ink); hw(g, 'where the thing really is', W - 16, O[1] + 16, C.green, 'right', 13); hw(g, 'where you think it is', W - 16, 18, C.red, 'right', 13); hw(g, 'the angle is drawn ' + k + ' times too big', O[0], H - 12, C.soft, 'left', 13); } },

  size: { left: 'size', ratio: '16 / 9', parts: [{ frac: [[{ t: 'f' }, ' x ', { t: 'H' }], [{ t: 'dist' }]] }],
    terms: [
      { key: 'f', min: 200, max: 2000, step: 10, value: 800, unit: 'pixels', fmt: x => x.toFixed(0), meaning: 'the focal length. Longer: things are bigger in the picture and the camera sees a narrower angle. Shorter: smaller things, wider view.' },
      { key: 'H', min: 0.5, max: 2.5, step: 0.05, value: 1.8, unit: 'm tall', fmt: x => x.toFixed(2), meaning: 'the real height of the person.' },
      { key: 'dist', min: 1, max: 15, step: 0.1, value: 4, unit: 'm away', fmt: x => x.toFixed(1), meaning: 'how far away the person stands. Twice as far, half as tall in the picture.' }],
    result: v => { const s = v.f * v.H / v.dist; return { text: s.toFixed(0) + ' pixels tall.   The picture is 480 high' + (s > 480 ? ': the person does not fit' : '') + '.   View up and down: ' + (2 * Math.atan(240 / v.f) / RAD).toFixed(1) + ' degrees', ok: s <= 480 }; },
    draw: (g, W, H, v, act, C, cc) => { const lw = W * 0.6, O = [36, H * 0.5], m = Math.min((lw - 50) / 15.4, (H - 30) / 5), half = Math.atan(240 / v.f), px = O[0] + m * v.dist, s = v.f * v.H / v.dist;
      for (const sg of [-1, 1]) seg(g, O, [O[0] + lw, O[1] + sg * lw * Math.tan(half)], cc.f, act === 'f' ? 3 : 1.5); dashed(g, O, [O[0] + lw, O[1]], C.faint, 1);
      seg(g, [px, O[1] + m * v.H / 2], [px, O[1] - m * v.H / 2], cc.H, act === 'H' ? 7 : 5); disc(g, [px, O[1] - m * v.H / 2 - 6], 5, cc.H); arrow2(g, [O[0], H - 14], [px, H - 14], cc.dist, act === 'dist' ? 5 : 2.5); disc(g, O, 6, C.ink); hw(g, 'seen from the side', O[0], 14, C.soft, 'left', 13);
      const sc = Math.min((W - lw - 40) / 640, (H - 50) / 480), fx = lw + 24, fy = (H - 480 * sc) / 2; poly(g, [[fx, fy], [fx + 640 * sc, fy], [fx + 640 * sc, fy + 480 * sc], [fx, fy + 480 * sc]], C.ink, 2); hw(g, 'the picture', fx, fy - 12, C.soft, 'left', 13);
      const ph = Math.min(s, 480) * sc, cx = fx + 320 * sc, cy = fy + 240 * sc; g.fillStyle = s > 480 ? C.red : cc.H; g.fillRect(cx - Math.max(3, ph * 0.12), cy - ph / 2, Math.max(6, ph * 0.24), ph); if (s <= 440) disc(g, [cx, cy - ph / 2 - 7 * Math.min(1, ph / 60)], Math.max(2.5, ph * 0.07), cc.H); } },

  fpix: { left: 'f', ratio: '16 / 8', parts: [{ frac: [[{ t: 'mm' }], [{ t: 'pixel' }]] }],
    terms: [
      { key: 'mm', min: 2, max: 16, step: 0.5, value: 4, unit: 'mm: the focal length printed on the lens', fmt: x => x.toFixed(1), meaning: 'the focal length as the lens maker gives it, in millimetres. It is a real length inside the camera.' },
      { key: 'pixel', min: 0.001, max: 0.01, step: 0.0005, value: 0.005, unit: 'mm: the width of one pixel', fmt: x => x.toFixed(4), meaning: 'the width of one pixel on the sensor. Dividing by it asks: how many pixels, laid side by side, are as long as the focal length?' }],
    result: v => ({ text: (v.mm / v.pixel).toFixed(0) + ' pixels.   The 640 pixel sensor is ' + (640 * v.pixel).toFixed(2) + ' mm wide' }),
    draw: (g, W, H, v, act, C, cc) => { const x0 = 40, sc = (W - 80) / 16, len = v.mm * sc, y1 = H * 0.3, y2 = H * 0.66, fp = v.mm / v.pixel, stepPx = fp > 4000 ? 1000 : fp > 1500 ? 500 : fp > 600 ? 200 : 100;
      seg(g, [x0, y1], [x0 + len, y1], cc.mm, act === 'mm' ? 9 : 6); for (let k = 0; k <= v.mm; k += 1) { seg(g, [x0 + k * sc, y1 - 12], [x0 + k * sc, y1 + 12], C.ink, 1.2); hw(g, k + '', x0 + k * sc, y1 - 22, C.soft, 'center', 12); } hw(g, 'the focal length in millimetres', x0, y1 + 28, cc.mm, 'left', 14);
      seg(g, [x0, y2], [x0 + len, y2], cc.pixel, act === 'pixel' ? 9 : 6); for (let k = 0; k <= fp; k += stepPx) { const x = x0 + k * v.pixel * sc; seg(g, [x, y2 - 12], [x, y2 + 12], C.ink, 1.2); hw(g, k + '', x, y2 - 22, C.soft, 'center', 12); } hw(g, 'the same length, counted in pixel widths', x0, y2 + 28, cc.pixel, 'left', 14);
      dashed(g, [x0 + len, y1], [x0 + len, y2], C.faint, 1.5); } },

  fxfy: { left: 'fx', ratio: '16 / 9', parts: [{ t: 'f' }, ' / ', { t: 'wide' }],
    terms: [
      { key: 'f', min: 2, max: 12, step: 0.5, value: 4, unit: 'mm: one lens, one focal length', fmt: x => x.toFixed(1), meaning: 'the one focal length of the one lens, in millimetres. It goes into both fx and fy.' },
      { key: 'wide', min: 0.002, max: 0.01, step: 0.0005, value: 0.005, unit: 'mm: pixel width', fmt: x => x.toFixed(4), meaning: 'the width of a pixel. fx counts the focal length in pixel widths.' },
      { key: 'high', min: 0.002, max: 0.01, step: 0.0005, value: 0.005, unit: 'mm: pixel height', fmt: x => x.toFixed(4), meaning: 'the height of a pixel. fy = f / pixel height counts the same focal length in pixel heights. If width and height differ, fx and fy differ, and a round ball is stored as an oval.' }],
    result: v => ({ text: (v.f / v.wide).toFixed(0) + '   and   fy = ' + v.f.toFixed(1) + ' / ' + v.high.toFixed(4) + ' = ' + (v.f / v.high).toFixed(0) + (Math.abs(v.wide - v.high) < 1e-9 ? '   (square pixels: equal)' : ''), ok: true }),
    draw: (g, W, H, v, act, C, cc) => { const k = 14000, cx1 = W * 0.22, cy = H * 0.5, pw = v.wide * k, ph = v.high * k;
      poly(g, [[cx1 - pw / 2, cy - ph / 2], [cx1 + pw / 2, cy - ph / 2], [cx1 + pw / 2, cy + ph / 2], [cx1 - pw / 2, cy + ph / 2]], C.ink, 2, 'rgba(120,150,200,0.2)');
      arrow2(g, [cx1 - pw / 2, cy + ph / 2 + 16], [cx1 + pw / 2, cy + ph / 2 + 16], cc.wide, act === 'wide' ? 5 : 2.5); arrow2(g, [cx1 + pw / 2 + 16, cy - ph / 2], [cx1 + pw / 2 + 16, cy + ph / 2], cc.high, act === 'high' ? 5 : 2.5); hw(g, 'one pixel, enlarged', cx1, 18, C.soft, 'center', 14);
      const cx2 = W * 0.68, base = Math.min(W * 0.2, H * 0.34), r0 = base * 0.55, rx = r0 * (v.f / v.wide) / 800, ry = r0 * (v.f / v.high) / 800; g.setLineDash([5, 5]); g.beginPath(); g.strokeStyle = C.faint; g.lineWidth = 1.5; g.arc(cx2, cy, r0, 0, 6.2832); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.strokeStyle = C.red; g.lineWidth = 3; g.ellipse(cx2, cy, Math.min(rx, W * 0.3), Math.min(ry, H * 0.46), 0, 0, 6.2832); g.stroke(); hw(g, 'a round ball, as the picture file stores it', cx2, 18, C.soft, 'center', 14); hw(g, 'dashed: with our example camera', cx2, H - 12, C.soft, 'center', 13); } },

  sensor: { left: 'half angle', ratio: '16 / 9', parts: ['arctan( ', { t: 'sensor' }, ' / 2 / ', { t: 'f' }, ' )'],
    terms: [
      { key: 'sensor', min: 2, max: 36, step: 0.2, value: 3.2, unit: 'mm: the width of the chip', fmt: x => x.toFixed(1), meaning: 'the width of the sensor. A wider chip behind the same lens catches rays from further to the side: a wider view.' },
      { key: 'f', min: 2, max: 50, step: 0.5, value: 4, unit: 'mm: the focal length', fmt: x => x.toFixed(1), meaning: 'the distance from the camera centre to the sensor. Moving the sensor further back makes the cone of view narrower.' }],
    result: v => { const a = Math.atan(v.sensor / 2 / v.f) / RAD; return { text: a.toFixed(1) + ' degrees.   Full view across: ' + (2 * a).toFixed(1) + ' degrees' }; },
    draw: (g, W, H, v, act, C, cc) => { const sc = Math.min(5.2, (H - 30) / 36), O = [W * 0.46, H * 0.5], sx = O[0] - v.f * sc, hs = v.sensor * sc / 2, a = Math.atan(v.sensor / 2 / v.f), L = W;
      dashed(g, [10, O[1]], [W - 10, O[1]], C.faint, 1); g.beginPath(); g.fillStyle = 'rgba(120,150,200,0.16)'; g.moveTo(O[0], O[1]); g.lineTo(O[0] + L, O[1] - L * Math.tan(a)); g.lineTo(O[0] + L, O[1] + L * Math.tan(a)); g.closePath(); g.fill();
      for (const sg of [-1, 1]) { seg(g, [sx, O[1] + sg * hs], [O[0] + L, O[1] - sg * L * Math.tan(a)], C.orange, 1.5); }
      seg(g, [sx, O[1] - hs], [sx, O[1] + hs], cc.sensor, act === 'sensor' ? 8 : 5); arrow2(g, [sx, H - 14], [O[0], H - 14], cc.f, act === 'f' ? 5 : 2.5); arc(g, O, 60, -a, 0, C.red, 3); hw(g, (a / RAD).toFixed(1), O[0] + 70, O[1] - 14, C.red, 'left', 14);
      disc(g, O, 6, C.ink); hw(g, 'sensor', sx, O[1] - hs - 12, cc.sensor, 'center', 13); hw(g, 'camera centre', O[0], O[1] + 18, C.soft, 'center', 13); hw(g, 'what the camera sees', W - 14, 16, C.soft, 'right', 13); } },

  aspect: { left: 'ratio', ratio: '16 / 9', parts: [{ frac: [[{ t: 'wide' }], [{ t: 'high' }]] }],
    terms: [
      { key: 'wide', min: 320, max: 1920, step: 16, value: 640, unit: 'pixels wide', fmt: x => x.toFixed(0), meaning: 'the number of columns of the picture.' },
      { key: 'high', min: 240, max: 1440, step: 16, value: 480, unit: 'pixels high', fmt: x => x.toFixed(0), meaning: 'the number of rows of the picture.' },
      { key: 'f', min: 300, max: 2000, step: 10, value: 800, unit: 'pixels: focal length', fmt: x => x.toFixed(0), meaning: 'not part of the ratio. But together with width and height it gives the three fields of view: across, up and down, and along the diagonal.' }],
    fov: (n, f) => 2 * Math.atan(n / 2 / f) / RAD,
    result: v => ({ text: (v.wide / v.high).toFixed(2) + '.   View: ' + FORMULAS.aspect.fov(v.wide, v.f).toFixed(1) + ' across, ' + FORMULAS.aspect.fov(v.high, v.f).toFixed(1) + ' up and down, ' + FORMULAS.aspect.fov(Math.hypot(v.wide, v.high), v.f).toFixed(1) + ' diagonal (degrees)' }),
    draw: (g, W, H, v, act, C, cc) => { const sc = Math.min((W - 220) / 1920, (H - 70) / 1440), w = v.wide * sc, h = v.high * sc, x = (W - w) / 2, y = (H - h) / 2, F = FORMULAS.aspect.fov;
      poly(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], C.ink, 2.5, 'rgba(120,150,200,0.14)'); dashed(g, [x, y + h], [x + w, y], C.red, 1.5);
      arrow2(g, [x, y + h + 16], [x + w, y + h + 16], cc.wide, act === 'wide' ? 5 : 2.5); arrow2(g, [x - 16, y], [x - 16, y + h], cc.high, act === 'high' ? 5 : 2.5);
      hw(g, F(v.wide, v.f).toFixed(1) + ' degrees across', x + w / 2, y + h + 34, cc.wide, 'center', 14); hw(g, F(v.high, v.f).toFixed(1), x - 26, y + h / 2, cc.high, 'right', 14); hw(g, F(Math.hypot(v.wide, v.high), v.f).toFixed(1) + ' diagonal', x + w / 2 + 8, y + h / 2 - 12, C.red, 'left', 14); } },
});

/* ---- more formulas: light and sharpness -------------------------------------------------------------------------------- */
function grey(x) { const c = Math.max(0, Math.min(255, Math.round(255 * x))); return 'rgb(' + c + ',' + c + ',' + c + ')'; }
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()); }
const fSP = s => 1 / (1 / 4 - 1 / (s * 1000));          /* image distance in mm for a 4 mm lens and an object s metres away */

Object.assign(FORMULAS, {
  aperture: { left: 'N', ratio: '16 / 9', parts: [{ frac: [[{ t: 'f' }], [{ t: 'D' }]] }],
    terms: [
      { key: 'f', min: 2, max: 16, step: 0.5, value: 4, unit: 'mm: focal length', fmt: x => x.toFixed(1), meaning: 'the focal length. A longer lens spreads the same light over a bigger picture, so it needs a wider opening for the same brightness. That is why the f-number is a ratio.' },
      { key: 'D', min: 0.25, max: 8, step: 0.05, value: 2, unit: 'mm: width of the opening', fmt: x => x.toFixed(2), meaning: 'the diameter of the opening (the aperture). Twice the diameter is four times the area, so four times the light.' }],
    result: v => { const N = v.f / v.D, rel = (2 / N) ** 2; return { text: N.toFixed(1) + ', written f/' + N.toFixed(1) + '.   Light compared with f/2: ' + (rel >= 1 ? rel.toFixed(1) + ' times as much' : '1/' + (1 / rel).toFixed(1)) }; },
    draw: (g, W, H, v, act, C, cc) => { const sc = Math.min(26, (W - 260) / 17), lx = 150, yc = H * 0.5, hD = v.D * sc / 2, fx = lx + v.f * sc, lensH = 8.4 * sc / 2;
      dashed(g, [10, yc], [W - 120, yc], C.faint, 1); g.beginPath(); g.fillStyle = 'rgba(240,190,60,0.30)'; g.moveTo(20, yc - hD); g.lineTo(lx, yc - hD); g.lineTo(fx, yc); g.lineTo(lx, yc + hD); g.lineTo(20, yc + hD); g.closePath(); g.fill();
      g.beginPath(); g.strokeStyle = C.blue; g.lineWidth = 2; g.ellipse(lx, yc, 9, lensH, 0, 0, 6.2832); g.stroke(); seg(g, [lx, yc - lensH - 6], [lx, yc - hD], C.ink, 6); seg(g, [lx, yc + hD], [lx, yc + lensH + 6], C.ink, 6);
      arrow2(g, [lx + 16, yc - hD], [lx + 16, yc + hD], cc.D, act === 'D' ? 5 : 2.5); arrow2(g, [lx, H - 14], [fx, H - 14], cc.f, act === 'f' ? 5 : 2.5); seg(g, [fx, yc - lensH], [fx, yc + lensH], C.ink, 4); hw(g, 'sensor', fx, yc - lensH - 12, C.soft, 'center', 13); hw(g, 'light', 24, yc - hD - 12, C.soft, 'left', 13); hw(g, 'the opening', lx, yc - lensH - 22, C.soft, 'center', 13);
      const rel = Math.min((2 * v.D / v.f) ** 2, 4.2), bx = W - 70, bh = H - 60; seg(g, [bx, H - 30], [bx, H - 30 - bh], C.faint, 14); seg(g, [bx, H - 30], [bx, H - 30 - bh * rel / 4.2], C.orange, 14); hw(g, 'light', bx, 14, C.orange, 'center', 13); const y2 = H - 30 - bh / 4.2; seg(g, [bx - 14, y2], [bx + 14, y2], C.ink, 1.5); hw(g, 'f/2', bx - 18, y2, C.soft, 'right', 12); } },

  light: { left: 'light', ratio: '16 / 9', parts: [{ frac: [[{ t: 'time' }, ' x ', { t: 'ISO' }], [{ t: 'N' }, ' x ', { t: 'N' }]] }],
    terms: [
      { key: 'time', min: 0.5, max: 40, step: 0.5, value: 10, unit: 'thousandths of a second: shutter time', fmt: x => (x / 1000).toFixed(4), meaning: 'how long the sensor collects light. Twice as long, twice as bright. The price: moving things smear.' },
      { key: 'ISO', min: 100, max: 3200, step: 100, value: 100, unit: 'gain', fmt: x => x.toFixed(0), meaning: 'how much the signal is amplified after it was collected. Twice the ISO, twice as bright. The price: the noise is amplified too. No new light comes in.' },
      { key: 'N', min: 1.4, max: 16, step: 0.1, value: 2, unit: 'f-number', fmt: x => x.toFixed(1), meaning: 'the f-number. It is squared, because the light goes with the area of the opening. From 2 to 4 is a quarter of the light. The price of a small N: a thin depth of field.' }],
    stops: v => Math.log2((v.time / 10) * (v.ISO / 100) / (v.N / 2) ** 2),
    result: v => { const s = FORMULAS.light.stops(v); return { text: (v.time / 1000 * v.ISO / v.N ** 2).toFixed(4) + '.   That is ' + (s >= 0 ? '+' : '') + s.toFixed(1) + ' stops against f/2, 0.010 s, ISO 100' + (Math.abs(s) < 0.15 ? ': the same brightness' : s > 0 ? ': brighter' : ': darker'), ok: Math.abs(s) < 2.05 }; },
    draw: (g, W, H, v, act, C, cc) => { const s = FORMULAS.light.stops(v), pw = W * 0.34, x0 = 20, y0 = 34, ph = H - 60; g.fillStyle = grey(0.46 * Math.pow(2, s * 0.55)); g.fillRect(x0, y0, pw, ph); g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(x0, y0, pw, ph); hw(g, 'how bright the picture is', x0, 16, C.soft, 'left', 13);
      if (s > 2.05) hw(g, 'burnt out', x0 + pw / 2, y0 + ph / 2, C.red, 'center', 16); if (s < -2.05) hw(g, 'too dark', x0 + pw / 2, y0 + ph / 2, C.red, 'center', 16);
      const bx = x0 + pw + 40, bw = W - bx - 30, Hh = 16 / (v.N * 0.005) / 1000, rows = [['time', 'motion blur of a thing moving 500 pixels a second', v.time / 1000 * 500, 20, x => x.toFixed(1) + ' pixels'], ['ISO', 'noise, compared with ISO 100', Math.sqrt(v.ISO / 100), 6, x => x.toFixed(1) + ' times'], ['N', 'sharp from here to infinity (focus set best)', Hh / 2, 0.6, x => x.toFixed(2) + ' m']];
      hw(g, 'what each setting costs', bx, 16, C.soft, 'left', 13);
      rows.forEach(([k, name, val, max, f], i) => { const y = 60 + i * ((H - 80) / 3); hw(g, name, bx, y - 16, cc[k], 'left', 13); seg(g, [bx, y + 6], [bx + bw, y + 6], C.faint, 10); seg(g, [bx, y + 6], [bx + bw * Math.min(val / max, 1), y + 6], cc[k], act === k ? 14 : 10); hw(g, f(val), bx + bw, y + 26, cc[k], 'right', 13); }); } },

  blur: { left: 'blur', ratio: '16 / 9', parts: [{ t: 'speed' }, ' x ', { t: 'time' }],
    terms: [
      { key: 'speed', min: 0, max: 2000, step: 10, value: 500, unit: 'pixels per second in the picture', fmt: x => x.toFixed(0), meaning: 'how fast the thing moves across the picture. A thing moving at v metres per second at distance Z moves f x v / Z pixels per second.' },
      { key: 'time', min: 0.5, max: 40, step: 0.5, value: 10, unit: 'thousandths of a second: shutter time', fmt: x => (x / 1000).toFixed(4), meaning: 'how long the shutter is open. During that time the thing keeps moving and paints a streak.' }],
    result: v => { const b = v.speed * v.time / 1000; return { text: b.toFixed(1) + ' pixels of smear' + (b <= 1 ? ': sharp' : ''), ok: b <= 1 }; },
    draw: (g, W, H, v, act, C, cc) => { const sc = Math.min((W - 40) / 640, (H - 40) / 300), x0 = (W - 640 * sc) / 2, y0 = (H - 300 * sc) / 2, b = v.speed * v.time / 1000, r = 34 * sc, cx = x0 + 180 * sc, cy = y0 + 150 * sc;
      poly(g, [[x0, y0], [x0 + 640 * sc, y0], [x0 + 640 * sc, y0 + 300 * sc], [x0, y0 + 300 * sc]], C.ink, 2); const len = Math.min(b, 420) * sc; g.lineCap = 'round'; seg(g, [cx, cy], [cx + len, cy], 'rgba(47,128,237,0.55)', 2 * r); g.beginPath(); g.setLineDash([5, 4]); g.strokeStyle = C.ink; g.lineWidth = 1.5; g.arc(cx, cy, r, 0, 6.2832); g.stroke(); g.setLineDash([]);
      if (len > 2) arrow2(g, [cx, cy + r + 16], [cx + len, cy + r + 16], C.red, 3); hw(g, 'dashed: the ball when the shutter opens', x0 + 8, y0 + 16, C.soft, 'left', 13); hw(g, b.toFixed(1) + ' pixels', cx + len / 2, cy + r + 34, C.red, 'center', 14); } },

  focus: { left: 'blur disc', ratio: '16 / 9', parts: ["( 4 / ", { t: 'N' }, " ) x | s' - v | / s'"],
    terms: [
      { key: 'N', min: 1.4, max: 16, step: 0.1, value: 2, unit: 'f-number', fmt: x => x.toFixed(1), meaning: 'the f-number. 4 / N is the width of the opening of our 4 mm lens. A narrower opening makes a narrower cone of light, so the disc on the sensor is smaller.' },
      { key: 'thing', min: 0.3, max: 10, step: 0.05, value: 1, unit: 'm: where the thing is', fmt: x => x.toFixed(2), meaning: 'the distance of the thing you look at. It decides s\', the place behind the lens where its light comes together to a point.' },
      { key: 'focus', min: 0.3, max: 10, step: 0.05, value: 2, unit: 'm: where the camera is focused', fmt: x => x.toFixed(2), meaning: 'the distance the camera is focused on. It decides v, where the sensor stands. Only a thing at this distance is a perfect point on the sensor.' }],
    calc: v => { const sp = fSP(v.thing), sv = fSP(v.focus), c = (4 / v.N) * Math.abs(sp - sv) / sp; return { sp, sv, c }; },
    result: v => { const r = FORMULAS.focus.calc(v); return { text: r.c.toFixed(4) + ' mm = ' + (r.c / 0.005).toFixed(1) + ' pixels.   ( s\' = ' + r.sp.toFixed(3) + ' mm,  sensor at v = ' + r.sv.toFixed(3) + ' mm )', ok: r.c / 0.005 <= 1 }; },
    draw: (g, W, H, v, act, C, cc) => { const r = FORMULAS.focus.calc(v), lx = W * 0.5, yc = H * 0.5, h = Math.min(4 / v.N * 30, H * 0.4), ox = lx - 40 - (lx - 70) * v.thing / 10, k = (W - lx - 150) / 0.056, xi = lx + 110 + (r.sp - 4) * k, xs = lx + 110 + (r.sv - 4) * k, hd = h * Math.abs(xs - xi) / (xi - lx);
      dashed(g, [10, yc], [W - 10, yc], C.faint, 1); g.beginPath(); g.fillStyle = 'rgba(240,190,60,0.28)'; g.moveTo(ox, yc); g.lineTo(lx, yc - h); g.lineTo(xi, yc); g.lineTo(lx, yc + h); g.closePath(); g.fill();
      const ext = xs > xi ? xs : xi; for (const sg of [-1, 1]) { seg(g, [ox, yc], [lx, yc + sg * h], C.orange, 1.3); seg(g, [lx, yc + sg * h], [ext, yc + sg * h * (1 - (ext - lx) / (xi - lx))], C.orange, 1.3); }
      g.beginPath(); g.strokeStyle = C.blue; g.lineWidth = 2; g.ellipse(lx, yc, 8, H * 0.42, 0, 0, 6.2832); g.stroke(); seg(g, [lx, yc - H * 0.44], [lx, yc - h], C.ink, 5); seg(g, [lx, yc + h], [lx, yc + H * 0.44], C.ink, 5);
      seg(g, [xs, yc - H * 0.4], [xs, yc + H * 0.4], C.ink, 3); seg(g, [xs, yc - hd], [xs, yc + hd], C.red, 7); disc(g, [xi, yc], 4, C.green); disc(g, [ox, yc], 7, cc.thing);
      hw(g, 'the thing', ox, yc - 18, cc.thing, 'center', 13); hw(g, 'sensor', xs, yc - H * 0.4 - 12, C.soft, 'center', 13); hw(g, 'blur disc', xs + 10, yc + hd + 14, C.red, 'left', 13); hw(g, 'not to scale: behind the lens is magnified a lot', 14, H - 12, C.soft, 'left', 13); } },

  dof: { left: 'H', ratio: '16 / 8', parts: [{ t: 'f' }, '^2 / ( ', { t: 'N' }, ' x 0.005 )'],
    terms: [
      { key: 'f', min: 2, max: 12, step: 0.5, value: 4, unit: 'mm: focal length', fmt: x => x.toFixed(1), meaning: 'the focal length, squared. A longer lens has a much thinner sharp zone: twice the focal length, four times the hyperfocal distance.' },
      { key: 'N', min: 1.4, max: 16, step: 0.1, value: 2, unit: 'f-number', fmt: x => x.toFixed(1), meaning: 'the f-number. A narrower opening (bigger N) brings the hyperfocal distance closer and makes the sharp zone deeper.' },
      { key: 'focus', min: 0.3, max: 10, step: 0.05, value: 1, unit: 'm: where the camera is focused', fmt: x => x.toFixed(2), meaning: 'not in the formula for H, but it decides where the sharp zone lies. Focus at H or beyond, and the zone reaches to infinity.' }],
    calc: v => { const Hm = (v.f * v.f / (v.N * 0.005) + v.f) / 1000, s = v.focus; return { H: Hm, near: s * Hm / (Hm + s), far: s < Hm ? s * Hm / (Hm - s) : Infinity }; },
    result: v => { const r = FORMULAS.dof.calc(v); return { text: (r.H * 1000).toFixed(0) + ' mm = ' + r.H.toFixed(2) + ' m.   Focused at ' + v.focus.toFixed(2) + ' m: sharp from ' + r.near.toFixed(2) + ' m to ' + (isFinite(r.far) ? r.far.toFixed(2) + ' m' : 'infinity') }; },
    draw: (g, W, H, v, act, C, cc) => { const r = FORMULAS.dof.calc(v), x0 = 50, sc = (W - 90) / 10.4, y = H * 0.52, X = d => x0 + sc * Math.min(d, 10.4);
      seg(g, [x0, y], [X(10.4), y], C.ink, 1.5); for (let d = 0; d <= 10; d += 1) { seg(g, [X(d), y - 6], [X(d), y + 6], C.ink, 1); hw(g, d + '', X(d), y + 20, C.soft, 'center', 12); } hw(g, 'distance from the camera (m)', X(5), y + 40, C.soft, 'center', 13);
      seg(g, [X(r.near), y - 22], [X(isFinite(r.far) ? r.far : 10.4), y - 22], C.green, 18); hw(g, 'sharp' + (isFinite(r.far) && r.far <= 10.4 ? '' : ' ... and beyond'), (X(r.near) + X(isFinite(r.far) ? r.far : 10.4)) / 2, y - 44, C.green, 'center', 14);
      seg(g, [X(v.focus), y - 36], [X(v.focus), y + 8], cc.focus, act === 'focus' ? 5 : 3); hw(g, 'focus', X(v.focus), y - 58, cc.focus, 'center', 13); if (r.H <= 10.4) { dashed(g, [X(r.H), 14], [X(r.H), y + 8], C.red, 2); hw(g, 'H', X(r.H) + 8, 20, C.red, 'left', 14); }
      disc(g, [x0, y - 22], 7, C.ink); hw(g, 'one pixel (0.005 mm) of blur counts as sharp', x0, H - 10, C.soft, 'left', 13); } },

  diffraction: { left: 'd', ratio: '16 / 9', parts: ['2.44 x ', { t: 'wave' }, ' x ', { t: 'N' }],
    terms: [
      { key: 'wave', min: 0.4, max: 0.7, step: 0.01, value: 0.55, unit: 'thousandths of a mm: the colour of the light', fmt: x => (x / 1000).toFixed(5), meaning: 'the wavelength of the light. Blue is about 0.45, green 0.55, red 0.65 thousandths of a millimetre. Red light spreads a little more than blue.' },
      { key: 'N', min: 1.4, max: 22, step: 0.1, value: 8, unit: 'f-number', fmt: x => x.toFixed(1), meaning: 'the f-number. Light squeezed through a narrow opening spreads out. The narrower the opening, the bigger the smallest possible dot.' },
      { key: 'pixel', min: 0.001, max: 0.01, step: 0.0005, value: 0.005, unit: 'mm: pixel size', fmt: x => x.toFixed(4), meaning: 'not in the formula. It only sets the grid you compare the dot with. Small pixels hit this limit sooner.' }],
    result: v => { const d = 2.44 * v.wave / 1000 * v.N; return { text: d.toFixed(4) + ' mm = ' + (d / v.pixel).toFixed(1) + ' pixels wide', ok: d / v.pixel <= 2 }; },
    draw: (g, W, H, v, act, C, cc) => { const cell = Math.min(H / 6.4, W / 12), nx = 9, ny = 5, x0 = (W - nx * cell) / 2, y0 = (H - ny * cell) / 2, d = 2.44 * v.wave / 1000 * v.N / v.pixel * cell, cx = W / 2, cy = H / 2;
      const col = v.wave < 0.49 ? '80,120,255' : v.wave < 0.58 ? '70,200,110' : v.wave < 0.62 ? '250,200,60' : '240,90,70'; const gr = g.createRadialGradient ? g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(d / 2, 1)) : null;
      if (gr && gr.addColorStop) { gr.addColorStop(0, 'rgba(' + col + ',0.95)'); gr.addColorStop(0.6, 'rgba(' + col + ',0.45)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; } else g.fillStyle = 'rgba(' + col + ',0.5)';
      g.beginPath(); g.arc(cx, cy, Math.max(d / 2, 1), 0, 6.2832); g.fill();
      for (let i = 0; i <= nx; i++) seg(g, [x0 + i * cell, y0], [x0 + i * cell, y0 + ny * cell], C.faint, 1); for (let j = 0; j <= ny; j++) seg(g, [x0, y0 + j * cell], [x0 + nx * cell, y0 + j * cell], C.faint, 1);
      arrow2(g, [cx - d / 2, y0 + ny * cell + 14], [cx + d / 2, y0 + ny * cell + 14], C.red, 2.5); hw(g, 'each square is one pixel', x0, y0 - 12, C.soft, 'left', 13); hw(g, 'the smallest dot this lens can make', x0 + nx * cell, y0 - 12, C.soft, 'right', 13); } },

  snr: { left: 'SNR', ratio: '16 / 8', parts: ['sqrt( ', { t: 'light' }, ' )'],
    terms: [
      { key: 'light', min: 0, max: 10, step: 0.5, value: 2, unit: 'units of light caught by one pixel (photons)', fmt: x => (25 * Math.pow(2, x)).toFixed(0), meaning: 'how many photons one pixel caught. Light arrives in single photons, like raindrops, so the count is never exactly the same twice. The more you catch, the smaller this randomness is compared with the signal.' }],
    result: v => { const n = 25 * Math.pow(2, v.light), s = Math.sqrt(n); return { text: s.toFixed(1) + '.   The noise is ' + (100 / s).toFixed(1) + ' percent of the signal', ok: s >= 20 }; },
    draw: (g, W, H, v, act, C, cc) => { const snr = Math.sqrt(25 * Math.pow(2, v.light)), nx = 72, ny = 22, x0 = 20, y0 = 36, cw = (W - 40) / nx, ch = (H - 70) / ny, r = rng(7);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const base = i < nx / 2 ? 0.42 : 0.56; g.fillStyle = grey(base * (1 + gauss(r) / snr)); g.fillRect(x0 + i * cw, y0 + j * ch, cw + 0.6, ch + 0.6); }
      hw(g, 'a grey wall with a slightly brighter right half, as one camera sees it', x0, 16, C.soft, 'left', 13); hw(g, 'with little light the step drowns in the noise', x0, H - 12, C.soft, 'left', 13); } },

  range: { left: 'range', ratio: '16 / 8', parts: [{ frac: [[{ t: 'full' }], [{ t: 'noise' }]] }],
    terms: [
      { key: 'full', min: 1000, max: 60000, step: 500, value: 10000, unit: 'units of charge: when a pixel is full', fmt: x => x.toFixed(0), meaning: 'how much charge a pixel can hold before it is full. More light than that just reads "white". Bigger pixels hold more.' },
      { key: 'noise', min: 1, max: 30, step: 0.5, value: 5, unit: 'units of charge: the noise with no light', fmt: x => x.toFixed(1), meaning: 'the noise the electronics add even in the dark. Anything fainter than this is lost in it.' }],
    result: v => { const r = v.full / v.noise; return { text: r.toFixed(0) + ' to 1.   That is ' + Math.log2(r).toFixed(1) + ' stops, or ' + (20 * Math.log10(r)).toFixed(0) + ' dB.   A file needs at least ' + Math.ceil(Math.log2(r)) + ' bits to keep it' }; },
    draw: (g, W, H, v, act, C, cc) => { const stops = Math.log2(v.full / v.noise), x0 = 40, sc = (W - 80) / 16, y = H * 0.48; seg(g, [x0, y], [x0 + 16 * sc, y], C.faint, 22); seg(g, [x0, y], [x0 + Math.min(stops, 16) * sc, y], C.green, 22);
      for (let k = 0; k <= 16; k++) { seg(g, [x0 + k * sc, y + 14], [x0 + k * sc, y + 22], C.ink, 1); if (k % 2 === 0) hw(g, k + '', x0 + k * sc, y + 34, C.soft, 'center', 12); } hw(g, 'stops (each stop is twice as much light)', x0 + 8 * sc, y + 54, C.soft, 'center', 13);
      for (const [k, name] of [[8, '8 bit picture file'], [12, '12 bit raw file']]) { dashed(g, [x0 + k * sc, y - 46], [x0 + k * sc, y + 12], C.red, 1.5); hw(g, name, x0 + k * sc, y - 56, C.red, 'center', 13); }
      hw(g, 'darkest thing it can still see', x0, y - 22, cc.noise, 'left', 13); hw(g, 'brightest before white', x0 + Math.min(stops, 16) * sc, y - 22, cc.full, 'right', 13); } },

  vignette: { left: 'brightness', ratio: '16 / 9', parts: ['cos( ', { t: 'angle' }, ' )^4'],
    terms: [
      { key: 'angle', min: 0, max: 50, step: 0.2, value: 21.8, unit: 'degrees from the axis', fmt: x => x.toFixed(1), meaning: 'how far off the axis the light comes in. Light from the side sees a squashed opening, travels further, and hits the sensor at a slant. Together that gives the fourth power.' },
      { key: 'f', min: 300, max: 1500, step: 10, value: 800, unit: 'pixels: focal length', fmt: x => x.toFixed(0), meaning: 'not in the formula. It decides which angle belongs to which place in the picture. A short focal length means big angles at the corners, so dark corners.' }],
    result: v => { const b = Math.cos(v.angle * RAD) ** 4; return { text: b.toFixed(2) + ':  ' + ((1 - b) * 100).toFixed(0) + ' percent darker than the centre.   The corner of our picture is at ' + (Math.atan(400 / v.f) / RAD).toFixed(1) + ' degrees' }; },
    draw: (g, W, H, v, act, C, cc) => { const sc = Math.min((W - 40) / 640, (H - 36) / 480), x0 = (W - 640 * sc) / 2, y0 = (H - 480 * sc) / 2, n = 32, m = 24;
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const u = (i + 0.5) * 20 - 320, w = (j + 0.5) * 20 - 240, a = Math.atan(Math.hypot(u, w) / v.f); g.fillStyle = grey(0.92 * Math.cos(a) ** 4); g.fillRect(x0 + i * 20 * sc, y0 + j * 20 * sc, 20 * sc + 0.6, 20 * sc + 0.6); }
      g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(x0, y0, 640 * sc, 480 * sc); const rr = v.f * Math.tan(v.angle * RAD) * sc; g.save(); g.beginPath(); g.rect(x0, y0, 640 * sc, 480 * sc); g.clip(); g.beginPath(); g.strokeStyle = cc.angle; g.lineWidth = act === 'angle' ? 4 : 2.5; g.arc(W / 2, H / 2, rr, 0, 6.2832); g.stroke(); g.restore();
      hw(g, 'a white wall, as the camera sees it. The ring is the chosen angle', x0, y0 - 10, C.soft, 'left', 13); } },
});

/* turning the camera about its centre, or about another point */
function pivot(el) {
  const ui = frame(el, '16 / 9');
  const tn = slider(ui.controls, 'turn the camera', -25, 25, 1, 15, x => x.toFixed(0) + ' degrees', () => draw());
  const of = slider(ui.controls, 'pivot behind the camera centre', 0, 0.3, 0.01, 0, x => (x * 100).toFixed(0) + ' cm', () => draw());
  function draw() { const b = begin(ui.canvas); if (!b) return; const [g, W, H] = b, C = palette(), t = (+tn.value) * RAD, o = +of.value, near = [0, 0.6], far = [0, 4.5];
    const piv = [0, -o], cam = [piv[0] + o * Math.sin(t), piv[1] + o * Math.cos(t)], d = [Math.sin(t), Math.cos(t)], pix = p => { const vx = p[0] - cam[0], vz = p[1] - cam[1]; return 320 + 800 * (vx * d[1] - vz * d[0]) / (vx * d[0] + vz * d[1]); };
    const m = (H - 60) / 5.2, org = [W * 0.3, H - 34 - m * 0.4], P = p => [org[0] + m * p[0] * 3, org[1] - m * p[1]];
    for (const sgn of [-1, 1]) { const a = t + sgn * Math.atan(320 / 800); seg(g, P(cam), [P(cam)[0] + 3 * m * 5 * Math.sin(a), P(cam)[1] - m * 5 * Math.cos(a)], C.faint, 1); }
    seg(g, P(cam), P(near), C.orange, 1.6); seg(g, P(cam), P(far), C.green, 1.6); disc(g, P(far), 9, C.green); disc(g, P(near), 6, C.orange); disc(g, P(cam), 7, C.ink); if (o > 0.005) { disc(g, P(piv), 5, C.red); hw(g, 'pivot', P(piv)[0] + 10, P(piv)[1] + 10, C.red, 'left', 13); }
    hw(g, 'far tree', P(far)[0] + 14, P(far)[1], C.green, 'left', 13); hw(g, 'near post', P(near)[0] + 12, P(near)[1], C.orange, 'left', 13); hw(g, 'camera centre', P(cam)[0] - 12, P(cam)[1], C.soft, 'right', 13); hw(g, 'from above (sideways stretched 3 times)', 14, 14, C.soft, 'left', 13);
    const bx = W * 0.56, bw = W * 0.4, by = H * 0.42, un = pix(near), uf = pix(far); seg(g, [bx, by], [bx + bw, by], C.ink, 5); hw(g, 'the picture, pixel 0 to 640', bx, by - 20, C.soft, 'left', 13);
    if (uf >= 0 && uf <= 640) disc(g, [bx + bw * uf / 640, by], 9, C.green); if (un >= 0 && un <= 640) disc(g, [bx + bw * un / 640, by], 6, C.orange);
    const gap = Math.abs(un - uf); ui.out.textContent = 'near post at pixel ' + un.toFixed(0) + ', far tree at pixel ' + uf.toFixed(0) + '\nthey are ' + gap.toFixed(1) + ' pixels apart' + (gap < 0.5 ? ': still lined up. The camera turned about its centre.' : ': no longer lined up. The camera centre has moved.'); ui.out.style.whiteSpace = 'pre-wrap'; ui.out.style.color = gap < 0.5 ? C.green : C.red; }
  watch(ui.canvas, draw);
}

/* undistorting one point, round by round */
function undistort(el) {
  const ui = frame(el, '16 / 9'); let guesses = [];
  const k = slider(ui.controls, 'k1', -0.4, 0.4, 0.01, -0.2, x => (x > 0 ? '+' : '') + x.toFixed(2), () => reset());
  const row = make('div', ui.controls); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
  button(row, 'One round', () => { step(); }).classList.add('mod-cta'); button(row, 'Start again', () => reset());
  const T = [0.4, 0.3], seen = () => { const L = 1 + (+k.value) * 0.25; return [T[0] * L, T[1] * L]; }, err = p => 800 * Math.hypot(p[0] - T[0], p[1] - T[1]);
  function reset() { guesses = [seen()]; draw(); }
  function step() { if (guesses.length > 9) return; const p = guesses[guesses.length - 1], d = seen(), L = 1 + (+k.value) * (p[0] * p[0] + p[1] * p[1]); guesses.push([d[0] / L, d[1] / L]); draw(); }
  function draw() { const b = begin(ui.canvas); if (!b) return; const [g, W, H] = b, C = palette(), d = seen(), span = Math.max(Math.hypot(d[0] - T[0], d[1] - T[1]) * 1.5, 0.004), half = W * 0.5, c = [half * 0.5, H * 0.5], sc = Math.min(half, H) * 0.42 / span, P = p => [c[0] + sc * (p[0] - T[0]), c[1] + sc * (p[1] - T[1])];
    hw(g, 'zoomed in on the corner of the picture', c[0], 16, C.soft, 'center', 13); g.beginPath(); g.strokeStyle = C.green; g.lineWidth = 2.5; g.arc(c[0], c[1], 11, 0, 6.2832); g.stroke(); hw(g, 'true place', c[0] + 16, c[1] + 16, C.green, 'left', 13);
    for (let i = 1; i < guesses.length; i++) seg(g, P(guesses[i - 1]), P(guesses[i]), C.orange, 1.6); guesses.forEach((p, i) => disc(g, P(p), i === guesses.length - 1 ? 6 : 3.5, i ? C.orange : C.soft)); hw(g, 'seen (distorted)', P(d)[0] + 10, P(d)[1] - 12, C.soft, 'left', 13);
    const bx = half + 40, by = H - 46, bh = H - 90, e0 = Math.max(err(guesses[0]), 0.001); seg(g, [bx, by], [W - 16, by], C.ink, 1.5); hw(g, 'error left, in pixels', bx, 16, C.soft, 'left', 13);
    guesses.forEach((p, i) => { const e = err(p), x = bx + 14 + i * ((W - bx - 40) / 10), h = bh * e / e0; g.fillStyle = i ? C.blue : C.red; g.fillRect(x, by - h, 22, h); hw(g, e >= 10 ? e.toFixed(0) : e >= 0.1 ? e.toFixed(1) : e.toFixed(3), x + 11, by - h - 10, C.ink, 'center', 11); hw(g, i ? '' + i : 'start', x + 11, by + 14, C.soft, 'center', 12); });
    const p = guesses[guesses.length - 1]; ui.out.textContent = 'x = x-d / ( 1 + k1 r^2 ), with r taken from the last guess\nround ' + (guesses.length - 1) + ':  guess ( ' + p[0].toFixed(5) + ', ' + p[1].toFixed(5) + ' )   error ' + err(p).toFixed(3) + ' pixels'; ui.out.style.whiteSpace = 'pre-wrap'; }
  reset(); watch(ui.canvas, draw);
}

/* ---- 3D drawings you can turn by dragging --------------------------------------------------------------------------------
   Code block:  playground / view3d <scene>.  Drag on the drawing to turn it. z is up, y goes away from the first camera. */
const V3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit: a => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }, mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] };
function groundGrid(items, C, half) { for (let k = -half; k <= half; k++) { items.push({ t: 'line', a: [k, -half, 0], b: [k, half, 0], col: C.faint, w: 0.6 }); items.push({ t: 'line', a: [-half, k, 0], b: [half, k, 0], col: C.faint, w: 0.6 }); } }
function quadEdges(items, q, col, w) { for (let k = 0; k < 4; k++) items.push({ t: 'line', a: q[k], b: q[(k + 1) % 4], col, w }); }
function circle3(items, c, r, ax, col, w) { const n = 48, pts = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, x = Math.cos(a) * r, y = Math.sin(a) * r; pts.push(ax === 'z' ? [c[0] + x, c[1] + y, c[2]] : ax === 'y' ? [c[0] + x, c[1], c[2] + y] : [c[0], c[1] + x, c[2] + y]); } for (let i = 0; i < n; i++) items.push({ t: 'line', a: pts[i], b: pts[i + 1], col, w }); }

const SCENES = {
  parts: { title: 'the parts of a camera', target: [0.2, 1.8, 1.1], dist: 8, sliders: [],
    build: (v, C) => { const it = [], O = [0, 0, 1.3], q = [[-1, 1.6, 0.55], [1, 1.6, 0.55], [1, 1.6, 2.05], [-1, 1.6, 2.05]]; groundGrid(it, C, 4);
      it.push({ t: 'poly', pts: q, fill: 'rgba(47,128,237,0.20)' }); quadEdges(it, q, C.blue, 1.8); q.forEach(c => it.push({ t: 'line', a: O, b: c, col: C.faint, w: 1 }));
      it.push({ t: 'line', a: O, b: [0, 4.8, 1.3], col: C.soft, w: 1.6, dash: true }, { t: 'line', a: [0, 0, 0.45], b: [0, 1.6, 0.45], col: C.green, w: 3 }, { t: 'pt', p: O, r: 7, col: C.ink }, { t: 'pt', p: [0, 1.6, 1.3], r: 5.5, col: C.red });
      it.push({ t: 'label', p: O, s: 'camera centre', col: C.ink, dx: -10, dy: 20 }, { t: 'label', p: [0, 4.8, 1.3], s: 'principal axis', col: C.soft, dy: -14 }, { t: 'label', p: q[2], s: 'image plane', col: C.blue, dy: -12 }, { t: 'label', p: [0, 1.6, 1.3], s: 'principal point', col: C.red, dx: 60, dy: 14 }, { t: 'label', p: [0, 0.8, 0.45], s: 'focal length', col: C.green, dy: 18 }); return { items: it }; } },

  pinhole: { title: 'the pinhole camera: move the point', target: [0.3, 2.2, 1.2], dist: 9,
    sliders: [['X', 'to the side (m)', -1.5, 1.5, 0.05, 0.6], ['Y', 'up (m)', -1, 1, 0.05, 0.5], ['Z', 'depth (m)', 2, 6, 0.05, 4]],
    build: (v, C) => { const it = [], O = [0, 0, 1.3], f = 1.6, q = [[-0.64 * 2, f, 1.3 - 0.48 * 2], [0.64 * 2, f, 1.3 - 0.48 * 2], [0.64 * 2, f, 1.3 + 0.48 * 2], [-0.64 * 2, f, 1.3 + 0.48 * 2]], P = [v.X, v.Z, 1.3 + v.Y], hit = V3.mix(O, P, f / v.Z); groundGrid(it, C, 4);
      it.push({ t: 'poly', pts: q, fill: 'rgba(47,128,237,0.18)' }); quadEdges(it, q, C.blue, 1.8); it.push({ t: 'line', a: O, b: [0, 6.2, 1.3], col: C.soft, w: 1.2, dash: true }, { t: 'line', a: O, b: P, col: C.orange, w: 2.2 }, { t: 'line', a: P, b: [P[0], P[1], 0], col: C.faint, w: 1, dash: true });
      it.push({ t: 'line', a: [0, v.Z, 1.3], b: [v.X, v.Z, 1.3], col: C.green, w: 2 }, { t: 'line', a: [v.X, v.Z, 1.3], b: P, col: C.purple, w: 2 }, { t: 'pt', p: O, r: 7, col: C.ink }, { t: 'pt', p: P, r: 8, col: C.red }, { t: 'pt', p: hit, r: 5.5, col: C.red }, { t: 'pt', p: [0, f, 1.3], r: 4, col: C.green });
      it.push({ t: 'label', p: O, s: 'camera centre', col: C.ink, dx: -10, dy: 20 }, { t: 'label', p: P, s: 'the point', col: C.red, dy: -16 }, { t: 'label', p: q[2], s: 'picture plane', col: C.blue, dy: -12 }, { t: 'label', p: hit, s: 'its pixel', col: C.red, dx: 34, dy: 12 });
      const u = 320 + 800 * v.X / v.Z, w = 240 - 800 * v.Y / v.Z, inside = u >= 0 && u <= 640 && w >= 0 && w <= 480; return { items: it, text: 'pixel ( ' + u.toFixed(0) + ', ' + w.toFixed(0) + ' )' + (inside ? '' : '   outside the 640 x 480 picture'), ok: inside }; } },

  frames: { title: 'world frame and camera frame', target: [0.8, 1.6, 0.8], dist: 9.5,
    sliders: [['turn', 'turn the camera (degrees)', -60, 60, 1, -35], ['Cx', 'camera position, sideways (m)', -1, 3, 0.05, 2.2], ['Cy', 'camera position, forward (m)', -1, 2, 0.05, 0.4]],
    build: (v, C) => { const it = [], Cc = [v.Cx, v.Cy, 1.2], P = [0.3, 3.2, 1.5], t = v.turn * RAD, fw = [Math.sin(t), Math.cos(t), 0], rt = [Math.cos(t), -Math.sin(t), 0], dn = [0, 0, -1]; groundGrid(it, C, 4);
      [[[1.2, 0, 0], C.red, 'X'], [[0, 1.2, 0], C.green, 'Y'], [[0, 0, 1.2], C.blue, 'Z']].forEach(([d, c, n]) => { it.push({ t: 'line', a: [0, 0, 0], b: d, col: c, w: 3.5 }, { t: 'label', p: d, s: n, col: c, dy: -10 }); });
      [[rt, C.red, 'Xc'], [dn, C.green, 'Yc'], [fw, C.blue, 'Zc']].forEach(([d, c, n]) => { const e = V3.add(Cc, V3.mul(d, 0.8)); it.push({ t: 'line', a: Cc, b: e, col: c, w: 2.5 }, { t: 'label', p: e, s: n, col: c, dx: 10 }); });
      it.push({ t: 'line', a: [0, 0, 0], b: P, col: C.soft, w: 1.2, dash: true }, { t: 'line', a: [0, 0, 0], b: Cc, col: C.green, w: 1.4, dash: true }, { t: 'line', a: Cc, b: P, col: C.orange, w: 2 }, { t: 'pt', p: Cc, r: 7, col: C.ink }, { t: 'pt', p: P, r: 8, col: C.red });
      it.push({ t: 'label', p: [0, 0, 0], s: 'world frame', col: C.ink, dy: 22 }, { t: 'label', p: Cc, s: 'camera', col: C.ink, dx: -34, dy: 16 }, { t: 'label', p: P, s: 'the point', col: C.red, dy: -16 });
      const d = V3.sub(P, Cc), xc = V3.dot(d, rt), yc = V3.dot(d, dn), zc = V3.dot(d, fw); return { items: it, text: 'seen from the camera: Xc = ( ' + xc.toFixed(2) + ', ' + yc.toFixed(2) + ', ' + zc.toFixed(2) + ' )' + (zc > 0.05 ? '   pixel u = ' + (320 + 800 * xc / zc).toFixed(0) : '   behind the camera'), ok: zc > 0.05 }; } },

  sphere: { title: 'the sphere model', target: [0, 0.6, 1.4], dist: 9,
    sliders: [['xi', 'xi: second viewpoint pushed back', 0, 2, 0.05, 1], ['a', 'direction of the point (degrees)', 0, 150, 1, 50]],
    build: (v, C) => { const it = [], O = [0, 0, 1.5], a = v.a * RAD, d = [Math.sin(a), Math.cos(a), 0], S = V3.add(O, d), far = V3.add(O, V3.mul(d, 2.8)), C2 = [0, -v.xi, 1.5], py = C2[1] + 1.6, den = d[1] + v.xi; groundGrid(it, C, 4);
      circle3(it, O, 1, 'z', C.blue, 1.6); circle3(it, O, 1, 'y', C.blue, 1); circle3(it, O, 1, 'x', C.blue, 1);
      const q = [[-2.6, py, 0.5], [2.6, py, 0.5], [2.6, py, 2.5], [-2.6, py, 2.5]]; it.push({ t: 'poly', pts: q, fill: 'rgba(18,147,107,0.14)' }); quadEdges(it, q, C.green, 1.4);
      it.push({ t: 'line', a: O, b: far, col: C.orange, w: 2 }, { t: 'line', a: O, b: C2, col: C.soft, w: 1.4, dash: true }, { t: 'pt', p: O, r: 5, col: C.ink }, { t: 'pt', p: S, r: 6, col: C.orange }, { t: 'pt', p: far, r: 8, col: C.orange }, { t: 'pt', p: C2, r: 6.5, col: C.red });
      let text = 'this direction cannot be seen with this xi', ok = false; if (den > 0.03) { const hit = V3.add(C2, V3.mul(V3.sub(S, C2), 1.6 / (S[1] - C2[1]))); it.push({ t: 'line', a: C2, b: hit, col: C.red, w: 1.8 }); if (Math.abs(hit[0]) < 2.6) it.push({ t: 'pt', p: hit, r: 6, col: C.red }, { t: 'label', p: hit, s: 'its pixel', col: C.red, dy: -14 }); text = 'x = X / ( Z + xi ) = ' + (d[0] / den).toFixed(3); ok = true; }
      it.push({ t: 'label', p: far, s: 'the point', col: C.orange, dy: -16 }, { t: 'label', p: S, s: 'on the ball', col: C.orange, dx: 36, dy: 14 }, { t: 'label', p: C2, s: 'second viewpoint', col: C.red, dy: 20 }, { t: 'label', p: q[3], s: 'picture plane', col: C.green, dy: -12 }); return { items: it, text, ok }; } },

  lens: { title: 'the cone of light through the aperture', target: [0, 1.0, 1.2], dist: 9,
    sliders: [['N', 'f-number', 1.4, 16, 0.1, 2], ['shift', 'sensor moved off the sharp place', -0.8, 0.8, 0.02, 0]],
    build: (v, C) => { const it = [], L = [0, 2, 1.3], src = [0, -2.4, 1.3], Fp = [0, 3.6, 1.3], r = 0.9 * 1.4 / v.N, sy = 3.6 + v.shift, n = 16; groundGrid(it, C, 4);
      circle3(it, L, 0.95, 'y', C.blue, 1.8); circle3(it, L, r, 'y', C.ink, 3); const q = [[-0.9, sy, 0.6], [0.9, sy, 0.6], [0.9, sy, 2.0], [-0.9, sy, 2.0]]; it.push({ t: 'poly', pts: q, fill: 'rgba(60,60,70,0.30)' }); quadEdges(it, q, C.ink, 1.6);
      for (let k = 0; k < n; k++) { const a = k / n * 6.2832, rim = [L[0] + r * Math.cos(a), L[1], L[2] + r * Math.sin(a)], end = V3.add(rim, V3.mul(V3.sub(Fp, rim), (sy - L[1]) / (Fp[1] - L[1]))); it.push({ t: 'line', a: src, b: rim, col: 'rgba(232,150,12,0.75)', w: 1 }, { t: 'line', a: rim, b: end, col: 'rgba(232,150,12,0.75)', w: 1 }); }
      const disc = r * Math.abs(v.shift) / 1.6; if (disc > 0.01) circle3(it, [0, sy, 1.3], disc, 'y', C.red, 3); else it.push({ t: 'pt', p: [0, sy, 1.3], r: 5, col: C.red });
      it.push({ t: 'pt', p: src, r: 7, col: C.orange }, { t: 'label', p: src, s: 'a point of the scene', col: C.orange, dy: -16 }, { t: 'label', p: [0, 2, 2.25], s: 'lens', col: C.blue, dy: -12 }, { t: 'label', p: [0, 2, 1.3 - r], s: 'aperture', col: C.ink, dy: 18 }, { t: 'label', p: q[2], s: 'sensor', col: C.soft, dx: 26, dy: -8 });
      return { items: it, text: 'f/' + v.N.toFixed(1) + (disc > 0.01 ? ':  the point lands as a disc (red ring)' : ':  the point lands as a point: in focus'), ok: disc <= 0.01 }; } },

  cloud: { title: 'a point cloud of a chair: it is only dots', target: [0, 0, 0.45], dist: 5.2, sliders: [['box', 'thin out: size of the boxes (cm)', 0, 12, 1, 0]],
    make: () => { const r = rng(3), P = [], slab = (x0, x1, y0, y1, z0, z1, m) => { for (let i = 0; i < m; i++) P.push([x0 + (x1 - x0) * r() - 0.225, y0 + (y1 - y0) * r() - 0.225, z0 + (z1 - z0) * r()]); };
      slab(0, 0.45, 0, 0.45, 0.43, 0.47, 520); slab(0, 0.45, 0.42, 0.46, 0.47, 0.95, 520); for (const [x, y] of [[0, 0], [0.41, 0], [0, 0.41], [0.41, 0.41]]) slab(x, x + 0.04, y, y + 0.04, 0, 0.43, 110); return P; },
    build: (v, C, cache) => { const it = []; if (!cache.pts) cache.pts = SCENES.cloud.make(); let P = cache.pts;
      if (v.box > 0) { const s = v.box / 100, m = new Map(); for (const p of P) { const k = Math.floor(p[0] / s) + ',' + Math.floor(p[1] / s) + ',' + Math.floor(p[2] / s), e = m.get(k); if (e) { e[0] += p[0]; e[1] += p[1]; e[2] += p[2]; e[3]++; } else m.set(k, [p[0], p[1], p[2], 1]); } P = [...m.values()].map(e => [e[0] / e[3], e[1] / e[3], e[2] / e[3]]); }
      for (let k = -4; k <= 4; k++) { it.push({ t: 'line', a: [k * 0.25, -1, 0], b: [k * 0.25, 1, 0], col: C.faint, w: 0.6 }, { t: 'line', a: [-1, k * 0.25, 0], b: [1, k * 0.25, 0], col: C.faint, w: 0.6 }); }
      for (const p of P) it.push({ t: 'pt', p, r: v.box > 0 ? 3.4 : 2.2, col: C.blue, shade: true }); return { items: it, text: P.length + ' dots' + (v.box > 0 ? ' after thinning out with boxes of ' + v.box.toFixed(0) + ' cm (from ' + cache.pts.length + ')' : '') }; } },
};

function view3d(el, name) {
  const sc = SCENES[name]; if (!sc) { make('div', el, { textContent: 'view3d: unknown scene "' + name + '". Use ' + Object.keys(SCENES).join(', ') + '.' }); return; }
  const ui = frame(el, '16 / 10'), v = {}, cache = {}, view = { az: 0.5, el: 0.32 }; ui.out.style.height = '3.4em'; ui.canvas.style.borderRadius = '12px';
  sc.sliders.forEach(([k, text, min, max, step, val]) => { v[k] = val; const inp = slider(ui.controls, text, min, max, step, val, x => x.toFixed(step < 1 ? 2 : 0), () => { v[k] = +inp.value; draw(); }); });
  const hint = make('span', ui.controls, { textContent: 'drag the drawing to turn it' }); hint.style.cssText = 'color:var(--text-muted);font-size:14px;';
  button(ui.controls, 'Front view', () => { view.az = 0.5; view.el = 0.32; draw(); }); dragToTurn(ui.canvas, view, () => draw());
  function draw() { const b = begin(ui.canvas); if (!b) return; const C = palette(); C.purple = document.body.classList.contains('theme-dark') ? '#c79bff' : '#8a4fd3';
    const res = sc.build(v, C, cache); drawScene(b[0], b[1], b[2], res.items, view, sc, C, sc.title, null); ui.out.textContent = res.text || ''; ui.out.style.color = res.ok === false ? C.red : ''; }
  watch(ui.canvas, draw);
}

/* ---- formulas inside a 3D scene ------------------------------------------------------------------------------------------
   Code block:  playground / formula3d <name>.  Click a term: its part of the scene glows. Drag the scene to turn it. */
const FORMULAS3D = {
  pinhole: { left: 'u', ratio: '16 / 10', target: [0.3, 2.3, 1.2], dist: 9.5, parts: [{ t: 'fx' }, ' x ', { frac: [[{ t: 'X' }], [{ t: 'Z' }]] }, ' + ', { t: 'cx' }],
    terms: [
      { key: 'fx', min: 400, max: 1400, step: 10, value: 800, unit: 'pixels: focal length', fmt: x => x.toFixed(0), meaning: 'the focal length: how far the picture plane stands from the camera centre. Slide it and the whole plane moves along the axis. Further away means a bigger picture of the same thing.' },
      { key: 'X', min: -1.5, max: 1.5, step: 0.05, value: 0.7, unit: 'm to the side', fmt: x => (x < 0 ? '(' + x.toFixed(2) + ')' : x.toFixed(2)), meaning: 'how far the point is to the side of the axis. It is the glowing line from the axis to the point.' },
      { key: 'Z', min: 2, max: 6, step: 0.05, value: 4, unit: 'm deep', fmt: x => x.toFixed(2), meaning: 'the depth: how far the point is along the axis. It is the glowing line on the axis. It divides: push the point away and its pixel slides towards the middle.' },
      { key: 'cx', min: 200, max: 440, step: 2, value: 320, unit: 'pixels: where the axis hits the sensor', fmt: x => x.toFixed(0), meaning: 'the pixel column where the axis hits the sensor. Slide it and the sensor shifts sideways on the plane. The ray does not move, but the pixel number of the red dot changes, because pixels are counted from the edge of the sensor.' }],
    result: v => { const u = v.fx * v.X / v.Z + v.cx; return { text: u.toFixed(0) + (u < 0 || u > 640 ? '   the point lands outside the sensor (0 to 640)' : '   pixels from the left edge of the sensor'), ok: u >= 0 && u <= 640 }; },
    scene: (v, C, cc) => { const it = [], O = [0, 0, 1.3], df = 1.6 * v.fx / 800, k = df / v.fx, P = [v.X, v.Z, 1.3 + 0.45], hit = V3.mix(O, P, df / v.Z), x0 = (0 - v.cx) * k, x1 = (640 - v.cx) * k, hh = 240 * k, q = [[x0, df, 1.3 - hh], [x1, df, 1.3 - hh], [x1, df, 1.3 + hh], [x0, df, 1.3 + hh]]; groundGrid(it, C, 4);
      it.push({ t: 'poly', pts: q, fill: tint(cc.cx, 0.16) }); for (let n = 0; n < 4; n++) it.push({ t: 'line', a: q[n], b: q[(n + 1) % 4], col: cc.cx, w: 1.8, key: 'cx' });
      it.push({ t: 'line', a: O, b: [0, 6.3, 1.3], col: C.soft, w: 1.2, dash: true }, { t: 'line', a: O, b: P, col: C.ink, w: 1.8 }, { t: 'line', a: P, b: [P[0], P[1], 0], col: C.faint, w: 1, dash: true });
      it.push({ t: 'line', a: [0, 0, 0.5], b: [0, df, 0.5], col: cc.fx, w: 3, key: 'fx' }, { t: 'line', a: [0, v.Z, 1.3], b: [v.X, v.Z, 1.3], col: cc.X, w: 3, key: 'X' }, { t: 'line', a: O, b: [0, v.Z, 1.3], col: cc.Z, w: 3, key: 'Z' });
      it.push({ t: 'pt', p: O, r: 7, col: C.ink }, { t: 'pt', p: P, r: 8, col: C.ink }, { t: 'pt', p: hit, r: 6, col: C.red }, { t: 'pt', p: [0, df, 1.3], r: 5, col: cc.cx, key: 'cx' });
      it.push({ t: 'label', p: O, s: 'camera centre', col: C.ink, dx: -10, dy: 22 }, { t: 'label', p: P, s: 'the point', col: C.ink, dy: -16 }, { t: 'label', p: hit, s: 'u', col: C.red, dx: 14, dy: -12 }, { t: 'label', p: [0, df / 2, 0.5], s: 'fx', col: cc.fx, dy: 18, key: 'fx' }, { t: 'label', p: [v.X / 2, v.Z, 1.3], s: 'X', col: cc.X, dy: -14, key: 'X' }, { t: 'label', p: [0, v.Z / 2, 1.3], s: 'Z', col: cc.Z, dx: -14, dy: -10, key: 'Z' }, { t: 'label', p: q[3], s: 'pixel 0', col: cc.cx, dy: -12, key: 'cx' }, { t: 'label', p: [0, df, 1.3], s: 'cx', col: cc.cx, dx: 16, dy: 14, key: 'cx' }); return it; } },

  depth: { left: 'Z', ratio: '16 / 10', target: [0, 2.6, 1.0], dist: 10.5, parts: [{ frac: [[{ t: 'f' }, ' x ', { t: 'b' }], [{ t: 'd' }]] }],
    terms: [
      { key: 'f', min: 400, max: 1400, step: 10, value: 800, unit: 'pixels: focal length', fmt: x => x.toFixed(0), meaning: 'the focal length of both cameras. The picture planes move with it. A longer lens magnifies the shift, so the same shift then belongs to a point further away.' },
      { key: 'b', min: 0.2, max: 2.4, step: 0.02, value: 1.2, unit: 'm: step between the two cameras', fmt: x => x.toFixed(2), meaning: 'the baseline: the glowing line between the two camera centres. A bigger step makes every shift bigger, so depth is easier to measure.' },
      { key: 'd', min: 150, max: 700, step: 2, value: 300, unit: 'pixels: shift between the two pictures', fmt: x => x.toFixed(0), meaning: 'the shift: how far the point sits from the middle in picture 1, plus how far in picture 2. The two glowing pieces together are d. It divides: a small shift means a far point.' }],
    result: v => ({ text: (v.f * v.b / v.d).toFixed(2) + ' m   the depth where the two rays cross' }),
    scene: (v, C, cc) => { const it = [], Z = v.f * v.b / v.d, df = 1.2 * v.f / 800, cams = [[-v.b / 2, 0, 1.2], [v.b / 2, 0, 1.2]], P = [0, Z, 1.2]; groundGrid(it, C, 5);
      it.push({ t: 'line', a: cams[0], b: cams[1], col: cc.b, w: 3.5, key: 'b' }, { t: 'label', p: [0, 0, 1.2], s: 'b', col: cc.b, dy: 20, key: 'b' });
      cams.forEach((O, n) => { const hit = V3.mix(O, P, df / Z), pc = [O[0], df, 1.2], q = [[O[0] - 0.75, df, 0.7], [O[0] + 0.75, df, 0.7], [O[0] + 0.75, df, 1.7], [O[0] - 0.75, df, 1.7]], colr = n ? C.orange : C.blue;
        it.push({ t: 'poly', pts: q, fill: tint(colr, 0.14) }); for (let m = 0; m < 4; m++) it.push({ t: 'line', a: q[m], b: q[(m + 1) % 4], col: colr, w: 1.5 });
        it.push({ t: 'line', a: O, b: [O[0], Math.max(Z, df) + 0.6, 1.2], col: C.soft, w: 1, dash: true }, { t: 'line', a: O, b: P, col: colr, w: 1.8 }, { t: 'line', a: [O[0], 0, 0.55], b: [O[0], df, 0.55], col: cc.f, w: 3, key: 'f' }, { t: 'line', a: pc, b: hit, col: cc.d, w: 4, key: 'd' });
        it.push({ t: 'pt', p: O, r: 7, col: colr }, { t: 'pt', p: hit, r: 5, col: C.red }, { t: 'label', p: O, s: 'camera ' + (n + 1), col: colr, dx: n ? 44 : -44, dy: 6 }); });
      it.push({ t: 'line', a: [0, 0, 0.02], b: [0, Z, 0.02], col: C.green, w: 2.5 }, { t: 'label', p: [0, Z / 2, 0.02], s: 'Z', col: C.green, dx: 14 }, { t: 'pt', p: P, r: 8, col: C.ink }, { t: 'label', p: P, s: 'the point', col: C.ink, dy: -16 }, { t: 'label', p: [-v.b / 2, df / 2, 0.55], s: 'f', col: cc.f, dx: -14, key: 'f' }); return it; } },
};

/* ---- revision table: every note of every set, with its review state ---------------------------------------------------- */
function reviewTable(plugin, el) {
  const box = make('div', el);
  function show() { box.textContent = ''; const C = palette(), files = plugin.app.vault.getMarkdownFiles().filter(f => f.path.indexOf('/') > 0 && f.path.indexOf('Test/') !== 0 && f.path.indexOf('media/') !== 0).sort((a, b) => a.path < b.path ? -1 : 1), sets = {};
    files.forEach(f => { const k = f.path.split('/')[0]; (sets[k] = sets[k] || []).push(f); });
    const state = f => { const r = plugin.data.reviews[f.path]; if (!r) return { rank: 2, text: 'not started', col: C.soft, r: null }; const n = daysUntil(r.due); return n <= 0 ? { rank: 0, text: n === 0 ? 'revise today' : 'overdue by ' + (-n) + (n === -1 ? ' day' : ' days'), col: C.red, r } : { rank: 3, text: 'fine until ' + nice(r.due), col: C.green, r }; };
    const open = f => e => { e.preventDefault(); plugin.app.workspace.openLinkText(f.path, '', false); };
    const table = (parent, rows, withSet) => { const t = make('table', parent); t.style.cssText = 'width:100%;border-collapse:collapse;margin:6px 0 14px;'; const hr = make('tr', make('thead', t));
      (withSet ? ['Set', 'Note', 'State', 'Last read', 'Round'] : ['Note', 'State', 'Last read', 'Round']).forEach(h => { const th = make('th', hr, { textContent: h }); th.style.cssText = 'text-align:left;font-weight:normal;color:var(--text-muted);border-bottom:1px solid var(--background-modifier-border);padding:4px 8px;'; });
      const tb = make('tbody', t); rows.forEach(f => { const st = state(f), tr = make('tr', tb), cell = txt0 => { const td = make('td', tr); td.style.cssText = 'padding:4px 8px;border-bottom:1px solid var(--background-modifier-border);vertical-align:top;'; if (txt0 !== undefined) td.textContent = txt0; return td; };
        if (withSet) cell(f.path.split('/')[0]); const a = make('a', cell(), { textContent: f.basename }); a.className = 'internal-link'; a.style.cursor = 'pointer'; a.addEventListener('click', open(f));
        cell(st.text).style.color = st.col; cell(st.r ? nice(st.r.last) : ''); cell(st.r ? (st.r.step + 1) + ' of ' + GAPS.length : ''); }); };
    const due = files.filter(f => state(f).rank === 0).sort((a, b) => plugin.data.reviews[a.path].due < plugin.data.reviews[b.path].due ? -1 : 1);
    const h1 = make('div', box, { textContent: 'Revise now (' + due.length + ')' }); h1.style.cssText = 'font-size:23px;color:' + C.red + ';margin:6px 0;';
    if (due.length) table(box, due, true); else make('div', box, { textContent: 'Nothing is due. Notes you have not started are listed below, set by set.' }).style.cssText = 'color:var(--text-muted);margin-bottom:12px;';
    const h2 = make('div', box, { textContent: 'All sets' }); h2.style.cssText = 'font-size:23px;color:' + C.orange + ';margin:10px 0 6px;';
    const sum = make('table', box); sum.style.cssText = 'width:100%;border-collapse:collapse;margin:6px 0 14px;'; const sh = make('tr', make('thead', sum)); ['Set', 'Notes', 'Not started', 'Due now', 'Fine'].forEach(h => { const th = make('th', sh, { textContent: h }); th.style.cssText = 'text-align:left;font-weight:normal;color:var(--text-muted);border-bottom:1px solid var(--background-modifier-border);padding:4px 8px;'; });
    const sb = make('tbody', sum); Object.keys(sets).forEach(k => { const fs = sets[k], c = [0, 0, 0, 0]; fs.forEach(f => c[state(f).rank]++); const tr = make('tr', sb); [k, fs.length, c[2], c[0], c[3]].forEach((x, i) => { const td = make('td', tr, { textContent: '' + x }); td.style.cssText = 'padding:4px 8px;border-bottom:1px solid var(--background-modifier-border);' + (i === 3 && x ? 'color:' + C.red + ';' : i === 4 && x ? 'color:' + C.green + ';' : ''); }); });
    Object.keys(sets).forEach(k => { const d = make('details', box), su = make('summary', d, { textContent: k + '  (' + sets[k].length + ' notes)' }); su.style.cssText = 'cursor:pointer;margin:6px 0;color:' + C.blue + ';'; table(d, sets[k], false); });
    button(box, 'Refresh', show).style.marginTop = '8px'; }
  show();
}

/* ---- spaced review ----------------------------------------------------------------------------------------------------
   A note with a "review" block shows when to read it again. Two buttons move the date: remembered -> longer gap,
   had to look -> back to tomorrow. Dates are kept in this plug-in's own data file (data.json next to this file). */
const GAPS = [1, 3, 7, 21, 60];
const dayStr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayStr(d); };
const daysUntil = s => Math.round((new Date(s + 'T00:00:00') - new Date(dayStr(new Date()) + 'T00:00:00')) / 86400000);
const nice = s => new Date(s + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
function reviewBlock(plugin, el, path) {
  const box = make('div', el); box.style.cssText = 'border:1px solid var(--background-modifier-border);border-radius:6px;padding:10px 14px;margin:8px 0;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;';
  const status = make('span', box); status.style.flex = '1 1 260px'; const row = make('span', box); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
  const set = async step => { plugin.data.reviews[path] = { step, due: addDays(GAPS[Math.min(step, GAPS.length - 1)]), last: dayStr(new Date()) }; await plugin.saveData(plugin.data); show(); };
  button(row, 'I remembered it', () => { const r = plugin.data.reviews[path]; set(r ? Math.min(r.step + 1, GAPS.length - 1) : 0); }).classList.add('mod-cta');
  button(row, 'I had to look', () => set(0));
  function show() { const r = plugin.data.reviews[path], C = palette();
    if (!r) { status.textContent = 'Review: not started. Read the note, close it, say the main points aloud, then press a button.'; status.style.color = ''; return; }
    const n = daysUntil(r.due); status.textContent = n <= 0 ? 'Review: due ' + (n === 0 ? 'today' : 'since ' + nice(r.due)) + '.' : 'Review: next on ' + nice(r.due) + ' (in ' + n + (n === 1 ? ' day' : ' days') + '). Round ' + (r.step + 1) + ' of ' + GAPS.length + '.';
    status.style.color = n <= 0 ? C.red : C.green; }
  show();
}
function reviewList(plugin, el) {
  const box = make('div', el);
  function show() { box.textContent = ''; const C = palette(), all = Object.entries(plugin.data.reviews).filter(([p]) => plugin.app.vault.getAbstractFileByPath(p)).sort((a, b) => a[1].due < b[1].due ? -1 : 1);
    const due = all.filter(([, r]) => daysUntil(r.due) <= 0), later = all.filter(([, r]) => daysUntil(r.due) > 0);
    const section = (title, list, colr) => { const h = make('div', box, { textContent: title + ' (' + list.length + ')' }); h.style.cssText = 'margin:10px 0 4px;color:' + colr + ';';
      if (!list.length) { make('div', box, { textContent: 'nothing' }).style.color = 'var(--text-muted)'; return; }
      const ul = make('ul', box); list.forEach(([p, r]) => { const li = make('li', ul), a = make('a', li, { textContent: p.replace(/\.md$/, '').split('/').pop() }); a.className = 'internal-link'; a.style.cursor = 'pointer';
        a.addEventListener('click', e => { e.preventDefault(); plugin.app.workspace.openLinkText(p, '', false); });
        const n = daysUntil(r.due); make('span', li, { textContent: '   ' + (n <= 0 ? (n === 0 ? 'today' : 'since ' + nice(r.due)) : nice(r.due) + ', in ' + n + (n === 1 ? ' day' : ' days')) }).style.color = 'var(--text-muted)'; }); };
    section('Due now', due, C.red); section('Coming up', later, C.green);
    if (!all.length) make('div', box, { textContent: 'No note is being reviewed yet. A note joins this list the first time you press a review button in it.' }).style.cssText = 'margin-top:10px;color:var(--text-muted);';
    button(box, 'Refresh', show).style.marginTop = '10px'; }
  show();
}

module.exports = class GeometryPlayground extends Plugin {
  async onload() {
    this.data = Object.assign({ reviews: {} }, await this.loadData());
    this.registerMarkdownCodeBlockProcessor('playground', (source, el) => {
      const words = source.trim().split(/\s+/), word = words[0];
      try {
        if (word === 'distortion') distortion(el); else if (word === 'triangulation') triangulation(el); else if (word === 'icp') icp(el, this);
        else if (word === 'undistort') undistort(el);
        else if (word === 'pivot') pivot(el);
        else if (word === 'view3d') view3d(el, words[1]);
        else if (word === 'formula' && FORMULAS[words[1]]) formulaWidget(el, FORMULAS[words[1]]);
        else if (word === 'formula3d' && FORMULAS3D[words[1]]) formulaWidget(el, FORMULAS3D[words[1]], true);
        else make('div', el, { textContent: 'playground: unknown "' + source.trim() + '". Use distortion, triangulation, icp, undistort, pivot, view3d <scene>, formula3d pinhole | depth, or formula ' + Object.keys(FORMULAS).join(' | ') + '.' });
      } catch (e) { make('div', el, { textContent: 'playground error: ' + e.message }); }
    });
    this.registerMarkdownCodeBlockProcessor('review', (source, el, ctx) => { try { reviewBlock(this, el, ctx.sourcePath); } catch (e) { make('div', el, { textContent: 'review error: ' + e.message }); } });
    this.registerMarkdownCodeBlockProcessor('review-table', (source, el) => { try { reviewTable(this, el); } catch (e) { make('div', el, { textContent: 'review error: ' + e.message }); } });
    this.registerMarkdownCodeBlockProcessor('review-list', (source, el) => { try { reviewList(this, el); } catch (e) { make('div', el, { textContent: 'review error: ' + e.message }); } });
  }
};
