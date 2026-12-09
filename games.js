/* Arena Logika — 5 game bawaan: Lights Out, 2048, Mine Logic, Light Up, Flow Connect.
   Setiap level dibuat dari seed tetap, jadi papannya sama di semua perangkat.
   Kontrak: game.make(level) -> puzzle; game.mount(host, puz, saved, api) -> controller. */
(function (root) {
  'use strict';

  // ---------- Util ----------
  function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return (h >>> 0) || 1; }
  function rng(seed) { let a = typeof seed === 'number' ? seed >>> 0 : hashStr(String(seed)); return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function nb4(i, w, h) { const r = (i / w) | 0, c = i % w, o = []; if (r > 0) o.push(i - w); if (r < h - 1) o.push(i + w); if (c > 0) o.push(i - 1); if (c < w - 1) o.push(i + 1); return o; }
  function nb8(i, w, h) { const r = (i / w) | 0, c = i % w, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < h && cc >= 0 && cc < w) o.push(rr * w + cc); } return o; }
  function tierOf(game, level) { let from = 0; for (const t of game.tiers) { if (level < from + t.count) return { tier: t, idx: level - from }; from += t.count; } const t = game.tiers[game.tiers.length - 1]; return { tier: t, idx: t.count - 1 }; }

  // Riwayat batal/ulang generik berbasis snapshot
  function History(get, set) {
    const past = [], fut = [];
    return {
      push() { past.push(clone(get())); if (past.length > 300) past.shift(); fut.length = 0; },
      undo() { if (!past.length) return false; fut.push(clone(get())); set(past.pop()); return true; },
      redo() { if (!fut.length) return false; past.push(clone(get())); set(fut.pop()); return true; },
      canUndo: () => past.length > 0, canRedo: () => fut.length > 0, clear() { past.length = 0; fut.length = 0; }
    };
  }

  // ======================================================================
  // LIGHTS OUT
  // ======================================================================
  function loSolve(n, on) {
    const N = n * n, rows = [];
    for (let i = 0; i < N; i++) { const row = new Uint8Array(N + 1); row[i] = 1; for (const j of nb4(i, n, n)) row[j] = 1; row[N] = on[i] ? 1 : 0; rows.push(row); }
    // matriks simetris: kolom j = efek tombol j pada sel i
    const piv = []; let r = 0;
    for (let c = 0; c < N && r < N; c++) {
      let p = -1; for (let k = r; k < N; k++) if (rows[k][c]) { p = k; break; }
      if (p < 0) continue;
      [rows[r], rows[p]] = [rows[p], rows[r]];
      for (let k = 0; k < N; k++) if (k !== r && rows[k][c]) for (let x = c; x <= N; x++) rows[k][x] ^= rows[r][x];
      piv.push(c); r++;
    }
    for (let k = r; k < N; k++) if (rows[k][N]) return null; // tidak bisa diselesaikan
    const isPiv = new Uint8Array(N); piv.forEach((c) => (isPiv[c] = 1));
    const free = []; for (let c = 0; c < N; c++) if (!isPiv[c]) free.push(c);
    let best = null;
    const combos = 1 << Math.min(free.length, 12);
    for (let m = 0; m < combos; m++) {
      const x = new Uint8Array(N); free.forEach((f, i) => (x[f] = (m >> i) & 1));
      for (let k = piv.length - 1; k >= 0; k--) { const c = piv[k]; let v = rows[k][N]; for (const f of free) if (rows[k][f] && x[f]) v ^= 1; x[c] = v; }
      const w = x.reduce((a, b) => a + b, 0);
      if (!best || w < best.w) best = { w, x };
    }
    return best;
  }
  const LightsOut = {
    id: 'lightsout', name: 'Lights Out', cat: 'Gerak', icon: 'img/lightsout.png',
    tiers: [{ name: 'Pemula', label: '4×4', n: 4, count: 15, k: [3, 6] }, { name: 'Sedang', label: '5×5', n: 5, count: 15, k: [5, 9] }, { name: 'Sulit', label: '6×6', n: 6, count: 15, k: [8, 13] }],
    rules: ['Ketuk lampu untuk membalik lampu itu dan 4 tetangganya (atas, bawah, kiri, kanan).', 'Matikan semua lampu.', 'Tiap sel cukup diketuk paling banyak sekali.'],
    starText: (p) => [`★★★ ≤ ${p.optimal} langkah`, `★★ ≤ ${p.optimal + 3} langkah`, '★ selesai'],
    make(level) {
      const { tier, idx } = tierOf(this, level), n = tier.n;
      const r = rng('lo-' + level);
      const k = Math.round(tier.k[0] + (tier.k[1] - tier.k[0]) * idx / Math.max(1, tier.count - 1));
      for (let att = 0; att < 50; att++) {
        const presses = shuffle([...Array(n * n).keys()], r).slice(0, k);
        const on = new Array(n * n).fill(0);
        for (const p of presses) { on[p] ^= 1; for (const q of nb4(p, n, n)) on[q] ^= 1; }
        if (!on.some(Boolean)) continue;
        const sol = loSolve(n, on); if (!sol || sol.w < Math.max(2, k - 2)) continue;
        return { n, on, optimal: sol.w, size: tier.label };
      }
      const on = new Array(n * n).fill(0); on[0] = on[1] = on[n] = 1; return { n, on, optimal: 1, size: tier.label };
    },
    mount(host, puz, saved, api) {
      const n = puz.n; let S = saved || { on: puz.on.slice(), moves: 0, hints: 0 }; let hintCell = -1, done = false;
      const H = History(() => S, (v) => { S = v; });
      host.innerHTML = `<div class="board lo" style="--n:${n}" role="grid" aria-label="Papan Lights Out ${n}×${n}">${puz.on.map((_, i) => `<button class="lo-c" data-i="${i}" aria-label="Lampu ${((i / n) | 0) + 1},${(i % n) + 1}"></button>`).join('')}</div>`;
      const cells = [...host.querySelectorAll('.lo-c')];
      function draw() { cells.forEach((b, i) => { b.classList.toggle('on', !!S.on[i]); b.classList.toggle('hint', i === hintCell); b.setAttribute('aria-pressed', S.on[i] ? 'true' : 'false'); }); api.changed(); }
      function press(i) {
        if (done) return; H.push(); hintCell = -1;
        S.on[i] ^= 1; for (const q of nb4(i, n, n)) S.on[q] ^= 1; S.moves++;
        api.sound('tap'); draw();
        if (!S.on.some(Boolean)) { done = true; const st = S.moves <= puz.optimal ? 3 : S.moves <= puz.optimal + 3 ? 2 : 1; api.win({ stars: Math.max(1, st - (S.hints > 1 ? 1 : 0)), detail: `${S.moves} langkah · optimal ${puz.optimal}` }); }
      }
      host.querySelector('.board').addEventListener('click', (e) => { const b = e.target.closest('.lo-c'); if (b) press(+b.dataset.i); });
      draw();
      return {
        state: () => S, undo() { if (H.undo()) { hintCell = -1; draw(); } }, redo() { if (H.redo()) draw(); }, canUndo: () => H.canUndo(), canRedo: () => H.canRedo(),
        reset() { H.push(); S = { on: puz.on.slice(), moves: 0, hints: S.hints }; hintCell = -1; draw(); },
        hint() { const sol = loSolve(n, S.on); if (!sol) return null; const i = sol.x.findIndex(Boolean); if (i < 0) return null; S.hints++; hintCell = i; draw(); return `Ketuk lampu yang berkedip. Dari posisi sekarang, masih butuh ${sol.w} ketukan lagi.`; },
        status: () => `${S.on.filter(Boolean).length} lampu menyala · ${S.moves} langkah`,
        checkable: false
      };
    }
  };

  // ======================================================================
  // 2048
  // ======================================================================
  const G2048 = {
    id: '2048', name: '2048', cat: 'Gerak', icon: 'img/2048.png', endless: true,
    tiers: [{ name: 'Klasik', label: '4×4', count: 1 }],
    rules: ['Geser papan ke atas, bawah, kiri, atau kanan.', 'Dua ubin dengan angka sama yang bertemu akan bergabung.', 'Bintang: ★ ubin 512, ★★ ubin 1024, ★★★ ubin 2048.'],
    starText: () => ['★★★ ubin 2048', '★★ ubin 1024', '★ ubin 512'],
    make() { return { n: 4 }; },
    mount(host, puz, saved, api) {
      const n = 4; const r = rng('2048-' + Date.now());
      let S = saved && saved.grid ? saved : null; const prev = [];
      const stars = (v) => (v >= 2048 ? 3 : v >= 1024 ? 2 : v >= 512 ? 1 : 0);
      function spawn(st) { const empty = st.grid.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (!empty.length) return; st.grid[empty[Math.floor(r() * empty.length)]] = r() < 0.9 ? 2 : 4; }
      function fresh() { const st = { grid: new Array(16).fill(0), score: 0, max: 0, over: false, undos: 3, hints: 0 }; spawn(st); spawn(st); return st; }
      if (!S) S = fresh();
      host.innerHTML = `<div class="board g2048" role="grid" aria-label="Papan 2048">${new Array(16).fill(0).map(() => '<div class="t"></div>').join('')}</div>`;
      const tiles = [...host.querySelectorAll('.t')], board = host.querySelector('.board');
      function draw() { tiles.forEach((t, i) => { const v = S.grid[i]; t.textContent = v || ''; t.className = 't' + (v ? ' v v' + Math.min(v, 4096) : ''); }); api.changed(); }
      function slide(grid, dir) {
        const g = grid.slice(); let gain = 0;
        for (let k = 0; k < n; k++) {
          const idx = []; for (let j = 0; j < n; j++) idx.push(dir === 'L' ? k * n + j : dir === 'R' ? k * n + (n - 1 - j) : dir === 'U' ? j * n + k : (n - 1 - j) * n + k);
          const vals = idx.map((i) => g[i]).filter(Boolean), out = [];
          for (let i = 0; i < vals.length; i++) { if (vals[i] === vals[i + 1]) { out.push(vals[i] * 2); gain += vals[i] * 2; i++; } else out.push(vals[i]); }
          while (out.length < n) out.push(0); idx.forEach((ii, j) => (g[ii] = out[j]));
        }
        return { g, gain, moved: g.join() !== grid.join() };
      }
      function canMove(g) { return ['L', 'R', 'U', 'D'].some((d) => slide(g, d).moved); }
      function move(dir) {
        if (S.over) return; const res = slide(S.grid, dir); if (!res.moved) return;
        prev.push(clone(S)); if (prev.length > 3) prev.shift();
        S.grid = res.g; S.score += res.gain; spawn(S); api.sound(res.gain ? 'merge' : 'tap');
        const mx = Math.max(...S.grid), before = S.max; S.max = Math.max(S.max, mx);
        if (stars(S.max) > stars(before)) api.milestone({ stars: stars(S.max), detail: `Ubin ${S.max} · skor ${S.score}` });
        if (!canMove(S.grid)) { S.over = true; api.toast('Tidak ada langkah lagi. Tekan Ulang untuk main lagi.'); }
        api.score(S.score); draw();
      }
      let sx = 0, sy = 0, down = false;
      board.style.touchAction = 'none';
      board.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; down = true; });
      board.addEventListener('pointerup', (e) => { if (!down) return; down = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
      const keyH = (e) => { const m = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (m && !document.querySelector('.dlg.open,.sheet.open')) { e.preventDefault(); move(m); } };
      document.addEventListener('keydown', keyH);
      draw();
      return {
        state: () => S, move,
        undo() { if (S.undos <= 0) { api.toast('Jatah batal untuk permainan ini sudah habis.'); return; } if (!prev.length) { api.toast('Belum ada langkah untuk dibatalkan.'); return; } const u = S.undos - 1; S = prev.pop(); S.undos = u; S.over = false; draw(); api.toast(`Sisa batal: ${u}`); },
        redo() {}, canUndo: () => prev.length > 0 && S.undos > 0, canRedo: () => false,
        reset() { S = fresh(); prev.length = 0; draw(); api.score(0); },
        hint() {
          const opts = ['L', 'U', 'R', 'D'].map((d) => { const res = slide(S.grid, d); return { d, moved: res.moved, gain: res.gain, corner: res.g[0] === Math.max(...res.g) ? 1 : 0, empty: res.g.filter((v) => !v).length }; }).filter((x) => x.moved);
          opts.sort((a, b) => (b.corner - a.corner) || (b.empty - a.empty) || (b.gain - a.gain));
          if (!opts.length) return null; S.hints++;
          return `Coba geser ke ${{ L: 'kiri', U: 'atas', R: 'kanan', D: 'bawah' }[opts[0].d]}: ubin terbesar tetap di pojok kiri atas dan papan tetap lega.`;
        },
        status: () => `Skor ${S.score} · ubin tertinggi ${Math.max(...S.grid)}`,
        destroy() { document.removeEventListener('keydown', keyH); },
        checkable: false, undoLabel: () => `Batal · ${S.undos}`
      };
    }
  };

  // ======================================================================
  // MINE LOGIC (tanpa tebakan)
  // ======================================================================
  function mineSolve(w, h, mines, start, stopAtFirst) {
    const N = w * h, isM = new Uint8Array(N); mines.forEach((m) => (isM[m] = 1));
    const num = new Uint8Array(N); for (let i = 0; i < N; i++) if (!isM[i]) num[i] = nb8(i, w, h).filter((j) => isM[j]).length;
    const st = new Uint8Array(N); // 0 tertutup, 1 terbuka, 2 bendera
    const steps = [];
    function open(i) { const q = [i]; while (q.length) { const x = q.pop(); if (st[x]) continue; st[x] = 1; if (num[x] === 0) for (const y of nb8(x, w, h)) if (!st[y]) q.push(y); } }
    return { isM, num, st, open, run };
    function run(fromState) {
      if (fromState) st.set(fromState); else open(start);
      let safeLeft = 0; const total = N - mines.length;
      let progress = true;
      while (progress) {
        progress = false;
        const cons = [];
        for (let i = 0; i < N; i++) {
          if (st[i] !== 1 || !num[i]) continue;
          const nb = nb8(i, w, h); const U = nb.filter((j) => st[j] === 0); if (!U.length) continue;
          const need = num[i] - nb.filter((j) => st[j] === 2).length;
          if (need === 0) { steps.push({ kind: 'safe', cells: U, from: i, why: `Angka ${num[i]} ini sudah punya ${num[i]} bendera di sekitarnya, jadi sel tertutup lainnya aman.` }); if (stopAtFirst) return steps; U.forEach(open); progress = true; continue; }
          if (need === U.length) { steps.push({ kind: 'mine', cells: U, from: i, why: `Angka ${num[i]} ini hanya punya ${U.length} sel tertutup lagi, jadi semuanya pasti ranjau.` }); if (stopAtFirst) return steps; U.forEach((j) => (st[j] = 2)); progress = true; continue; }
          cons.push({ i, U, need });
        }
        if (progress) continue;
        // aturan himpunan bagian
        outer: for (const a of cons) for (const b of cons) {
          if (a === b || a.U.length >= b.U.length) continue;
          if (!a.U.every((x) => b.U.includes(x))) continue;
          const diff = b.U.filter((x) => !a.U.includes(x)), d = b.need - a.need;
          if (d === 0) { steps.push({ kind: 'safe', cells: diff, from: b.i, why: `Bandingkan dua angka yang bertetangga: ranjau angka ${num[b.i]} sudah pasti ada di sel yang juga milik angka ${num[a.i]}, jadi sel sisanya aman.` }); if (stopAtFirst) return steps; diff.forEach(open); progress = true; break outer; }
          if (d === diff.length) { steps.push({ kind: 'mine', cells: diff, from: b.i, why: `Bandingkan dua angka yang bertetangga: angka ${num[b.i]} butuh ${d} ranjau lagi di luar wilayah angka ${num[a.i]}, dan hanya ada ${d} sel di sana.` }); if (stopAtFirst) return steps; diff.forEach((j) => (st[j] = 2)); progress = true; break outer; }
        }
        if (progress) continue;
        const closed = []; let flags = 0; for (let i = 0; i < N; i++) { if (st[i] === 0) closed.push(i); else if (st[i] === 2) flags++; }
        const left = mines.length - flags;
        if (closed.length && left === 0) { steps.push({ kind: 'safe', cells: closed, why: 'Semua ranjau sudah ditandai, jadi sisa sel aman.' }); if (stopAtFirst) return steps; closed.forEach(open); progress = true; }
        else if (closed.length && left === closed.length) { steps.push({ kind: 'mine', cells: closed, why: 'Jumlah sel tertutup sama dengan sisa ranjau.' }); if (stopAtFirst) return steps; closed.forEach((j) => (st[j] = 2)); progress = true; }
      }
      for (let i = 0; i < N; i++) if (st[i] === 1) safeLeft++;
      return safeLeft === total ? true : false;
    }
  }
  const MineLogic = {
    id: 'mine', name: 'Mine Logic', cat: 'Grid', icon: 'img/mine.png',
    tiers: [{ name: 'Pemula', label: '8×8', w: 8, h: 8, m: 10, count: 15 }, { name: 'Sedang', label: '10×10', w: 10, h: 10, m: 17, count: 15 }, { name: 'Sulit', label: '12×12', w: 12, h: 12, m: 26, count: 15 }],
    rules: ['Angka = jumlah ranjau di 8 sel sekelilingnya.', 'Ketuk sel untuk memilih, lalu tekan Buka atau Bendera.', 'Semua papan bisa diselesaikan murni dengan logika, tanpa menebak.'],
    starText: () => ['★★★ tanpa salah & tanpa petunjuk', '★★ maksimal 1 salah/petunjuk', '★ selesai'],
    make(level) {
      const { tier } = tierOf(this, level); const { w, h } = tier; let m = tier.m;
      for (let att = 0; att < 600; att++) {
        if (att && att % 200 === 0) m--;
        const r = rng(`mine-${level}-${att}`); const N = w * h;
        const start = Math.floor(h / 2 - 1 + r() * 2) * w + Math.floor(w / 2 - 1 + r() * 2);
        const ban = new Set([start, ...nb8(start, w, h)]);
        const cand = shuffle([...Array(N).keys()].filter((i) => !ban.has(i)), r);
        const mines = cand.slice(0, m).sort((a, b) => a - b);
        const sv = mineSolve(w, h, mines, start); if (sv.run() === true) return { w, h, mines, start, size: tier.label };
      }
      return null;
    },
    mount(host, puz, saved, api) {
      const { w, h } = puz, N = w * h; const base = mineSolve(w, h, puz.mines, puz.start); const num = base.num, isM = base.isM;
      let S = saved || null;
      if (!S) { const st = new Array(N).fill(0); const q = [puz.start]; while (q.length) { const x = q.pop(); if (st[x]) continue; st[x] = 1; if (!num[x]) for (const y of nb8(x, w, h)) if (!st[y]) q.push(y); } S = { st, sel: -1, mistakes: 0, hints: 0, boom: -1 }; }
      let hintCells = [], done = false;
      const H = History(() => S, (v) => { S = v; });
      host.innerHTML = `<div class="mine-wrap"><div class="board mine" style="--w:${w};--h:${h}" role="grid" aria-label="Papan Mine Logic">${new Array(N).fill(0).map((_, i) => `<button class="mc" data-i="${i}"></button>`).join('')}</div>
        <div class="mine-act"><span class="mine-left"></span><button class="btn act-open" disabled>Buka</button><button class="btn act-flag" disabled>Bendera</button></div></div>`;
      const cells = [...host.querySelectorAll('.mc')], bOpen = host.querySelector('.act-open'), bFlag = host.querySelector('.act-flag'), left = host.querySelector('.mine-left');
      const FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4" stroke="currentColor" stroke-width="2.5"/><path d="M6 4h11l-3 4 3 4H6z" fill="#DC2626"/></svg>';
      const MINE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="currentColor"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke="currentColor" stroke-width="2"/></svg>';
      function draw() {
        let flags = 0;
        cells.forEach((b, i) => {
          const s = S.st[i]; b.className = 'mc' + (s === 1 ? ' open n' + num[i] : '') + (s === 2 ? ' flag' : '') + (i === S.sel ? ' sel' : '') + (hintCells.includes(i) ? ' hint' : '') + (i === S.boom ? ' boom' : '');
          b.innerHTML = s === 1 ? (num[i] || '') : s === 2 ? FLAG : (i === S.boom ? MINE : '');
          b.setAttribute('aria-label', s === 1 ? (num[i] ? `angka ${num[i]}` : 'kosong') : s === 2 ? 'bendera' : 'tertutup');
          if (s === 2) flags++;
        });
        const selOk = S.sel >= 0 && S.st[S.sel] !== 1 && !done;
        bOpen.disabled = !selOk || S.st[S.sel] === 2; bFlag.disabled = !selOk;
        bFlag.textContent = S.sel >= 0 && S.st[S.sel] === 2 ? 'Cabut bendera' : 'Bendera';
        left.textContent = `${puz.mines.length - flags} ranjau tersisa`;
        api.changed();
      }
      function openCell(i) {
        if (isM[i]) { S.boom = i; S.mistakes++; api.sound('bad'); draw(); api.lose({ title: 'Kena ranjau!', text: 'Langkah ini bisa dibatalkan, tapi dihitung sebagai 1 kesalahan.', undo: () => { S.boom = -1; H.undo(); S.mistakes = Math.max(S.mistakes, 1); draw(); } }); return; }
        const q = [i]; while (q.length) { const x = q.pop(); if (S.st[x] === 1) continue; S.st[x] = 1; if (!num[x]) for (const y of nb8(x, w, h)) if (S.st[y] !== 1) q.push(y); }
        api.sound('tap');
        const safe = S.st.reduce((a, v, k) => a + (v === 1 && !isM[k] ? 1 : 0), 0);
        if (safe === N - puz.mines.length) { done = true; S.sel = -1; draw(); const bad = S.mistakes + S.hints; api.win({ stars: bad === 0 ? 3 : bad <= 1 ? 2 : 1, detail: `${S.mistakes} kesalahan · ${S.hints} petunjuk` }); }
      }
      host.querySelector('.board').addEventListener('click', (e) => { const b = e.target.closest('.mc'); if (!b || done) return; const i = +b.dataset.i; if (S.st[i] === 1) return; S.sel = S.sel === i ? -1 : i; hintCells = []; draw(); });
      bOpen.addEventListener('click', () => { if (S.sel < 0) return; H.push(); const i = S.sel; S.sel = -1; hintCells = []; openCell(i); draw(); });
      bFlag.addEventListener('click', () => { if (S.sel < 0) return; H.push(); S.st[S.sel] = S.st[S.sel] === 2 ? 0 : 2; S.sel = -1; hintCells = []; api.sound('tap'); draw(); });
      draw();
      return {
        state: () => S, undo() { if (H.undo()) { S.boom = -1; hintCells = []; draw(); } }, redo() { if (H.redo()) draw(); }, canUndo: () => H.canUndo(), canRedo: () => H.canRedo(),
        reset() { H.push(); const st = new Array(N).fill(0); const q = [puz.start]; while (q.length) { const x = q.pop(); if (st[x]) continue; st[x] = 1; if (!num[x]) for (const y of nb8(x, w, h)) if (!st[y]) q.push(y); } S = { st, sel: -1, mistakes: S.mistakes, hints: S.hints, boom: -1 }; done = false; draw(); },
        hint() {
          // bendera yang salah lebih dulu
          const wrong = S.st.findIndex((v, i) => v === 2 && !isM[i]);
          if (wrong >= 0) { S.hints++; hintCells = [wrong]; draw(); return 'Bendera yang disorot salah tempat. Cabut dulu.'; }
          const sv = mineSolve(w, h, puz.mines, puz.start, true); const steps = sv.run(Uint8Array.from(S.st));
          if (!Array.isArray(steps) || !steps.length) return null;
          const s = steps[0]; S.hints++; hintCells = s.cells.slice(0, 8).concat(s.from !== undefined ? [s.from] : []); draw();
          return (s.kind === 'safe' ? 'Sel yang disorot aman dibuka. ' : 'Sel yang disorot pasti ranjau. ') + s.why;
        },
        status: () => `${S.st.filter((v) => v === 1).length} sel terbuka`,
        checkable: false
      };
    }
  };

  // ======================================================================
  // LIGHT UP (Akari)
  // ======================================================================
  function luSeg(n, walls) {
    // untuk setiap sel putih: daftar sel yang terlihat (termasuk dirinya)
    const vis = new Array(n * n);
    for (let i = 0; i < n * n; i++) {
      if (walls[i] !== -2) continue;
      const out = [i], r = (i / n) | 0, c = i % n;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < n && cc >= 0 && cc < n && walls[rr * n + cc] === -2) { out.push(rr * n + cc); rr += dr; cc += dc; } }
      vis[i] = out;
    }
    return vis;
  }
  // walls: -2 = putih, -1 = dinding tanpa angka, 0..4 = dinding berangka
  function luCount(n, walls, limit, budget) {
    const N = n * n, vis = luSeg(n, walls); const bulb = new Int8Array(N); // 0 belum, 1 lampu, -1 dilarang
    const lit = new Int16Array(N); let count = 0, steps = 0, sol = null;
    const numbered = []; for (let i = 0; i < N; i++) if (walls[i] >= 0) numbered.push(i);
    const adj = (i) => nb4(i, n, n);
    function ok() {
      for (const wi of numbered) { let b = 0, free = 0; for (const j of adj(wi)) { if (walls[j] !== -2) continue; if (bulb[j] === 1) b++; else if (bulb[j] === 0 && !lit[j]) free++; } if (b > walls[wi] || b + free < walls[wi]) return false; }
      return true;
    }
    function place(i) { bulb[i] = 1; for (const j of vis[i]) lit[j]++; }
    function unplace(i) { bulb[i] = 0; for (const j of vis[i]) lit[j]--; }
    function rec() {
      if (count >= limit || ++steps > budget) return;
      if (!ok()) return;
      // sel gelap dengan kandidat paling sedikit
      let best = -1, bc = null;
      for (let i = 0; i < N; i++) {
        if (walls[i] !== -2 || lit[i]) continue;
        const cand = vis[i].filter((j) => bulb[j] === 0 && !lit[j]);
        if (!cand.length) return;
        if (!bc || cand.length < bc.length) { best = i; bc = cand; if (cand.length === 1) break; }
      }
      if (best < 0) { // semua terang: angka harus pas
        for (const wi of numbered) { let b = 0; for (const j of adj(wi)) if (bulb[j] === 1) b++; if (b !== walls[wi]) return; }
        count++; if (!sol) sol = Array.from(bulb).map((v) => (v === 1 ? 1 : 0)); return;
      }
      const banned = [];
      for (const c of bc) {
        place(c); rec(); unplace(c);
        if (count >= limit) break;
        bulb[c] = -1; banned.push(c);
      }
      for (const c of banned) bulb[c] = 0;
    }
    rec();
    return { count, sol, exhausted: steps > budget };
  }
  const LightUp = {
    id: 'lightup', name: 'Light Up', cat: 'Grid', icon: 'img/lightup.png',
    tiers: [{ name: 'Pemula', label: '6×6', n: 6, count: 15, reveal: 1 }, { name: 'Sedang', label: '8×8', n: 8, count: 15, reveal: 0.8 }, { name: 'Sulit', label: '10×10', n: 10, count: 15, reveal: 0.65 }],
    rules: ['Pasang lampu di sel putih. Cahaya bergerak lurus sampai terkena dinding.', 'Semua sel putih harus terang, dan lampu tidak boleh saling menyinari.', 'Angka di dinding = jumlah lampu yang menempel di sisinya.', 'Ketuk: lampu → titik (pasti kosong) → kosong.'],
    starText: () => ['★★★ tanpa salah cek & tanpa petunjuk', '★★ maksimal 1 salah/petunjuk', '★ selesai'],
    make(level, seedOverride) {
      let n, reveal;
      if (seedOverride) { n = 7; reveal = 0.85; } else { const { tier } = tierOf(this, level); n = tier.n; reveal = tier.reveal; }
      const N = n * n;
      for (let att = 0; att < 400; att++) {
        const r = rng((seedOverride || 'lu-' + level) + '-' + att);
        const walls = new Array(N).fill(-2);
        const dens = 0.16 + r() * 0.06;
        for (let i = 0; i < N; i++) if (r() < dens) walls[i] = -1;
        // simetri putar 180° agar rapi
        for (let i = 0; i < N; i++) if (walls[i] === -1) walls[N - 1 - i] = -1;
        const vis = luSeg(n, walls); const lit = new Uint8Array(N), bulb = new Uint8Array(N);
        const order = shuffle([...Array(N).keys()].filter((i) => walls[i] === -2), r);
        for (const i of order) { if (lit[i]) continue; bulb[i] = 1; for (const j of vis[i]) lit[j] = 1; }
        if (!bulb.some(Boolean)) continue;
        const full = walls.slice();
        for (let i = 0; i < N; i++) if (walls[i] === -1) full[i] = nb4(i, n, n).filter((j) => bulb[j]).length;
        const shown = walls.slice();
        const wallIdx = shuffle([...Array(N).keys()].filter((i) => walls[i] === -1), r);
        for (const i of wallIdx) if (r() < reveal) shown[i] = full[i];
        let res = luCount(n, shown, 2, 60000);
        // tambah angka sampai jawabannya tunggal
        for (const i of wallIdx) { if (res.count === 1 && !res.exhausted) break; if (shown[i] === -1) { shown[i] = full[i]; res = luCount(n, shown, 2, 60000); } }
        if (res.count !== 1 || res.exhausted) continue;
        return { n, walls: shown, sol: res.sol, size: `${n}×${n}` };
      }
      return null;
    },
    mount(host, puz, saved, api) {
      const n = puz.n, N = n * n, walls = puz.walls, vis = luSeg(n, walls);
      let S = saved || { c: new Array(N).fill(0), hints: 0, wrong: 0 }; // 0 kosong, 1 lampu, 2 titik
      let marks = [], hintCell = -1;
      const H = History(() => S, (v) => { S = v; });
      host.innerHTML = `<div class="board lu" style="--n:${n}" role="grid" aria-label="Papan Light Up">${walls.map((wv, i) => wv === -2 ? `<button class="lc" data-i="${i}"></button>` : `<div class="lw">${wv >= 0 ? wv : ''}</div>`).join('')}</div>`;
      const els = host.querySelectorAll('.board > *');
      const BULB = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="10" r="6.5" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/><rect x="9" y="16.5" width="6" height="4" rx="1" fill="#78716C"/></svg>';
      function evalState() {
        const lit = new Uint8Array(N), conflict = new Set(), wallBad = new Set();
        for (let i = 0; i < N; i++) if (S.c[i] === 1) for (const j of vis[i]) { lit[j]++; if (j !== i && S.c[j] === 1) { conflict.add(i); conflict.add(j); } }
        for (let i = 0; i < N; i++) if (walls[i] >= 0) { const nb = nb4(i, n, n); const b = nb.filter((j) => S.c[j] === 1).length; const free = nb.filter((j) => walls[j] === -2 && S.c[j] === 0).length; if (b > walls[i] || (free === 0 && b !== walls[i])) wallBad.add(i); }
        return { lit, conflict, wallBad };
      }
      function draw() {
        const ev = evalState(); const auto = api.settings().autoMark;
        els.forEach((el, i) => {
          if (walls[i] !== -2) { el.className = 'lw' + ((auto || marks.length) && ev.wallBad.has(i) ? ' bad' : ''); return; }
          const v = S.c[i];
          el.className = 'lc' + (ev.lit[i] ? ' lit' : '') + (v === 1 ? ' bulb' : '') + (v === 2 ? ' dot' : '') + ((auto || marks.includes(i)) && ev.conflict.has(i) ? ' bad' : '') + (i === hintCell ? ' hint' : '');
          el.innerHTML = v === 1 ? BULB : v === 2 ? '<span class="dotm"></span>' : '';
          el.setAttribute('aria-label', v === 1 ? 'lampu' : v === 2 ? 'titik' : ev.lit[i] ? 'terang' : 'gelap');
        });
        api.changed();
      }
      host.querySelector('.board').addEventListener('click', (e) => { const b = e.target.closest('.lc'); if (!b) return; const i = +b.dataset.i; H.push(); S.c[i] = (S.c[i] + 1) % 3; marks = []; hintCell = -1; api.sound('tap'); draw(); });
      draw();
      return {
        state: () => S, undo() { if (H.undo()) { marks = []; draw(); } }, redo() { if (H.redo()) draw(); }, canUndo: () => H.canUndo(), canRedo: () => H.canRedo(),
        reset() { H.push(); S = { c: new Array(N).fill(0), hints: S.hints, wrong: S.wrong }; marks = []; hintCell = -1; draw(); },
        hint() {
          let i = S.c.findIndex((v, k) => v === 1 && !puz.sol[k]);
          if (i >= 0) { S.hints++; hintCell = i; draw(); return 'Lampu yang disorot tidak ada di jawaban. Coba pindahkan.'; }
          i = puz.sol.findIndex((v, k) => v && S.c[k] !== 1);
          if (i < 0) return null; S.hints++; hintCell = i; draw();
          const wallsNear = nb4(i, n, n).filter((j) => walls[j] >= 0);
          return 'Sel yang disorot pasti berisi lampu' + (wallsNear.length ? ` — perhatikan angka ${walls[wallsNear[0]]} di sebelahnya.` : ' — hanya lampu di sini yang bisa menerangi area sekitarnya.');
        },
        checkable: true,
        canCheck: () => S.c.some((v) => v === 1),
        check() {
          const ev = evalState(); const dark = []; for (let i = 0; i < N; i++) if (walls[i] === -2 && !ev.lit[i]) dark.push(i);
          if (!ev.conflict.size && !ev.wallBad.size && !dark.length) { const bad = S.hints + S.wrong; api.win({ stars: bad === 0 ? 3 : bad <= 1 ? 2 : 1, detail: `${S.wrong} salah cek · ${S.hints} petunjuk` }); return { ok: true }; }
          S.wrong++; marks = [...ev.conflict, ...ev.wallBad]; draw();
          return { ok: false, msg: ev.conflict.size ? 'Ada lampu yang saling menyinari (ditandai merah).' : ev.wallBad.size ? 'Ada angka dinding yang belum pas (ditandai merah).' : `Masih ada ${dark.length} sel gelap.` };
        },
        status: () => { const ev = evalState(); let d = 0; for (let i = 0; i < N; i++) if (walls[i] === -2 && !ev.lit[i]) d++; return d ? `${d} sel masih gelap` : 'Semua sel terang · siap dicek'; }
      };
    }
  };

  // ======================================================================
  // FLOW CONNECT
  // ======================================================================
  const FLOW_COLORS = ['#DC2626', '#2563EB', '#16A34A', '#EAB308', '#EA580C', '#0891B2', '#C026D3', '#7C2D12', '#4F46E5', '#DB2777', '#65A30D', '#475569'];
  const Flow = {
    id: 'flow', name: 'Flow Connect', cat: 'Coding', icon: 'img/flow.png',
    tiers: [{ name: 'Pemula', label: '5×5', n: 5, count: 30, k: [4, 5] }, { name: 'Sedang', label: '7×7', n: 7, count: 30, k: [6, 8] }, { name: 'Sulit', label: '9×9', n: 9, count: 30, k: [8, 10] }],
    rules: ['Hubungkan titik berwarna sama dengan satu jalur (geser jari dari titik).', 'Jalur tidak boleh bersilangan atau bercabang.', 'Isi seluruh papan untuk ★★★.'],
    starText: () => ['★★★ papan penuh tanpa petunjuk', '★★ papan penuh, atau tanpa petunjuk', '★ semua terhubung'],
    make(level) {
      const { tier } = tierOf(this, level), n = tier.n, N = n * n;
      const r = rng('flow-' + level);
      for (let att = 0; att < 200; att++) {
        // jalur Hamilton acak dengan langkah "backbite"
        let path = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) path.push(y * n + (y % 2 ? n - 1 - x : x));
        const pos = new Int16Array(N);
        const reindex = () => path.forEach((c, i) => (pos[c] = i));
        reindex();
        for (let it = 0; it < N * 40; it++) {
          if (r() < 0.5) path.reverse(), reindex();
          const end = path[path.length - 1];
          const nbs = nb4(end, n, n).filter((c) => c !== path[path.length - 2]);
          const c = nbs[Math.floor(r() * nbs.length)]; const i = pos[c];
          const seg = path.slice(i + 1).reverse(); path = path.slice(0, i + 1).concat(seg); reindex();
        }
        const k = tier.k[0] + Math.floor(r() * (tier.k[1] - tier.k[0] + 1));
        // potong menjadi k bagian, minimal 3 sel
        const cuts = new Set(); let tries = 0;
        while (cuts.size < k - 1 && tries++ < 500) { const c = 3 + Math.floor(r() * (N - 5)); if ([...cuts].every((x) => Math.abs(x - c) >= 3) && c >= 3 && N - c >= 3) cuts.add(c); }
        if (cuts.size < k - 1) continue;
        const cs = [0, ...[...cuts].sort((a, b) => a - b), N]; const paths = [];
        for (let i = 0; i < cs.length - 1; i++) paths.push(path.slice(cs[i], cs[i + 1]));
        // tolak jalur yang ujungnya bersebelahan (terlalu mudah)
        if (paths.some((p) => nb4(p[0], n, n).includes(p[p.length - 1]))) continue;
        const ends = paths.map((p) => [p[0], p[p.length - 1]]);
        return { n, ends, sol: paths, size: tier.label };
      }
      return null;
    },
    mount(host, puz, saved, api) {
      const n = puz.n, N = n * n, K = puz.ends.length;
      const endAt = new Int16Array(N).fill(-1); puz.ends.forEach(([a, b], k) => { endAt[a] = k; endAt[b] = k; });
      let S = saved || { p: puz.ends.map(() => []), hints: 0 };
      const H = History(() => S, (v) => { S = v; });
      host.innerHTML = `<div class="board flow" style="--n:${n}" aria-label="Papan Flow Connect"><svg class="fsvg" viewBox="0 0 ${n} ${n}" preserveAspectRatio="none"></svg>${new Array(N).fill(0).map((_, i) => `<div class="fc" data-i="${i}"></div>`).join('')}</div>`;
      const board = host.querySelector('.board'), svg = host.querySelector('.fsvg'), cells = [...host.querySelectorAll('.fc')];
      const owner = () => { const o = new Int16Array(N).fill(-1); S.p.forEach((p, k) => p.forEach((c) => (o[c] = k))); return o; };
      const connected = (k) => { const p = S.p[k]; if (p.length < 2) return false; const [a, b] = puz.ends[k]; return (p[0] === a && p[p.length - 1] === b) || (p[0] === b && p[p.length - 1] === a); };
      function draw() {
        const o = owner(), cb = api.settings().colorblind;
        let h = '';
        S.p.forEach((p, k) => { if (p.length > 1) h += `<polyline points="${p.map((c) => `${(c % n) + 0.5},${((c / n) | 0) + 0.5}`).join(' ')}" fill="none" stroke="${FLOW_COLORS[k]}" stroke-width="0.34" stroke-linecap="round" stroke-linejoin="round"/>`; });
        puz.ends.forEach(([a, b], k) => [a, b].forEach((c) => { h += `<circle cx="${(c % n) + 0.5}" cy="${((c / n) | 0) + 0.5}" r="0.36" fill="${FLOW_COLORS[k]}"/>`; if (cb) h += `<text x="${(c % n) + 0.5}" y="${((c / n) | 0) + 0.62}" text-anchor="middle" font-size="0.36" font-weight="700" fill="#fff">${k + 1}</text>`; }));
        svg.innerHTML = h;
        cells.forEach((el, i) => { el.style.background = o[i] >= 0 ? FLOW_COLORS[o[i]] + '33' : ''; });
        api.changed();
      }
      function cellAt(x, y) { const rc = board.getBoundingClientRect(); const c = Math.floor((x - rc.left) / rc.width * n), r = Math.floor((y - rc.top) / rc.height * n); if (c < 0 || r < 0 || c >= n || r >= n) return -1; return r * n + c; }
      let cur = -1, drawing = false;
      board.style.touchAction = 'none';
      board.addEventListener('pointerdown', (e) => {
        const i = cellAt(e.clientX, e.clientY); if (i < 0) return;
        const o = owner(); let k = endAt[i] >= 0 ? endAt[i] : o[i]; if (k < 0) return;
        H.push(); drawing = true; cur = k; board.setPointerCapture && board.setPointerCapture(e.pointerId);
        if (endAt[i] === k) S.p[k] = [i]; else { const p = S.p[k]; S.p[k] = p.slice(0, p.indexOf(i) + 1); }
        draw();
      });
      board.addEventListener('pointermove', (e) => {
        if (!drawing) return; const i = cellAt(e.clientX, e.clientY); if (i < 0) return;
        const p = S.p[cur], last = p[p.length - 1]; if (i === last) return;
        const back = p.indexOf(i); if (back >= 0) { S.p[cur] = p.slice(0, back + 1); draw(); return; }
        if (connected(cur)) return;
        if (!nb4(last, n, n).includes(i)) return;
        if (endAt[i] >= 0 && endAt[i] !== cur) return;
        if (endAt[i] === cur && i === p[0]) return;
        const o = owner(); if (o[i] >= 0 && o[i] !== cur) { const q = S.p[o[i]]; S.p[o[i]] = q.slice(0, q.indexOf(i)); }
        p.push(i); api.sound('tap'); draw();
      });
      const end = () => { if (!drawing) return; drawing = false; if (S.p.every((_, k) => connected(k))) api.toast('Semua warna terhubung. Tekan Cek Jawaban.'); draw(); };
      board.addEventListener('pointerup', end); board.addEventListener('pointercancel', end);
      draw();
      const filled = () => { const o = owner(); let f = 0; for (let i = 0; i < N; i++) if (o[i] >= 0) f++; return f; };
      return {
        state: () => S, undo() { if (H.undo()) draw(); }, redo() { if (H.redo()) draw(); }, canUndo: () => H.canUndo(), canRedo: () => H.canRedo(),
        reset() { H.push(); S = { p: puz.ends.map(() => []), hints: S.hints }; draw(); },
        hint() {
          const k = S.p.findIndex((_, i) => !connected(i) || S.p[i].join() !== puz.sol[i].join() && S.p[i].slice().reverse().join() !== puz.sol[i].join());
          if (k < 0) return null; H.push(); S.hints++;
          const sol = puz.sol[k]; const o = owner();
          for (const c of sol) if (o[c] >= 0 && o[c] !== k) { const q = S.p[o[c]]; S.p[o[c]] = q.slice(0, q.indexOf(c)); }
          S.p[k] = sol.slice(); draw();
          return `Jalur warna ${k + 1} sudah dipasang sesuai jawaban.`;
        },
        checkable: true,
        canCheck: () => S.p.every((_, k) => connected(k)),
        check() {
          if (!S.p.every((_, k) => connected(k))) return { ok: false, msg: 'Masih ada warna yang belum terhubung.' };
          const full = filled() === N; const stars = full && !S.hints ? 3 : (full || !S.hints) ? 2 : 1;
          api.win({ stars, detail: `${full ? 'Papan penuh' : `Papan terisi ${Math.round(filled() / N * 100)}%`} · ${S.hints} petunjuk` }); return { ok: true };
        },
        status: () => `${S.p.filter((_, k) => connected(k)).length} dari ${K} terhubung · ${Math.round(filled() / N * 100)}% terisi`
      };
    }
  };

  root.ARENA_GAMES = { lightsout: LightsOut, '2048': G2048, mine: MineLogic, lightup: LightUp, flow: Flow, util: { rng, hashStr, tierOf, esc } };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ARENA_GAMES;
})(typeof self !== 'undefined' ? self : this);
