// Writes 400 canons and checks every one note by note. Run: node test_canon.js
const C = require('./site/canon.js'), n = 400, sum = { strong: 0, clash: 0, par: 0, out: 0 }, seen = new Set(); let mirror = 0, ends = 0;
for (let i = 1; i <= n; i++) {
  const c = C.make(i), k = C.check(c), t = C.turn(c); for (const q in sum) sum[q] += k[q]; seen.add(c.notes.map(x => x.p).join());
  if (t.every((x, j) => { const o = c.notes[c.notes.length - 1 - j]; return x.p === -o.p && x.t === c.N - o.t - o.d; })) mirror++;
  if (c.chords[0] === 'Dm' && c.chords[c.chords.length - 1] === 'C') ends++;
}
console.log(`${n} canons, ${seen.size} different, ${sum.strong} strong beats, ${sum.clash} clashes, ${sum.out} notes outside the chord, ${sum.par} parallel fifths or octaves, ${ends} run from D minor to C major`);
