/* ===== SCREEN AUR KHEL =====
 * Kram: paasa phenko -> goti dabao (aage) ya Peeche + goti -> goti chalti hai -> kati goti ghar daudti hai -> agli baari.
 * Niyam rules.js mein hain; yahan sirf dikhana, chhuna aur awaaz hai. */
var $ = function (i) { return document.getElementById(i); }, cv = $('cv'), cx = cv.getContext('2d');
var COL = ['#e23a32', '#22a85c', '#f5b81c', '#2b78e4', '#9b45d6', '#f07c1f', '#12b3b8', '#e84b98', '#8a5a34', '#6b7a8c'],
    NAME = ['Laal', 'Hara', 'Peela', 'Neela', 'Baingani', 'Narangi', 'Firozi', 'Gulabi', 'Bhura', 'Slety'];

/* ---- 1. Yaad: naam, awaaz aur adhoora khel phone mein hi rehta hai. Band ho kar khule to wahin se shuru. ---- */
function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function save(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
var cfg = Object.assign({ n: 4, ai: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1], names: [], quick: false, sound: true }, load('apl2.cfg') || {});
var G = null, seats = [], phase = 'idle', list = [], dir = 1, run = 0;     // run: naya khel shuru hote hi purane timer bekaar ho jate hain
function later(f, ms) { var r = run; setTimeout(function () { if (r === run) f(); }, ms); }
function human() { return G.kinds[G.turn] === 'me'; }
function nameOf(q) { return seats[q].name; }

/* ---- 2. Awaaz: koi file nahi, seedha banti hai. ---- */
var AC = null;
function tone(f, d, type, vol, to, at) {
  if (!cfg.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (at || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol || .2, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) { }
}
var SND = { roll: function () { for (var i = 0; i < 6; i++) tone(170 + Math.random() * 160, .05, 'square', .06, 90, i * .07); }, step: function () { tone(520, .07, 'triangle', .2, 680); },
  cut: function () { tone(420, .4, 'sawtooth', .16, 70); }, six: function () { tone(660, .12, 'triangle', .2); tone(990, .18, 'triangle', .2, 0, .1); },
  home: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .2, 'triangle', .2, 0, i * .09); }); }, no: function () { tone(200, .15, 'sine', .15, 140); } };
function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } }

/* ---- 3. Board ka naqsha. Ek hi hisaab 4 haath wale chaukor aur 5-10 haath wale gol board, dono ke liye. Centre (0,0), 1 = ek khaana. ---- */
var B = null, S = 20, W = 360, dpr = 1, bg = document.createElement('canvas');
function geo() {
  var n = G.arms, R = 1.5 / Math.tan(Math.PI / n), out = R + G.L;                    // R: beech se haath kahan shuru hota hai
  B = { R: R, out: out, yard: [], half: 7.5 };
  for (var k = 0; k < n; k++) {
    if (n === 4) { var a = ang(k) + Math.PI / 4; B.yard.push({ x: Math.cos(a) * 4.5 * Math.SQRT2, y: Math.sin(a) * 4.5 * Math.SQRT2, r: 2.05 }); }
    else { var s = Math.sin(Math.PI / n), r = (out + 1.15 + 1.62) / (1 + s), b = ang(k) + Math.PI / n; B.yard.push({ x: Math.cos(b) * r, y: Math.sin(b) * r, r: r * s - 1.62 }); B.half = out + 1.45; }
  }
}
function ang(k) { return Math.PI + k * 2 * Math.PI / G.arms; }                         // khiladi 0 baayein, phir ghadi ki disha mein
function spot(k, r, c) { var a = ang(k), u = B.R + r + .5; return { x: Math.cos(a) * u - Math.sin(a) * c, y: Math.sin(a) * u + Math.cos(a) * c, a: a }; }
function ringSpot(i) {                                                                 // saanjhe raaste ka i-va khaana
  var k = Math.floor(i / G.per), j = i % G.per, L = G.L, m = (k + 1) % G.arms;
  return j <= L - 2 ? spot(k, L - 2 - j, 1) : j <= 2 * L - 2 ? spot(m, j - (L - 1), -1) : spot(m, L - 1, j === 2 * L - 1 ? 0 : 1);
}
function yardSpot(q, i) {
  var y = B.yard[q], n = G.tok[q].length, d = y.r * (n === 2 ? .46 : .47);
  return n === 2 ? { x: y.x + (i ? d : -d), y: y.y } : { x: y.x + (i % 2 ? d : -d), y: y.y + (i > 1 ? d : -d) };
}
function at(q, p, i) {                                                                 // goti kahan khadi hai
  if (p < 0) return yardSpot(q, i);
  if (p <= G.last) return ringSpot((q * G.per + p) % G.ring);
  if (p < G.home) return spot(q, G.L - 2 - (p - G.last - 1), 0);
  var a = ang(q), r = B.R * .72; return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

/* ---- 4. Board ek hi baar bg par banta hai, taaki har frame halka rahe. ---- */
function shade(c, f) { var v = parseInt(c.slice(1), 16), o = [v >> 16, v >> 8 & 255, v & 255].map(function (x) { return Math.round(f < 0 ? x * (1 + f) : x + (255 - x) * f); }); return 'rgb(' + o + ')'; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function star(c, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }
function paint() {
  bg.width = bg.height = Math.round(W * dpr); var c = bg.getContext('2d'), n = G.arms, L = G.L, k, i, g;
  c.setTransform(S * dpr, 0, 0, S * dpr, W * dpr / 2, W * dpr / 2);
  // lakdi ka chaukhta aur cream sataah
  g = c.createLinearGradient(0, -B.half, 0, B.half); g.addColorStop(0, '#d99a4e'); g.addColorStop(1, '#8a4f1f');
  c.fillStyle = g; c.shadowColor = '#0009'; c.shadowBlur = 10 * dpr; c.shadowOffsetY = 4 * dpr;
  var F = B.half + .32; if (n === 4) rr(c, -F, -F, 2 * F, 2 * F, .7); else { c.beginPath(); c.arc(0, 0, F, 0, 7); } c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = n === 4 ? '#fff8e8' : '#6d2136'; if (n === 4) rr(c, -B.half, -B.half, 2 * B.half, 2 * B.half, .45); else { c.beginPath(); c.arc(0, 0, B.half, 0, 7); } c.fill();
  // ghar
  for (k = 0; k < n; k++) {
    var y = B.yard[k], col = COL[k], on = G.kinds[k];
    c.globalAlpha = on ? 1 : .45;
    g = c.createLinearGradient(y.x - 3, y.y - 3, y.x + 3, y.y + 3); g.addColorStop(0, shade(col, .18)); g.addColorStop(1, shade(col, -.18)); c.fillStyle = g;
    if (n === 4) { rr(c, y.x - 2.92, y.y - 2.92, 5.84, 5.84, .5); c.fill(); }
    else { c.beginPath(); c.arc(y.x, y.y, y.r + .12, 0, 7); c.fill(); }
    c.fillStyle = '#fff8e8'; if (n === 4) { rr(c, y.x - y.r, y.y - y.r, 2 * y.r, 2 * y.r, .8); c.fill(); } else { c.beginPath(); c.arc(y.x, y.y, y.r * .9, 0, 7); c.fill(); }
    for (i = 0; i < G.tok[k].length; i++) { var h = yardSpot(k, i); c.beginPath(); c.arc(h.x, h.y, n === 4 ? .56 : Math.min(.46, y.r * .4), 0, 7); c.fillStyle = shade(col, .55); c.fill(); c.lineWidth = .06; c.strokeStyle = shade(col, -.15); c.stroke(); }
    c.globalAlpha = 1;
  }
  // khaane
  function sq(p, fill) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = fill; rr(c, -.475, -.475, .95, .95, .12); c.fill(); c.lineWidth = .035; c.strokeStyle = '#b9996b'; c.stroke(); c.restore(); }
  for (i = 0; i < G.ring; i++) {
    var own = Math.floor(i / G.per), first = i % G.per === 0, p = ringSpot(i); sq(p, first ? COL[own] : '#fffdf6');
    if (Rules.safe(G, i)) { c.save(); c.translate(p.x, p.y); star(c, .33); c.fillStyle = first ? '#fff' : '#d9b36a'; c.fill(); c.restore(); }
  }
  for (k = 0; k < n; k++) {
    for (i = 0; i < L - 1; i++) sq(spot(k, i, 0), shade(COL[k], .12));
    var a = ang(k), t = Math.PI / n, hr = B.R / Math.cos(t);                            // manzil ka tikona
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - t) * hr, Math.sin(a - t) * hr); c.lineTo(Math.cos(a + t) * hr, Math.sin(a + t) * hr); c.closePath(); c.fillStyle = COL[k]; c.fill(); c.lineWidth = .06; c.strokeStyle = '#fff8e8'; c.stroke();
    var e = spot(k, L - 1, 0); c.save(); c.translate(e.x, e.y); c.rotate(e.a + Math.PI); c.fillStyle = COL[k]; c.beginPath(); c.moveTo(.3, 0); c.lineTo(-.16, -.26); c.lineTo(-.16, .26); c.closePath(); c.fill(); c.restore();   // gali ka teer
  }
}
function size() {
  if (!G) return; dpr = Math.min(window.devicePixelRatio || 1, 3); var m = $('mid').getBoundingClientRect();
  W = Math.max(200, Math.floor(Math.min(m.width - 6, m.height, 900))); S = W / (2 * B.half + 1.1);
  cv.width = cv.height = Math.round(W * dpr); cv.style.width = cv.style.height = W + 'px'; paint(); draw();
}

/* ---- 5. Har frame: goti, nishaan aur paasa. ---- */
var moving = {}, die = { v: 1, spin: 0, t: 0 }, bits = [], clock = 0;                   // moving['q-i'] = {x,y,h}: chalti goti ki jagah
function pawn(c, x, y, r, col, tick) {
  c.save(); c.translate(x, y); c.scale(r, r);
  c.beginPath(); c.ellipse(.08, .42, .62, .3, 0, 0, 7); c.fillStyle = '#0005'; c.fill();
  var g = c.createLinearGradient(-.6, 0, .6, 0); g.addColorStop(0, shade(col, .35)); g.addColorStop(.55, col); g.addColorStop(1, shade(col, -.4));
  c.beginPath(); c.moveTo(-.62, .36); c.quadraticCurveTo(-.56, .02, -.2, -.3); c.lineTo(.2, -.3); c.quadraticCurveTo(.56, .02, .62, .36); c.quadraticCurveTo(0, .72, -.62, .36); c.closePath();
  c.fillStyle = g; c.fill(); c.lineWidth = .1; c.strokeStyle = '#fff'; c.stroke();
  g = c.createRadialGradient(-.16, -.74, .04, 0, -.58, .5); g.addColorStop(0, '#fff'); g.addColorStop(.3, shade(col, .3)); g.addColorStop(1, shade(col, -.3));
  c.beginPath(); c.arc(0, -.56, .43, 0, 7); c.fillStyle = g; c.fill(); c.stroke();
  if (tick) { c.beginPath(); c.moveTo(-.24, .06); c.lineTo(-.05, .25); c.lineTo(.3, -.16); c.lineWidth = .17; c.strokeStyle = '#fff'; c.stroke(); }
  c.restore();
}
var PIP = { 1: [0, 0], 2: [-1, -1, 1, 1], 3: [-1, -1, 0, 0, 1, 1], 4: [-1, -1, 1, -1, -1, 1, 1, 1], 5: [-1, -1, 1, -1, 0, 0, -1, 1, 1, 1], 6: [-1, -1, 1, -1, -1, 0, 1, 0, -1, 1, 1, 1] };
function drawDie(c) {
  var s = Math.min(.86, B.R * .56), hot = phase === 'roll' && human(); if (hot) s *= 1.06 + .06 * Math.sin(clock / 160);
  c.save(); c.beginPath(); c.arc(0, 0, s * 1.5, 0, 7); c.fillStyle = COL[G.turn]; c.fill(); c.lineWidth = .1; c.strokeStyle = '#fff'; c.stroke();
  c.rotate(die.spin); c.fillStyle = '#0004'; rr(c, -s * .92, -s * .8, s * 1.9, s * 1.9, s * .3); c.fill();
  var g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#fff'); g.addColorStop(1, '#e6d9c2'); c.fillStyle = g; rr(c, -s, -s, 2 * s, 2 * s, s * .32); c.fill();
  var p = PIP[die.v]; for (var i = 0; i < p.length; i += 2) { c.beginPath(); c.arc(p[i] * s * .52, p[i + 1] * s * .52, s * (die.v === 1 ? .28 : .19), 0, 7); c.fillStyle = die.v === 1 ? '#d8342b' : '#3b0f1f'; c.fill(); }
  c.restore();
}
function placed() {                                                                    // ek khaane ki gotiyan thodi khisak kar khadi hoti hain, taaki sab dikhein
  var cells = {}, out = [];
  G.tok.forEach(function (t, q) { if (!G.kinds[q]) return; t.forEach(function (p, i) {
    var o = { q: q, i: i, p: p, k: 1 }, m = moving[q + '-' + i];
    if (m) { o.x = m.x; o.y = m.y - (m.h || 0); o.z = 99; out.push(o); return; }
    var a = p === G.home ? yardSpot(q, i) : at(q, p, i); o.x = a.x; o.y = a.y; o.z = a.y; out.push(o);
    if (p >= 0 && p < G.home) { var c = a.x.toFixed(2) + a.y.toFixed(2); (cells[c] = cells[c] || []).push(o); }
  }); });
  Object.keys(cells).forEach(function (c) { var a = cells[c], n = a.length; if (n < 2) return; a.forEach(function (o, j) { var w = Math.min(.24, .5 / n), t = j * 2 * Math.PI / n - Math.PI / 2; o.x += n === 2 ? (j ? .22 : -.22) : Math.cos(t) * .27; o.y += n === 2 ? 0 : Math.sin(t) * .24; o.k = n === 2 ? .82 : .7; o.w = w; o.z = o.y; }); });
  return out;
}
function draw() {
  if (!G || !B) return; var c = cx;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(S * dpr, 0, 0, S * dpr, cv.width / 2, cv.height / 2);
  var glow = .5 + .5 * Math.sin(clock / 150), y = B.yard[G.turn];
  c.lineWidth = .16; c.strokeStyle = 'rgba(255,255,255,' + (.45 + .55 * glow) + ')';   // jiski baari, uska ghar chamakta hai
  if (G.arms === 4) { rr(c, y.x - 2.86, y.y - 2.86, 5.72, 5.72, .5); c.stroke(); } else { c.beginPath(); c.arc(y.x, y.y, y.r + .12, 0, 7); c.stroke(); }
  drawDie(c);
  var mine = phase === 'move' && human() ? list.filter(function (m) { return m.dir === dir; }) : [], all = placed(), pick = {};
  mine.forEach(function (m) {                                                          // goti kahan pahunchegi: gol nishaan, kaatne par laal cross
    pick[m.i] = m; var t = at(G.turn, m.to, m.i); c.beginPath(); c.arc(t.x, t.y, .4, 0, 7); c.lineWidth = .12; c.strokeStyle = m.hit.length ? '#c4120a' : shade(COL[G.turn], -.3); c.setLineDash([.24, .15]); c.stroke(); c.setLineDash([]);
  });
  all.sort(function (a, b) { return a.z - b.z; });
  var base = G.arms === 4 ? .66 : .7 + (G.arms - 5) * .045;   // bade board ke khaane chhote dikhte hain, isliye wahan goti thodi badi
  function one(o) {
    var m = o.q === G.turn && pick[o.i], r = base * o.k, small = G.arms > 4 && (o.p < 0 || o.p === G.home) ? .82 : 1;
    if (m) { c.beginPath(); c.arc(o.x, o.y + .05, .5 + .1 * glow, 0, 7); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); c.lineWidth = .1; c.strokeStyle = dir > 0 ? '#1b9550' : '#de5a16'; c.stroke(); r *= 1.08 + .08 * glow; }
    pawn(c, o.x, o.y, r * small, COL[o.q], o.p === G.home);
  }
  all.forEach(function (o) { if (!(o.q === G.turn && pick[o.i])) one(o); }); all.forEach(function (o) { if (o.q === G.turn && pick[o.i]) one(o); });
  mine.forEach(function (m) { m.hit.length && m.hit.forEach(function (h) { var t = at(h.pl, h.from, h.i); c.save(); c.translate(t.x, t.y); c.strokeStyle = '#c4120a'; c.lineWidth = .17; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.34, -.34); c.lineTo(.34, .34); c.moveTo(.34, -.34); c.lineTo(-.34, .34); c.stroke(); c.restore(); }); });
  bits.forEach(function (b) { c.fillStyle = b.c; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillRect(-.12, -.07, .24, .14); c.restore(); });
}
var lastT = 0; function tick(t) {
  var dt = Math.min(50, t - lastT); lastT = t; clock = t;
  if (bits.length) { bits.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += .00002 * dt; b.a += .01 * dt; }); bits = bits.filter(function (b) { return b.y < B.half + 1; }); }
  if (G && !document.querySelector('.sheet.show')) draw(); requestAnimationFrame(tick);
}
function confetti(n) { for (var i = 0; i < n; i++) bits.push({ x: (Math.random() - .5) * 2 * B.half, y: -B.half - Math.random() * 4, vx: (Math.random() - .5) * .003, vy: .003 + Math.random() * .005, a: Math.random() * 6, c: COL[i % 6] }); }

/* ---- 6. Baari ka kram ---- */
function say(t) { $('say').textContent = t; }
function chips() {
  $('chips').innerHTML = ''; $('top').className = G.many ? 'many' : '';
  G.kinds.forEach(function (k, q) { if (!k) return; var d = document.createElement('div'), r = G.rank.indexOf(q); d.className = 'chip' + (q === G.turn && phase !== 'over' ? ' on' : '') + (r >= 0 ? ' done' : ''); d.style.setProperty('--c', COL[q]); d.innerHTML = '<b style="background:' + COL[q] + '"></b><span></span>'; d.lastChild.textContent = (r >= 0 ? (r + 1) + '. ' : '') + nameOf(q); $('chips').appendChild(d); });
}
function dock() {
  var me = human(), mv = phase === 'move' && me;
  $('roll').classList.toggle('hide', mv); $('back').classList.toggle('hide', !mv); $('fwd').classList.toggle('hide', !mv); $('roll').disabled = !(phase === 'roll' && me);
  if (!mv) return; var f = list.filter(function (m) { return m.dir > 0; }), b = list.filter(function (m) { return m.dir < 0; });
  $('fwd').disabled = !f.length; $('back').disabled = !b.length; $('fwd').classList.toggle('sel', dir > 0); $('back').classList.toggle('sel', dir < 0);
  var cut = b.some(function (m) { return m.hit.length; }); $('back').classList.toggle('cut', cut);
  $('bk').textContent = cut ? 'kaat sakte ho!' : G.many ? G.back[G.turn] + ' mauke bache' : ''; $('fd').textContent = f.some(function (m) { return m.hit.length; }) ? 'kaat sakte ho!' : '';
}
function begin() {                                                                     // kisi ki baari shuru
  phase = 'roll'; list = []; dir = 1; save('apl2.game', { G: G, seats: seats }); chips(); dock();
  say(human() ? nameOf(G.turn) + ', paasa phenko' : nameOf(G.turn) + ' soch raha hai...'); if (!human()) later(roll, 420);
}
function rnd() { return 1 + Math.floor(Math.random() * 6); }                           // seedha paasa: kisi ke liye koi herapheri nahi
function roll() {
  if (phase !== 'roll') return; phase = 'rolling'; dock(); SND.roll(); buzz(15); var n = rnd(), t0 = performance.now(), r = run;
  (function spin() {
    if (r !== run) return; var k = (performance.now() - t0) / 480; if (k < 1) { die.spin = (1 - k) * (1 - k) * 9; die.v = 1 + Math.floor(Math.random() * 6); requestAnimationFrame(spin); return; }
    die.spin = 0; die.v = n; landed(n);
  })();
}
function landed(n) {
  if (n === 6) SND.six();
  if (!Rules.rolled(G, n)) { phase = 'wait'; say('Teen baar 6! Baari gayi'); SND.no(); later(function () { Rules.next(G); begin(); }, 1000); return; }
  list = Rules.moves(G, n);
  if (!list.length) { phase = 'wait'; say(n + ' aaya, koi chaal nahi'); later(function () { Rules.next(G); begin(); }, 750); return; }
  if (!human()) { phase = 'wait'; say(nameOf(G.turn) + ' ka ' + n); later(function () { go(Rules.choose(G, list)); }, 330); return; }
  // Ghar mein khadi gotiyan ek jaisi hain, isliye sirf wahi bachi hon to apne aap nikal aati hai.
  var same = list.every(function (m) { return m.from < 0; }); if (list.length === 1 || same) { phase = 'wait'; say(n + ' aaya'); later(function () { go(list[0]); }, 260); return; }
  dir = list.some(function (m) { return m.dir > 0; }) ? 1 : -1; phase = 'move'; dock(); hint();
}
function hint() { say(G.die + ' aaya, ' + (dir > 0 ? 'goti dabao, aage chalegi' : 'goti dabao, peeche chalegi')); }
function setDir(d) { if (phase !== 'move') return; dir = d; dock(); hint(); buzz(8); }
function glide(key, pts, ms, hop, done, sound) {                                        // goti ko khaana-dar-khaana chalata hai
  var j = 0, t0 = performance.now(), r = run;
  (function f() {
    if (r !== run) return; var k = (performance.now() - t0) / ms; while (k >= 1) { j++; if (sound) SND.step(); if (j >= pts.length - 1) { delete moving[key]; done(); return; } t0 += ms; k -= 1; }
    var a = pts[j], b = pts[j + 1]; moving[key] = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, h: Math.sin(k * Math.PI) * hop }; requestAnimationFrame(f);
  })();
}
function go(m) {
  phase = 'moving'; var q = G.turn, pts = [at(q, m.from, m.i)], p = m.from; dock();
  if (p < 0) pts.push(at(q, 0, m.i)); else while (p !== m.to) { p += m.dir; pts.push(at(q, p, m.i)); }
  glide(q + '-' + m.i, pts, m.from < 0 ? 260 : 135, .45, function () {
    var hit = m.hit, res = Rules.apply(G, m), left = hit.length;
    hit.forEach(function (h) {                                                         // kati goti apne raaste se ulti daud kar seedha ghar
      var back = []; for (var x = h.from; x >= 0; x--) back.push(at(h.pl, x, h.i)); back.push(yardSpot(h.pl, h.i));
      glide(h.pl + '-' + h.i, back, Math.max(9, Math.min(45, 700 / back.length)), 0, function () { if (!--left) after(res); });
    });
    if (hit.length) { SND.cut(); buzz(90); say(nameOf(q) + ' ne ' + nameOf(hit[0].pl) + ' ki goti kaat di!'); } else { if (res.home) { SND.home(); confetti(24); say(nameOf(q) + ' ki goti pahunch gayi!'); } after(res); }
  }, true);
}
function after(res) {
  if (res.won) { SND.home(); confetti(70); chips(); }
  if (res.over) { phase = 'over'; chips(); save('apl2.game', null); later(finish, 1300); return; }
  later(begin, res.won ? 1000 : res.home ? 500 : 130);
}
function finish() {
  $('endH').textContent = nameOf(G.rank[0]) + ' jeet gaya!'; $('ranks').innerHTML = '';
  G.rank.forEach(function (q, i) { var d = document.createElement('div'); d.className = 'rk'; d.innerHTML = '<span>' + (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + '</span><b style="background:' + COL[q] + '"></b><span></span>'; d.lastChild.textContent = nameOf(q); $('ranks').appendChild(d); }); show('end');
}

/* ---- 7. Chhuna: ungli ke sabse paas wali chamakti goti chunti hai, theek nishaane ki zaroorat nahi. ---- */
cv.addEventListener('pointerdown', function (e) {
  if (!G || !human()) return; var b = cv.getBoundingClientRect(), x = (e.clientX - b.left - W / 2) / S, y = (e.clientY - b.top - W / 2) / S;
  if (phase === 'roll') { if (Math.hypot(x, y) < Math.max(2.6, B.R + .5)) roll(); return; }
  if (phase !== 'move') return;
  var best = null, bd = 1.7, pos = placed();
  list.forEach(function (m) { if (m.dir !== dir) return; var o = pos.filter(function (o) { return o.q === G.turn && o.i === m.i; })[0], t = at(G.turn, m.to, m.i);
    var d = Math.min(Math.hypot(o.x - x, o.y - .2 - y), Math.hypot(t.x - x, t.y - y) + .35); if (d < bd) { bd = d; best = m; } });    // manzil ke nishaan par dabao to bhi chalega
  if (best) go(best); else { SND.no(); hint(); }
});
$('roll').onclick = roll; $('back').onclick = function () { setDir(-1); }; $('fwd').onclick = function () { setDir(1); };

/* ---- 8. Menu ---- */
function show(id) { ['home', 'rules', 'end'].forEach(function (s) { $(s).classList.toggle('show', s === id); }); }
function seatNo(i) { return cfg.n === 2 && i === 1 ? 2 : i; }                           // 2 khiladi aamne-saamne baithte hain
function menu() {
  $('num').textContent = cfg.n; $('less').disabled = cfg.n <= 2; $('more').disabled = cfg.n >= 10; $('full').classList.toggle('sel', !cfg.quick); $('quick').classList.toggle('sel', !!cfg.quick); $('seats').innerHTML = '';
  for (var i = 0; i < cfg.n; i++) (function (i) {
    var q = seatNo(i), d = document.createElement('div'), n = document.createElement('input'), b = document.createElement('button'); d.className = 'seat'; d.innerHTML = '<b style="background:' + COL[q] + '"></b>';
    n.value = cfg.names[q] || ''; n.placeholder = NAME[q]; n.maxLength = 12; n.setAttribute('aria-label', NAME[q] + ' ka naam'); n.oninput = function () { cfg.names[q] = n.value; save('apl2.cfg', cfg); };
    b.textContent = cfg.ai[i] ? 'Computer' : 'Insaan'; b.className = cfg.ai[i] ? 'ai' : ''; b.onclick = function () { cfg.ai[i] = cfg.ai[i] ? 0 : 1; menu(); }; d.appendChild(n); d.appendChild(b); $('seats').appendChild(d);
  })(i);
  $('snd').textContent = cfg.sound ? '🔊' : '🔇'; $('resume').classList.toggle('hide', !load('apl2.game')); save('apl2.cfg', cfg);
}
function start(kinds, s, g) { run++; moving = {}; bits = []; seats = s; G = g || Rules.newGame(kinds, cfg.quick); show(''); geo(); chips(); size(); begin(); }
function fresh() {
  var kinds = Array(Math.max(4, cfg.n)).fill(null), s = kinds.map(function () { return {}; });
  for (var i = 0; i < cfg.n; i++) { var q = seatNo(i); kinds[q] = cfg.ai[i] ? 'ai' : 'me'; s[q] = { name: (cfg.names[q] || '').trim() || NAME[q] }; }
  start(kinds, s);
}
function resume() { var o = load('apl2.game'); if (o) start(null, o.seats, o.G); }
function pause() { run++; moving = {}; phase = 'idle'; menu(); show('home'); }          // khel har baari par save hota hai, isliye "Jaari rakho" se wapas
$('less').onclick = function () { cfg.n--; menu(); }; $('more').onclick = function () { cfg.n++; if (cfg.n === 5) cfg.quick = true; menu(); };
$('full').onclick = function () { cfg.quick = false; menu(); }; $('quick').onclick = function () { cfg.quick = true; menu(); };
$('play').onclick = $('again').onclick = fresh; $('resume').onclick = resume; $('menuB').onclick = pause; $('endMenu').onclick = pause;
$('snd').onclick = function () { cfg.sound = !cfg.sound; menu(); }; $('rulesB').onclick = function () { show('rules'); }; $('rulesOk').onclick = function () { show('home'); };
$('online').onclick = function () { $('online').lastChild.textContent = 'abhi ek hi phone par khelo'; };
window.onresize = size;
window.appBack = function () { if ($('rules').classList.contains('show')) { show('home'); return true; } if (!$('home').classList.contains('show')) { pause(); return true; } return false; };   // phone ka Back button
menu(); show('home'); requestAnimationFrame(tick);
