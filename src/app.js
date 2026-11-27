// komi: the page logic. Heavy smooth scroll (Lenis), two 3D scenes (three.js) of Komi's real cup driven by scroll and mouse,
// a hover or pointer reaction on every block, and a pen line around the cards and buttons that redraws itself when you touch it.
(() => {
  const D = window.__KOMI, LG = D.logo, T = window.THREE;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 3), back = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.documentElement.classList.toggle('fine', fine);
  if (matchMedia('(pointer: coarse)').matches) { const h = document.querySelector('.hero-hint .note'), c = document.querySelector('.hero-gl'); if (h) h.textContent = 'tap me :3'; if (c) c.setAttribute('aria-label', c.getAttribute('aria-label').replace('drag to spin it', 'tap to spin it')); }

  // ---------- the next pop-up (same data file as the site)
  const Ti = iso => new Date(iso.length === 10 ? iso + 'T12:00:00-05:00' : iso).getTime();
  const fmt = (iso, o) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', ...o }).format(new Date(Ti(iso))).toLowerCase();
  const clock = iso => fmt(iso, { hour: 'numeric', minute: '2-digit' }).replace(':00', '').replace(/\./g, '');
  const sday = p => fmt(p.start, { weekday: 'short', month: 'short', day: 'numeric' }).replace(/[.,]/g, '');
  const now = Date.now(), up = D.POPUPS.filter(p => p.end && Ti(p.end) > now).sort((a, b) => Ti(a.start) - Ti(b.start)), nx = up[0], past = D.POPUPS.filter(p => !p.end || Ti(p.end) <= now);
  const z = iso => new Date(Ti(iso)).toISOString().replace(/[-:]|\.\d+/g, ''), IG = 'https://www.instagram.com/komi_cafe/';
  const mapL = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.q || p.addr + ', Ottawa');
  const calL = p => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('komi cafe pop-up: ' + p.host) + `&dates=${z(p.start)}/${z(p.end)}&location=` + encodeURIComponent(p.q || p.addr + ', Ottawa');
  const ymd = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date(t));
  const dd = nx ? Math.round((Date.parse(ymd(Ti(nx.start))) - Date.parse(ymd(now))) / 864e5) : 0;
  const TXT = nx ? { when: `${sday(nx)}, ${clock(nx.start)}`, where2: `${nx.place} · ${nx.host}`, placeH: nx.place.toLowerCase(), addr2: `${nx.addr}, ottawa` } : { when: 'soon', where2: 'follow @komi_cafe', placeH: 'somewhere soon', addr2: 'watch our instagram' };
  $$('[data-next]').forEach(el => { const k = el.dataset.next; if (k === 'map') el.href = nx ? mapL(nx) : IG; else if (k === 'cal') el.href = nx ? calL(nx) : IG; else el.textContent = TXT[k]; });
  $$('[data-cd]').forEach(e => { e.textContent = !nx ? '' : now >= Ti(nx.start) ? 'open right now!!' : dd === 0 ? 'that is today!!' : dd === 1 ? 'that is tomorrow!!' : `in ${dd} days`; });
  $$('[data-wm=komi],[data-wm=big]').forEach(e => e.setAttribute('d', LG.komi)); $('[data-wm=cafe]').setAttribute('d', LG.cafe); $('[data-wm=big]').setAttribute('pathLength', 1); $$('[data-face]').forEach(e => e.setAttribute('d', LG.face));

  // ---------- content
  const A = ['hand-whisked', 'oat milk only', 'house syrups', 'come find us'], B = ['$6 to $8, tax in', '3g of matcha in every cup', 'first flush yabukita', 'no monin here', 'bring a cup, get 10% off'];
  const rep = (a, n) => Array.from({ length: n }, () => a.map(t => `<span>${t}</span><em>✱</em>`).join('')).join('');
  $('.strip.a .trk').innerHTML = rep(A, 4); $('.strip.b .trk').innerHTML = rep(B, 4);
  const hosts = [...new Set(D.POPUPS.map(p => p.host.replace(/^komi x /, '')))], R0 = rng(5);
  const names = a => Array.from({ length: 4 }, () => a.map(t => `<span style="--r:${((R0() - .5) * 6).toFixed(1)}deg">${t}</span>`).join('')).join('');
  const nr = $$('.nrow .trk'); nr[0].innerHTML = names(hosts); nr[1].innerHTML = names(hosts.slice().reverse());
  $('[data-count]').textContent = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][past.length] || past.length;
  $('[data-hosts]').textContent = 'hosts so far: ' + hosts.join(', ') + '.';
  const dt = $('[data-words]'); dt.innerHTML = dt.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' '); const words = $$('span', dt);
  $('.gtrack').innerHTML = D.MENU.map((m, i) => `<li data-cur="${m.tag || 'yum'}"><div class="gcard hd" style="--c:color-mix(in srgb,${m.syrup} 30%,var(--milk))"><i class="tape" aria-hidden="true"></i><span class="no" aria-hidden="true">0${i + 1}</span><small>${m.note}</small><img alt="a 3d render of ${m.name}: syrup, oat milk and matcha in layers" data-cup="${i}"><b>${m.name}</b></div></li>`).join('')
    + `<li class="last hd"><span>$6 to $8, tax in.</span><span class="note">bring a reusable cup, get 10% off!!</span></li>`;
  $('.rows').innerHTML = up.length ? up.slice(0, 3).map((p, i) => `<a class="row rv hd${i ? '' : ' is-next'}" href="${mapL(p)}" target="_blank" rel="noopener" data-cur="go"><small>${sday(p)} · ${p.host}${p.what ? ' · ' + p.what : ''}</small><strong>${clock(p.start)} → ${clock(p.end)}</strong><span>${p.place}, ${p.addr}</span><i aria-hidden="true">↗︎</i></a>`).join('')
    : `<a class="row is-next" href="${IG}" target="_blank" rel="noopener"><small>we are planning the next one</small><strong>soon</strong><span>follow @komi_cafe and you will be the first to know</span><i aria-hidden="true">↗︎</i></a>`;
  // the few hand-drawn things: scribbles under key words, and a sketch of a map
  const wob = (pts, seed, amp) => { const R = rng(seed); return pts.map((p, i) => (i ? 'L' : 'M') + (p[0] + (R() - .5) * amp).toFixed(1) + ' ' + (p[1] + (R() - .5) * amp).toFixed(1)).join(''); };
  $$('.scribble').forEach((el, i) => { const p = []; for (let k = 0; k <= 16; k++) p.push([k * 6.25, 5 + Math.sin(k * 1.3 + i) * 2.4]); for (let k = 13; k >= 4; k--) p.push([k * 6.25, 8.5 + Math.sin(k * 1.9) * 1.2]); el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="${wob(p, 11 + i, .8)}"/></svg>`); });
  // the map: real streets, buildings, canal and O-Train line around the pop-up (OpenStreetMap data, baked into the page
  // in metres from a point on campus), redrawn with a wobbly pen. it centres itself on whichever pop-up is next
  (() => {
    const Mp = D.MAP, svg = $('.vmap svg'); if (!Mp) return;
    const ven = nx && Mp.v[nx.addr], cx = ven ? ven[0] : -60, cy = ven ? ven[1] : 40, k = 400 / 620, R = rng(404); // 620m across
    const X = x => (x - cx) * k + 200, Y = y => (y - cy) * k + 150 + (ven ? 14 : 0);
    const vis = a => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < a.length; i += 2) { const x = X(a[i]), y = Y(a[i + 1]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return x1 > -40 && x0 < 440 && y1 > -40 && y0 < 340; };
    const line = (a, o = 0, amp = 1.1, close) => { let d = ''; for (let i = o; i < a.length; i += 2) d += (i === o ? 'M' : 'L') + (X(a[i]) + (R() - .5) * amp).toFixed(1) + ' ' + (Y(a[i + 1]) + (R() - .5) * amp).toFixed(1); return d + (close ? 'Z' : ''); };
    const many = (list, o, amp, close) => list.filter(a => vis(o ? a.slice(1) : a)).map(a => line(a, o, amp, close)).join('');
    let h = `<path d="${many(Mp.p, 0, 2, true)}" fill="#cfdcae" stroke="none"/><path d="${many(Mp.w, 0, 1.5, true)}" fill="#c4dcd9" stroke="none"/>`;
    h += `<path d="${many(Mp.c, 0, 1)}" stroke="#c4dcd9" stroke-width="${(16 * k).toFixed(1)}" fill="none"/>`;
    h += `<path d="${many(Mp.b, 0, .9, true)}" fill="#ddd6c2" stroke="rgba(23,23,20,.28)" stroke-width=".7"/>`;
    const W = [[8.6, 6.4], [7, 5], [4.8, 3.2]];
    [2, 1, 0].forEach(c => { const d = many(Mp.r[c], 1, 1.2); h += `<path d="${d}" stroke="rgba(23,23,20,.62)" stroke-width="${W[c][0]}" fill="none"/>`; });
    [2, 1, 0].forEach(c => { R(); h += `<path d="${many(Mp.r[c], 1, .5)}" stroke="#fbfaf4" stroke-width="${W[c][1]}" fill="none"/>`; });
    h += `<path d="${many(Mp.t, 0, .8)}" stroke="var(--berry)" stroke-width="2" stroke-dasharray="7 5" fill="none" opacity=".75"/>`;
    // street names, written along the longest stretch of each street that is in view
    const short = n => n.toLowerCase().replace(/ street\b/, ' st').replace(/ avenue\b/, ' ave').replace(/ drive\b/, ' dr').replace(/ east$/, ' e').replace(/ west$/, ' w').replace(/ private$/, ' pvt').replace(/ bridge$/, ' br');
    const best = {};
    Mp.r.forEach((list, c) => list.forEach(a => { const nm = Mp.n[a[0]]; if (!nm) return; for (let i = 1; i < a.length - 2; i += 2) { const x1 = X(a[i]), y1 = Y(a[i + 1]), x2 = X(a[i + 2]), y2 = Y(a[i + 3]), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1); if (mx < 40 || mx > 360 || my < 22 || my > 268) continue; const sc = len * (c === 2 ? .55 : 1) - Math.hypot(mx - 200, my - 150) * .05; if (!best[nm] || sc > best[nm].sc) best[nm] = { sc, mx, my, len, c, an: Math.atan2(y2 - y1, x2 - x1) * 57.3 }; } }));
    const placed = [];
    Object.entries(best).filter(([n, b]) => b.len > short(n).length * 4.6).sort((a, b) => (a[1].c - b[1].c) || (b[1].sc - a[1].sc)).slice(0, 12).forEach(([n, b]) => {
      if (placed.some(p => Math.hypot(p.mx - b.mx, p.my - b.my) < 46) || (ven && Math.hypot(X(ven[0]) - b.mx, Y(ven[1]) - 30 - b.my) < 50) || (ven && Math.abs(b.mx - (X(ven[0]) + (X(ven[0]) > 250 ? -100 : 100))) < 95 && Math.abs(b.my - (Y(ven[1]) - 40)) < 34)) return; placed.push(b);
      let an = b.an; if (an > 90) an -= 180; if (an < -90) an += 180;
      h += `<text x="${b.mx.toFixed(1)}" y="${(b.my - 5.5).toFixed(1)}" font-size="${b.c === 2 ? 9.5 : 11}" text-anchor="middle" transform="rotate(${an.toFixed(1)} ${b.mx.toFixed(1)} ${b.my.toFixed(1)})" class="st">${short(n)}</text>`;
    });
    if (ven) {
      const px = X(ven[0]), py = Y(ven[1]);
      h += `<path d="${line(ven[2], 0, .8, true)}" fill="var(--pink)" stroke="var(--ink)" stroke-width="1.6"/>`;
      h += `<g class="pin3" transform="translate(${(px - 222).toFixed(1)} ${(py - 150).toFixed(1)})"><path d="M222 150C196 118 194 104 200 90a24 24 0 0 1 44 0c6 14 4 28-22 60Z" fill="var(--berry)" stroke="var(--ink)" stroke-width="1.6"/><circle cx="222" cy="100" r="9" fill="var(--milk)" stroke="none"/></g>`;
      const lx = px > 250 ? px - 34 : px + 34, anc = px > 250 ? 'end' : 'start';
      h += `<text x="${lx.toFixed(1)}" y="${(py - 46).toFixed(1)}" font-size="21" text-anchor="${anc}" class="here">komi is here</text><text x="${lx.toFixed(1)}" y="${(py - 28).toFixed(1)}" font-size="14" text-anchor="${anc}" class="here">${nx.place.toLowerCase()}</text>`;
    } else h += `<text x="200" y="156" font-size="22" text-anchor="middle" class="here">${nx ? 'tap for directions' : 'next spot soon'}</text>`;
    svg.innerHTML = h;
  })();
  const ch = $('[data-chars]'); ch.innerHTML = [...ch.textContent].map((c, i) => `<i style="--i:${i}">${c}</i>`).join(''); const letters = $$('i', ch);
  $$('.edge').forEach((s, si) => { const R = rng(70 + si); let d = 'M0 26L0 13'; for (let x = 0; x < 1200; x += 40) { d += `Q${(x + 10 + R() * 8).toFixed(1)} ${(3 + R() * 9).toFixed(1)} ${x + 20} ${(7 + R() * 7).toFixed(1)}T${x + 40} ${(10 + R() * 5).toFixed(1)}`; } s.insertAdjacentHTML('afterbegin', `<svg class="edge-svg" viewBox="0 0 1200 24" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L1200 26Z"/></svg>`); });
  // the pen: a wobbly line drawn around cards, buttons and pills. it redraws (a fresh pen stroke) when you hover or press
  const pen = (w, h, r, seed) => {
    const R = rng(seed), P = [], sx = w - 2 * r, sy = h - 2 * r, q = Math.PI * r / 2, per = 2 * (sx + sy) + 4 * q, n = Math.max(16, Math.round(per / 12));
    const f1 = 1 + R() * 2, f2 = 3 + R() * 3, ph = R() * 6;
    const segs = [[sx, t => [r + t, 0]], [q, t => { const a = -Math.PI / 2 + t / r; return [w - r + Math.cos(a) * r, r + Math.sin(a) * r]; }], [sy, t => [w, r + t]], [q, t => { const a = t / r; return [w - r + Math.cos(a) * r, h - r + Math.sin(a) * r]; }],
      [sx, t => [w - r - t, h]], [q, t => { const a = Math.PI / 2 + t / r; return [r + Math.cos(a) * r, h - r + Math.sin(a) * r]; }], [sy, t => [0, h - r - t]], [q, t => { const a = Math.PI + t / r; return [r + Math.cos(a) * r, r + Math.sin(a) * r]; }]];
    const at = u => { u = ((u % per) + per) % per; for (const [L, fn] of segs) { if (u <= L) return fn(u); u -= L; } return [r, 0]; };
    const u0 = R() * per, over = 10 + R() * 14;
    for (let i = 0; i <= n; i++) {
      const u = u0 + (per + over) * i / n, k = i / n, [x, y] = at(u), [x2, y2] = at(u + 1);
      const j = 1.5 * Math.sin(k * 6.283 * f1 + ph) + .8 * Math.sin(k * 6.283 * f2) + (R() - .5) * .7, nx = -(y2 - y), ny = x2 - x, nl = Math.hypot(nx, ny) || 1;
      P.push([x + nx / nl * j, y + ny / nl * j]);
    }
    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 1; i < P.length - 1; i++) d += `Q${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${((P[i][0] + P[i + 1][0]) / 2).toFixed(1)} ${((P[i][1] + P[i + 1][1]) / 2).toFixed(1)}`;
    return d;
  };
  const HD = '.btn,.top-logo,.top-pill,.top-link,.card,.how li,.vmap,.end-link,.syn a,.ph,.cta a,.hd';
  let penSeed = 1;
  const draw = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w) return;
    let sv = el.querySelector(':scope>.pen'); if (!sv) { el.insertAdjacentHTML('beforeend', '<svg class="pen" aria-hidden="true"><path/></svg>'); sv = el.lastElementChild; }
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    sv.setAttribute('viewBox', `-4 -4 ${w + 8} ${h + 8}`); el.__s = el.__s || ++penSeed * 97;
    sv.querySelector('path').setAttribute('d', pen(w, h, Math.max(r, 2), el.__s + (el.__n || 0)));
  };
  const pens = $$(HD); pens.forEach(draw);
  pens.forEach(el => { const again = () => { el.__n = (el.__n || 0) + 1; draw(el); }; el.addEventListener('pointerenter', again); el.addEventListener('pointerdown', again); });
  if (window.ResizeObserver) { const ro = new ResizeObserver(es => es.forEach(e => draw(e.target))); pens.forEach(el => ro.observe(el)); }
  // ---------- backgrounds that are alive (learned from Topas: nothing there is a flat colour for long)
  // each section gets a layer behind its content: soft paint washes, pen doodles from Komi's world (their star, leaves,
  // cups, whisks), and sometimes a ghost word. they drift with the scroll and step out of the pointer's way.
  const smoothD = (pts, closed) => {
    const P = closed ? [...pts, pts[0], pts[1]] : pts; let d = '';
    if (closed) { d = `M${((P[0][0] + P[1][0]) / 2).toFixed(1)} ${((P[0][1] + P[1][1]) / 2).toFixed(1)}`; for (let i = 1; i < P.length - 1; i++) d += `Q${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${((P[i][0] + P[i + 1][0]) / 2).toFixed(1)} ${((P[i][1] + P[i + 1][1]) / 2).toFixed(1)}`; return d + 'Z'; }
    d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; for (let i = 1; i < P.length - 1; i++) d += `Q${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${((P[i][0] + P[i + 1][0]) / 2).toFixed(1)} ${((P[i][1] + P[i + 1][1]) / 2).toFixed(1)}`;
    const l = P[P.length - 1]; return d + `L${l[0].toFixed(1)} ${l[1].toFixed(1)}`;
  };
  const jit = (pts, R, a = 2.2) => pts.map(p => [p[0] + (R() - .5) * a, p[1] + (R() - .5) * a]);
  const circ = (cx, cy, rx, ry, n = 10, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const DOO = {
    star: R => { const p = []; for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, r = i % 2 ? 21 : 46; p.push([50 + Math.cos(a) * r, 52 + Math.sin(a) * r]); } return [[jit(p, R, 3), 2]]; },
    spark: R => { const p = []; for (let i = 0; i < 8; i++) { const a = -1.571 + i * .7854, r = i % 2 ? 9 : 44; p.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]); } return [[jit(p, R, 2), 2]]; },
    leaf: R => { const a = [], b = []; for (let i = 0; i <= 8; i++) { const t = i / 8, y = 6 + t * 88, w = Math.sin(t * 3.1416) * (26 - t * 6); a.push([50 + w, y]); b.unshift([50 - w, y]); } return [[jit([...a, ...b], R, 2), 1], [jit([[50, 96], [51, 70], [49, 44], [50, 18]], R, 2), 0]]; },
    heart: R => [[jit(Array.from({ length: 16 }, (_, i) => { const t = i / 16 * 6.283; return [50 + 2.7 * 16 * Math.pow(Math.sin(t), 3), 46 - 2.7 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), R, 2), 1]],
    swirl: R => [[jit(Array.from({ length: 26 }, (_, i) => { const t = i / 25, a = t * 16, r = 4 + t * 42; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; }), R, 1.5), 0]],
    cup: R => [[jit([[20, 24], [29, 90], [50, 93], [71, 90], [80, 24]], R, 2), 0], [jit(circ(50, 24, 30, 7), R, 1.5), 1], [jit([[38, 48], [62, 48], [61, 70], [39, 70]], R, 2), 2]],
    whisk: R => { const o = [[jit([[43, 40], [44, 6], [56, 6], [57, 40]], R, 1.5), 0], [jit([[40, 41], [60, 41]], R, 1), 0]]; [-2, -1, 0, 1, 2].forEach(k => o.push([jit([[50 + k * 3, 42], [50 + k * 13, 64], [50 + k * 11, 86], [50 + k * 4, 95]], R, 1.5), 0])); return o; },
    dots: R => [[jit(circ(30, 34, 9, 9, 8), R, 1.5), 1], [jit(circ(66, 48, 12, 12, 8), R, 1.5), 1], [jit(circ(40, 74, 7, 7, 8), R, 1.5), 1]],
  };
  // closed: 0 open smooth, 1 closed smooth, 2 closed with sharp corners
  const doodleSVG = (kind, R) => `<svg viewBox="-6 -6 112 112" aria-hidden="true">` + DOO[kind](R).map(([pts, c]) => `<path pathLength="1" d="${c === 2 ? 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z' : smoothD(pts, c === 1)}"/>`).join('') + `</svg>`;
  const blob = (R, cx, cy, rx, ry) => smoothD(circ(cx, cy, rx, ry, 9, R() * 6).map(p => [p[0] + (R() - .5) * rx * .5, p[1] + (R() - .5) * ry * .5]), true);
  const DECO = [
    ['.hero', 'matcha', ['star', 'spark', 'leaf', 'heart', 'star', 'swirl', 'spark'], null],
    ['.def', 'matcha', ['star', 'leaf', 'cup', 'spark', 'whisk', 'heart', 'star', 'dots'], null],
    ['.build .pin', 'berry', ['spark', 'star', 'dots', 'swirl', 'spark', 'leaf'], null],
    ['.gal .pin', 'matcha', ['star', 'spark', 'heart', 'spark'], null],
    ['.names', 'milk', ['star', 'cup', 'spark', 'leaf', 'whisk', 'star', 'heart', 'spark'], null],
    ['.host', 'matcha', ['star', 'whisk', 'cup', 'spark', 'leaf', 'heart'], 'your space? · your shop? · your market? · '],
    ['.hours', 'matcha', ['star', 'spark', 'leaf', 'dots', 'star'], null],
    ['.visit', 'milk', ['star', 'leaf', 'spark', 'swirl', 'cup', 'star'], 'ottawa · ontario · ottawa · ontario · '],
    ['.end', 'berry', ['star', 'heart', 'spark', 'star', 'leaf', 'spark'], null],
  ];
  const decos = [];
  DECO.forEach(([sel, tone, kinds, ghost], si) => {
    const host = $(sel); if (!host) return; const R = rng(900 + si * 31), items = [];
    let h = `<div class="deco tone-${tone}" aria-hidden="true"><svg class="wash" viewBox="0 0 100 100" preserveAspectRatio="none">`;
    for (let i = 0; i < 3; i++) h += `<path d="${blob(R, 12 + R() * 76, 14 + R() * 72, 16 + R() * 16, 12 + R() * 14)}"/>`;
    h += `</svg>`;
    if (ghost) h += `<p class="ghost"><span>${ghost.repeat(3)}</span></p>`;
    kinds.forEach((k, i) => { // keep to the margins and the top and bottom bands, so the words stay clear
      const edge = (/pin/.test(sel) && i % 4 === 0) ? 1 : i % 4, x = edge === 0 ? 1 + R() * 11 : edge === 1 ? 86 + R() * 11 : 16 + R() * 68, y = edge < 2 ? 8 + R() * 82 : edge === 2 ? 3 + R() * 9 : 86 + R() * 9, s = 44 + R() * 62, rot = (R() - .5) * 50;
      h += `<i class="dd" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${s.toFixed(0)}px;--r:${rot.toFixed(0)}deg;--dl:${(i * 90)}ms">${doodleSVG(k, R)}</i>`;
    });
    host.insertAdjacentHTML('afterbegin', h + `</div>`);
    const layer = host.firstElementChild; $$('.dd', layer).forEach((el, i) => items.push({ el, k: .06 + R() * .16, tw: R() * 6, ox: 0, oy: 0 }));
    decos.push({ host, layer, items, ghost: $('.ghost span', layer), wash: $('.wash', layer) });
  });
  const decoFrame = (t, vh) => decos.forEach(d => {
    const r = d.host.getBoundingClientRect(); if (r.bottom < -60 || r.top > vh + 60) return;
    const mid = (r.top + r.height / 2 - vh / 2);
    d.wash.style.transform = `translateY(${(mid * -.05).toFixed(1)}px)`;
    if (d.ghost) d.ghost.style.transform = `translateX(${(-200 + mid * .35).toFixed(1)}px)`;
    d.items.forEach(o => {
      const q = o.el.getBoundingClientRect(), cx = q.left + q.width / 2 - o.ox, cy = q.top + q.height / 2 - o.oy, dx = cx - M.px, dy = cy - M.py, dist = Math.hypot(dx, dy), f = fine ? Math.max(0, 1 - dist / 190) : 0;
      const tx = f * f * 46 * (dx / (dist || 1)), ty = f * f * 46 * (dy / (dist || 1)) + mid * -o.k + (still ? 0 : Math.sin(t * .7 + o.tw) * 5);
      o.ox += (tx - o.ox) * .12; o.oy += (ty - o.oy) * .12;
      o.el.style.transform = `translate(${o.ox.toFixed(1)}px,${o.oy.toFixed(1)}px) rotate(calc(var(--r) + ${(f * 40 + (still ? 0 : Math.sin(t * .5 + o.tw) * 4)).toFixed(1)}deg))`;
    });
  });
  // doodle icons between the marquee words, and on the little fact chips
  const ICONS = ['star', 'leaf', 'heart', 'cup', 'spark', 'whisk'];
  $$('.marq .trk em').forEach((e, i) => { e.innerHTML = doodleSVG(ICONS[i % 6], rng(i % 12 + 3)); e.classList.add('ic'); });
  $$('[data-doo]').forEach((e, i) => { e.innerHTML = doodleSVG(e.dataset.doo, rng(i + 50)); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv, .end-big, .scribble, .deco').forEach(e => io.observe(e));

  // ---------- pointer: a smoothed mouse, a cursor, magnets and tilts
  const M = { x: 0, y: 0, sx: 0, sy: 0, px: -9999, py: -9999, cx: 0, cy: 0 }, cur = $('#cur'), curB = $('#cur b');
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; M.px = e.clientX; M.py = e.clientY; M.x = e.clientX / innerWidth * 2 - 1; M.y = e.clientY / innerHeight * 2 - 1; }, { passive: true }); // a finger does not steer the scene, it only spins the cup
  if (fine) {
    document.addEventListener('pointerover', e => { const t = e.target.closest ? e.target : null; if (!t) return; const a = t.closest('a,button,.trk span,.hero-word span,.deftext span,.ph,.how li'), l = t.closest('[data-cur]'); const lab = l && !(a && l.contains(a) && a !== l && !a.matches('.trk span,.hero-word span')); cur.classList.toggle('lab', !!lab); cur.classList.toggle('link', !lab && !!a); if (lab) curB.textContent = l.dataset.cur; });
    $$('.mag').forEach(el => { el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.translate = `${((e.clientX - r.left - r.width / 2) * .28).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .34).toFixed(1)}px`; }); el.addEventListener('pointerleave', () => { el.style.translate = ''; }); });
    $$('.tilt, .gtrack li').forEach(el => { const tg = el.matches('li:not(.tilt)') ? el.firstElementChild : el, k = el.matches('.card') ? 5 : 11; if (!tg) return; el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); tg.style.setProperty('--rx', (((e.clientX - r.left) / r.width - .5) * 2 * k).toFixed(2)); tg.style.setProperty('--ry', (-((e.clientY - r.top) / r.height - .5) * 2 * k).toFixed(2)); }); el.addEventListener('pointerleave', () => { tg.style.setProperty('--rx', 0); tg.style.setProperty('--ry', 0); }); });
  }

  // ---------- 3d
  let hero = null, build = null, rain = null, glOK = true;
  // phones sometimes take a 3D canvas away from a page. each scene can be built again from scratch, on a fresh canvas
  const mk = {}, revived = {}; let freshAt = 0, freshT = 0;
  // after the phone's own swipe gesture (back, an app drawer) or a return to the page, safari can keep showing an empty canvas
  // while the page believes it is drawing. nothing reports that, so at those moments every scene moves to a fresh canvas
  const refresh = (why, ms = 220) => { clearTimeout(freshT); freshT = setTimeout(() => { if (performance.now() - freshAt < 900) return; freshAt = performance.now(); ['hero', 'build', 'rain'].forEach(k => revive(k, why, true)); }, ms); };
  addEventListener('pageshow', e => { if (e.persisted) refresh('page came back'); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && performance.now() > 4000) refresh('page shown again', 150); });
  const note = msg => { console.warn(msg); if (!/[?&]debug\b/.test(location.search)) return; let n = $('#dbg'); if (!n) { n = document.createElement('p'); n.id = 'dbg'; n.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:80;margin:0;max-width:80vw;font:12px/1.3 ui-monospace,monospace;background:rgba(23,23,20,.82);color:#fff;padding:5px 9px;border-radius:7px'; n.addEventListener('click', () => n.remove()); document.body.appendChild(n); } n.textContent = msg; };
  const revive = (name, why, quiet) => {
    const o = name === 'hero' ? hero : name === 'build' ? build : rain; if (!o || !mk[name]) return;
    if (!quiet) revived[name] = (revived[name] || 0) + 1; const old = o.r.domElement, info = `${name}: ${why} · ${quiet ? 'refresh' : 'try ' + revived[name]} · ${old.width}x${old.height} @${devicePixelRatio}x · ${Math.round(performance.now() / 1000)}s`;
    if (!quiet && revived[name] > 3) { if (name === 'hero') hero = null; else if (name === 'build') build = null; else rain = null; note('3d off, ' + info); return; }
    const keep = name === 'hero' ? { yaw: o.yaw, tb: o.tb } : null;
    try { o.r.dispose(); o.r.forceContextLoss(); } catch (e) { }
    const c = old.cloneNode(false); old.replaceWith(c);
    try { mk[name](); const n = name === 'hero' ? hero : name === 'build' ? build : rain; n.size(); if (name === 'hero') { introAt = null; n.landed = true; Object.assign(n, keep); n.frame(nowT, clamp(scrollY / innerHeight)); } note('3d rebuilt, ' + info); } catch (e) { note('3d rebuild failed, ' + info + ' · ' + e.message); }
  };
  // the loading screen (markup and a tiny script at the top of the page) is told how far along we are
  const LD = window.__load || { p() { }, finish(cb) { cb(); } }, tick = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  const root = document.documentElement, plain = still || scrollY > 40 || (!!location.hash && location.hash !== '#top');
  let introAt = plain ? null : -1, nowT = 0;   // -1: waiting off stage, a number: the second the intro began, null: no intro
  function makeStream(color) {
    const Rw = 26, Cn = 10, pos = new Float32Array(Rw * Cn * 3), idx = [];
    for (let j = 0; j < Rw - 1; j++) for (let i = 0; i < Cn; i++) { const a = j * Cn + i, b = j * Cn + (i + 1) % Cn, c = a + Cn, d = b + Cn; idx.push(a, c, b, b, c, d); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const mesh = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color, roughness: .18, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: .9 })); mesh.frustumCulled = false;
    // from (x0,y0) to (x1,y1): sideways at a steady pace, downward faster and faster. s0..s1 is the part of the fall that exists
    mesh.userData.set = (x0, y0, x1, y1, r0, t, s0, s1) => {
      for (let j = 0; j < Rw; j++) {
        const s = s0 + (s1 - s0) * j / (Rw - 1), cx = x0 + (x1 - x0) * (x0 === x1 ? 0 : Math.sqrt(s)), cy = y0 + (y1 - y0) * s, rr = r0 * (1 - .5 * Math.sqrt(s)) * (1 + .22 * Math.sin(s * 16 - t * 22) * s) * Math.min(1, (s1 - s) * 14 + .35) * Math.min(1, (s - s0) * 30 + .5);
        const wob = Math.sin(s * 9 - t * 13) * .02 * s;
        for (let i = 0; i < Cn; i++) { const a = i / Cn * 6.283, o = (j * Cn + i) * 3; pos[o] = cx + wob + Math.cos(a) * rr; pos[o + 1] = cy; pos[o + 2] = Math.sin(a) * rr; }
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    };
    return mesh;
  }
  const sizeGL = (o, canvas) => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; o.r.setSize(w, h, false); o.cam.aspect = w / h; o.cam.updateProjectionMatrix(); o.asp = w / h; o.halfH = Math.tan(o.cam.fov * Math.PI / 360) * o.dist; o.halfW = o.halfH * o.asp; };
  const boot = async () => { try {
    if (!T || !window.K3) throw new Error('no three');
    LD.p(.34, 'getting the cups out'); await tick();
    // still renders of each drink for the menu cards, made once at load
    await (async () => {
      const c = document.createElement('canvas'), r = K3.renderer(c); r.setPixelRatio(1); r.setSize(560, 720, false);
      const s = new T.Scene(); s.environment = K3.env(r); K3.lights(s); const cam = new T.PerspectiveCamera(22, 560 / 720, .1, 50); cam.position.set(0, 3.6, 9.6); cam.lookAt(0, 1.0, 0);
      const urls = []; for (const m of D.MENU) { const cp = K3.cup(m.syrup, LG, { id: m.id }); cp.rotation.y = -.22; s.add(cp); K3.render(r, s, cam); urls.push(c.toDataURL('image/png')); s.remove(cp); LD.p(.34 + .28 * urls.length / D.MENU.length, 'sifting the matcha'); await tick(); }
      $$('[data-cup]').forEach(im => { im.src = urls[+im.dataset.cup]; }); $('.hours-cup').src = urls[1];
      r.dispose(); r.forceContextLoss();
    })();
    LD.p(.64, 'whisking'); await tick();

    // the hero: one cup in the middle, loose pieces around it. the mouse leans everything, a drag spins the cup, the scroll blows it apart
    mk.hero = () => {
      const canvas = $('.hero-gl'), r = K3.renderer(canvas), s = new T.Scene(); s.environment = K3.env(r); K3.lights(s);
      const cam = new T.PerspectiveCamera(26, 1, .1, 60); cam.position.set(0, 0, 13);
      const cup = K3.cup(D.MENU[1].syrup, LG, { id: 'berry' }), pivot = new T.Group(); cup.position.y = -1.0; pivot.add(cup); s.add(pivot);
      const F = [[K3.leaf, -.6, 1.25, -1, .95, [.4, .3, .5]], [K3.leaf, -.86, -.7, 1.2, .55, [-.5, .8, -.9]], [K3.leaf, .36, 2.1, -2.5, .55, [.9, .2, 2.2]], [K3.ice, -.4, -1.5, 1.6, 1.1, [.3, .5, .1]], [K3.ice, .5, 1.35, .4, .85, [1, .2, .6]], [K3.ice, -.84, .1, -1, .8, [.2, 1.1, .4]], [K3.whisk, .7, -.45, 1, .78, [.5, 0, -.5]]];
      const fl = F.map((f, i) => { const o = f[0](); o.scale.setScalar(f[4]); o.rotation.set(...f[5]); s.add(o); return { o, fx: f[1], y: f[2], z: f[3], d: .45 + (f[3] + 2.5) / 4, sc: f[4], ph: i * 1.7, rs: (i % 2 ? 1 : -1) * (.12 + i * .02) }; });
      hero = { r, s, cam, dist: 13, yaw: -1.4, vyaw: 0, drag: false, lx: 0, tb: 0, n: 0 };
      // a mouse drags the cup round. a finger taps it instead: a sideways swipe belongs to the phone (back, app drawers), and safari blanks the canvas when the phone takes one
      canvas.addEventListener('pointerdown', e => { hero.x0 = hero.mx = e.clientX; hero.y0 = hero.my = e.clientY; if (e.pointerType === 'touch') { hero.tch = performance.now(); return; } hero.drag = true; hero.lx = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (err) { } cup.userData.slosh((e.clientX / innerWidth - .5) * -3, 1.2); cup.userData.agitate(.8); });
      canvas.addEventListener('pointermove', e => { if (!hero.drag) return; const dx = clamp(e.clientX - hero.lx, -40, 40); hero.lx = e.clientX; hero.vyaw = clamp(dx * .012, -.2, .2); hero.yaw += hero.vyaw; cup.userData.agitate(Math.min(1, Math.abs(hero.vyaw) * 9), Math.min(1, Math.abs(hero.vyaw) * 7)); cup.userData.slosh(dx * .006, 0); $('.hero-hint').classList.add('off'); });
      const end = () => { hero.drag = false; };
      canvas.addEventListener('click', e => { if (performance.now() - (hero.tch || -1e9) > 700) return; const dir = e.clientX < innerWidth / 2 ? -1 : 1; hero.vyaw = dir * .314; cup.userData.slosh(dir * -1.2, 1); cup.userData.agitate(1, .8); $('.hero-hint').classList.add('off'); }); // one tap, one full turn canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', e => { end(); if (e.pointerType === 'touch' && Math.abs(hero.mx - hero.x0) > Math.abs(hero.my - hero.y0)) refresh('sideways swipe was taken by the phone'); });
      canvas.addEventListener('pointermove', e => { if (hero.drag || e.pointerType === 'touch') { hero.mx = e.clientX; hero.my = e.clientY; } });
      canvas.addEventListener('webglcontextrestored', () => setTimeout(() => hero.size(), 50));
      hero.size = () => sizeGL(hero, canvas);
      hero.dbg = () => ({ y: +pivot.position.y.toFixed(2), ry: +pivot.rotation.y.toFixed(2), sc: pivot.scale.x, vis: pivot.visible, yaw: hero.yaw, vyaw: hero.vyaw, halfW: hero.halfW, asp: hero.asp, cw: canvas.width, ch: canvas.height, lost: r.getContext().isContextLost() });
      hero.frame = (t, hp) => {
        const narrow = hero.asp < .9, sc = narrow ? .8 : 1.18;
        if (!isFinite(hero.yaw + hero.vyaw)) { hero.yaw = -1.4; hero.vyaw = 0; }
        if (!hero.drag) { hero.yaw += hero.vyaw; hero.vyaw *= .95; }
        const it = hero.pose != null ? hero.pose : introAt === null || LD.dead ? 9 : introAt < 0 ? -1 : t - introAt, dr = it < 0 ? 0 : back(seg(it, .45, 1.45)), spin = it < 0 ? 0 : out(seg(it, .45, 2.6));
        if (it > 1.1 && !hero.landed) { hero.landed = true; if (it < 3) { cup.userData.slosh(.7, 1.8); cup.userData.agitate(1); } }
        pivot.visible = it >= 0; pivot.scale.setScalar(sc); pivot.position.set(0, (narrow ? .25 : -.15) - hp * 1.2 + Math.sin(t * .9) * .06 + (1 - dr) * 8, 0);
        pivot.rotation.set(M.sy * .16 + hp * .3, hero.yaw + (still ? 0 : (t - hero.tb) * .14) + M.sx * .45 + hp * 2.4 - (1 - spin) * 5, -M.sx * .06 + (1 - dr) * .45);
        fl.forEach((f, i) => { const k = 1 + hp * 1.5 * f.d, fk = it < 0 ? 0 : out(seg(it, 1.1 + i * .07, 2 + i * .07)); f.o.visible = fk > 0; f.o.scale.setScalar(f.sc * Math.max(fk, .001)); f.o.position.set((f.fx * hero.halfW * (narrow ? 1.25 : 1) * k + M.sx * f.d * .55) * fk, ((f.y + (narrow ? .3 : 0)) * k + hp * f.d * 1.6 - M.sy * f.d * .4 + Math.sin(t * .8 + f.ph) * .12) * fk, f.z); if (!still) { f.o.rotation.x += f.rs * .012; f.o.rotation.y += f.rs * .016; } });
        if (!isFinite(pivot.position.y + pivot.rotation.x + pivot.rotation.y + pivot.rotation.z)) { note(`hero: bad number · yaw ${hero.yaw} v ${hero.vyaw} m ${M.sx},${M.sy} hp ${hp} it ${it}`); M.sx = M.sy = M.x = M.y = 0; hero.yaw = -1.4; hero.vyaw = 0; return; }
        K3.render(r, s, cam);
        // now and then, look at one pixel in the middle of the cup. if nothing at all was drawn there twice running, start over
        if (++hero.n % 90 === 0 && hp < .15 && it > 4) { const gl = r.getContext(), px = new Uint8Array(4); gl.readPixels(gl.drawingBufferWidth >> 1, Math.round(gl.drawingBufferHeight * (narrow ? .56 : .5)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); hero.blank = px[3] === 0 ? (hero.blank || 0) + 1 : 0; if (hero.blank >= 2) hero.dead = 'drew nothing'; }
      };
    }; mk.hero();
    hero.size(); hero.frame(0, 0); LD.p(.76, 'whisking'); await tick();

    // the build: one matcha made step by step, scrubbed by the scroll
    mk.build = () => {
      const canvas = $('.build-gl'), r = K3.renderer(canvas), s = new T.Scene(); s.environment = K3.env(r); K3.lights(s);
      const cam = new T.PerspectiveCamera(26, 1, .1, 60); cam.position.set(0, 2.5, 12.5); cam.lookAt(0, 1.15, 0);
      const root = new T.Group(); s.add(root);
      const leaf = K3.leaf(), bowl = K3.bowl(), powder = K3.powder(), whisk = K3.whisk(), cup = K3.cup(D.MENU[1].syrup, LG, { id: 'berry' }), sh1 = K3.shadow(1.9, .3), sh2 = K3.shadow(1.5, .3);
      const stream = makeStream(K3.COL.matcha), stream2 = makeStream(D.MENU[1].syrup), syC = new T.Color(D.MENU[1].syrup), mkC = new T.Color(K3.COL.milk);
      const drops = Array.from({ length: 7 }, () => { const m = new T.Mesh(new T.SphereGeometry(.045, 10, 8), stream.material); root.add(m); return m; });
      root.add(sh1, sh2, leaf, bowl, powder, whisk, cup, stream, stream2); whisk.scale.setScalar(.85); bowl.rotation.order = 'ZYX';
      const U = cup.userData;
      build = { r, s, cam, dist: 12.5 };
      build.size = () => sizeGL(build, canvas);
      build.frame = (t, p) => {
        const narrow = build.asp < 1.1;
        root.position.set(narrow ? 0 : build.halfW * .33, narrow ? 1.0 : -.15, 0); root.scale.setScalar(narrow ? .54 : 1); root.rotation.set(M.sy * .07, M.sx * .22, 0);
        // 01 the leaf
        const lo = seg(p, .13, .19); leaf.visible = lo < 1; leaf.scale.setScalar(1.35 * (1 - out(lo))); leaf.position.set(0, 1.5 + out(lo) * 2 + Math.sin(t) * .08, 0); leaf.rotation.set(.35 + Math.sin(t * .7) * .15, p * 22 + t * .3, .4);
        // 02 the bowl lands, 3g of powder drops in
        const bi = seg(p, .17, .25), aside = ease(seg(p, .58, .66)), tip = ease(seg(p, .8, .87)), away = ease(seg(p, .93, 1));
        bowl.visible = bi > 0 && away < 1; const bs = lerp(1.15, .82, aside);
        bowl.scale.setScalar(bs * (bi > 0 ? Math.max(.001, back(bi)) : .001)); bowl.position.set(lerp(lerp(0, -1.95, aside), -.75, tip) - away * 7, lerp(0, 2.85, tip) + (1 - out(bi)) * 5, 0); bowl.rotation.set(0, p * 3, -1.2 * tip * (1 - away));
        const pi = seg(p, .25, .32), pm = seg(p, .4, .45); powder.visible = pi > 0 && pm < 1; powder.scale.setScalar(.62 * (1 - pm)); powder.position.set(0, .26 * 1.15 + (1 - out(pi)) * 5, 0);
        bowl.userData.setTea(seg(p, .4, .5) * (1 - .85 * seg(p, .86, .93)), seg(p, .44, .57));
        // 03 the whisk
        const wi = out(seg(p, .34, .4)), wp = seg(p, .4, .56), wo = ease(seg(p, .56, .62)), th = wp * 46, on = wp > 0 && wp < 1 ? 1 : 0;
        whisk.visible = wi > 0 && wo < 1; whisk.position.set(Math.cos(th) * .36 * on, lerp(7, 1.92, wi) + wo * 6 + Math.abs(Math.sin(th * 2)) * .05 * on, Math.sin(th) * .3 * on); whisk.rotation.set(Math.sin(th) * .14 * on, th * 1.5, Math.cos(th) * .14 * on + wo * .5);
        // 04 syrup and oat milk, 05 matcha on top
        const ci = seg(p, .58, .66), fin = ease(seg(p, .93, 1)); cup.visible = ci > 0; cup.position.set(lerp(.85, .15, fin), (1 - back(ci)) * -6, 0); cup.scale.setScalar(lerp(1.02, 1.28, fin)); cup.rotation.y = -1.4 + ease(seg(p, .6, 1)) * 1.25 + (1 - out(seg(p, .9, 1))) * -3.2;
        const pour = seg(p, .86, .93), first = seg(p, .665, .8), fill = first * .5 + pour * .5; U.setFill(fill);
        U.ices.visible = fin > 0; U.ices.position.y = (1 - back(seg(p, .93, .975))) * 4; U.straw.visible = p > .95; U.straw.position.y = 1.75 + (1 - back(seg(p, .95, .995))) * 5;
        // syrup, then oat milk, come straight down from above the frame; the matcha arcs out of the tipped bowl
        const lvY = U.level(fill) * cup.scale.x, cx = cup.position.x, in1 = seg(p, .655, .8) > 0 && first < 1, hit1 = in1 && seg(p, .655, .675) >= 1;
        stream2.visible = in1; if (in1) { stream2.material.color.copy(first < .3 ? syC : mkC); stream2.userData.set(cx + .1, 6.5, cx + .1, lvY, .075, t, seg(p, .785, .8), seg(p, .655, .675)); }
        stream.visible = pour > 0 && pour < 1; const hit2 = stream.visible && pour > .12;
        if (stream.visible) { const rz = bowl.rotation.z, bsc = bowl.scale.x; stream.userData.set(bowl.position.x + (Math.cos(rz) * .98 - Math.sin(rz) * 1.02) * bsc, bowl.position.y + (Math.sin(rz) * .98 + Math.cos(rz) * 1.02) * bsc, cx - .08, lvY, .095, t, seg(pour, .86, 1), seg(pour, 0, .12)); }
        const hit = hit1 || hit2, hx = hit2 ? cx - .08 : cx + .1, dm = hit2 ? stream.material : stream2.material;
        if (hit) { U.agitate(.9); if (!build.wasHit) U.slosh(hit2 ? 1.6 : .8, 0); } build.wasHit = hit;
        drops.forEach((d, i) => { d.visible = hit && !still; if (!d.visible) return; const ph = (t * 1.7 + i / drops.length) % 1, a = i * 2.4; d.material = dm; d.position.set(hx + Math.cos(a) * .3 * ph, lvY + .75 * ph - 1.5 * ph * ph + .03, Math.sin(a) * .3 * ph); d.scale.setScalar(1 - ph * .7); });
        // whisking stirs the bowl: ripples and a little vortex
        if (on) bowl.userData.agitate(1, 1); if (pour > 0 && pour < 1) bowl.userData.agitate(.5);
        sh1.position.set(bowl.position.x, .01, 0); sh1.material.opacity = bi * (1 - tip); sh2.position.set(cup.position.x, .01, 0); sh2.material.opacity = ci; sh2.scale.setScalar(cup.scale.x);
        K3.render(r, s, cam);
      };
    }; mk.build();
    build.size(); build.frame(0, 0); LD.p(.88, 'pouring'); await tick();

    // the end: toppings rain down the last section. the pointer (or a finger) pushes them around
    mk.rain = () => {
      const canvas = $('.end-gl'); if (!canvas) return;
      const r = K3.renderer(canvas), s = new T.Scene(); s.environment = K3.env(r); K3.lights(s);
      const cam = new T.PerspectiveCamera(30, 1, .1, 60); cam.position.set(0, 0, 14);
      const R = rng(77), mk = [() => K3.berry(.3), () => K3.ice(.5), () => { const l = K3.leaf(); l.scale.setScalar(.5); return l; }, () => K3.dango(.3), () => K3.berry(.24), () => K3.ice(.4)];
      const P = [];
      for (let i = 0; i < 16; i++) { const o = mk[i % mk.length](); s.add(o); P.push({ o, x: 0, y: 0, z: -1.5 + R() * 3, vx: 0, vy: 0, sp: .55 + R() * .6, rx: (R() - .5) * 1.6, ry: (R() - .5) * 1.6, u: R(), ph: R() * 6, init: false }); }
      [['og', 0], ['earl', 2], ['banana', 3]].forEach(([id, mi], i) => { const o = K3.cup(D.MENU[mi].syrup, LG, { id }), g = new T.Group(); o.position.y = -.9; o.scale.setScalar(.5); g.add(o); s.add(g); P.push({ o: g, x: 0, y: 0, z: .5, vx: 0, vy: 0, sp: .5 + i * .12, rx: .25, ry: .5, u: (i + .5) / 3, ph: i * 2, init: false, cup: true }); });
      rain = { r, s, cam, dist: 14 };
      rain.size = () => sizeGL(rain, canvas);
      rain.frame = (t, dt) => {
        if (!rain.halfH) return; const W = rain.halfW + 1, Hh = rain.halfH + 1.2, q = canvas.getBoundingClientRect();
        const mx = ((M.px - q.left) / q.width * 2 - 1) * rain.halfW, my = -((M.py - q.top) / q.height * 2 - 1) * rain.halfH;
        P.forEach(p => {
          if (!p.init) { p.init = true; p.x = (p.u * 2 - 1) * W * .92; p.y = (R() * 2 - 1) * Hh; }
          const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy), reach = p.cup ? 2 : 1.7;
          if (d < reach) { const f = (1 - d / reach) * 26; p.vx += dx / (d || 1) * f * dt; p.vy += dy / (d || 1) * f * dt; }
          p.vy += (-p.sp - p.vy) * Math.min(1, dt * 1.6); p.vx += (Math.sin(t * .6 + p.ph) * .25 - p.vx) * Math.min(1, dt * 1.2);
          if (still) { p.vx = 0; p.vy = 0; }
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y < -Hh) { p.y = Hh; p.x = (R() * 2 - 1) * W * .92; p.vx = 0; } if (p.y > Hh + 1) p.y = Hh; if (p.x > W) p.x = -W; if (p.x < -W) p.x = W;
          p.o.position.set(p.x, p.y, p.z); if (!still) { p.o.rotation.x += p.rx * dt * (1 + Math.abs(p.vx) * .6); p.o.rotation.y += p.ry * dt; if (p.cup) p.o.rotation.x = Math.sin(t * .5 + p.ph) * .3; p.o.rotation.z = p.cup ? Math.sin(t * .4 + p.ph) * .35 : p.o.rotation.z; }
        });
        K3.render(r, s, cam);
      };
    }; mk.rain();
    if (rain) { rain.size(); rain.frame(0, .016); } LD.p(.95, 'adding the toppings'); await tick();
  } catch (e) { glOK = false; document.documentElement.classList.add('no-gl'); console.warn('3d off:', e.message, e.stack); } };

  // ---------- scroll: heavy and smooth, with everything on the page reading from it
  const lenis = (!still && window.Lenis) ? new Lenis({ lerp: .075, wheelMultiplier: .8, anchors: true }) : null;
  const bTrack = $('.build .track'), steps = $$('.steps li'), bar = $('.bar i'), CUTS = [.17, .34, .58, .8, 1.01];
  const gTrack = $('.gal .track'), gt = $('.gtrack'), giant = $('.giant'), heroEl = $('.hero'), heroWord = $('.hero-word'), endEl = $('.end'), endBig = $('.end-big');
  const mqs = $$('[data-mq]').map(el => ({ el, k: +el.dataset.mq, o: 0, w: 1, strip: el.parentNode })), pars = $$('[data-par]').map(el => ({ el, k: +el.dataset.par }));
  const bNum = $('.b-num'); let lastStep = -1, lastT = 0;
  let gmax = 0, lastY = scrollY, vel = 0, t0 = performance.now(), lc = [];
  const prog = tr => { const r = tr.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > -40 && r.top < innerHeight + 40; };
  function size() {
    gmax = Math.max(0, gt.scrollWidth - innerWidth); mqs.forEach(m => { m.w = m.el.scrollWidth / 2 || 1; });
    lc = letters.map(l => l.offsetLeft + l.offsetWidth / 2);
    if (hero) hero.size(); if (build) build.size(); if (rain) rain.size();
  }
  let fcount = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (lenis) lenis.raf(now);
    if (++fcount % 20 === 0) [['hero', hero], ['build', build], ['rain', rain]].forEach(([k, o]) => { if (!o) return; if (o.r.getContext().isContextLost()) revive(k, 'canvas was dropped'); else if (o.dead) revive(k, o.dead); });
    const t = nowT = (now - t0) / 1000, y = scrollY, vh = innerHeight; vel += ((y - lastY) - vel) * .18; lastY = y;
    M.sx += (M.x - M.sx) * .07; M.sy += (M.y - M.sy) * .07; M.cx += (M.px - M.cx) * .3; M.cy += (M.py - M.cy) * .3;
    if (fine) cur.style.transform = `translate(${M.cx.toFixed(1)}px,${M.cy.toFixed(1)}px)`;
    const hp = clamp(y / vh);
    if (hp < 1) { heroWord.style.transform = `translateY(${(y * .32).toFixed(1)}px) scale(${(1 + hp * .12).toFixed(3)})`; if (hero) hero.frame(t, hp); }
    mqs.forEach(m => { if (!inView(m.strip)) return; m.o += m.k * (still ? 0 : .7) + m.k * vel * .55; const x = -(((-m.o) % m.w + m.w) % m.w); m.el.style.transform = `translateX(${x.toFixed(1)}px) skewX(${clamp(vel * -.25 * Math.sign(m.k), -10, 10).toFixed(2)}deg)`; });
    const cr = dt.getBoundingClientRect(); if (cr.top < vh && cr.bottom > 0) { const k = seg(vh * .82 - cr.top, 0, cr.height + vh * .2); words.forEach((w, i) => w.classList.toggle('on', i / words.length < k)); }
    pars.forEach(p => { const r = p.el.getBoundingClientRect(); if (r.bottom > -200 && r.top < vh + 200) p.el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * p.k).toFixed(1)}px`; });
    if (inView(bTrack)) { const p = prog(bTrack), i = CUTS.findIndex(c => p < c); steps.forEach((s, k) => s.classList.toggle('on', k === i)); if (i !== lastStep && i >= 0) { lastStep = i; bNum.textContent = '0' + (i + 1); bNum.classList.remove('pop'); void bNum.offsetWidth; bNum.classList.add('pop'); } bar.style.width = (p * 100).toFixed(1) + '%'; if (build) build.frame(t, p); }
    if (inView(gTrack)) { const g = prog(gTrack); gt.style.transform = `translateX(${(-g * gmax).toFixed(1)}px)`; giant.style.transform = `translateX(${(-g * vh * 1.1).toFixed(1)}px)`; }
    decoFrame(t, vh);
    if (rain && inView(endEl)) rain.frame(t, Math.min(.05, t - lastT)); lastT = t;
    if (fine && inView(endEl)) { const r = endBig.getBoundingClientRect(), cy = r.top + r.height / 2; letters.forEach((l, i) => { const dx = M.px - (r.left + lc[i]), f = Math.max(0, 1 - Math.hypot(dx, M.py - cy) / 280); l.style.translate = `0 ${(-f * f * 70).toFixed(1)}px`; l.style.rotate = `${(f * dx * -.06).toFixed(2)}deg`; }); }
  }
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 120); });
  size(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(size); requestAnimationFrame(frame);
  let introOver = false;
  const introEnd = () => { if (introOver) return; introOver = true; root.classList.remove('ld', 'pre', 'out', 'go', 'lock', 'skip'); if (lenis) lenis.start(); };
  if (lenis && root.classList.contains('lock')) lenis.stop();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const assets = Promise.race([Promise.all([document.fonts && document.fonts.ready, ...$$('.ph img').map(im => im.decode ? im.decode().catch(() => { }) : 0)]), wait(6000)]);
  Promise.all([boot(), assets]).then(() => {
    size(); LD.p(1, 'ready!!');
    LD.finish(() => {
      root.classList.remove('pre'); root.classList.add('out'); window.__komi.glOK = glOK;
      if (plain) { root.classList.remove('lock'); if (lenis) lenis.start(); setTimeout(introEnd, 800); return; }
      root.classList.add('go'); introAt = nowT; if (hero) hero.tb = nowT; setTimeout(introEnd, 3400);
      const skip = () => { if (introOver) return; root.classList.add('skip'); introAt = nowT - 9; setTimeout(introEnd, 80); };
      ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, skip, { once: true, passive: true }));
    });
  });
  window.__komi = { refresh, lose: k => { const o = k === 'build' ? build : k === 'rain' ? rain : hero, x = o.r.getContext().getExtension('WEBGL_lose_context'); x && x.loseContext(); }, dbg: () => hero && hero.dbg(), pose: sec => { root.classList.add('go'); if (hero) hero.pose = sec; document.getAnimations().forEach(a => { if (/^ld/.test(a.animationName || '')) { a.pause(); a.currentTime = sec * 1000; } }); }, lenis, glOK, to: y => { if (lenis) lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y); } };
})();
