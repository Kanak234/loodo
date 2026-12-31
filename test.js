// Niyam ki jaanch: hazaaron computer-games, har chaal ke baad niyam sahi hain ya nahi.
const R = require('./web/rules.js'), A = require('assert');
function seat(n) { const k = Array(Math.max(n, n === 2 ? 4 : n)).fill('ai'); return n === 2 ? ['ai', null, 'ai', null] : k; }
function play(n, quick) {
  const g = R.newGame(seat(n), quick); let t = 0, cuts = 0, backCuts = 0;
  for (;;) {
    if (++t > 60000) return { t: Infinity };
    const pl = g.turn, d = 1 + Math.floor(Math.random() * 6);
    if (!R.rolled(g, d)) { R.next(g); A.notStrictEqual(g.turn, pl); continue; }
    const l = R.moves(g, d); if (!l.length) { R.next(g); continue; }
    const m = Math.random() < .15 ? l[Math.floor(Math.random() * l.length)] : R.choose(g, l), vic = m.hit.map(h => [h.pl, h.i]);
    A(m.to >= 0 && m.to <= g.home); A(m.from < 0 || Math.abs(m.to - m.from) === d);
    const r = R.apply(g, m);
    vic.forEach(([q, i]) => { A.strictEqual(g.tok[q][i], -1); cuts++; if (m.dir < 0) backCuts++; });   // kati goti seedha ghar
    if ((d === 6 || vic.length || r.home) && !r.won && !r.over) A.strictEqual(g.turn, pl);              // ek baari aur
    if (r.over) return { t, cuts, backCuts };
  }
}
// Board ke khaane: 4 haath par wahi purana 52 khaanon ka Ludo
const s = R.shape(4); A.deepStrictEqual([s.ring, s.last, s.home], [52, 50, 56]);
A.deepStrictEqual([...Array(52).keys()].filter(c => R.safe(s, c)), [0, 8, 13, 21, 26, 34, 39, 47]);
for (let n = 5; n <= 10; n++) { const x = R.shape(n); A.deepStrictEqual([x.L, x.per, x.ring, x.home], [6, 13, 13 * n, 13 * n + 4]); }   // har board par haath 4 wale jaisa
// Teesra 6
{ const g = R.newGame(['me', 'me', 'me', 'me']); A(R.rolled(g, 6)); A(R.rolled(g, 6)); A(!R.rolled(g, 6)); }
// Jodi nahi kat-ti, akeli kat-ti hai, peeche se bhi
{ const g = R.newGame(['me', 'me', 'me', 'me']); g.tok[0] = [20, -1, -1, -1]; g.tok[1] = [4, -1, -1, -1];
  let b = R.moves(g, 3).find(m => m.dir < 0); A.strictEqual(b.hit.length, 1); g.tok[1][1] = 4; b = R.moves(g, 3).find(m => m.dir < 0); A.strictEqual(b.hit.length, 0); }
for (const q of [false, true]) for (const n of [2, 3, 4, 5, 6, 8, 10]) {
  const N = n > 4 ? 120 : 300, r = Array.from({ length: N }, () => play(n, q)), t = r.map(x => x.t).sort((a, b) => a - b);
  console.log(q ? 'jaldi' : 'poora', n, 'khiladi | paase: median', t[N >> 1], 'sabse lamba', t[N - 1], '| kaat', Math.round(r.reduce((a, x) => a + (x.cuts || 0), 0) / N), 'peeche se', Math.round(r.reduce((a, x) => a + (x.backCuts || 0), 0) / N));
}
console.log('SAB THEEK');
