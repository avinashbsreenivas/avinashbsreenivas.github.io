// Homepage hero: scattered dots settle into monthly orders, coloured by brand.
{
const cv = document.getElementById('dots'), g = cv.getContext('2d'), COL = ['#ff6a4d', '#ffb3c7', '#fff3ea'];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, hero = cv.parentElement;
let P = [], W, H, size = 3, full = 3, start = 0, mouse = null, raf = 0, seen = false, idle, shape = '', touched = false;

const perEl = document.getElementById('per');   // kept, because the caption is swapped while a shape shows
const setup = () => {
  const d = Math.min(devicePixelRatio || 1, 2), old = P;
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  const phone = W < 700, rows = DATA.orders.slice(phone ? 17 : 0), cw = W / rows.length, across = phone ? 3 : 4, pitch = cw / (across + .7);
  const most = Math.max(...rows.map(o => o[0] + o[1] + o[2])), base = H - (phone ? 84 : 58);
  const per = [15, 20, 25, 30, 40, 50, 60, 80].find(n => most / n / across * pitch < H * (phone ? .22 : H < 760 ? .34 : .46)) || 100;
  perEl.textContent = per;
  P = []; size = full = pitch * .36;
  rows.forEach((o, m) => { let k = 0; o.forEach((n, c) => { for (let i = 0; i < Math.round(n / per); i++, k++) {
    const p = old[P.length];
    P.push({hx: m * cw + cw * .13 + (k % across + .5) * pitch, hy: base - (Math.floor(k / across) + .5) * pitch, hc: c, vx: 0, vy: 0,
      x: p ? p.x : Math.random() * W, y: p ? p.y : Math.random() * H, wait: 300 + m * 28 + Math.random() * 700, a: Math.random() * 6.28});
  } }); });
  P.home = full; aim();
};

// The four headline words: the dots gather into each one's shape. 0 coral, 1 pink, 2 cream, -1 cuts out.
const SHAPES = {
  lipstick: [[2, 'M14.500 27h19v19h-19z'], [1, 'M17 19h14v6.500H17z'], [0, 'M18.500 17.500V9L29.500 2v15.500z']],
  burgers: [[2, 'M6 20C6 11 14 5 24 5s18 6 18 15z'], [1, 'M4 22h40v4l-5 3-5-3-5 3-5-3-5 3-5-3-5 3-5-3z'], [0, 'M6 30h36v6H6z'], [2, 'M7 38h34a6 6 0 0 1-6 5H13a6 6 0 0 1-6-5z']],
  cars: [[0, 'M2 36V26l8-3 7-11h15l8 11 6 3v10z'], [1, 'M14 22.500l5-7.500h4.500v7.500zM25.500 15h5l5.500 7.500H25.500z'], [-1, 'M7 36a6.500 6.500 0 1 0 13 0a6.500 6.500 0 1 0-13 0zM28 36a6.500 6.500 0 1 0 13 0a6.500 6.500 0 1 0-13 0z'], [2, 'M8.700 36a4.800 4.800 0 1 0 9.600 0a4.800 4.800 0 1 0-9.600 0zM29.700 36a4.800 4.800 0 1 0 9.600 0a4.800 4.800 0 1 0-9.600 0z']],
  hashtags: [[2, 'M16 5h5.500l-5 38H11zM31.500 5H37l-5 38h-5.500z'], [0, 'M7 14h36v5.500H7zM5 28.500h36V34H5z']],
};
const Q = 288, made = {};
const points = name => {   // spread exactly as many points as there are dots over the drawing
  const key = name + P.length; if (made[key]) return made[key];
  const c = document.createElement('canvas'); c.width = c.height = Q;
  const x = c.getContext('2d', {willReadFrequently: true}); x.scale(Q / 48, Q / 48);
  for (const [k, d] of SHAPES[name]) { x.globalCompositeOperation = k < 0 ? 'destination-out' : 'source-over'; x.fillStyle = ['#f00', '#0f0', '#00f'][Math.max(k, 0)]; x.fill(new Path2D(d)); }
  const px = x.getImageData(0, 0, Q, Q).data, at = (u, v) => { const i = (Math.round(v) * Q + Math.round(u)) * 4; return px[i + 3] < 128 ? -1 : px[i] > 128 ? 0 : px[i + 1] > 128 ? 1 : 2; };
  let area = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 127) area++;
  let step = Math.sqrt(area / P.length) * .96, out;
  do { step *= 1.01; out = []; for (let v = step / 2; v < Q - 1; v += step) for (let u = step / 2; u < Q - 1; u += step) { const k = at(u, v); if (k >= 0) out.push([u / Q, v / Q, k]); } } while (out.length > P.length);
  for (let i = 0, n = out.length; out.length < P.length; i += 7) out.push(out[i % n]);
  return made[key] = {step: step / Q, list: out.sort((a, b) => a[0] - b[0])};
};
const aim = () => {
  if (!shape || !P.length) { P.forEach(p => { p.tx = p.hx; p.ty = p.hy; p.c = p.hc; }); full = P.home || full; return; }
  const phone = W < 700, box = phone ? Math.min(W * .5, 170) : Math.min(W * .36, H * .72), cx = phone ? W / 2 : W * .77, cy = phone ? H - 84 - box / 2 + 6 : H * .47;
  const s = points(shape); full = s.step * box * .41;
  [...P].sort((a, b) => a.hx - b.hx).forEach((p, i) => { const [u, v, k] = s.list[i]; p.tx = cx + (u - .5) * box; p.ty = cy + (v - .5) * box; p.c = k; });
};
const frame = t => {
  if (!start) start = t;
  const age = t - start; let moving = false; size += (full - size) * (still ? 1 : .12); if (Math.abs(full - size) > .02) moving = true; g.clearRect(0, 0, W, H);
  for (const p of P) {
    if (still) { p.x = p.tx; p.y = p.ty; continue; }
    if (age < p.wait && !shape) { p.x += Math.cos(p.a) * .35; p.y += Math.sin(p.a) * .35; moving = true; continue; }
    let ax = (p.tx - p.x) * .022, ay = (p.ty - p.y) * .022;
    if (mouse) { const dx = p.x - mouse.x, dy = p.y - mouse.y, q = dx * dx + dy * dy; if (q < 9000) { const f = (1 - q / 9000) * 3.2 / Math.sqrt(q + 1); ax += dx * f; ay += dy * f; } }
    p.vx = (p.vx + ax) * .84; p.vy = (p.vy + ay) * .84; p.x += p.vx; p.y += p.vy;
    if (Math.abs(p.vx) + Math.abs(p.vy) > .02 || Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > .5) moving = true;
  }
  COL.forEach((col, c) => { g.fillStyle = col; g.beginPath(); for (const p of P) if (p.c === c) { g.moveTo(p.x + size, p.y); g.arc(p.x, p.y, size, 0, 6.283); } g.fill(); });
  raf = seen && (moving || mouse) ? requestAnimationFrame(frame) : 0;
};
const wake = () => { if (!raf && seen) raf = requestAnimationFrame(frame); };
hero.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || still) return;
  const r = cv.getBoundingClientRect(); mouse = {x: e.clientX - r.left, y: e.clientY - r.top}; wake();
  clearTimeout(idle); idle = setTimeout(() => { mouse = null; wake(); }, 900);
});
hero.addEventListener('pointerleave', () => { mouse = null; wake(); });
new ResizeObserver(() => { setup(); wake(); }).observe(cv);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(cv);

// Point at a word and the dots draw it. On touch screens the first tap draws it and the second follows the link.
const key = document.getElementById('key'), normal = [...key.childNodes], WORK = {lipstick: 'L’Oréal', burgers: 'McDonald’s', cars: 'General Motors', hashtags: 'Al-Futtaim and Emirates Growth Fund'};
const words = [...document.querySelectorAll('.hw')];
let kind = 'mouse', back;
const gather = (name, verb) => {
  clearTimeout(back); if (shape === name) return; shape = name; aim(); wake();
  words.forEach(w => w.classList.toggle('on', w.dataset.shape === name));
  name ? key.replaceChildren(`${name[0].toUpperCase() + name.slice(1)}: my work for ${WORK[name]}.${verb ? ' ' + verb + ' to see it.' : ''}`) : key.replaceChildren(...normal);
};
const settle = ms => { clearTimeout(back); back = setTimeout(() => gather(''), ms); };
addEventListener('pointerdown', e => { kind = e.pointerType; touched = true; if (kind === 'touch' && !e.target.closest('.hw')) settle(0); }, {passive: true});
addEventListener('scroll', () => { touched = true; }, {passive: true, once: true});
words.forEach(w => {
  const name = w.dataset.shape;
  w.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { touched = true; gather(name, 'Click'); } });
  w.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') settle(250); });
  w.addEventListener('focus', () => { if (w.matches(':focus-visible')) { touched = true; gather(name, 'Press Enter'); } });
  w.addEventListener('blur', () => settle(100));
  w.addEventListener('click', e => { if (kind === 'touch' && e.detail && shape !== name) { e.preventDefault(); gather(name, 'Tap again'); } });
});
// If someone just waits at the top, show once what the words can do.
if (!still) setTimeout(() => { if (!touched && scrollY < 40 && seen) { gather('lipstick', ''); settle(2600); } }, 7000);
}
