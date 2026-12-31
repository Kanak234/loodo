/* ===== LUDO KE NIYAM (bina screen ke) =====
 * KYUN alag file: niyam ko akele, hazaaron games chala kar test kar sakein. Screen (game.js) sirf in functions ko bulati hai.
 * p = goti ka safar: -1 ghar mein band, 0 shuruaati khaana, 0..last bahar ka raasta, uske baad rangeen gali, home = manzil.
 * AAGE = p + paasa, PEECHE = p - paasa. Yahi hamare Ludo ki pehchaan hai. */
var Rules = (function () {
  // Board ka naap. arms = haath, L = haath ki lambai. HAR board par L = 6, yaani 4 khiladi wale jitne hi khaane: 6-6 ki teen line.
  function shape(arms) {
    var L = 6, per = 2 * L + 1, ring = per * arms;
    return { arms: arms, L: L, per: per, ring: ring, last: ring - 2, home: ring - 2 + L };
  }
  // kinds: har haath ke liye 'me' | 'ai' | null. quick: 2 goti, ek pehle se bahar.
  function newGame(kinds, quick) {
    var g = shape(Math.max(4, kinds.length)), n = kinds.filter(Boolean).length;
    g.kinds = kinds.slice(); while (g.kinds.length < g.arms) g.kinds.push(null);
    g.many = n > 4;                                             // 5+ khiladi: 1 par bhi goti nikalti hai, peeche ke mauke ginti ke
    g.tok = g.kinds.map(function () { return quick ? [0, -1] : [-1, -1, -1, -1]; });
    g.back = g.kinds.map(function () { return 5; });            // 5+ khiladi mein har ek ko peeche ke 5 mauke
    g.turn = 0; while (!g.kinds[g.turn]) g.turn++;
    g.sixes = 0; g.rank = []; g.die = 0;
    return g;
  }
  // Saanjhe raaste par asli khaana. -1 = ghar, gali ya manzil, jahan koi kaat nahi sakta.
  function cell(g, pl, p) { return p < 0 || p > g.last ? -1 : (pl * g.per + p) % g.ring; }
  // Surakshit khaane: har rang ki shuruaat aur ek sitara.
  function safe(g, c) { var k = c % g.per; return k === 0 || k === g.L - 1 + (g.L >> 1); }
  // Is paase par saari chaalein. dir 1 = aage, -1 = peeche.
  function moves(g, n) {
    var pl = g.turn, out = [];
    g.tok[pl].forEach(function (p, i) {
      if (p === g.home) return;                                 // manzil par pahunchi goti nahi hilti
      if (p < 0) { if (n === 6 || (g.many && n === 1)) out.push({ i: i, dir: 1, from: p, to: 0 }); return; }
      if (p + n <= g.home) out.push({ i: i, dir: 1, from: p, to: p + n });
      if (p - n >= 0 && (!g.many || g.back[pl] > 0)) out.push({ i: i, dir: -1, from: p, to: p - n });
    });
    out.forEach(function (m) { m.hit = hits(g, pl, m.to); });
    return out;
  }
  // Kaun kategi? Sitare/shuruaat par nahi, aur ek khaane mein saath khadi do goti (jodi) bhi nahi.
  function hits(g, pl, to) {
    var c = cell(g, pl, to), out = [];
    if (c < 0 || safe(g, c)) return out;
    g.tok.forEach(function (t, q) {
      if (q === pl || !g.kinds[q]) return;
      var here = []; t.forEach(function (p, i) { if (cell(g, q, p) === c) here.push(i); });
      if (here.length === 1) out.push({ pl: q, i: here[0], from: t[here[0]] });
    });
    return out;
  }
  function active(g) { return g.kinds.map(function (_, q) { return q; }).filter(function (q) { return g.kinds[q] && g.rank.indexOf(q) < 0; }); }
  function next(g) { g.sixes = 0; g.die = 0; do g.turn = (g.turn + 1) % g.arms; while (!g.kinds[g.turn] || g.rank.indexOf(g.turn) >= 0); }
  // Paasa gira. false = lagataar teesra 6, baari gayi.
  function rolled(g, n) { g.die = n; g.sixes = n === 6 ? g.sixes + 1 : 0; return g.sixes < 3; }
  // Chaal lagao. Kati goti HAMESHA seedha ghar (-1) jati hai, chahe kitne bhi khiladi hon.
  function apply(g, m) {
    var pl = g.turn; g.tok[pl][m.i] = m.to;
    if (m.dir < 0) g.back[pl]--;
    m.hit.forEach(function (h) { g.tok[h.pl][h.i] = -1; });
    var home = m.to === g.home, again = g.die === 6 || m.hit.length > 0 || home, won = false;
    if (g.tok[pl].every(function (p) { return p === g.home; })) { won = true; again = false; g.rank.push(pl); }
    var left = active(g), over = left.length <= 1 || (g.many && g.rank.length >= 3);
    if (over) { if (left.length === 1) g.rank.push(left[0]); } else if (again) g.die = 0; else next(g);
    return { home: home, won: won, again: again && !over, over: over };
  }
  // Computer ki soch: har chaal ko number. Khatra DONO taraf se ginta hai, kyunki dushman peeche se bhi kaat sakta hai.
  function danger(g, pl, p) {
    var c = cell(g, pl, p), d = 0; if (c < 0 || safe(g, c)) return 0;
    g.tok.forEach(function (t, q) { if (q === pl || !g.kinds[q] || g.rank.indexOf(q) >= 0) return;
      t.forEach(function (x) { var e = cell(g, q, x); if (e < 0) return; var f = (c - e + g.ring) % g.ring, b = g.ring - f; if (f > 0 && f <= 6) d += 1; else if (b <= 6) d += .6; }); });
    return d * (6 + p * .5);
  }
  function choose(g, list) {
    var pl = g.turn, best = null, bs = -1e9;
    list.forEach(function (m) {
      var s = m.dir > 0 ? 6 + m.to * .12 : -14;
      m.hit.forEach(function (h) { s += 40 + h.from * .6; });
      if (m.to === g.home) s += 45; else if (m.to > g.last && m.from <= g.last) s += 22;
      if (m.from < 0) s += 30;
      s += danger(g, pl, m.from) - danger(g, pl, m.to);
      if (s > bs) { bs = s; best = m; }
    });
    return best;
  }
  return { shape: shape, newGame: newGame, cell: cell, safe: safe, moves: moves, rolled: rolled, apply: apply, next: next, choose: choose, active: active };
})();
if (typeof module !== 'undefined') module.exports = Rules;
