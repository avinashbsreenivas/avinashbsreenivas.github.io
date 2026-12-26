// Small movements that each do a job. All are skipped for visitors who turn motion off.
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const all = s => [...document.querySelectorAll(s)];
const watch = (els, fn, rootMargin = '0px', threshold = 0) => {
  const io = new IntersectionObserver(list => list.forEach(e => fn(e.target, e.isIntersecting, io)), {rootMargin, threshold});
  els.filter(Boolean).forEach(el => io.observe(el));
};

// Menu: show where you are, and bring the CV button forward once the opening has passed.
const links = all('nav a[href^="#"]');
watch(links.map(a => document.querySelector(a.hash)), (el, on) => {
  links.forEach(a => { if (a.hash === '#' + el.id) on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}, '-45% 0px -54%');
watch(all('.hero'), (el, on) => document.querySelector('.top').classList.toggle('past', !on), '-90px 0px 0px');

// Timeline: one bubble explains the part you point at, tap or tab to. Pointing at the old wait brings it back for a moment.
const line = document.querySelector('.wait');
if (line) {
  const bub = line.querySelector('.bub'), tip = bub.parentNode, home = line.querySelector('.stop.now');
  const show = el => {
    if (el !== home && line.classList.contains('before')) return;
    bub.firstChild.textContent = el.dataset.t; bub.lastChild.textContent = el.dataset.x;
    line.classList.toggle('back', el.matches('.gap,.then'));
    if (el === home) { bub.style.left = ''; bub.style.removeProperty('--p'); return; }
    const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), w = bub.offsetWidth;
    const mid = (el.matches('.then') ? r.right - 16 : r.left + r.width / 2) - t.left;
    const left = Math.max(0, Math.min(t.width - w, mid - w / 2));
    bub.style.left = left + 'px'; bub.style.setProperty('--p', Math.min(w - 16, mid - left) + 'px');
  };
  line.querySelectorAll('.stop').forEach(el => ['pointerenter', 'focus', 'click'].forEach(k => el.addEventListener(k, () => show(el))));
  line.querySelector('.months').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(home); });
  line.addEventListener('focusout', e => { if (!line.contains(e.relatedTarget)) show(home); });
}

// Puzzle: pick the market with the email problem.
const spot = document.querySelector('.spot');
if (spot) {
  const say = document.getElementById('say'), rows = [...spot.querySelectorAll('tbody tr')], hit = spot.querySelector('.hit');
  spot.classList.add('live');
  rows.forEach(r => {
    const th = r.firstChild, b = document.createElement('button'), mark = document.createElement('span');
    b.type = 'button'; b.textContent = th.textContent; mark.className = 'sr'; b.append(mark); th.replaceChildren(b);
    r.addEventListener('click', () => {
      if (spot.classList.contains('won')) return;
      if (r === hit) {
        spot.classList.add('won'); mark.textContent = ', correct';
        rows.forEach(x => x.querySelector('button').setAttribute('aria-disabled', 'true'));   // stays focusable, so keyboard users keep their place
        say.innerHTML = `<b>You found it: ${r.dataset.m}.</b> Only ${r.dataset.v} of its emails were opened, the lowest of all 6 markets.`;
      } else {
        r.classList.add('no'); mark.textContent = ', not this one';
        say.innerHTML = `<b>Not ${r.dataset.m.replace('&', '&amp;')}.</b> It averages ${r.dataset.v}. Look for a row that’s low for all three brands.`;
      }
    });
  });
}

// OnStar page: the sentence. Change a word to ask about another kind of visitor.
const sayIt = document.querySelector('.say-it');
if (sayIt) {
  const cells = JSON.parse(sayIt.dataset.visits), picks = [...sayIt.querySelectorAll('select')], out = document.querySelector('.answer');
  sayIt.addEventListener('change', () => {
    const [n, left] = cells.filter(c => picks.every((s, k) => !s.value || c[k] === s.value)).reduce((a, c) => [a[0] + c[4], a[1] + c[5]], [0, 0]);
    const r = Math.round(left / n * 100) + '%';
    out.querySelector('b').textContent = r; out.querySelector('p span').textContent = n.toLocaleString('en'); out.querySelector('.rule i').style.width = r;
  });
}

// Power BI page: average the rates, or add up first. The blocks show how much each brand counts.
const check = document.querySelector('.check');
if (check) {
  const picks = [...check.querySelectorAll('.picks button')], drop = check.querySelector('.drop');
  picks.forEach((b, n) => b.addEventListener('click', () => {
    picks.forEach(x => x.setAttribute('aria-pressed', x === b));
    check.querySelector('.blocks').classList.toggle('flat', n === 1);
    drop.querySelector('b span').textContent = b.dataset.n; drop.lastElementChild.textContent = b.dataset.x;
  }));
}

// Power BI page: six findings in about 35 seconds. draw(T) paints any moment, so play, pause and jumping all use it.
const stage = document.querySelector('.stage');
if (stage) {
  const D = JSON.parse(stage.dataset.film), svg = stage.firstElementChild, play = document.getElementById('play'), acts = all('.acts button');
  const START = [0, 5, 12, 17, 23.5, 28.5, 35.5], END = 35.5, TITLES = acts.map(b => b.textContent), ENDS = [4.6, 11.8, 16.8, 23, 28.2, END];
  const SUBS = ['Email open rate, January to November', 'Monthly revenue by channel, 2026', 'Email open rate, 2025 and 2026', 'Sep to Nov, compared with Jun to Aug', 'New customers who bought again, Nov 2026', 'Brand C’s new customers'];
  const NUMS = ['34.6% to 27.5%', 'Ahead since June', 'Brand A fell 9.8 points', 'Opens fell to 21%', '28% against 19%', ''];
  const CORAL = [255, 106, 77], INK = [255, 243, 234], QUIET = [167, 124, 152], DIM = [90, 51, 80];
  const names = ['B', 'C', 'D', 'A'];   // A last, so its line sits on top
  const add = (tag, cls) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); if (cls) n.setAttribute('class', cls); svg.append(n); return n; };
  const set = (n, o) => { for (const k in o) n.setAttribute(k, o[k]); };
  const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), rgb = a => `rgb(${a.map(Math.round)})`;
  const lerp = (a, b, p) => a + (b - a) * p, clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => v < .5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2;
  const newLine = () => { const n = add('polyline'); set(n, {fill: 'none', 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}); return n; };
  // Scene 4: one dot per market, Indonesia last so it sits on top.
  D.markets.sort((a, b) => (a[0] === 'Indonesia') - (b[0] === 'Indonesia'));
  const same = add('line'), double = add('line'), trail = add('line'), dots = D.markets.map(() => add('circle')), bars = D.types.map(() => add('rect'));
  [same, double].forEach(n => set(n, {stroke: rgb(INK), 'stroke-dasharray': '3 5', 'stroke-width': 1.5})); set(trail, {stroke: rgb(CORAL), 'stroke-width': 3.5, 'stroke-linecap': 'round'});
  const guide = add('line'); set(guide, {stroke: rgb(INK), 'stroke-dasharray': '3 5', 'stroke-width': 1.5});
  const last = newLine(), brands = names.map(newLine), from = names.map(() => add('circle')), to = names.map(() => add('circle')), wa = newLine(), waDot = add('circle');
  const people = Array.from({length: 100}, () => add('circle'));
  const title = add('text', 'big'), num = add('text', 'num'), subline = add('text', 'm');
  const text = {}; const put = (key, x, y, str, op, cls = 's', color, anchor = 'start') => {
    const n = text[key] || (text[key] = add('text', cls)); n.textContent = str; set(n, {x, y, opacity: op, 'text-anchor': anchor}); if (color) n.style.fill = rgb(color); };
  let W = 0, H = 0, T = 0, playing = false, stopped = false, raf = 0, before = 0;

  const draw = () => {
    if (!W) return;
    const p = (a, b) => ease(clamp((T - a) / (b - a))), small = W < 600, act = Math.min(5, START.findLastIndex(s => T >= s));
    const ts = Math.min(40, W / 16.5), ns = Math.min(52, W / 11.5), numY = ts + 14 + ns, subY = numY + 26, top = subY + 30, bottom = H - 34, R = small ? 94 : 120;
    const x = i => 6 + i * (W - R - 6) / 10, yRate = v => lerp(bottom, top, (v - 23.5) / 14), yCash = v => lerp(bottom, top, v / 72000);
    const xl = small ? 121 : W * .26, xr = W - R;
    // A line of 11 points, drawn as far as point f. Returns where it ends.
    const trace = (n, pts, f) => { const k = Math.floor(f), out = pts.slice(0, k + 1); if (k < pts.length - 1 && f > k) out.push([lerp(pts[k][0], pts[k + 1][0], f - k), lerp(pts[k][1], pts[k + 1][1], f - k)]); n.setAttribute('points', out.map(q => q.map(v => v.toFixed(1)).join()).join(' ')); return out[out.length - 1]; };
    const IN = START[act];
    title.textContent = TITLES[act]; set(title, {x: 0, y: ts * .85, opacity: act ? p(IN, IN + .5) : 1}); title.style.fontSize = ts + 'px';
    subline.textContent = SUBS[act]; subline.style.fontSize = Math.min(16, W / 20.5) + 'px'; set(subline, {x: 0, y: subY, opacity: act ? p(IN, IN + .5) : 1});

    // Scene 1: last year's open rate, then this year's below it.
    const gone1 = 1 - p(4.8, 5.4), f1 = 10 * clamp((T - .5) / 2.6);
    set(last, {stroke: rgb(QUIET), opacity: gone1}); trace(last, D.last.map((v, i) => [x(i), yRate(v)]), 10);
    put('y25', x(10) + 12, yRate(D.last[10]) + 5, '2025', gone1, 'm'); put('y26', x(10) + 12, yRate(D.now[10]) + 5, '2026', p(3, 3.4) * gone1, 's', CORAL);

    // Scene 2: the same line becomes email revenue, and WhatsApp overtakes it.
    const toCash = p(5, 6.2), fw = 10 * clamp((T - 6.4) / 3.2), out2 = 1 - p(11.9, 12.4), crossed = p(8, 8.4) * out2;
    set(wa, {stroke: rgb(CORAL), opacity: T > 6.4 ? out2 : 0});
    const tip = trace(wa, D.wa.map((v, i) => [x(i), yCash(v)]), fw); set(waDot, {cx: tip[0], cy: tip[1], r: 6, fill: rgb(CORAL), opacity: T > 6.4 ? out2 : 0});
    set(guide, {x1: x(5), x2: x(5), y1: top, y2: bottom + 8, opacity: crossed});
    const k = v => '$' + Math.round(v / 1000) + 'K', yw = yCash(D.wa[10]), ye = yCash(D.email[10]), done = p(9.5, 9.9) * out2;
    put('wa', x(10) + 12, yw + 1, 'WhatsApp', done, 's', CORAL); put('wa2', x(10) + 12, yw + 21, k(D.wa[10]), done, 's', CORAL);
    put('em', x(10) + 12, ye + 1, 'Email', p(6, 6.4) * out2, 'm'); put('em2', x(10) + 12, ye + 21, k(D.email[10]), done, 'm');
    put('jan', x(0), H - 6, 'Jan', out2, 'm'); put('jun', x(5), H - 6, 'June', crossed, 's', undefined, 'middle'); put('nov', x(10), H - 6, 'Nov', out2, 'm', undefined, 'end');

    // Scene 3: the email line splits into four brands, and all four fall.
    const split = p(12, 13.1), fall = p(13.5, 15), out3 = 1 - p(17, 17.5), shown = p(12.9, 13.3) * out3, landed = p(14.9, 15.3) * out3;
    names.forEach((b, n) => {
      const [v0, v1] = D.brands[b], pts = D.now.map((v, i) => {
        const y2 = lerp(yRate(v), yCash(D.email[i]), toCash), s = i / 10 * fall;
        return [lerp(x(i), lerp(xl, xr, s), split), lerp(y2, lerp(yRate(v0), yRate(v1), s), split)]; });
      const color = rgb(mix(mix(CORAL, QUIET, toCash), b === 'A' ? CORAL : INK, split)), end = trace(brands[n], pts, T < 3.1 ? f1 : 10);
      set(brands[n], {stroke: color, opacity: out3});
      set(from[n], {cx: xl, cy: yRate(v0), r: 6, fill: color, opacity: shown});
      set(to[n], {cx: end[0], cy: end[1], r: 6, fill: color, opacity: T < 5 ? gone1 : split * out3});
      put('l' + b, xl - 14, yRate(v0) + 5, `Brand ${b} ${v0.toFixed(1)}%`, shown, 's', undefined, 'end');
      put('r' + b, xr + 14, yRate(v1) + 5, v1.toFixed(1) + '%', landed, 's', b === 'A' ? CORAL : INK);
    });
    put('a25', xl, H - 6, '2025', shown, 'm', undefined, 'middle'); put('a26', xr, H - 6, '2026', landed, 'm', undefined, 'middle');

    // Scene 4: every market starts at the same point. Five stay there; Indonesia moves right (more email) and down (fewer opens).
    const h4 = bottom - top, on4 = p(17.2, 17.7) * (1 - p(22.9, 23.4)), move = p(18.6, 20.4), told = p(20.3, 20.8) * on4;
    const ox = 14, oy = top + h4 * .24, mx = v => ox + v / 100 * (W - ox - (small ? 24 : 200)), my = v => oy - v / 5.5 * (bottom - oy - 34);
    set(same, {x1: ox, x2: W, y1: oy, y2: oy, opacity: on4 * .5}); set(double, {x1: mx(100), x2: mx(100), y1: oy, y2: bottom + 8, opacity: told * .5});
    D.markets.forEach(([name, more, drop], n) => {
      const hot = name === 'Indonesia', px = lerp(ox, mx(more), move), py = lerp(oy, my(drop), move);
      set(dots[n], {cx: px, cy: py, r: hot ? lerp(11, small ? 17 : 24, move) : small ? 9 : 11, fill: rgb(hot ? CORAL : QUIET), opacity: on4});
      if (!hot) return;
      set(trail, {x1: ox, y1: oy, x2: px, y2: py, opacity: on4 * move});
      const lx = small ? px - 26 : px + 38, ly = small ? py + 14 : py - 3, side = small ? 'end' : 'start';
      put('ind', lx, ly, 'Indonesia', told, 's', CORAL, side); put('ind2', lx, ly + 20, '27% to 21% opened', told, 's', undefined, side);
    });
    put('five', 0, oy - 26, small ? 'All 6 markets, June to August' : 'All 6 markets start here, June to August', on4 * (1 - p(18.5, 18.9)), 's');
    put('five2', mx(4.6) + 22, my(.6) + 1, 'The other 5 barely moved', told, 's');
    put('ax', mx(100), H - 6, 'Twice the email', told, 's', undefined, small ? 'end' : 'middle');
    put('ay', 0, H - 6, small ? 'Lower: fewer opens' : 'Further right: more email. Lower: fewer opens.', on4, 'm');

    // Scene 5: which kind of brand brings people back. The skincare bar then breaks into its customers.
    const row = h4 / D.types.length, bx = small ? 96 : 150, bw = v => v / 30 * (W - bx - 70), out5 = 1 - p(28.5, 28.9);
    D.types.forEach(([b, name, v], n) => {
      const y = top + n * row, thick = Math.min(56, row * .6), grown = p(23.9 + n * .15, 25 + n * .15), show = p(23.7, 24.1) * out5;
      set(bars[n], {x: bx, y: y + (row - thick) / 2, width: bw(v) * grown, height: thick, rx: 4, fill: rgb(b === 'C' ? CORAL : QUIET), opacity: show});
      put('t' + b, 0, y + row / 2 - 2, name, show); put('u' + b, 0, y + row / 2 + 18, 'Brand ' + b, show, 'm');
      put('v' + b, bx + bw(v) + 12, y + row / 2 + 6, v + '%', p(24.9, 25.3) * out5, 's', b === 'C' ? CORAL : INK);
    });

    // Scene 6: 100 of Brand C's new customers. Fewer light up each month.
    const month = Math.min(11, Math.floor(clamp((T - 30.9) / 2.6) * 12)), lit = D.again[month], h = bottom - top;
    const gap = c => Math.min(W / c, h / (100 / c)), cols = gap(20) > gap(10) ? 20 : 10, g = gap(cols);
    people.forEach((n, i) => {
      const go = p(28.6 + i * .006, 29.8 + i * .006);
      set(n, {cx: lerp(bx + bw(28) * (i + .5) / 100, (i % cols + .5) * g, go), cy: lerp(top + row / 2, top + (Math.floor(i / cols) + .5) * g, go), r: lerp(6, g * .36, go), opacity: T > 28.6 ? 1 : 0});
      n.style.fill = rgb(i < lit ? CORAL : mix(CORAL, DIM, go));
    });
    put('when', 0, H - 6, D.months[month], p(29.8, 30.3), 's');
    num.textContent = act === 5 ? lit + '% bought again' : NUMS[act]; num.style.fontSize = ns + 'px';
    set(num, {x: 0, y: numY, opacity: [p(3.1, 3.6), crossed, landed, p(20.6, 21.1), p(25.2, 25.6), p(29.8, 30.3)][act]});
    acts.forEach((b, n) => { b.style.setProperty('--p', clamp((T - START[n]) / (START[n + 1] - START[n]))); n === act ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
  };
  const label = () => { play.textContent = playing ? 'Pause' : T >= END ? 'Replay' : 'Play'; };
  const tick = now => { if (!playing) return; T = Math.min(END, T + Math.min(.1, (now - before) / 1000)); before = now; draw(); if (T >= END) { playing = false; stopped = true; label(); } else raf = requestAnimationFrame(tick); };
  const go = on => { playing = on; cancelAnimationFrame(raf); if (on) { before = performance.now(); raf = requestAnimationFrame(tick); } label(); };

  stage.hidden = play.hidden = false;
  new ResizeObserver(() => { const w = stage.clientWidth; if (w === W) return; W = w; H = w < 600 ? 410 : Math.min(500, Math.max(430, w * .42)); stage.style.height = H + 'px'; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); draw(); }).observe(stage);
  play.addEventListener('click', () => { if (playing) stopped = true; else { stopped = false; if (T >= END || (calm && T === ENDS[0])) T = 0; } go(!playing); });
  acts.forEach((b, n) => b.addEventListener('click', () => { stopped = calm; T = calm ? ENDS[n] : START[n] + .01; draw(); go(!calm); if (stage.getBoundingClientRect().top < 40) stage.scrollIntoView({behavior: calm ? 'instant' : 'smooth'}); }));
  if (calm) { T = ENDS[0]; stopped = true; }
  label();
  // Plays when you reach it and waits when you scroll away. Pressing Pause always wins.
  watch([stage], (el, on) => { if (!stopped && on !== playing) go(on); }, '0px', .5);
}

if (!calm) {
  // Four businesses and the client list: each draws itself once, as you reach it.
  const charts = all('.biz .viz,.lead dl').filter(el => el.getBoundingClientRect().top > innerHeight * .8);
  charts.forEach(el => el.classList.add('pre'));
  watch(charts, (el, on, io) => { if (on) { el.classList.remove('pre'); io.unobserve(el); } }, '0px', .35);
  // Reporting time: the bar shrinks from two months to the same month as you reach it.
  const bar = document.querySelector('.wait');
  if (bar && bar.getBoundingClientRect().top > innerHeight * .8) {
    bar.classList.add('before');
    watch([bar], (el, on, io) => { if (on) { setTimeout(() => el.classList.remove('before'), 350); io.disconnect(); } }, '0px', .7);
  }
  // Report: if nobody has clicked after a few seconds, point out the next question once.
  const report = document.getElementById('report');
  if (report) {
    let used = false, timer;
    report.addEventListener('click', () => { used = true; });
    watch([document.getElementById('asks')], (el, on, io) => {
      clearTimeout(timer);
      if (on && !used) timer = setTimeout(() => { if (!used) el.children[1].classList.add('nudge'); io.disconnect(); }, 2500);
    }, '0px', 1);
  }
}

// OnStar page: the night road. Each light is a group of visits; orange ones take the exit.
const night = document.querySelector('.road');
if (night) {
  const data = JSON.parse(night.dataset.road), scenes = [];
  const bez = (a, b, c, d) => t => { const u = 1 - t, f = i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]; return [f(0), f(1)]; };
  // A road goes straight on; its exit leaves halfway and heads somewhere else.
  const road = (main, end, lift) => { const p = main(.5), q = main(.52), dx = (q[0] - p[0]) * 9, dy = (q[1] - p[1]) * 9, off = bez(p, [p[0] + dx, p[1] + dy], [end[0] - lift[0], end[1] - lift[1]], end); return out => t => out && t > .5 ? off((t - .5) * 2) : main(t); };
  function scene(cv, plan) {
    const g = cv.getContext('2d'), s = {when: 'now', on: false, cars: [], carry: []}; let W, H, roads, last;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); roads = plan(W, H); s.w = data.lanes.map((_, i) => goal(i)); };
    const goal = i => roads.most ? Math.max(7, data.lanes[i][s.when][2] / Math.max(...data.lanes.map(l => l.now[2])) * roads.most) : roads.wide;   // a road is as wide as its traffic
    const slip = i => roads.most ? data.lanes[i][s.when][1] / 100 : .8;
    const want = i => Math.round(data.lanes[i][s.when][0] * (s.when === 'now' ? 1 : data.size[0] / data.size[1]) * roads.density);
    const car = (i, t) => { s.carry[i] = (s.carry[i] ?? .5) + data.lanes[i][s.when][1] / 100; const out = s.carry[i] >= 1; if (out) s.carry[i]--; return {i, t, out, v: .09 + Math.random() * .07, off: (Math.random() - .5) * .7, len: .07 + Math.random() * .1}; };
    s.fill = () => { s.cars = []; data.lanes.forEach((_, i) => { for (let k = want(i); k--;) s.cars.push(car(i, Math.random() * 1.1)); }); };
    const at = (f, t, off) => { const p = f(t), q = f(t + .004), a = Math.atan2(q[1] - p[1], q[0] - p[0]); return [p[0] - Math.sin(a) * off, p[1] + Math.cos(a) * off]; };
    s.draw = dt => {
      g.clearRect(0, 0, W, H); g.lineCap = 'round';
      roads.list.forEach((r, i) => { s.w[i] += (goal(i) - s.w[i]) * Math.min(1, dt * 3); [false, true].forEach(out => { const f = r(out); g.beginPath(); for (let t = out ? .5 : 0; t <= 1.001; t += .02) { const p = f(t); g.lineTo(p[0], p[1]); } g.strokeStyle = '#3d1836'; g.lineWidth = Math.max(5, s.w[i] * (out ? slip(i) : 1)); g.stroke(); }); });
      g.globalCompositeOperation = 'lighter';
      for (let k = s.cars.length; k--;) {
        const c = s.cars[k]; c.t += c.v * dt;
        if (c.t - c.len > 1) { if (s.cars.filter(x => x.i === c.i).length > want(c.i)) { s.cars.splice(k, 1); continue; } Object.assign(c, car(c.i, -Math.random() * .1)); }
        const f = roads.list[c.i](c.out), a = Math.max(0, c.t - c.len), b = Math.min(1, c.t); if (b - a < .004) continue; const off = c.off * s.w[c.i] * (c.out ? slip(c.i) : 1);
        const tail = at(f, a, off), head = at(f, b, off), fade = g.createLinearGradient(...tail, ...head), rgb = c.out ? '255,106,77' : '255,236,214';
        fade.addColorStop(0, `rgba(${rgb},0)`); fade.addColorStop(1, `rgba(${rgb},${c.out ? 1 : .8})`);
        g.beginPath(); for (let j = 0; j <= 14; j++) g.lineTo(...at(f, a + (b - a) * j / 14, off));
        g.strokeStyle = fade; g.lineWidth = roads.pen; g.stroke();
      }
      g.globalCompositeOperation = 'source-over';
    };
    s.set = when => { s.when = when; if (!roads) return; if (calm || !playing) { s.w = data.lanes.map((_, i) => goal(i)); s.fill(); s.draw(0); return; } data.lanes.forEach((_, i) => { for (let k = want(i) - s.cars.filter(c => c.i === i).length; k-- > 0;) s.cars.push(car(i, -Math.random() * .7)); s.cars.filter(c => c.i === i).slice(want(i)).forEach(c => c.v *= 1.8); }); };
    s.tick = now => { if (s.on && playing) { s.draw(Math.min(.05, (now - (last ?? now)) / 1000)); requestAnimationFrame(s.tick); } last = now; if (!s.on || !playing) last = undefined; };
    new IntersectionObserver(l => { const on = l.at(-1).isIntersecting; if (on !== s.on) { s.on = on; if (on && playing) requestAnimationFrame(s.tick); } }).observe(cv);
    new ResizeObserver(() => { size(); if (!s.cars.length) s.fill(); s.draw(0); }).observe(cv);
    scenes.push(s); return s;
  }
  let playing = !calm;
  scene(document.getElementById('sky'), (W, H) => {
    const small = W < 800, L = (y0, y1, ex) => road(bez([-60, H * y0], [W * (small ? .34 : .42), H * (y0 + (small ? .06 : .1))], [W * (small ? .56 : .68), H * (y1 + (small ? .16 : .34))], [W + 60, H * y1]), [W * ex, H + 60], [W * .04, H * .22]);
    return {list: small ? [L(.93, .6, .86), L(.85, .5, .98), L(.77, .4, 1.1)] : [L(.98, .52, .8), L(.88, .34, .92), L(.78, .16, 1.04)], wide: small ? 30 : 58, pen: small ? 2.5 : 4, density: small ? .8 : 1.6};
  });
  const lanes = scene(document.getElementById('lanes'), (W, H) => { const row = H / 3; return {list: data.lanes.map((_, i) => { const y = row * i + 84; return road(bez([0, y], [W * .33, y], [W * .66, y], [W, y]), [W, y + 66], [W * .3, 0]); }), most: W < 800 ? 40 : 58, pen: 3, density: W < 800 ? .5 : 1.4}; });
  const total = document.querySelector('.total');
  const tell = when => { const k = when === 'now' ? 1 : 0; document.querySelectorAll('.lane').forEach((el, i) => { const l = data.lanes[i]; el.firstChild.innerHTML = `${l.name}<span>${l[when][2].toLocaleString('en')} visits</span>`; el.lastChild.innerHTML = `${l[when][1]}%<span>left</span>`; }); total.innerHTML = `Whole site: <b>${data.all[k]}%</b> left straight away`; };
  const flips = [...document.querySelectorAll('.flip button')], month = when => { flips.forEach(x => x.setAttribute('aria-pressed', x.dataset.when === when)); tell(when); lanes.set(when); }; let chosen = calm;
  flips.forEach(b => b.addEventListener('click', () => { chosen = true; month(b.dataset.when); }));
  // Start with the quiet month, then let the campaign arrive once the roads are in view.
  if (!calm) { month('before'); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => chosen || month('now'), 2200); } }, {threshold: .5}).observe(document.querySelector('.plot')); }
  const stop = document.getElementById('stop'); stop.hidden = calm; stop.addEventListener('click', () => { playing = !playing; stop.textContent = playing ? 'Pause' : 'Play'; if (playing) scenes.forEach(s => s.on && requestAnimationFrame(s.tick)); });
}
}
// Homepage: the short map clip loads and plays only while it is on screen, and can always be paused
{ const v = document.querySelector('.own video'), b = document.querySelector('.own .clip button');
  if (v) { let held = matchMedia('(prefers-reduced-motion:reduce)').matches; const say = () => b.textContent = v.paused ? 'Play' : 'Pause', play = () => { if (!v.src) v.src = v.dataset.src; v.play().catch(say); };
    b.hidden = false; say(); v.addEventListener('play', say); v.addEventListener('pause', say);
    b.addEventListener('click', () => { if (v.paused) { held = false; play(); } else { held = true; v.pause(); } });
    new IntersectionObserver(([e]) => e.isIntersecting ? held || play() : v.pause(), {threshold: .4}).observe(v); } }
