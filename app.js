/* Arena Logika — kerangka aplikasi */
(function () {
  'use strict';
  const APP_VERSION = 11, APP_DATE = '14 Des 2026';
  const KEY = 'arena-logika';
  const { THEMES, GROUPS, ornament, byId } = window.ARENA_THEMES;
  const G = window.ARENA_GAMES;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Ikon ----------
  const P = {
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
    gear: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    back: '<path d="m15 18-6-6 6-6"/>', chev: '<path d="m9 6 6 6-6 6"/>', play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', pause: '<path d="M9 5v14M15 5v14"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 4 1-2 0-5 0-7z"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/>', access: '<circle cx="12" cy="5" r="2"/><path d="M5 9h14M12 9v12M8 21l4-7 4 7"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>', pad: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M8 10v4M6 12h4"/><circle cx="16" cy="11" r="1"/><circle cx="17.5" cy="13.5" r="1"/>',
    text: '<path d="M4 7h16M4 12h10M4 17h6"/>', check: '<path d="m5 12 5 5 9-10"/>'
  };
  const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const starSvg = (on, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on ? '#F59E0B' : 'color-mix(in srgb,currentColor 18%,transparent)'}"/></svg>`;
  const starsHtml = (n, tot = 3) => `<span class="stars" aria-label="${n} dari ${tot} bintang">${[...Array(tot)].map((_, i) => starSvg(i < n)).join('')}</span>`;

  // ---------- Daftar game ----------
  const ext = (k, fn) => () => { try { const d = JSON.parse(localStorage.getItem(k) || 'null'); return d ? fn(d) : null; } catch (e) { return null; } };
  const sum = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  const GAMES = [
    { id: 'shikaku', name: 'Shikaku', cat: 'Grid', icon: 'img/shikaku.png', badge: 'Milikmu', path: '../shikaku/', info: ext('shikaku-v1', (d) => { const n = sum(d.prof && d.prof.count); return { n, text: `${n} puzzle selesai` }; }) },
    { id: 'slitherlink', name: 'Slitherlink', cat: 'Grid', icon: 'img/slitherlink.png', badge: 'Milikmu', path: '../slitherlink/', info: ext('slitherlink.v1', (d) => { const p = d.prog || {}; const n = Object.keys(p).length, s = Object.values(p).reduce((a, x) => a + (x.stars || 0), 0); return { n, text: `${n} level · ${s} ★` }; }) },
    { id: 'kenken', name: 'KenKen', cat: 'Grid', icon: 'img/kenken.png', badge: 'Milikmu', path: '../kenken/', info: ext('kenken-iiddon', (d) => { const n = (d.totals && d.totals.wins) || 0; return { n, text: `${n} kali menang` }; }) },
    { id: 'sokoban', name: 'Sokoban', cat: 'Gerak', icon: 'img/sokoban.png', badge: 'Milikmu', path: '../sokoban/', info: ext('sokoban-iiddon', (d) => { const n = Object.keys(d.prog || {}).length; return { n, text: `${n} level selesai` }; }) },
    { id: 'masyu', name: 'Masyu', cat: 'Grid', icon: 'img/masyu.png', badge: 'Milikmu', path: '../masyu/', info: ext('masyu.v1', (d) => { const n = Object.keys(d.prog || {}).length; return { n, text: `${n} puzzle selesai` }; }) },
    { id: 'kandang-dua', name: 'Kandang Dua', cat: 'Grid', icon: 'img/kandang-dua.png', badge: 'Milikmu', path: '../kandang-dua/', info: ext('kandangdua.v1', (d) => { const n = Object.values(d.prog || {}).reduce((a, p) => a + ((p && p.solved) || 0), 0); return { n, text: `${n} level selesai` }; }) },
    { id: 'flow', name: 'Flow Connect', cat: 'Coding', icon: 'img/flow.png', badge: 'Milikmu', path: '../flow-connect/', info: ext('flowconnect.v1', (d) => { const n = Object.keys(d.prog || {}).length, s = Object.values(d.prog || {}).reduce((a, p) => a + ((p && p.stars) || 0), 0); return { n, text: `${n} papan · ${s} ★` }; }) },
    { id: '2048', name: '2048', cat: 'Gerak', icon: 'img/2048.png', badge: 'Milikmu', path: '../game-2048/', info: ext('game2048.v1', (d) => { const t = Math.max(0, ...Object.values(d.best || {}).map((b) => (b && b.tile) || 0)); const n = d.played || 0; return { n, text: t ? `Ubin terbaik ${t}` : n ? `${n} permainan` : 'Belum main' }; }) },
    { id: 'mine', name: 'Mine Logic', cat: 'Grid', icon: 'img/mine.png', badge: 'Milikmu', path: '../mine-logic/', info: ext('minelogic.v1', (d) => { const n = Object.keys(d.prog || {}).length, s = Object.values(d.prog || {}).reduce((a, p) => a + ((p && p.stars) || 0), 0); return { n, text: `${n} papan · ${s} ★` }; }) },
    { id: 'lightup', name: 'Light Up', cat: 'Grid', icon: 'img/lightup.png', badge: 'Milikmu', path: '../light-up/', info: ext('lightup.v1', (d) => { const n = Object.keys(d.prog || {}).length, s = Object.values(d.prog || {}).reduce((a, p) => a + ((p && p.stars) || 0), 0); return { n, text: `${n} papan · ${s} ★` }; }) },
    { id: 'lightsout', name: 'Lights Out', cat: 'Gerak', icon: 'img/lightsout.png', badge: 'Milikmu', path: '../lights-out/', info: ext('lightsout.v1', (d) => { const n = Object.keys(d.prog || {}).length, s = Object.values(d.prog || {}).reduce((a, p) => a + ((p && p.stars) || 0), 0); return { n, text: `${n} papan · ${s} ★` }; }) },
    { id: 'rushhour', name: 'Rush Hour', cat: 'Gerak', icon: 'img/rushhour.png', badge: 'Milikmu', path: '../rush-hour/', info: ext('rushhour.v1', (d) => { const n = Object.keys(d.prog || {}).length, s = Object.values(d.prog || {}).reduce((a, p) => a + ((p && p.stars) || 0), 0); return { n, text: n ? `${n} papan · ${s} ★` : 'Belum main' }; }) }
  ];
  const gameById = (id) => GAMES.find((g) => g.id === id);
  const levelCount = (id) => G[id].tiers.reduce((a, t) => a + t.count, 0);

  // ---------- Penyimpanan ----------
  function defaults() {
    return { v: 1, theme: 'kertas', mode: 'auto', size: 1, set: { confirm: true, timer: true, autoMark: false, sound: true, vib: true, motion: false, colorblind: false },
      prog: {}, cur: {}, last: null, fav: [], tier: {}, daily: { last: null, streak: 0, best: 0, done: {} }, log: {}, best2048: 0, fastest: null, played: {} };
  }
  function migrate(d) {
    const b = defaults(); if (!d || typeof d !== 'object') return b;
    const o = Object.assign(b, d); o.set = Object.assign(defaults().set, d.set || {}); o.daily = Object.assign(defaults().daily, d.daily || {});
    if (!THEMES.some((t) => t.id === o.theme)) o.theme = 'kertas';
    o.v = 1; return o;
  }
  let S; try { S = migrate(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = migrate(null); }
  let saveT = 0;
  function save(now) { clearTimeout(saveT); const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }; if (now) w(); else saveT = setTimeout(w, 250); }
  const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // ---------- Bintang & progres ----------
  function gameStars(id) { if (id === '2048') return S.best2048 >= 2048 ? 3 : S.best2048 >= 1024 ? 2 : S.best2048 >= 512 ? 1 : 0; return Object.values(S.prog[id] || {}).reduce((a, p) => a + (p.stars || 0), 0); }
  function gameMax(id) { return id === '2048' ? 3 : levelCount(id) * 3; }
  // Bintang Flow Connect kini disimpan di aplikasinya sendiri; ambil yang terbesar supaya tema terbuka tetap terbuka
  function flowStars() { const a = gameStars('flow'); const b = ext('flowconnect.v1', (d) => Object.values(d.prog || {}).reduce((x, p) => x + ((p && p.stars) || 0), 0))() || 0; return Math.max(a, b); }
  // Bintang 2048 kini dari aplikasinya sendiri: ubin terbesar 4×4 (★ 512, ★★ 1024, ★★★ 2048)
  function g2048Stars() { const a = gameStars('2048'); const t = ext('game2048.v1', (d) => (d.best && d.best[4] && d.best[4].tile) || 0)() || 0; return Math.max(a, t >= 2048 ? 3 : t >= 1024 ? 2 : t >= 512 ? 1 : 0); }
  // Bintang Mine Logic kini dari aplikasinya sendiri
  function mineStars() { const a = gameStars('mine'); const b = ext('minelogic.v1', (d) => Object.values(d.prog || {}).reduce((x, p) => x + ((p && p.stars) || 0), 0))() || 0; return Math.max(a, b); }
  // Bintang Light Up kini dari aplikasinya sendiri (Tantangan Harian Arena tetap memakai Light Up bawaan)
  function lightStars() { const a = gameStars('lightup'); const b = ext('lightup.v1', (d) => Object.values(d.prog || {}).reduce((x, p) => x + ((p && p.stars) || 0), 0))() || 0; return Math.max(a, b); }
  function loStars() { const a = gameStars('lightsout'); const b = ext('lightsout.v1', (d) => Object.values(d.prog || {}).reduce((x, p) => x + ((p && p.stars) || 0), 0))() || 0; return Math.max(a, b); }
  function rhStars() { return ext('rushhour.v1', (d) => Object.values(d.prog || {}).reduce((x, p) => x + ((p && p.stars) || 0), 0))() || 0; }
  function totalStars() { let t = 0; for (const g of GAMES) if (g.native) t += gameStars(g.id); return t + flowStars() + g2048Stars() + mineStars() + lightStars() + loStars() + rhStars() + Object.keys(S.daily.done).length * 5; }
  function gameInfo(g) {
    if (g.soon) return { n: 0, text: 'Sedang dibuat', pct: 0 };
    if (g.native) { const s = gameStars(g.id), m = gameMax(g.id); return { n: s, text: g.id === '2048' ? (S.best2048 ? `Ubin terbaik ${S.best2048}` : 'Belum main') : `${s}/${m}`, star: g.id !== '2048', pct: Math.round(s / m * 100) }; }
    const i = g.info(); return i ? Object.assign(i, { pct: Math.min(100, i.n * 2) }) : { n: 0, text: 'Belum main', pct: 0 };
  }

  // ---------- Tema ----------
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  let previewTheme = null;
  function activeTheme() {
    let t = byId(previewTheme || S.theme);
    const wantDark = S.mode === 'dark' || (S.mode === 'auto' && mq.matches);
    if (wantDark && !t.dark && t.pair) t = byId(t.pair);
    if (S.mode === 'light' && t.dark && !previewTheme) t = byId(S.theme);
    return t;
  }
  function applyTheme() {
    const t = activeTheme(), c = t.c, r = document.documentElement.style;
    const map = { bg: c.bg, surf: c.surf, ink: c.ink, mut: c.mut, line: c.line, acc: c.acc, accInk: c.accInk, soft: c.soft, softInk: c.softInk, board: c.board };
    for (const k in map) r.setProperty('--' + k, map[k]);
    r.setProperty('--orn', ornament(t.orn, t.dark ? 'rgba(255,255,255,0.06)' : c.acc + '14'));
    r.setProperty('--fs', String(S.size));
    document.documentElement.style.colorScheme = t.dark ? 'dark' : 'light';
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = c.bg;
    document.body.classList.toggle('reduce', !!S.set.motion);
    document.body.classList.toggle('cb', !!S.set.colorblind);
    applyWorld(t);
  }
  // ---------- Dunia tema: huruf, gaya kartu, latar bergerak ----------
  const FONT_URL = { 'Space Grotesk': 'Space+Grotesk:wght@500;700', 'Fredoka': 'Fredoka:wght@500;600;700', 'Nunito': 'Nunito:wght@700;800;900', 'Press Start 2P': 'Press+Start+2P' };
  const fontsLoaded = {};
  function loadFont(f) { if (!FONT_URL[f] || fontsLoaded[f]) return; fontsLoaded[f] = 1; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${FONT_URL[f]}&display=swap`; document.head.appendChild(l); }
  const FX_N = { stars: 46, dust: 18, chalk: 22, fireflies: 16, bubbles: 18, sparkles: 18, snow: 36, leaves: 14, petals: 18, rain: 22, pixels: 16, embers: 22, steam: 6, candy: 16, clouds: 6, none: 0 };
  let worldKey = '';
  function fxColor(t) { const w = t.w; return { petals: '#F9A8D4', leaves: '#EA8A2E', fireflies: '#FDE047', snow: '#FFFFFF', bubbles: 'rgba(255,255,255,.9)', embers: '#FB923C', steam: 'rgba(255,255,255,.75)', clouds: 'rgba(255,255,255,.95)', chalk: 'rgba(255,255,255,.75)', stars: '#FFFFFF' }[w.fx] || t.c.acc; }
  function sceneSVG(k, t) {
    const a = t.c.acc, c = t.c;
    const S2 = {
      planet: `<svg class="sc tr" viewBox="0 0 180 180"><circle cx="90" cy="90" r="56" fill="#7C3AED"/><circle cx="72" cy="72" r="56" fill="#A78BFA" opacity=".35"/><ellipse cx="90" cy="96" rx="88" ry="20" fill="none" stroke="#FDE68A" stroke-width="5" opacity=".85" transform="rotate(-14 90 96)"/><circle cx="60" cy="70" r="8" fill="#6D28D9"/><circle cx="104" cy="112" r="6" fill="#6D28D9"/></svg><i class="shoot"></i>`,
      moon: `<svg class="sc tr" viewBox="0 0 160 160"><circle cx="80" cy="80" r="60" fill="#F8FAFC" opacity=".12"/><circle cx="80" cy="80" r="44" fill="#E2E8F0"/><circle cx="66" cy="70" r="8" fill="#CBD5E1"/><circle cx="94" cy="96" r="6" fill="#CBD5E1"/><circle cx="96" cy="64" r="4" fill="#CBD5E1"/></svg><i class="shoot"></i>`,
      branch: `<svg class="sc tr wide" viewBox="0 0 380 200"><path d="M380 30C300 40 240 70 170 60S60 90 0 70" stroke="#7C4A3A" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M250 55c-10 25-30 40-55 48M150 62c-5 22-20 38-40 46" stroke="#7C4A3A" stroke-width="5" fill="none" stroke-linecap="round"/>${[[330, 36], [290, 46], [250, 56], [210, 64], [200, 100], [170, 58], [110, 106], [130, 64], [60, 80], [350, 24], [230, 88]].map(([x, y]) => `<g transform="translate(${x},${y})"><circle r="12" fill="#FBCFE8"/><circle r="5" fill="#F472B6"/></g>`).join('')}</svg>`,
      hills: `<svg class="sc bot" viewBox="0 0 400 200" preserveAspectRatio="none"><path d="M0 200V120l30-40 30 40 25-55 30 55 30-35 30 35 35-60 35 60 30-40 30 40 35-50 30 50 30-30v130z" fill="#9CC891" opacity=".55"/><path d="M0 200v-50l40-30 40 30 40-25 50 30 40-20 50 25 40-30 50 30 50-20v60z" fill="#7FB874" opacity=".55"/></svg><svg class="sc tr sway" viewBox="0 0 24 24"><path d="M12 2C6 6 4 12 6 20c8-1 13-7 12-16-2-1-4-2-6-2z" fill="#4D9A5E"/><path d="M6 20 16 8" stroke="#2F6B3F" stroke-width="1.5"/></svg>`,
      hills2: `<svg class="sc bot" viewBox="0 0 400 200" preserveAspectRatio="none"><path d="M0 200v-70q60-60 120 0t140-10 140 10v70z" fill="#F59E0B" opacity=".35"/><path d="M0 200v-40q80-40 160 0t240 0v40z" fill="#C2410C" opacity=".3"/></svg>`,
      waves: `<svg class="sc bot wave" viewBox="0 0 800 120" preserveAspectRatio="none"><path d="M0 50q50-30 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V120H0z" fill="#7DD3FC" opacity=".55"/><path d="M0 75q50-25 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V120H0z" fill="#38BDF8" opacity=".45"/></svg><svg class="sc fish" viewBox="0 0 120 70"><path d="M10 35c20-25 60-25 80 0-20 25-60 25-80 0z" fill="#F97316"/><path d="M90 35l25-18v36z" fill="#FB923C"/><circle cx="30" cy="30" r="4" fill="#0B2530"/><path d="M50 18v34M62 20v30" stroke="#fff" stroke-width="5" opacity=".8"/></svg>`,
      snowman: `<svg class="sc br" viewBox="0 0 120 150"><circle cx="60" cy="110" r="36" fill="#fff" stroke="#BFDBFE" stroke-width="3"/><circle cx="60" cy="56" r="26" fill="#fff" stroke="#BFDBFE" stroke-width="3"/><circle cx="51" cy="52" r="3" fill="#14213D"/><circle cx="69" cy="52" r="3" fill="#14213D"/><path d="M60 60l16 4-16 3z" fill="#F97316"/><path d="M36 78h48" stroke="#DC2626" stroke-width="7" stroke-linecap="round"/><rect x="42" y="18" width="36" height="10" rx="3" fill="#14213D"/><rect x="48" y="2" width="24" height="18" rx="3" fill="#14213D"/></svg>`,
      sun: `<svg class="sc bot" viewBox="0 0 400 160" preserveAspectRatio="xMidYMax meet"><circle cx="200" cy="160" r="90" fill="#FB923C" opacity=".45"/><circle cx="200" cy="160" r="64" fill="#F97316" opacity=".55"/><path d="M0 150h400" stroke="#C2410C" stroke-width="2" opacity=".3"/></svg>`,
      sun2: `<svg class="sc tr spin" viewBox="0 0 120 120"><circle cx="60" cy="60" r="26" fill="#FDE047"/><g stroke="#FACC15" stroke-width="5" stroke-linecap="round">${[...Array(8)].map((_, i) => `<path transform="rotate(${i * 45} 60 60)" d="M60 14v12"/>`).join('')}</g></svg>`,
      dunes: `<svg class="sc bot" viewBox="0 0 400 160" preserveAspectRatio="none"><path d="M0 160v-60q100-60 200 0t200-20v80z" fill="#E9C48A" opacity=".55"/><path d="M0 160v-30q120-40 240 0t160 0v30z" fill="#D9A25F" opacity=".5"/></svg><svg class="sc tr" viewBox="0 0 120 120"><circle cx="60" cy="60" r="30" fill="#FBBF24" opacity=".7"/></svg>`,
      alien: `<svg class="sc tr px" viewBox="0 0 12 9" shape-rendering="crispEdges"><path d="M2 0h1v1H2zM9 0h1v1H9zM3 1h1v1H3zM8 1h1v1H8zM2 2h8v1H2zM1 3h2v1H1zM4 3h4v1H4zM9 3h2v1H9zM0 4h12v1H0zM0 5h1v1H0zM2 5h8v1H2zM11 5h1v1h-1zM0 6h1v1H0zM2 6h1v1H2zM9 6h1v1H9zM11 6h1v1h-1zM3 7h2v1H3zM7 7h2v1H7z" fill="${t.conf[1] || a}"/></svg><i class="scan"></i>`,
      volcano: `<svg class="sc br" viewBox="0 0 200 140"><path d="M10 140L80 40h40l70 100z" fill="#3D2520"/><path d="M80 40h40l-8 14-12-6-12 8z" fill="#F97316"/><path d="M95 40c0-20 10-30 20-36" stroke="#FB923C" stroke-width="6" fill="none" opacity=".6"/></svg>`,
      aurora: `<svg class="sc top aur" viewBox="0 0 400 160" preserveAspectRatio="none"><path d="M0 60q100-60 200 0t200-20v40q-100 30-200-10T0 100z" fill="#34D399" opacity=".25"/><path d="M0 30q120-40 240 10t160-10v30q-80 30-160 0T0 70z" fill="#22D3EE" opacity=".2"/><path d="M0 90q140-50 260 0t140 0v20q-80 20-150 0T0 120z" fill="#A78BFA" opacity=".18"/></svg>`,
      cup: `<svg class="sc br" viewBox="0 0 140 130"><path d="M20 50h80v36a34 34 0 0 1-34 34h-12a34 34 0 0 1-34-34z" fill="#6F4E37"/><path d="M100 60h10a14 14 0 0 1 0 28h-12" stroke="#6F4E37" stroke-width="8" fill="none"/><ellipse cx="60" cy="50" rx="40" ry="8" fill="#3B2416"/><path d="M10 122h110" stroke="#C08B5C" stroke-width="6" stroke-linecap="round"/></svg>`,
      skyline: `<svg class="sc bot" viewBox="0 0 400 140" preserveAspectRatio="none"><path d="M0 140V80h30V50h24v40h20V30h30v60h18V60h26v30h22V40h28v50h20V70h26v-30h30v50h20V60h28v80z" fill="#0E3440" opacity=".9"/><path d="M0 140V80h30V50h24v40h20V30h30v60h18V60h26v30h22V40h28v50h20V70h26v-30h30v50h20V60h28" fill="none" stroke="#22D3EE" stroke-width="1.5" opacity=".7"/></svg>`,
      splash: `<svg class="sc tr" viewBox="0 0 120 120"><path d="M60 20c14 0 10 18 24 18s8 20 0 26 6 22-10 24-16 12-28 4-26 2-26-14-16-12-8-26 30-32 48-32z" fill="#111" opacity=".85"/><circle cx="16" cy="30" r="6" fill="#111"/><circle cx="104" cy="96" r="5" fill="#111"/></svg>`,
      kawung: `<svg class="sc tr" viewBox="0 0 120 120">${[[60, 30], [60, 90], [30, 60], [90, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="${x === 60 ? 14 : 26}" ry="${x === 60 ? 26 : 14}" fill="none" stroke="#7C2D12" stroke-width="4"/>`).join('')}<circle cx="60" cy="60" r="5" fill="#B45309"/></svg>`
    };
    return S2[k] || '';
  }
  function applyWorld(t) {
    const w = t.w, b = document.body, r = document.documentElement.style;
    loadFont(w.head);
    r.setProperty('--head', `"${w.head}",var(--font)`); r.setProperty('--rad', w.rad + 'px'); r.setProperty('--fxc', fxColor(t));
    r.setProperty('--bgx', w.bgx || 'linear-gradient(var(--bg),var(--bg))');
    b.className = b.className.replace(/\b(cs|th|fxk)-[\w-]+/g, '').trim();
    b.classList.add('cs-' + w.cs, 'th-' + t.id, 'fxk-' + w.fx);
    const key = t.id + (S.set.motion ? 'm' : '');
    if (key === worldKey) return; worldKey = key;
    let h = sceneSVG(w.scene, t);
    const n = FX_N[w.fx] || 0, rnd = (a, z) => a + Math.random() * (z - a);
    const cols = t.conf;
    for (let i = 0; i < n; i++) {
      const st = `left:${rnd(0, 100).toFixed(1)}%;top:${rnd(0, 100).toFixed(1)}%;animation-delay:-${rnd(0, 12).toFixed(1)}s;animation-duration:${rnd(6, 14).toFixed(1)}s;--z:${rnd(0.6, 1.4).toFixed(2)};--c:${cols[i % cols.length]}`;
      h += `<i class="fx fx-${w.fx}" style="${st}"></i>`;
    }
    $('#world').innerHTML = h;
  }
  // Percikan saat latar diketuk
  const BURST = { stars: 'star', sparkles: 'star', petals: 'petal', leaves: 'leaf', fireflies: 'glow', snow: 'snow', bubbles: 'ring', clouds: 'ring', pixels: 'sq', rain: 'sq', embers: 'glow', candy: 'dot', steam: 'ring', chalk: 'dot', dust: 'dot', none: 'dot' };
  function burst(x, y) {
    if (S.set.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = activeTheme(), shape = BURST[t.w.fx] || 'dot';
    for (let i = 0; i < 10; i++) {
      const el = document.createElement('i'); el.className = 'burst b-' + shape;
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--c', t.conf[i % t.conf.length]);
      document.body.appendChild(el);
      const ang = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      const an = el.animate([{ transform: 'translate(-50%,-50%) scale(.4) rotate(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px),calc(-50% + ${Math.sin(ang) * d + 20}px)) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' });
      an.onfinish = () => el.remove();
    }
  }
  document.addEventListener('pointerdown', (e) => {
    if (!['home', 'levels', 'progress', 'themes', 'settings', 'setsub'].includes(screen)) return;
    if (e.target.closest('button,a,input,label,select,.card,.gcard,.cont,.daily,.thbar,.tabbar,.side,.dlg')) return;
    burst(e.clientX, e.clientY); sound('tap');
  });
  // Transisi saat ganti tema
  function wipe(x, y, color, then) {
    if (S.set.motion || matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate) { then(); return; }
    const o = document.createElement('div'); o.className = 'wipe'; o.style.background = color; document.body.appendChild(o);
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    o.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration: 420, easing: 'ease-in' }).onfinish = () => {
      then(); o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380 }).onfinish = () => o.remove();
    };
  }
  function greeting() {
    const t = activeTheme(), h = new Date().getHours();
    if (t.w.head === 'Press Start 2P') return esc(t.w.greet) + '<span class="cur">_</span>';
    const sal = h < 4 ? 'Selamat malam' : h < 10 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
    return `${sal}! ${esc(t.w.greet)}`;
  }
  mq.addEventListener && mq.addEventListener('change', applyTheme);

  // ---------- Suara & getar ----------
  let actx = null;
  function sound(kind) {
    if (S.set.vib && navigator.vibrate && kind !== 'win') try { navigator.vibrate(kind === 'bad' ? 40 : 8); } catch (e) {}
    if (!S.set.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination);
      const pk = activeTheme().w.snd;
      const base = { soft: 1, wood: 0.6, chip: 1.2, bell: 1.5, water: 0.9 }[pk] || 1;
      const f = ({ tap: 520, merge: 660, bad: 180, win: 880 }[kind] || 500) * (kind === 'bad' ? 1 : base); o.frequency.value = f;
      o.type = kind === 'bad' ? 'sawtooth' : pk === 'chip' ? 'square' : pk === 'wood' ? 'triangle' : 'sine';
      if (pk === 'water' && kind !== 'bad') o.frequency.exponentialRampToValueAtTime(f * 0.55, actx.currentTime + 0.14);
      if (pk === 'chip' && kind === 'tap') o.frequency.setValueAtTime(f * 1.5, actx.currentTime + 0.04);
      const t = actx.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'tap' ? 0.05 : 0.09, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'win' ? 0.5 : 0.12));
      o.start(t); o.stop(t + 0.55);
      if (kind === 'win') { const o2 = actx.createOscillator(); o2.connect(g); o2.frequency.value = 1175; o2.start(t + 0.12); o2.stop(t + 0.55); }
    } catch (e) {}
  }

  // ---------- Toast, dialog, konfeti ----------
  let toastT = 0;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (el.hidden = true), 3200); }
  let dlgResolve = null;
  function dlgOpen() { return $('#dlg').classList.contains('open'); }
  function openDlg(html, cls = '') {
    const box = $('#dlgBox'); box.className = 'dlg-box ' + cls; box.innerHTML = html; $('#dlg').classList.add('open');
    const f = box.querySelector('[data-focus]') || box.querySelector('button'); setTimeout(() => f && f.focus({ preventScroll: true }), 30);
    return new Promise((res) => { dlgResolve = res; });
  }
  function closeDlg(v) { if (!dlgOpen()) return; $('#dlg').classList.remove('open'); const r = dlgResolve; dlgResolve = null; r && r(v); }
  $('#dlg').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { const v = b.dataset.v; closeDlg(v === 'true' ? true : v === 'false' ? false : v); } else if (e.target.id === 'dlg') closeDlg(false); });
  function confirmDlg(title, text, ok = 'Ya', cancel = 'Batal', extra = '') {
    return openDlg(`<h2 id="dlgTitle">${title}</h2><p>${text}</p>${extra}<div class="dlg-acts"><button class="btn" data-v="false">${cancel}</button><button class="btn pri" data-v="true" data-focus>${ok}</button></div>`);
  }
  function confetti(colors, shape) {
    shape = shape || activeTheme().w.cf;
    if (S.set.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = $('#confetti'), ctx = cv.getContext('2d'); const W = (cv.width = innerWidth * devicePixelRatio), H = (cv.height = innerHeight * devicePixelRatio);
    const ps = [...Array(120)].map(() => ({ x: Math.random() * W, y: -Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 6, vy: 3 + Math.random() * 5, s: (5 + Math.random() * 7) * devicePixelRatio, r: Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)] }));
    let f = 0; (function tick() { ctx.clearRect(0, 0, W, H); for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.r += 0.1; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.strokeStyle = p.c; drawShape(ctx, shape, p.s); ctx.restore(); } if (++f < 170) requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H); })();
  }

  function drawShape(ctx, sh, s) {
    if (sh === 'star') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.25 : s * 0.6, a = i * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
    else if (sh === 'petal') { ctx.beginPath(); ctx.ellipse(0, 0, s * 0.35, s * 0.6, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (sh === 'leaf') { ctx.beginPath(); ctx.moveTo(0, -s * 0.6); ctx.quadraticCurveTo(s * 0.6, 0, 0, s * 0.6); ctx.quadraticCurveTo(-s * 0.6, 0, 0, -s * 0.6); ctx.fill(); }
    else if (sh === 'snow') { ctx.lineWidth = s * 0.14; ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.moveTo(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6); ctx.lineTo(-Math.cos(a) * s * 0.6, -Math.sin(a) * s * 0.6); } ctx.stroke(); }
    else if (sh === 'bubble') { ctx.lineWidth = s * 0.12; ctx.beginPath(); ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2); ctx.stroke(); }
    else if (sh === 'pixel') ctx.fillRect(-s / 2, -s / 2, s * 0.8, s * 0.8);
    else ctx.fillRect(-s / 2, -s / 3, s, s * 0.6);
  }

  // ---------- Navigasi ----------
  let screen = 'home', screenArg = null, ctrl = null, game = null; // game: {g, level, puz, start, elapsed, paused}
  const NAV = [['home', 'Beranda', 'home'], ['progress', 'Progres', 'chart'], ['themes', 'Tema', 'palette'], ['settings', 'Pengaturan', 'gear']];
  function renderNav() {
    const cur = ['levels'].includes(screen) ? 'home' : screen === 'setsub' ? 'settings' : screen;
    $('#sideNav').innerHTML = NAV.map(([k, n, i]) => `<button class="nav${cur === k ? ' on' : ''}" data-go="${k}" ${cur === k ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('');
    $('#tabbar').innerHTML = NAV.map(([k, n, i]) => `<button class="tab${cur === k ? ' on' : ''}" data-go="${k}" ${cur === k ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('');
    const st = S.daily.streak || 0;
    $('#sideStreak').innerHTML = `<b>${ic('flame')}${st} hari beruntun</b>${S.daily.done[todayKey()] ? 'Tantangan hari ini selesai. Mantap!' : 'Selesaikan Tantangan Harian hari ini.'}`;
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  async function go(to, arg) {
    if (screen === 'themes' && to !== 'themes' && previewTheme) { previewTheme = null; applyTheme(); }
    if (screen === 'game' && to !== 'game') leaveGame();
    if (screen === 'embed' && to !== 'embed') { $('#main').innerHTML = ''; screen = to; unsyncEmbed(); }
    screen = to; screenArg = arg;
    document.body.classList.toggle('nonav', to === 'game' || to === 'embed');
    document.body.classList.toggle('ingame', to === 'game' || to === 'embed');
    document.body.classList.toggle('nonav-wide', to === 'embed');
    renderNav(); render(); $('#main').focus({ preventScroll: true });
  }
  function render() {
    const m = $('#main');
    if (screen === 'home') m.innerHTML = homeHTML();
    else if (screen === 'levels') m.innerHTML = levelsHTML(screenArg);
    else if (screen === 'progress') m.innerHTML = progressHTML();
    else if (screen === 'themes') m.innerHTML = themesHTML();
    else if (screen === 'settings') m.innerHTML = settingsHTML();
    else if (screen === 'setsub') m.innerHTML = setSubHTML(screenArg);
    if (screen === 'home') bindHome();
  }

  // ---------- Beranda ----------
  let filter = 'Semua', query = '';
  function gameCard(g) {
    const inf = gameInfo(g);
    const bd = g.badge ? `<span class="bd${g.badge === 'Baru' ? ' new' : g.soon ? ' soon' : ''}">${g.badge}</span>` : '';
    return `<button class="gcard" data-open="${g.id}" ${g.soon ? 'disabled aria-disabled="true"' : ''} aria-label="${esc(g.name)}${g.soon ? ', segera hadir' : ''}">${bd}<img src="${g.icon}" alt="" width="52" height="52"><span class="nm">${esc(g.name)}</span><span class="mt">${inf.star ? starSvg(true) : ''}${esc(inf.text)}</span><span class="bar"><i style="width:${inf.pct}%"></i></span></button>`;
  }
  function filtered() {
    const q = query.trim().toLowerCase();
    return GAMES.filter((g) => (filter === 'Semua' || (filter === 'Favorit' ? S.fav.includes(g.id) : g.cat === filter)) && (!q || g.name.toLowerCase().includes(q) || g.cat.toLowerCase().includes(q) || (q === 'angka' && ['kenken', 'mine', '2048', 'lightup', 'shikaku'].includes(g.id))));
  }
  function gridHTML() {
    const list = filtered();
    if (!list.length) {
      if (query) return `<div class="card empty"><span class="ic">${ic('search')}</span><h2 class="h2">Belum ada game "${esc(query)}"</h2><p>Coba kata lain, misalnya nama game atau jenisnya seperti "grid", "angka", atau "coding".</p><div class="row"><button class="btn" data-clear>Hapus pencarian</button><button class="btn pri" data-all>Lihat semua game</button></div></div>`;
      return `<div class="card empty"><span class="ic">${ic('heart')}</span><h2 class="h2">Belum ada favorit</h2><p>Buka halaman game, lalu ketuk tombol Favorit supaya game itu muncul di sini.</p></div>`;
    }
    return `<div class="games">${list.map(gameCard).join('')}</div>`;
  }
  function homeHTML() {
    const counts = { Semua: GAMES.length }; GAMES.forEach((g) => (counts[g.cat] = (counts[g.cat] || 0) + 1));
    const last = S.last && gameById(S.last.game);
    let cont = '';
    if (last) {
      const lvTxt = S.last.level === 'daily' ? 'Tantangan Harian' : last.native ? (S.last.level === 'daily' ? 'Tantangan Harian' : last.id === '2048' ? 'Lanjut main' : `Level ${S.last.level + 1}`) : 'Buka lagi';
      cont = `<button class="cont" data-cont><span class="pl">${ic('play')}</span><span><small>LANJUTKAN</small><b>${esc(last.name)} · ${lvTxt}</b><span>Tersimpan otomatis</span></span></button>`;
    } else cont = `<button class="cont" data-open="lightsout"><span class="pl">${ic('play')}</span><span><small>MULAI DI SINI</small><b>Lights Out</b><span>Game paling ringan untuk pemanasan</span></span></button>`;
    const done = !!S.daily.done[todayKey()];
    const daily = `<button class="daily" data-daily><small>${ic('cal')}TANTANGAN HARIAN</small><b>Light Up 7×7</b><span>${done ? 'Selesai hari ini · +5 ★' : `Seri ${S.daily.streak || 0} hari · +5 ★ bonus`}</span></button>`;
    const chips = ['Semua', 'Grid', 'Gerak', 'Coding', 'Favorit'].map((c) => `<button class="chip${filter === c ? ' on' : ''}${c === 'Favorit' ? ' fav' : ''}" data-filter="${c}" aria-pressed="${filter === c}" aria-label="${c}${counts[c] ? ', ' + counts[c] + ' game' : ''}">${c === 'Favorit' ? ic('heart') + '<span class="lbl">Favorit</span>' : c}${counts[c] ? '<span class="cnt"> · ' + counts[c] + '</span>' : ''}</button>`).join('');
    return `<div class="scr" id="homeScr"><div class="home-top"><div><h1 class="h1">${greeting()}</h1><p class="sub">${GAMES.length} game · ${totalStars()} ★ ${esc(activeTheme().w.noun)} terkumpul</p></div>
      <label class="search">${ic('search')}<input id="q" type="search" placeholder="Cari game…" aria-label="Cari game" value="${esc(query)}" autocomplete="off">${query ? '<button class="xbtn" data-clear aria-label="Hapus pencarian">×</button>' : ''}</label></div>
      <div class="hero">${cont}${daily}</div><div class="chips one" role="group" aria-label="Kategori">${chips}</div><div id="grid">${gridHTML()}</div></div>`;
  }
  function bindHome() {
    const q = $('#q'); if (!q) return;
    q.addEventListener('input', () => { query = q.value; $('#grid').innerHTML = gridHTML(); const lab = q.parentElement; const x = lab.querySelector('.xbtn'); if (query && !x) lab.insertAdjacentHTML('beforeend', '<button class="xbtn" data-clear aria-label="Hapus pencarian">×</button>'); if (!query && x) x.remove(); });
  }
  $('#main').addEventListener('click', (e) => {
    const t = e.target;
    let b;
    if ((b = t.closest('[data-filter]'))) { filter = b.dataset.filter; render(); return; }
    if (t.closest('[data-clear]')) { query = ''; render(); setTimeout(() => $('#q') && $('#q').focus(), 0); return; }
    if (t.closest('[data-all]')) { query = ''; filter = 'Semua'; render(); return; }
    if ((b = t.closest('[data-open]'))) { openGame(b.dataset.open); return; }
    if (t.closest('[data-cont]')) { const g = gameById(S.last.game); if (S.last.level === 'daily') { startDaily(); return; } if (g.native) { if (S.last.level === 'daily') startDaily(); else startLevel(g.id, S.last.level); } else openEmbed(g.id); return; }
    if (t.closest('[data-daily]')) { startDaily(); return; }
  });

  function openGame(id) { const g = gameById(id); if (!g || g.soon) return; if (g.native) go('levels', id); else openEmbed(id); }

  // ---------- Pilih level ----------
  function lvState(id, lv) { return (S.prog[id] || {})[lv]; }
  function isOpen(id, lv) { const { idx } = tierInfo(id, lv); if (idx === 0) return true; return !!lvState(id, lv - 1) || !!lvState(id, lv); }
  function tierInfo(id, lv) { let from = 0; for (const [ti, t] of G[id].tiers.entries()) { if (lv < from + t.count) return { tier: t, ti, idx: lv - from, from }; from += t.count; } return { tier: null, ti: -1, idx: 0, from: 0 }; }
  function nextLevel(id) { const ti = S.tier[id] || 0; const t = G[id].tiers[ti]; let from = 0; for (let i = 0; i < ti; i++) from += G[id].tiers[i].count; for (let i = from; i < from + t.count; i++) if (!lvState(id, i)) return i; return from; }
  function levelsHTML(id) {
    const def = G[id], g = gameById(id); const ti = S.tier[id] || 0; const fav = S.fav.includes(id);
    const head = `<div class="lv-head"><button class="ibtn" data-go="home" aria-label="Kembali ke Beranda">${ic('back')}</button><img src="${g.icon}" alt=""><div style="flex:1;min-width:0"><h1 class="h1">${esc(def.name)}</h1><p class="sub">${g.cat} · ${gameInfo(g).text}${id !== '2048' ? ' ★' : ''}</p></div><button class="btn${fav ? ' soft' : ''}" data-fav="${id}" aria-pressed="${fav}">${ic('heart')}${fav ? 'Favorit' : 'Favoritkan'}</button></div>`;
    const rules = `<div class="card box rulesbox"><h2 class="h2">Cara main</h2><ul>${def.rules.map((r) => `<li>${r}</li>`).join('')}</ul></div>`;
    if (def.endless) {
      const cur = S.cur[id];
      return `<div class="scr">${head}<div class="lv-wrap"><div class="lv-main"><div class="card box"><h2 class="h2">Mode klasik 4×4</h2><div class="kv"><span>Skor terbaik</span><b>${S.prog['2048'] && S.prog['2048'].bestScore || 0}</b></div><div class="kv"><span>Ubin terbaik</span><b>${S.best2048 || '-'}</b></div><div class="kv"><span>Bintang</span>${starsHtml(gameStars('2048'))}</div><p>★ ubin 512 · ★★ ubin 1024 · ★★★ ubin 2048</p><button class="btn pri" data-start="0">${ic('play')}${cur ? 'Lanjutkan permainan' : 'Main'}</button></div></div><div class="lv-side">${rules}</div></div></div>`;
    }
    const t = def.tiers[ti]; let from = 0; for (let i = 0; i < ti; i++) from += def.tiers[i].count;
    let grid = '', nextL = nextLevel(id);
    for (let i = from; i < from + t.count; i++) {
      const st = lvState(id, i), open = isOpen(id, i);
      if (!open) grid += `<button class="lvb" disabled aria-label="Level ${i - from + 1} terkunci">${ic('lock')}</button>`;
      else if (i === nextL && !st) grid += `<button class="lvb next" data-start="${i}" aria-label="Level ${i - from + 1}, lanjut">${i - from + 1}<small>LANJUT</small></button>`;
      else grid += `<button class="lvb" data-start="${i}" aria-label="Level ${i - from + 1}${st ? ', ' + st.stars + ' bintang' : ''}">${i - from + 1}${st ? starsHtml(st.stars) : ''}</button>`;
    }
    const done = Object.keys(S.prog[id] || {}).filter((k) => +k >= from && +k < from + t.count);
    const st = done.reduce((a, k) => a + S.prog[id][k].stars, 0); const times = done.map((k) => S.prog[id][k].best).filter(Boolean);
    const avg = times.length ? fmt(times.reduce((a, b) => a + b, 0) / times.length) : '-';
    const tabs = `<div class="seg" role="tablist" aria-label="Tingkat kesulitan">${def.tiers.map((x, i) => `<button role="tab" aria-selected="${i === ti}" class="${i === ti ? 'on' : ''}" data-tier="${i}">${x.name} · ${x.label}</button>`).join('')}</div>`;
    const side = `${rules}<div class="card box"><h2 class="h2">${t.name}</h2><div class="kv"><span>Selesai</span><b>${done.length} / ${t.count}</b></div><div class="kv"><span>Bintang</span><b>${st} / ${t.count * 3}</b></div><div class="kv"><span>Waktu rata-rata</span><b>${avg}</b></div></div><button class="btn pri" data-start="${nextL}">${ic('play')}Main Level ${nextL - from + 1}</button>`;
    return `<div class="scr">${head}<div class="lv-wrap"><div class="lv-main">${tabs}<div class="lvgrid">${grid}</div></div><div class="lv-side">${side}</div></div></div>`;
  }
  $('#main').addEventListener('click', (e) => {
    let b;
    if ((b = e.target.closest('[data-tier]'))) { S.tier[screenArg] = +b.dataset.tier; save(); render(); }
    else if ((b = e.target.closest('[data-start]'))) startLevel(screenArg, +b.dataset.start);
    else if ((b = e.target.closest('[data-fav]'))) { const id = b.dataset.fav; S.fav = S.fav.includes(id) ? S.fav.filter((x) => x !== id) : S.fav.concat(id); save(); render(); toast(S.fav.includes(id) ? 'Ditambahkan ke Favorit.' : 'Dihapus dari Favorit.'); }
  });

  // ---------- Layar game ----------
  const fmt = (s) => { s = Math.round(s); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  let tickT = 0;
  function startDaily() { const key = todayKey(); startLevel('lightup', 'daily', { seed: 'daily-' + key }); }
  function startLevel(id, level, opt = {}) {
    const def = G[id];
    const curKey = level === 'daily' ? 'daily' : id;
    let saved = S.cur[curKey]; if (saved && (saved.level !== level || (level === 'daily' && saved.date !== todayKey()))) saved = null;
    const puz = level === 'daily' ? def.make(0, opt.seed) : def.make(level);
    if (!puz) { toast('Papan gagal dibuat. Coba level lain.'); return; }
    game = { id, def, level, puz, curKey, elapsed: saved ? saved.time || 0 : 0, paused: false, won: false, last: performance.now() };
    S.last = { game: id, level }; S.played[id] = true; save();
    screen = 'game'; document.body.classList.add('nonav', 'ingame'); document.body.classList.remove('nonav-wide'); renderNav();
    const m = $('#main');
    const lvName = level === 'daily' ? 'Tantangan Harian' : def.endless ? 'Klasik' : `Level ${tierInfo(id, level).idx + 1}`;
    const sub = level === 'daily' ? `Light Up 7×7 · ${todayKey()}` : def.endless ? '4×4 · tersimpan otomatis' : `${tierInfo(id, level).tier.name} · ${puz.size} · tersimpan otomatis`;
    const tgt = def.starText(puz);
    m.innerHTML = `<div class="gscr"><div class="gtop"><div class="row" style="min-width:0"><button class="ibtn" data-gback aria-label="Kembali">${ic('back')}</button><div class="gtitle"><h1>${esc(def.name)}<span class="lvn"> · ${lvName}</span></h1><p id="gsub"><span class="lvp">${lvName} · </span>${esc(sub)}</p></div></div>
      <div class="row" style="gap:8px"><span class="pill" id="timer" ${S.set.timer ? '' : 'hidden'}>${ic('clock')}<span>00:00</span></span><button class="ibtn portrait-only" data-rules aria-label="Cara main">${ic('help')}</button><button class="ibtn" data-pause aria-label="Jeda">${ic('pause')}</button></div></div>
      <div class="gbody"><div class="stagewrap"><div class="stage" id="stage"></div><div id="hintSlot"></div></div>
      <div class="gpanel"><div class="card box rulesbox"><h2 class="h2">Cara main</h2><ul>${def.rules.map((r) => `<li>${r}</li>`).join('')}</ul></div>
      <div class="card box tgtbox"><span class="muted" style="font-size:13px;font-weight:600">Target bintang</span>${tgt.map((x) => `<div class="kv"><b>${x}</b></div>`).join('')}</div>
      <div class="status" id="gstatus" role="status"></div><div class="spacer"></div>
      <div class="tools"><button class="btn" data-undo>${ic('undo')}<span id="undoLbl">Batal</span></button>${def.endless ? '' : `<button class="btn" data-redo>${ic('redo')}Ulangi</button>`}<button class="btn soft" data-hint>${ic('bulb')}Petunjuk</button></div>
      ${def.endless ? `<button class="btn" data-restart>${ic('reset')}Main dari awal</button>` : ''}
      ${def.mount && G[id] && (id === 'lightup' || id === 'flow') ? `<button class="btn pri" data-check id="checkBtn">Cek Jawaban</button>` : ''}</div></div></div>`;
    const api = {
      changed: () => { updateGameUI(); persistGame(); },
      win: (r) => onWin(r), lose: (r) => onLose(r), toast, sound,
      settings: () => S.set,
      milestone: (r) => on2048Milestone(r), score: (sc) => { const p = (S.prog['2048'] = S.prog['2048'] || {}); if (sc > (p.bestScore || 0)) { p.bestScore = sc; save(); } }
    };
    ctrl = def.mount($('#stage'), puz, saved ? saved.state : null, api);
    updateGameUI();
    clearInterval(tickT); tickT = setInterval(tick, 500);
  }
  function tick() {
    if (!game || screen !== 'game') return; const now = performance.now();
    if (!game.paused && !game.won && document.visibilityState === 'visible' && !dlgOpen()) game.elapsed += (now - game.last) / 1000;
    game.last = now; const t = $('#timer span'); if (t) t.textContent = fmt(game.elapsed);
  }
  function updateGameUI() {
    if (!ctrl || !game) return;
    const st = $('#gstatus'); if (st) st.textContent = ctrl.status();
    const u = $('[data-undo]'); if (u) u.disabled = !ctrl.canUndo();
    const r = $('[data-redo]'); if (r) r.disabled = !ctrl.canRedo();
    const ul = $('#undoLbl'); if (ul) ul.textContent = ctrl.undoLabel ? ctrl.undoLabel() : 'Batal';
    const c = $('#checkBtn'); if (c) c.disabled = !(ctrl.canCheck && ctrl.canCheck()) || game.won;
  }
  function persistGame() {
    if (!game || !ctrl || game.won) return;
    S.cur[game.curKey] = { level: game.level, state: ctrl.state(), time: Math.round(game.elapsed), date: game.level === 'daily' ? todayKey() : undefined };
    save();
  }
  function leaveGame() { if (!game) return; persistGame(); save(true); ctrl && ctrl.destroy && ctrl.destroy(); clearInterval(tickT); ctrl = null; game = null; }
  function showHint(text) {
    const slot = $('#hintSlot'); if (!slot) return;
    slot.innerHTML = text ? `<div class="hintbox" role="status">${ic('bulb')}<span>${esc(text)}</span><button aria-label="Tutup petunjuk" data-hintx>×</button></div>` : '';
  }
  $('#main').addEventListener('click', async (e) => {
    if (screen !== 'game' || !ctrl) return;
    const t = e.target;
    if (t.closest('[data-gback]')) { gameBack(); return; }
    if (t.closest('[data-hintx]')) { showHint(''); return; }
    if (t.closest('[data-undo]')) { ctrl.undo(); updateGameUI(); persistGame(); return; }
    if (t.closest('[data-redo]')) { ctrl.redo(); updateGameUI(); persistGame(); return; }
    if (t.closest('[data-rules]')) { const d = game.def; openDlg(`<h2 id="dlgTitle">Cara main ${esc(d.name)}</h2><ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;color:var(--mut);line-height:1.5">${d.rules.map((r) => `<li>${r}</li>`).join('')}</ul><p style="font-weight:600;color:var(--ink)">${d.starText(game.puz).join(' · ')}</p><div class="dlg-acts"><button class="btn pri" data-v="true" data-focus>Mengerti</button></div>`); return; }
    if (t.closest('[data-hint]')) {
      const ok = await confirmDlg('Pakai petunjuk?', game.def.endless ? 'Petunjuk akan menyarankan arah geser terbaik.' : 'Petunjuk membantu satu langkah, tapi bisa mengurangi bintang di level ini.', 'Pakai petunjuk');
      if (!ok || !ctrl) return; const h = ctrl.hint(); showHint(h || 'Tidak ada petunjuk untuk posisi ini.'); persistGame(); return;
    }
    if (t.closest('[data-restart]')) { if (await confirmDlg('Main dari awal?', 'Permainan 2048 yang sekarang akan diganti dengan papan baru.', 'Main dari awal')) { ctrl.reset(); showHint(''); persistGame(); } return; }
    if (t.closest('[data-pause]')) { pauseMenu(); return; }
    if (t.closest('[data-check]')) {
      if (!ctrl.canCheck || !ctrl.canCheck()) return;
      if (S.set.confirm) {
        const ok = await confirmDlg('Kirim jawaban?', 'Jawaban akan dicek sekarang. Kalau masih ada yang salah, kamu bisa lanjut main tanpa kehilangan progres.', 'Ya, kirim', 'Belum, cek lagi', '<label class="chk"><input type="checkbox" id="noask">Jangan tanya lagi (bisa diubah di Pengaturan)</label>');
        const na = $('#noask'); if (na && na.checked) { S.set.confirm = false; save(); }
        if (!ok) return;
      }
      const r = ctrl.check(); if (r && !r.ok) { sound('bad'); toast(r.msg); } persistGame(); updateGameUI();
    }
  });
  async function pauseMenu() {
    if (!game) return; game.paused = true; const st = $('#stage'); st.classList.add('paused'); st.insertAdjacentHTML('beforeend', `<div class="pausecover"><h2 class="h2">Permainan dijeda</h2><p class="muted" style="margin:0">Papan disembunyikan & timer berhenti.</p></div>`);
    const v = await openDlg(`<h2 id="dlgTitle">Jeda</h2><p>Progres tersimpan otomatis.</p><div class="dlg-col"><button class="btn pri" data-v="resume" data-focus>${ic('play')}Lanjut main</button><button class="btn" data-v="restart">${ic('reset')}Mulai ulang level</button><button class="btn" data-v="exit">${ic('back')}${game.level === 'daily' ? 'Kembali ke Beranda' : 'Kembali ke daftar level'}</button></div>`);
    if (!game) return; game.paused = false; st.classList.remove('paused'); const pc = st.querySelector('.pausecover'); pc && pc.remove(); game.last = performance.now();
    if (v === 'restart') { if (await confirmDlg('Mulai ulang level?', 'Papan kembali ke awal. Petunjuk yang sudah dipakai tetap dihitung.', 'Mulai ulang')) { ctrl.reset(); game.elapsed = 0; showHint(''); persistGame(); } }
    else if (v === 'exit') exitGame();
  }
  function exitGame() { const g = game; if (!g) return; if (g.level === 'daily') go('home'); else go('levels', g.id); }
  async function gameBack() {
    if (!game) return;
    if (game.won) { exitGame(); return; }
    const ok = await confirmDlg('Keluar dari permainan?', 'Progres papan ini tersimpan. Kamu bisa melanjutkannya nanti.', 'Keluar');
    if (ok) exitGame();
  }
  function onWin(r) {
    if (!game || game.won) return; game.won = true; tick();
    const id = game.id, lv = game.level, time = Math.round(game.elapsed);
    let extra = '';
    if (lv === 'daily') {
      const k = todayKey(); if (!S.daily.done[k]) { const y = new Date(); y.setDate(y.getDate() - 1); S.daily.streak = S.daily.last === todayKey(y) ? (S.daily.streak || 0) + 1 : 1; S.daily.best = Math.max(S.daily.best || 0, S.daily.streak); S.daily.last = k; S.daily.done[k] = true; extra = ` · +5 ★ bonus · seri ${S.daily.streak} hari`; }
      delete S.cur.daily;
    } else {
      const p = (S.prog[id] = S.prog[id] || {}); const prev = p[lv];
      const rec = prev && prev.best && time < prev.best;
      p[lv] = { stars: Math.max(r.stars, prev ? prev.stars : 0), best: prev && prev.best ? Math.min(prev.best, time) : time };
      if (rec) extra = ' · rekor baru!';
      delete S.cur[id];
    }
    if (!S.fastest || time < S.fastest) S.fastest = time;
    const d = todayKey(); S.log[d] = (S.log[d] || 0) + 1;
    save(true); updateGameUI(); sound('win'); confetti(activeTheme().conf, activeTheme().w.cf);
    const hasNext = lv !== 'daily' && lv + 1 < levelCount(id) && tierInfo(id, lv + 1).ti === tierInfo(id, lv).ti;
    setTimeout(async () => {
      const big = `<div class="wstars">${starSvg(r.stars >= 1)}${starSvg(r.stars >= 2, 'm')}${starSvg(r.stars >= 3)}</div>`;
      const v = await openDlg(`${big}<h2 id="dlgTitle">${lv === 'daily' ? 'Tantangan selesai!' : 'Level selesai!'}</h2><p>Waktu ${fmt(time)} · ${esc(r.detail || '')}${extra}</p><div class="dlg-acts"><button class="btn" data-v="again">${ic('redo')}Ulangi</button><button class="btn" data-v="list">${lv === 'daily' ? 'Beranda' : 'Daftar level'}</button></div>${hasNext ? `<button class="btn pri" data-v="next" data-focus>Level ${tierInfo(id, lv + 1).idx + 1} →</button>` : ''}`, 'win');
      if (v === 'next') startLevel(id, lv + 1); else if (v === 'again') { delete S.cur[game ? game.curKey : id]; startLevel(id, lv, lv === 'daily' ? { seed: 'daily-' + todayKey() } : {}); } else if (v === 'list' || v === false) exitGame();
    }, 450);
  }
  async function onLose(r) {
    const v = await openDlg(`<h2 id="dlgTitle">${r.title}</h2><p>${r.text}</p><div class="dlg-col"><button class="btn pri" data-v="undo" data-focus>${ic('undo')}Batalkan langkah</button><button class="btn" data-v="restart">${ic('reset')}Ulang level</button></div>`);
    if (!ctrl) return;
    if (v === 'restart') { ctrl.reset(); game.elapsed = 0; } else r.undo();
    persistGame(); updateGameUI();
  }
  function on2048Milestone(r) {
    S.best2048 = Math.max(S.best2048, Math.max(...ctrl.state().grid)); save(true); sound('win'); confetti(activeTheme().conf, activeTheme().w.cf);
    const d = todayKey(); S.log[d] = (S.log[d] || 0) + 1;
    openDlg(`<div class="wstars">${starSvg(r.stars >= 1)}${starSvg(r.stars >= 2, 'm')}${starSvg(r.stars >= 3)}</div><h2 id="dlgTitle">${r.stars >= 3 ? 'Kamu mencapai 2048!' : 'Target baru tercapai!'}</h2><p>${esc(r.detail)}</p><div class="dlg-acts"><button class="btn pri" data-v="true" data-focus>Lanjut main</button></div>`, 'win');
  }

  // ---------- Game milikmu (dibuka di dalam Arena) ----------
  const IOS_APP = (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches);
  function openEmbed(id) {
    const g = gameById(id); S.last = { game: id, level: null }; S.played[id] = true; save();
    screen = 'embed'; screenArg = id; document.body.classList.add('nonav', 'nonav-wide', 'ingame'); renderNav();
    $('#main').innerHTML = `<div class="embed"><div class="eload" id="eload">Memuat ${esc(g.name)}…</div><iframe id="eframe" title="${esc(g.name)}" src="${g.path}?arena=1" allow="fullscreen"></iframe>${IOS_APP ? `<button class="efab" data-eback aria-label="Kembali ke Arena Logika"><img src="icon.svg" alt=""></button>` : ''}</div>`;
    const fr = $('#eframe');
    fr.addEventListener('load', () => {
      const l = $('#eload'); l && l.remove();
      try { const d = fr.contentDocument; ['click', 'touchend', 'pointerup', 'keydown'].forEach((t) => d.addEventListener(t, () => guard(true), { capture: true, passive: true })); syncEmbedColor(fr); } catch (e) {}
    });
  }
  // Warna bar atas & latar mengikuti game yang sedang dibuka (termasuk saat tema game diganti)
  let embedObs = null;
  function syncEmbedColor(fr) {
    if (embedObs) { embedObs.disconnect(); embedObs = null; }
    let d; try { d = fr.contentDocument; } catch (e) { return; } if (!d) return;
    const apply = () => {
      if (screen !== 'embed') return;
      const m = d.querySelector('meta[name="theme-color"]');
      let bg = ''; try { bg = getComputedStyle(d.body).backgroundColor; if (!bg || bg === 'rgba(0, 0, 0, 0)') bg = getComputedStyle(d.documentElement).backgroundColor; } catch (e) {}
      if (bg === 'rgba(0, 0, 0, 0)') bg = '';
      const c = (m && m.content) || bg; if (!c) return;
      const meta = $('meta[name="theme-color"]'); if (meta) meta.content = c;
      const box = $('.embed'); if (box) box.style.background = bg || c;
      document.documentElement.style.background = bg || c; document.body.style.background = bg || c;
    };
    apply(); setTimeout(apply, 400);
    try { embedObs = new MutationObserver(apply); embedObs.observe(d.documentElement, { subtree: true, attributes: true, attributeFilter: ['content', 'class', 'style', 'data-theme'] }); } catch (e) {}
  }
  function unsyncEmbed() { if (embedObs) { embedObs.disconnect(); embedObs = null; } document.documentElement.style.background = ''; document.body.style.background = ''; applyTheme(); }

  // Tombol kembali ditekan di beranda game -> pilihan kembali ke Arena / keluar / batal
  async function embedExitAsk() {
    if (dlgOpen() || screen !== 'embed') return;
    const g = gameById(screenArg);
    const v = await openDlg(`<h2 id="dlgTitle">Keluar dari ${esc(g ? g.name : 'game')}?</h2><p>Progres permainanmu sudah tersimpan.</p><div class="dlg-col"><button class="btn pri" data-v="arena" data-focus>${ic('home')}Kembali ke Arena</button><button class="btn" data-v="exit">${ic('back')}Keluar dari game</button><button class="btn" data-v="false">Batal keluar</button></div><p style="font-size:13px">Keluar dari game akan menutup Arena Logika.</p>`);
    if (v === 'arena') go('home'); else if (v === 'exit') exitApp();
  }
  window.addEventListener('message', (e) => {
    const fr = $('#eframe'); if (!fr || e.source !== fr.contentWindow) return;
    if (e.data && e.data.type === 'arena-exit') embedExitAsk();
  });
  $('#main').addEventListener('click', (e) => { if (e.target.closest('[data-eback]')) embedExitAsk(); });

  // ---------- Progres ----------
  function achievements() {
    const levels = GAMES.filter((g) => g.native).reduce((a, g) => a + Object.keys(S.prog[g.id] || {}).filter((k) => k !== 'bestScore').length, 0);
    const three = GAMES.filter((g) => g.native && g.id !== '2048').reduce((a, g) => a + Object.values(S.prog[g.id] || {}).filter((p) => p.stars === 3).length, 0);
    const played = GAMES.filter((g) => !g.soon && (S.played[g.id] || gameInfo(g).n > 0)).length;
    const avail = GAMES.filter((g) => !g.soon).length;
    const cnt = (id) => Object.keys(S.prog[id] || {}).length;
    return [
      ['Langkah Pertama', 'Selesaikan 1 level', levels >= 1], ['Pemula Sejati', 'Selesaikan 10 level', levels >= 10], ['Kilat', 'Selesai dalam < 1 menit', S.fastest !== null && S.fastest < 60],
      ['Tanpa Petunjuk', '20 level bintang 3', three >= 20], ['Penjelajah', 'Main 5 game berbeda', played >= 5], ['Lengkap', `Main semua ${avail} game`, played >= avail],
      ['Rajin', 'Seri harian 7 hari', (S.daily.best || 0) >= 7], ['Maraton', 'Seri harian 30 hari', (S.daily.best || 0) >= 30], ['Kolektor', 'Kumpulkan 200 ★', totalStars() >= 200],
      ['Penjinak Ranjau', 'Mine Logic: 15 level', cnt('mine') >= 15], ['Penerang', 'Light Up: 15 level', cnt('lightup') >= 15], ['Master 2048', 'Capai ubin 2048', S.best2048 >= 2048]
    ];
  }
  function progressHTML() {
    const tot = totalStars(); const avail = GAMES.filter((g) => !g.soon);
    const played = avail.filter((g) => S.played[g.id] || gameInfo(g).n > 0).length;
    const wins = Object.values(S.log).reduce((a, b) => a + b, 0);
    const tiles = `<div class="tiles"><div class="card tile"><b style="color:#B45309">${tot}</b><span>Bintang terkumpul</span></div><div class="card tile"><b>${played}/${avail.length}</b><span>Game dimainkan</span></div><div class="card tile"><b style="color:#C2410C">${S.daily.streak || 0} hari</b><span>Seri harian</span></div><div class="card tile"><b>${wins}</b><span>Puzzle selesai di Arena</span></div></div>`;
    if (!played) return `<div class="scr"><h1 class="h1">Progres</h1>${tiles}<div class="card empty"><span class="ic">${ic('trophy')}</span><h2 class="h2">Belum ada progres</h2><p>Selesaikan puzzle pertamamu untuk mulai mengumpulkan bintang, rekor, dan pencapaian.</p><button class="btn pri" data-go="home">${ic('play')}Mulai main</button><p style="font-size:13px">Saran untuk pemula: Lights Out, 2048, atau Flow Connect</p></div></div>`;
    const list = avail.map((g) => { const i = gameInfo(g); return `<button class="gprog" data-open="${g.id}" style="width:100%;border-left:0;border-right:0;border-bottom:0;background:transparent;text-align:left;color:inherit;min-height:56px"><img src="${g.icon}" alt=""><div style="flex:1;display:flex;flex-direction:column;gap:5px"><div class="kv"><b>${esc(g.name)}</b><span>${esc(i.text)}${i.star ? ' ★' : ''}</span></div><div class="bar"><i style="width:${i.pct}%"></i></div></div></button>`; }).join('');
    const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { k: todayKey(d), n: S.log[todayKey(d)] || 0, l: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()] }; });
    const mx = Math.max(1, ...days.map((d) => d.n));
    const week = `<div class="card box"><h2 class="h2">Puzzle selesai 7 hari terakhir</h2><div class="week">${days.map((d, i) => `<div><b>${d.n}</b><i class="${i === 6 ? 'today' : ''}" style="height:${Math.round(d.n / mx * 100)}px"></i><span class="muted">${d.l}</span></div>`).join('')}</div><p>Hitungan ini dari 5 game baru dan Tantangan Harian. Game milikmu mencatat progresnya sendiri.</p></div>`;
    const ach = achievements(); const got = ach.filter((a) => a[2]).length;
    const achs = `<div class="card box"><h2 class="h2">Pencapaian · ${got}/${ach.length}</h2><div class="achs">${ach.map(([n, d, ok]) => `<div class="ach${ok ? ' on' : ''}"><span class="ai">${ic('trophy')}</span><span><b>${n}</b><small>${d}</small></span></div>`).join('')}</div></div>`;
    return `<div class="scr"><h1 class="h1">Progres</h1>${tiles}<div class="pgrid"><div class="card box"><h2 class="h2">Per game</h2>${list}</div>${week}</div>${achs}</div>`;
  }

  // ---------- Tema ----------
  let thGroup = 'Semua';
  function themesHTML() {
    const tot = totalStars(); const unlocked = THEMES.filter((t) => t.cost <= tot).length;
    const list = THEMES.filter((t) => thGroup === 'Semua' || t.group === thGroup);
    const cards = list.map((t) => {
      const locked = t.cost > tot, cur = t.id === S.theme, sel = t.id === (previewTheme || S.theme);
      const mini = '100101011'.split('').map((ch) => `<i style="background:${ch === '1' ? t.c.acc : t.c.surf};${ch === '1' ? '' : 'box-shadow:inset 0 0 0 1px rgba(128,128,128,.3)'}"></i>`).join('');
      const status = cur ? `<b style="color:var(--acc);font-family:var(--font);font-size:12px;padding:0">Dipakai</b>` : locked ? `${ic('lock')}${t.cost} ★` : 'Terbuka';
      const fxp = t.w.fx !== 'none' ? [0, 1, 2, 3].map((i) => `<i class="fx fx-${t.w.fx}" style="left:${18 + i * 22}%;top:${20 + (i % 2) * 40}%;animation-delay:-${i * 1.3}s;--c:${t.conf[i % t.conf.length]};--fxc:${t.w.fx === 'stars' ? '#fff' : t.conf[0]}"></i>`).join('') : '';
      return `<button class="thc${sel ? ' sel' : ''}${locked ? ' locked' : ''}" data-theme="${t.id}" aria-pressed="${sel}" aria-label="Tema ${t.name}${locked ? `, terkunci, butuh ${t.cost} bintang` : ''}"><span class="pv" style="background:${t.w.bgx || t.c.bg}">${fxp}<span class="mini">${mini}</span><span class="dot" style="background:${t.c.acc}"></span></span><b style="font-family:'${t.w.head}',var(--font);${t.w.head === 'Press Start 2P' ? 'font-size:10px' : ''}">${t.name}</b><small class="tg">${esc(t.w.tags[0])}</small><small>${status}</small></button>`;
    }).join('');
    const mode = `<div class="seg" role="radiogroup" aria-label="Mode">${[['light', 'Terang'], ['dark', 'Gelap'], ['auto', 'Otomatis']].map(([k, n]) => `<button role="radio" aria-checked="${S.mode === k}" class="${S.mode === k ? 'on' : ''}" data-mode="${k}">${n}</button>`).join('')}</div>`;
    const chips = ['Semua', ...GROUPS].map((g) => `<button class="chip${thGroup === g ? ' on' : ''}" data-thg="${g}">${g === 'Semua' ? 'Semua · 30' : g}</button>`).join('');
    const pv = previewTheme && previewTheme !== S.theme ? byId(previewTheme) : null;
    const bar = pv ? `<div class="thbar"><span class="t"><b>${pv.name} dipilih</b><span class="tags">${pv.w.tags.map((x) => `<em>${esc(x)}</em>`).join('')}</span><span>Ketuk latar untuk mencoba percikannya. Belum dipakai sampai kamu konfirmasi.</span></span><span class="acts"><button class="btn ghost" data-thcancel>Batal</button><button class="btn inv" data-thok>Pakai tema</button></span></div>` : '';
    return `<div class="scr"><div class="between" style="flex-wrap:wrap"><div><h1 class="h1">Tema</h1><p class="sub">Berlaku untuk 5 game baru & menu Arena · ${unlocked} dari 30 terbuka</p></div>${mode}</div>
      <div class="chips">${chips}</div><div class="thgrid">${cards}</div><p class="muted" style="margin:0;font-size:13px">Mode Gelap memakai pasangan gelap dari tema terang. Game milikmu (Shikaku, Slitherlink, KenKen, Sokoban, Masyu, Kandang Dua) tetap memakai tema pilihannya sendiri.</p>${bar}</div>`;
  }
  $('#main').addEventListener('click', (e) => {
    if (screen !== 'themes') return; let b;
    if ((b = e.target.closest('[data-theme]'))) {
      const t = byId(b.dataset.theme);
      if (t.cost > totalStars()) { toast(`Tema ${t.name} terbuka setelah kamu punya ${t.cost} ★ (sekarang ${totalStars()} ★).`); return; }
      previewTheme = t.id === S.theme ? null : t.id; applyTheme(); const sc = $('.scr').scrollTop; render(); $('.scr').scrollTop = sc; sound('tap');
    } else if ((b = e.target.closest('[data-thg]'))) { thGroup = b.dataset.thg; render(); }
    else if ((b = e.target.closest('[data-mode]'))) { S.mode = b.dataset.mode; save(); applyTheme(); render(); }
    else if (e.target.closest('[data-thcancel]')) { previewTheme = null; applyTheme(); render(); }
    else if ((b = e.target.closest('[data-thok]'))) {
      const id = previewTheme, nt = byId(id), rc = b.getBoundingClientRect();
      wipe(rc.left + rc.width / 2, rc.top + rc.height / 2, nt.c.acc, () => { S.theme = id; previewTheme = null; save(true); applyTheme(); render(); });
      setTimeout(() => { confetti(nt.conf, nt.w.cf); sound('win'); toast(`Tema ${nt.name} dipakai.`); }, 500);
    }
  });

  // ---------- Pengaturan ----------
  const sw = (k, on) => `<button class="sw" role="switch" aria-checked="${!!on}" data-sw="${k}" aria-label="${k}"></button>`;
  const srow = (t, d, ctrlH) => `<div class="srow"><span class="tx"><b>${t}</b>${d ? `<span>${d}</span>` : ''}</span>${ctrlH}</div>`;
  const segSet = (key, opts, cur) => `<div class="seg">${opts.map(([v, n]) => `<button class="${String(cur) === String(v) ? 'on' : ''}" data-setv="${key}:${v}" aria-pressed="${String(cur) === String(v)}">${n}</button>`).join('')}</div>`;
  const SECTIONS = {
    view: ['Tampilan', 'text', () => `<button class="srow" data-go="themes"><span class="tx"><b>Tema</b><span>${byId(S.theme).name} · berlaku untuk menu & 5 game baru</span></span>${ic('chev')}</button>${srow('Mode', 'Untuk tema yang punya versi gelap', segSet('mode', [['light', 'Terang'], ['dark', 'Gelap'], ['auto', 'Otomatis']], S.mode))}${srow('Ukuran angka di papan', '', segSet('size', [[0.9, 'A'], [1, 'A+'], [1.15, 'A++']], S.size))}`, () => `${byId(S.theme).name} · ${{ light: 'Terang', dark: 'Gelap', auto: 'Otomatis' }[S.mode]}`],
    play: ['Permainan', 'pad', () => `${srow('Konfirmasi sebelum kirim', 'Jawaban dikunci setelah tekan tombol', sw('confirm', S.set.confirm))}${srow('Tampilkan timer', 'Sembunyikan untuk main santai', sw('timer', S.set.timer))}${srow('Tandai kesalahan otomatis', 'Light Up: lampu & angka yang bentrok langsung merah', sw('autoMark', S.set.autoMark))}`, () => `${S.set.confirm ? 'Konfirmasi kirim' : 'Tanpa konfirmasi'} · timer ${S.set.timer ? 'aktif' : 'mati'}`],
    sound: ['Suara & getar', 'sound', () => `${srow('Efek suara', '', sw('sound', S.set.sound))}${srow('Getar halus saat ketuk', 'Di perangkat yang mendukung', sw('vib', S.set.vib))}`, () => `Suara ${S.set.sound ? 'aktif' : 'mati'} · getar ${S.set.vib ? 'aktif' : 'mati'}`],
    access: ['Aksesibilitas', 'access', () => `${srow('Kurangi gerakan', 'Animasi & konfeti dimatikan', sw('motion', S.set.motion))}${srow('Mode ramah buta warna', 'Nomor di titik Flow & tanda di Lights Out', sw('colorblind', S.set.colorblind))}`, () => `Kurangi gerakan ${S.set.motion ? 'aktif' : 'mati'} · buta warna ${S.set.colorblind ? 'aktif' : 'mati'}`],
    data: ['Data', 'data', () => `${srow('Cadangkan progres', 'Unduh file .json (termasuk 6 game milikmu)', '<button class="btn" data-export>Ekspor</button>')}${srow('Pulihkan progres', 'Dari file cadangan', '<button class="btn" data-import>Impor</button>')}${srow('Hapus progres Arena', 'Konfirmasi dua kali; game milikmu tidak ikut terhapus', '<button class="btn danger" data-reset>Reset</button>')}`, () => 'Ekspor · impor · reset']
  };
  const narrow = () => innerWidth < 700;
  function settingsHTML() {
    const ver = `<p class="ver">Arena Logika versi ${APP_VERSION} (${APP_DATE}) · iiddon.github.io/arena-logika</p>`;
    if (narrow()) {
      const rows = Object.entries(SECTIONS).map(([k, [n, i, , sm]]) => `<button class="catrow" data-sec="${k}"><span class="ci">${ic(i)}</span><span class="tx"><b>${n}</b><span>${esc(sm())}</span></span>${ic('chev')}</button>`).join('');
      return `<div class="scr"><h1 class="h1">Pengaturan</h1><div class="card" style="overflow:hidden">${rows}</div><div class="card box" style="flex-direction:row;align-items:center"><span class="ci" style="width:44px;height:44px;border-radius:12px;background:#DCFCE7;color:#166534;display:flex;align-items:center;justify-content:center;flex-shrink:0">${ic('check')}</span><span><b>Semua tersimpan otomatis</b><p>Perubahan langsung berlaku, tanpa tombol Simpan.</p></span></div>${ver}</div>`;
    }
    const sec = (k) => `<section class="card sect"><h2>${SECTIONS[k][0]}</h2>${SECTIONS[k][2]()}</section>`;
    return `<div class="scr"><h1 class="h1">Pengaturan</h1><div class="setcols"><div class="setcol">${sec('view')}${sec('play')}</div><div class="setcol">${sec('sound')}${sec('access')}${sec('data')}${ver}</div></div></div>`;
  }
  function setSubHTML(k) { const s = SECTIONS[k]; return `<div class="scr"><div class="row"><button class="ibtn" data-go="settings" aria-label="Kembali ke Pengaturan">${ic('back')}</button><h1 class="h1">${s[0]}</h1></div><section class="card sect">${s[2]()}</section></div>`; }
  $('#main').addEventListener('click', async (e) => {
    if (screen !== 'settings' && screen !== 'setsub') return; let b;
    if ((b = e.target.closest('[data-sec]'))) { go('setsub', b.dataset.sec); return; }
    if ((b = e.target.closest('[data-sw]'))) { const k = b.dataset.sw; S.set[k] = !S.set[k]; save(); applyTheme(); b.setAttribute('aria-checked', String(!!S.set[k])); sound('tap'); return; }
    if ((b = e.target.closest('[data-setv]'))) { const [k, v] = b.dataset.setv.split(':'); S[k] = k === 'size' ? +v : v; save(); applyTheme(); const sc = $('.scr').scrollTop; render(); $('.scr').scrollTop = sc; return; }
    if (e.target.closest('[data-export]')) { exportData(); return; }
    if (e.target.closest('[data-import]')) { importData(); return; }
    if (e.target.closest('[data-reset]')) {
      if (!(await confirmDlg('Hapus progres Arena?', 'Bintang, level, tema terbuka, dan seri harian di Arena akan dihapus. Game milikmu tidak ikut terhapus.', 'Lanjut'))) return;
      if (!(await confirmDlg('Yakin? Ini tidak bisa dibatalkan.', 'Tekan Hapus untuk benar-benar menghapus progres Arena.', 'Hapus', 'Batal'))) return;
      const keep = { theme: 'kertas', mode: S.mode, set: S.set }; S = Object.assign(defaults(), keep); save(true); applyTheme(); render(); toast('Progres Arena sudah dihapus.');
    }
  });
  const EXT_KEYS = ['shikaku-v1', 'slitherlink.v1', 'kenken-iiddon', 'sokoban-iiddon', 'masyu.v1', 'kandangdua.v1', 'flowconnect.v1', 'game2048.v1', 'minelogic.v1', 'lightup.v1', 'lightsout.v1', 'rushhour.v1'];
  function exportData() {
    const out = { app: 'arena-logika', v: 1, at: new Date().toISOString(), data: {} };
    [KEY, ...EXT_KEYS].forEach((k) => { const v = localStorage.getItem(k); if (v) out.data[k] = v; });
    const blob = new Blob([JSON.stringify(out)], { type: 'application/json' }); const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `arena-logika-${todayKey()}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('File cadangan sedang diunduh.');
  }
  function importData() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      try {
        const o = JSON.parse(await f.text()); if (!o || o.app !== 'arena-logika' || !o.data) throw 0;
        if (!(await confirmDlg('Pulihkan progres?', 'Progres di perangkat ini akan diganti dengan isi file cadangan, termasuk 6 game milikmu.', 'Pulihkan'))) return;
        Object.entries(o.data).forEach(([k, v]) => { if (k === KEY || EXT_KEYS.includes(k)) localStorage.setItem(k, v); });
        S = migrate(JSON.parse(localStorage.getItem(KEY))); applyTheme(); render(); toast('Progres berhasil dipulihkan.');
      } catch (e) { toast('File ini bukan cadangan Arena Logika.'); }
    };
    inp.click();
  }

  // ---------- Tombol kembali (Android) ----------
  let exiting = false, cw = null; const GID = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  function guard(g) { if (exiting) return; try { const st = history.state, ok = st && st.al === GID; if (!ok || (g && !st.a)) history.pushState({ al: GID, a: g ? 1 : 0 }, ''); } catch (e) {} armCW(); }
  function armCW() { if (cw || exiting || !('CloseWatcher' in window)) return; try { cw = new CloseWatcher(); cw.onclose = () => { cw = null; onBack(); setTimeout(armCW, 0); }; } catch (e) { cw = null; } }
  ['click', 'touchend', 'pointerup', 'keydown'].forEach((t) => document.addEventListener(t, () => guard(true), { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') guard(); else { persistGame(); save(true); } });
  window.addEventListener('pageshow', () => guard());
  window.addEventListener('pagehide', () => { persistGame(); save(true); });
  window.addEventListener('popstate', () => { if (exiting) { try { history.back(); } catch (e) {} return; } onBack(); guard(); });
  async function onBack() {
    if (dlgOpen()) { closeDlg(false); return; }
    if (screen === 'embed') { const fr = $('#eframe'); try { fr.contentWindow.postMessage({ type: 'arena-back' }, '*'); } catch (e) { go('home'); } return; }
    if (screen === 'game') { if ($('.hintbox')) { showHint(''); return; } gameBack(); return; }
    if (screen === 'setsub') { go('settings'); return; }
    if (screen !== 'home') { go('home'); return; }
    if (query) { query = ''; render(); return; }
    const ok = await confirmDlg('Keluar dari Arena Logika?', 'Semua progres sudah tersimpan otomatis.', 'Keluar');
    if (ok) exitApp();
  }
  function exitApp() {
    save(true); exiting = true; if (cw) { try { cw.destroy(); } catch (e) {} cw = null; }
    try { history.back(); } catch (e) {}
    setTimeout(() => { if (document.visibilityState === 'visible') { try { window.close(); } catch (e) {} toast('Tekan tombol kembali sekali lagi untuk keluar.'); setTimeout(() => { exiting = false; }, 3500); } }, 700);
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dlgOpen()) closeDlg(false); });

  // ---------- Cegah zoom tak sengaja ----------
  ['gesturestart', 'gesturechange'].forEach((t) => document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
  let lastTouch = 0; document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastTouch < 300 && !e.target.closest('input')) e.preventDefault(); lastTouch = n; }, { passive: false });
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (screen === 'settings') render(); }, 150); });

  // ---------- PWA ----------
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => { r.update && r.update(); setInterval(() => r.update(), 30 * 60e3); }).catch(() => {});
    let had = !!navigator.serviceWorker.controller, pending = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } pending = true; if (screen === 'home') location.reload(); });
    setInterval(() => { if (pending && screen === 'home' && !dlgOpen()) location.reload(); }, 2000);
  }

  // ---------- Mulai ----------
  window.__arena = { S: () => S, go, startLevel, ctrl: () => ctrl, game: () => game, openEmbed, closeDlg };
  applyTheme(); renderNav(); render(); guard();
})();
