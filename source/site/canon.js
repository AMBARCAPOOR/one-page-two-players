// A table canon: one sheet of music, two players on opposite sides of it.
// Pitches are staff steps from the middle line (B). Turning the page upside down sends step p at cell i to step -p at cell N-1-i.
const Canon = (() => {
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mod = (a, n) => (a % n + n) % n;
  // chords as sets of steps mod 7 (B=0 C=1 D=2 E=3 F=4 G=5 A=6). Upside down, C becomes D minor, F becomes A minor, and G stays G.
  const CH = { C: [1, 3, 5], Dm: [2, 4, 6], F: [4, 6, 1], G: [5, 0, 2], Am: [6, 1, 3] }, FLIP = { C: 'Dm', Dm: 'C', F: 'Am', Am: 'F', G: 'G' };
  // moves that sound right both forwards and in the mirror
  const NEXT = { Dm: ['G', 'G', 'Am'], G: ['Am', 'C', 'C', 'Am'], Am: ['F', 'Dm', 'F'], F: ['G', 'C', 'Dm', 'G'], C: ['Am', 'F', 'F'] }, MID = { G: 1, Am: 1, F: 1, C: 1 };
  const LO = -7, HI = 7, K = HI - LO + 1;
  function make(seed, bars = 16) {
    const R = rng(seed), N = bars * 8, H = bars; // one chord per half bar: 2*bars of them, half chosen, half forced by the mirror
    let half; do { half = ['Dm', 'G']; while (half.length < H) { const o = NEXT[half[half.length - 1]]; half.push(o[R() * o.length | 0]); } } while (!MID[half[H - 1]]);
    const chords = [...half, ...half.map(c => FLIP[c]).reverse()];
    // rhythm: when one side of the table is busy the other is calm
    const busy = ['eeee', 'qee', 'eeq', 'eeee'], calm = ['h', 'qq', 'qq', 'h'], len = { e: 1, q: 2, h: 4 }, bar = Array(2 * H), fl = p => [...p].reverse().join('');
    let up = R() < .5; for (let j = 0; j < H; j++) { if (j % 4 === 0 && j) up = !up; let a = (up ? busy : calm)[R() * 4 | 0], b = (up ? calm : busy)[R() * 4 | 0]; if (j === 0) { a = 'qq'; b = 'h'; } bar[j] = a; bar[2 * H - 1 - j] = b; }
    const notes = []; let t = 0; bar.forEach(p => [...p].forEach(c => { notes.push({ t, d: len[c] }); t += len[c]; }));
    const owner = new Int16Array(N); notes.forEach((n, k) => { for (let i = 0; i < n.d; i++) owner[n.t + i] = k; });
    // solve from both ends toward the middle: state = (step at cell i, step at cell N-1-i)
    const leap = d => { d = Math.abs(d); return d === 0 ? 2.2 : d === 1 ? 0 : d === 2 ? .7 : d === 3 ? 1.6 : d === 4 ? 2.0 : d === 5 ? 3.2 : d === 7 ? 3.4 : 30; };
    const tri = (a, b) => { const x = mod(a, 7), y = mod(b, 7); return x === 0 && y === 4 || x === 4 && y === 0; };
    const inC = (p, c) => CH[c].includes(mod(p, 7));
    const wild = Array.from({ length: notes.length }, () => Float32Array.from({ length: K }, () => R() * 1.7));
    // cost of what both players sound at cell i: upper plays a, lower plays b an octave down
    const sound = (i, a, b) => { const c = chords[i >> 2], strong = i % 2 === 0, iv = mod(a - b, 7); let s = 0; if (a - b + 7 < 1) s += 6; if (strong) { if (!inC(a, c)) s += 9; if (!inC(b, c)) s += 9; if (iv === 1 || iv === 6 || iv === 3) s += 7; if (iv === 0) s += i % 4 === 0 ? 1.6 : 1; if (iv === 4 && tri(a, b)) s += 6; } else if (iv === 1 || iv === 6) s += .5; return s; };
    const cell = (i, x, y) => { const j = N - 1 - i, a = x + LO, z = y + LO; return sound(i, a, -z) + sound(j, z, -a) + (notes[owner[i]].t === i ? wild[owner[i]][x] : 0) + (notes[owner[j]].t + notes[owner[j]].d - 1 === j ? wild[owner[j]][y] : 0) + (Math.abs(a) > 5 ? .5 : 0) + (Math.abs(z) > 5 ? .5 : 0); };
    const melody = (from, to, strongTo) => tri(from, to) && Math.abs(from - to) > 2 ? 20 : leap(to - from);
    const perfect = (a, b) => { const v = mod(a - b, 7); return v === 0 || v === 4 ? v : -1; };
    let cost = new Float32Array(K * K).fill(1e9), back = [];
    for (let x = 0; x < K; x++) for (let y = 0; y < K; y++) { const a = x + LO, z = y + LO; if (mod(z, 7) !== 1 || mod(a, 7) !== 6 && mod(a, 7) !== 2 && mod(a, 7) !== 4) continue; cost[x * K + y] = cell(0, x, y); } // starts in D minor, so it must end on C
    for (let i = 1; i < N / 2; i++) {
      const j = N - 1 - i, holdL = owner[i] === owner[i - 1], holdR = owner[j] === owner[j + 1], nc = new Float32Array(K * K).fill(1e9), bk = new Int16Array(K * K);
      for (let x = 0; x < K; x++) for (let y = 0; y < K; y++) {
        const own = cell(i, x, y), a = x + LO, z = y + LO; let best = 1e9, arg = 0;
        for (let u = holdL ? x : 0; u < (holdL ? x + 1 : K); u++) for (let v = holdR ? y : 0; v < (holdR ? y + 1 : K); v++) {
          const c0 = cost[u * K + v]; if (c0 >= best) continue; const a0 = u + LO, z0 = v + LO; let c = c0; if (!holdL) c += melody(a0, a); if (!holdR) c += melody(z, z0);
          if (!holdL && !holdR) { const p = perfect(a0, -z0), q = perfect(a, -z); if (p >= 0 && p === q && a0 !== a) c += 80; }                       // no moving in parallel fifths or octaves
          if (!holdL && i % 2 === 1 && !inC(a, chords[i >> 2]) && Math.abs(a - a0) !== 1) c += 6; if (!holdR && j % 2 === 1 && !inC(z, chords[j >> 2]) && Math.abs(z - z0) !== 1) c += 6; // strangers enter by step
          if (!holdL && (i - 1) % 2 === 1 && !inC(a0, chords[i - 1 >> 2]) && Math.abs(a - a0) !== 1) c += 6;
          if (c < best) { best = c; arg = u * K + v; } }
        nc[x * K + y] = best + own; bk[x * K + y] = arg; }
      cost = nc; back.push(bk);
    }
    // join the two halves in the middle
    let best = 1e9, s = 0; const h = N / 2; for (let k = 0; k < K * K; k++) { const a = (k / K | 0) + LO, z = k % K + LO; let c = cost[k] + (owner[h - 1] === owner[h] ? (a === z ? 0 : 1e6) : melody(a, z) + (a !== z && perfect(a, -z) >= 0 ? 80 : 0)); if (c < best) { best = c; s = k; } }
    const p = new Int8Array(N); for (let i = h - 1; i >= 0; i--) { p[i] = (s / K | 0) + LO; p[N - 1 - i] = s % K + LO; if (i) s = back[i - 1][s]; }
    notes.forEach(n => { n.p = p[n.t]; });
    return { seed, bars, N, notes, chords, cells: p, cost: best };
  }
  // the same sheet as the player across the table sees it
  const turn = c => c.notes.map(n => ({ t: c.N - n.t - n.d, d: n.d, p: -n.p })).reverse();
  function check(c) {
    const N = c.N, p = c.cells; let clash = 0, par = 0, strong = 0, out = 0; const at = c.notes.map(n => n.t), flip = turn(c), A = new Set(at), B = new Set(flip.map(n => n.t));
    for (let i = 0; i < N; i++) { const a = p[i], b = -p[N - 1 - i]; if (i % 2 === 0) { strong++; const v = mod(a - b, 7); if (v === 1 || v === 6 || v === 3) clash++; if (!inCh(a, c.chords[i >> 2]) || !inCh(b, c.chords[i >> 2])) out++; }
      if (i && A.has(i) && B.has(i)) { const a0 = p[i - 1], b0 = -p[N - i], v0 = mod(a0 - b0, 7), v1 = mod(a - b, 7); if ((v0 === 0 || v0 === 4) && v0 === v1 && a !== a0) par++; } }
    return { strong, clash, par, out };
  }
  const inCh = (p, c) => CH[c].includes(mod(p, 7));
  // staff step to frequency; step 0 is the B above middle C
  const freq = p => { const o = Math.floor((p - 1) / 7), k = mod(p - 1, 7), semi = [1, 3, 5, 6, 8, 10, 12][k] + 12 * o; return 493.883 * 2 ** (semi / 12); };
  return { make, turn, check, freq };
})();
if (typeof module !== 'undefined') module.exports = Canon;
