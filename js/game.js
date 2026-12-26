/* Shop Race: one race on the screen. Pictures, touch, lessons, sounds. The rules are in race.js, the menus are in app.js. */
(function () {
  'use strict';
  var A = window.SMAudio, Race = window.Race, LV = window.Levels, S = window.Save;
  function $(q, e) { return (e || document).querySelector(q); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function buzz(p) { try { S.set.buzz !== false && navigator.vibrate && navigator.vibrate(p); } catch (e) { } }
  var TY = { S: ['Strength', '#1f8a4c', '#fff'], W: ['Weakness', '#7b4bd0', '#fff'], O: ['Opportunity', '#f0b13a', '#2b1a00'], T: ['Threat', '#cf3036', '#fff'] };
  var TNAME = { sign: 'Threat', talk: 'Threat', goose: 'Threat: goose', spy: 'Threat: spy', thief: 'Stop the thief!' };
  function tag(t) { return t ? '<b class="tg ' + t + '">' + TY[t][0] + '</b>' : ''; }
  function face(n) { return '<i class="face" style="background-image:url(img/face_' + n + '.webp)"></i>'; }
  var app = $('#app'), main = $('#main'), img = {}, R = null, LVL = null, cv, x, dpr = 1, K = 1, W = 360, H = 560, HF = 720, V = { l: 0, r: 360, t: 0, b: 560 }, run = 0, raf = 0, last = 0, bg, state = '', fx = [], clock = 0, shake = 0, L = null, pts = {}, sayT = 0, beanSay = '', mood = 0, shown = {}, light = 'noon', awShow = 0, wetShow = 0, layer, lx, sil = {}, finishUp = null, wasWide = false;
  var MA = Race.MACHINE, HE = Race.HELPER, AW = Race.AWNING, GUESTS = 'g0 g1 g2 g3 g4 g5 g6 g7 g8 g9'.split(' ');
  /* words with the rival's name: {R} name, {he} {him} {his}, {He} {His} */
  function sub(t, w) { var o = LV.WORLDS[w || (LVL && LVL.w) || 1], p = o.p, up = function (s) { return s[0].toUpperCase() + s.slice(1); }; return t.replace(/\{(\w+)\}/g, function (_, k) { return k === 'R' ? o.rival : k === 'm' ? o.mach : k === 'He' ? up(p.he) : k === 'His' ? up(p.his) : p[k]; }); }

  /* ---------- pictures: only what this race needs ---------- */
  function load(n, f) { return img[n] ? Promise.resolve() : new Promise(function (ok) { var i = new Image(); i.onload = function () { img[n] = i; ok(); }; i.onerror = ok; i.src = 'img/' + (f || n) + '.webp'; }); }
  function need(lvl) {
    var o = LV.WORLDS[lvl.w], n = lvl.w, k = {}, L = GUESTS.concat(o.face, o.help); lvl.plan.forEach(function (p) { k[p[1]] = 1; }); if (lvl.star || k.dog) L.push('star'); if (k.bus) L.push('t0', 't1'); ['sign', 'talk', 'goose', 'spy', 'thief', 'tv', 'order', 'inspect', 'critic', 'dog'].forEach(function (p) { if (k[p]) L.push(p); });
    /* forget the last street, so a small phone has enough memory */
    Object.keys(img).forEach(function (m) { if (/^(bg|aw)_/.test(m) && m.split('_')[1] != n) delete img[m]; });
    return L.map(function (p) { return load(p, 'p_' + p); }).concat(load('hand', 'u-hand'), ['bg_' + n, 'aw_' + n + '_1', 'aw_' + n + '_2', 'aw_' + n + '_3', 'tree_' + o.light, 'bus_' + o.light].map(function (m) { return load(m); }));
  }
  /* ---------- start a race. The answer is {R, quit, again} ---------- */
  function play(lvl) { return new Promise(function (ok) { finishUp = ok; LVL = lvl; begin(); }); }
  function stop(o) { run++; state = ''; cancelAnimationFrame(raf); var f = finishUp, r = R; R = null; finishUp = null; if (f) f(Object.assign({ R: r }, o)); }
  async function begin() {
    var me = ++run, o = LV.WORLDS[LVL.w]; state = 'load'; cancelAnimationFrame(raf); R = null; app.classList.add('play');
    main.innerHTML = '<section class="rc"><div class="sb"><button class="ps" aria-label="Pause"><img alt="" src="img/u-pause.webp"></button>' + face(o.help) + '<div class="tw"><div class="nm"><span>You <b id="s1">0</b></span><span><b id="s2">0</b> ' + o.rival + '</span></div><div class="tug"><i></i></div></div>' + face(o.face) + '<div class="tm">60</div></div><div class="fld"><canvas></canvas><div class="les" hidden></div><div class="cnt"></div></div><div class="btm"><button class="str" disabled><i></i><img alt="" src="img/i_s' + LVL.w + '.webp"><em><b>' + o.str + '</b><small></small></em></button></div></section>'; HPStrip.guard(); A.world((LVL.w - 1) % 10 + 1); A.mode(LVL.boss ? 'boss' : 'cafe');
    light = o.light; await Promise.race([Promise.all(need(LVL)), wait(25000)]); if (me !== run) return; if (!img['bg_' + LVL.w]) { stop({ quit: true, error: true }); return; }
    cv = $('.fld canvas'); x = cv.getContext('2d'); R = new Race(LVL, S.up, 560); R.skip = [o.skip, o.skip2]; R.g.forEach(function (g) { if (R.skip.indexOf(+g.look.slice(1)) >= 0) g.look = R.newLook(); }); fx = []; pts = {}; L = null; shown = {}; shake = 0; awShow = wetShow = 0; mood = 0; sayT = 0; size(true);
    cv.onpointerdown = down; cv.onpointermove = move; cv.onpointerup = cv.onpointercancel = up; $('.str').onclick = function () { A.init(); if (L && L.k !== 'S') return; if (state === 'race' && R.use()) { if (L) done(); events(); } }; $('.ps').onclick = pause;
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); hud(true); count(me, LVL.daily ? 'Daily race' : LVL.boss ? 'Big race' : 'Level ' + LVL.id);
  }
  async function count(me, t) { state = 'count'; var c = $('.cnt'), T = [t, '3', '2', '1', 'GO!']; for (var i = 0; i < T.length; i++) { c.innerHTML = '<b>' + T[i] + '</b>'; A.play(i === 4 ? 'win' : i ? 'pick' : 'clue'); await wait(i ? 480 : 900); if (me !== run) return; while (UI.isOpen()) await wait(100); } c.innerHTML = ''; if (me === run) state = 'race'; }
  /* how much of the street fits on the screen. V is the visible part, in game units */
  function size(first) {
    var f = $('.fld'); if (!f || !R) return; var w = f.clientWidth, h = f.clientHeight, t = 0; if (!w || !h) return; dpr = Math.min(2, devicePixelRatio || 1); K = w / W; H = h / K; if (H < 470) { t = 44; K = Math.min(w / W, h / 384); H = 56 + h / K; } H = Math.min(720, H); var l = Math.min(0, (W - w / K) / 2); V = { l: l, r: W - l, t: t, b: t + h / K };
    if (first) { R.L = l; R.E = W - l; } R.turnField(l, W - l, H); if (first) R.g.forEach(function (g) { g.y = R.top() + R.r() * (R.bot() - R.top()); });
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); layer = document.createElement('canvas'); layer.width = cv.width; layer.height = cv.height; lx = layer.getContext('2d'); ground(); wasWide = innerWidth > innerHeight; if (state === 'race' || state === 'count') draw(0);
  }
  addEventListener('resize', function () { app.classList.toggle('wide', innerWidth > innerHeight); if (!R) return; var turned = innerWidth > innerHeight !== wasWide; size(); if (turned && state === 'race') pause(); });
  /* the street: the shops from the top of the picture and the road from its end, joined softly on the pavement.
     The picture goes from -240 to 600. A very wide phone sees its mirror picture at both ends */
  function ground() {
    var P = img['bg_' + LVL.w], s = K * dpr, q = P.width / 840, cutY = H - 160, f = 46, t = document.createElement('canvas'), d, g, c;
    t.width = P.width; t.height = Math.ceil(160 * q); d = t.getContext('2d'); d.drawImage(P, 0, (HF - 160) * q, P.width, 160 * q, 0, 0, P.width, 160 * q); d.globalCompositeOperation = 'destination-in'; g = d.createLinearGradient(0, 0, 0, f * q); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); d.fillStyle = g; d.fillRect(0, 0, t.width, t.height);
    bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; c = bg.getContext('2d');
    [0, -480, 1200].forEach(function (m) { if (m < 0 && V.l > -240 || m > 0 && V.r < 600) return; c.setTransform(s, 0, 0, s, -V.l * s, -V.t * s); if (m) { c.translate(m, 0); c.scale(-1, 1); } c.drawImage(P, 0, 0, P.width, (cutY + f) * q, -240, 0, 840, cutY + f); c.drawImage(t, -240, cutY, 840, 160); });
  }
  function rr(a, b, w, h, r, f) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill(); }
  /* one person: row and frame of his picture, feet at X,Y */
  function sprite(c, n, row, f, X, Y, flip) { var m = img[n]; if (!m) return; if (flip) { c.save(); c.translate(X, Y); c.scale(-1, 1); c.drawImage(m, f * 100, row * 176, 100, 176, -22.8, -70.2, 45.6, 80.2); c.restore(); } else c.drawImage(m, f * 100, row * 176, 100, 176, X - 22.8, Y - 70.2, 45.6, 80.2); }
  function shadow(n, row, f, X, Y, flip) {
    x.fillStyle = 'rgba(8,10,20,.30)'; x.beginPath(); x.ellipse(X, Y, 12, 4.6, 0, 0, 7); x.fill(); if (light === 'night' || wetShow > .5) return;
    var m = silh(n); if (!m) return; var k = light === 'noon' ? [.70, .446, .30] : [1.35, .44, .24]; x.save(); x.globalAlpha = k[2]; x.transform(flip ? -1 : 1, 0, -k[0], k[1], X, Y); x.drawImage(m, f * 40, row * 70.4, 40, 70.4, -22.8, -70.2, 45.6, 80.2); x.restore();
  }
  function silh(n) { if (!sil[n]) { var m = img[n], c = document.createElement('canvas'), d; if (!m) return null; c.width = m.width * .4; c.height = m.height * .4; d = c.getContext('2d'); d.drawImage(m, 0, 0, c.width, c.height); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#05070f'; d.fillRect(0, 0, c.width, c.height); sil[n] = c; } return sil[n]; }
  function pick(g) { var dx = Math.abs(g.dx || 0), dy = -(g.dy || 0) / .53, a = Math.atan2(dy, dx) * 57.3, r = a > 67 ? 2 : a > 22 ? 1 : a < -30 ? 3 : 0; if (g.now > 88 && r < 3) r += 4; return r; }
  function pong(t) { var a = Math.floor(t) % 18; if (a < 0) a += 18; return a < 10 ? a : 18 - a; }
  function txt(t, X, Y, z, f, s) { x.font = '600 ' + z + 'px Oswald'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (s) { x.lineWidth = z * .24; x.strokeStyle = s; x.strokeText(t, X, Y); } x.fillStyle = f; x.fillText(t, X, Y); }
  function pill(k, X, Y, z, word) { z = z || 12; var t = word || TY[k][0]; x.font = '600 ' + z + 'px Oswald'; var w = x.measureText(t).width + 14; X = Math.max(V.l + w / 2 + 3, Math.min(V.r - w / 2 - 3, X)); rr(X - w / 2 - 1.5, Y - z * .85 - 1.5, w + 3, z * 1.7 + 3, 6, 'rgba(255,255,255,.95)'); rr(X - w / 2, Y - z * .85, w, z * 1.7, 5, TY[k][1]); txt(t, X, Y + .5, z, TY[k][2]); }
  function ring(X, Y, r, p, c, w) { x.lineCap = 'round'; x.lineWidth = (w || 5) + 2; x.strokeStyle = 'rgba(8,14,26,.55)'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.stroke(); x.lineWidth = w || 5; x.strokeStyle = c; x.beginPath(); x.arc(X, Y, r, -1.57, -1.57 + p * 6.283); x.stroke(); }
  function dots(n, X, Y) { for (var i = 0; i < n; i++) { x.fillStyle = '#fff'; x.beginPath(); x.arc(X + (i - (n - 1) / 2) * 13, Y, 5.4, 0, 7); x.fill(); x.fillStyle = TY.T[1]; x.beginPath(); x.arc(X + (i - (n - 1) / 2) * 13, Y, 3.8, 0, 7); x.fill(); } }
  function burst(X, Y, c, n, v) { for (var i = 0; i < n; i++) { var a = Math.random() * 7, s = (v || 90) * (.4 + Math.random() * .8); fx.push({ k: 'p', x: X, y: Y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, c: c[i % c.length], t: 0, d: .45 + Math.random() * .35, z: 1.6 + Math.random() * 2.4 }); } }
  function fly(t, X, Y, c, z) { fx.push({ k: 't', s: t, x: X, y: Y, c: c, z: z || 20, t: 0, d: 1.1 }); }
  function banner(t, c, d) { fx = fx.filter(function (f) { return f.k !== 'b'; }); fx.push({ k: 'b', s: t, c: c, t: 0, d: d || 1.5 }); }
  function say(t) { beanSay = t; sayT = 2; }

  function draw(dt) {
    var s = K * dpr, t = clock, w = R.lvl.w, W_ = LV.WORLDS[w], jx = shake > 0 ? (Math.random() - .5) * 7 * shake : 0, jy = shake > 0 ? (Math.random() - .5) * 7 * shake : 0, P = R.powT > 0, q = R.queue(), i, g, c = R.storm;
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(bg, jx * s, jy * s); x.setTransform(s, 0, 0, s, (jx - V.l) * s, (jy - V.t) * s);
    /* awning and helper */
    awShow += ((c ? R.aw / R.awTaps * 3 : 0) - awShow) * Math.min(1, dt * 9); var a3 = Math.round(awShow); if (a3) x.drawImage(img['aw_' + w + '_' + a3], 0, 36, 180, 220);
    if (a3 < 2) { x.save(); x.beginPath(); x.rect(71, a3 ? 84 : 78, 100, 128 - (a3 ? 84 : 78)); x.clip(); var hr = R.tired ? 2 : P || mood > 0 ? 1 : 0; sprite(x, W_.help, hr, pong(t * (hr === 1 ? 9 : 6)), HE[0], 160, 0); x.restore(); }
    /* power cut: my shop is dark. Inspector: my shop is closed */
    if (R.dark) { x.fillStyle = 'rgba(3,6,14,.74)'; x.fillRect(0, 36, 180, 138); }
    /* waiting places */
    for (i = 0; i < R.places; i++) { var p = R.slotXY(i); x.fillStyle = q[i] ? 'rgba(35,200,150,.34)' : 'rgba(255,255,255,.30)'; x.beginPath(); x.ellipse(p[0], p[1], 15, 6.6, 0, 0, 7); x.fill(); x.lineWidth = 1.8; x.strokeStyle = q[i] ? '#2fd39b' : 'rgba(255,255,255,.95)'; x.stroke(); }
    if (P) { x.save(); g = x.createRadialGradient(90, 130, 10, 90, 130, 190); g.addColorStop(0, 'rgba(255,226,130,' + (.42 + Math.sin(t * 9) * .1) + ')'); g.addColorStop(1, 'rgba(255,210,90,0)'); x.fillStyle = g; x.fillRect(V.l, V.t, V.r - V.l, 330); for (i = 0; i < 3; i++) { var r0 = (t * .7 + i / 3) % 1; x.globalAlpha = .5 * (1 - r0); x.strokeStyle = '#ffe08a'; x.lineWidth = 3; x.beginPath(); x.ellipse(90, 190, 40 + r0 * 190, 16 + r0 * 90, 0, 0, 7); x.stroke(); } x.restore(); }
    /* people: everybody in the order of his place, first the shadows */
    var all = R.g.map(function (g) { var st = g.st === 'wait' && g.idle; return { n: g.look, r: st ? 7 : pick(g), f: st ? pong(t * 5 + g.id * 3) : Math.floor(g.ph) % 10, x: g.x, y: g.y, fl: !st && g.dir < 0, g: g }; });
    all.push({ n: W_.face, r: mood < 0 || R.show > 0 ? 2 : sayT > 0 ? 1 : 0, f: pong(t * (mood < 0 || sayT > 0 || R.show > 0 ? 9 : 5)), x: 318, y: 196 });
    R.threats.forEach(function (q) {
      var wob = q.sh > 0 ? (Math.random() - .5) * 5 : 0, sg = q.k === 'sign', mv = q.on && sg && R.lvl.move, row = q.dead ? 1 : q.k === 'thief' ? 1 : mv ? (q.dx < 0 ? 0 : 1) : q.on ? 2 : sg ? 3 : q.dx < 0 ? 0 : 1;
      all.push({ n: q.k, r: row, f: q.on && !mv ? pong(t * 6) : Math.floor(q.ph) % 10, x: q.x + wob, y: q.y, q: q });
    });
    [[R.ord, 'order'], [R.ins, 'inspect']].forEach(function (o) { var p = o[0], still = p && (p.st === 'stop' || p.st === 'wait' || p.st === 'look'); if (p) all.push({ n: o[1], r: still ? 2 : p.dx > 0 ? 1 : 0, f: still ? pong(t * 6) : Math.floor(p.ph) % 10, x: p.x, y: p.y }); });
    if (R.dog) all.push({ n: 'dog', r: R.dog.dir < 0 ? 0 : 1, f: Math.floor(R.dog.ph) % 10, x: R.dog.x, y: R.dog.y });
    var tv = R.tv; if (tv) all.push({ n: 'tv', r: tv.st === 'in' ? 0 : tv.st === 'go' ? 1 : 2, f: tv.st === 'in' || tv.st === 'go' ? Math.floor(tv.ph) % 10 : pong(t * 4), x: tv.x, y: tv.y });
    all.sort(function (a, b) { return a.y - b.y; });
    all.forEach(function (p) { var g = p.g; if (g && g.star) { x.save(); x.globalAlpha = .55 + Math.sin(t * 6) * .15; var gl = x.createRadialGradient(p.x, p.y, 2, p.x, p.y, 34); gl.addColorStop(0, '#ffd95e'); gl.addColorStop(1, 'rgba(255,200,60,0)'); x.fillStyle = gl; x.translate(0, p.y * .55); x.scale(1, .45); x.fillRect(p.x - 34, p.y - 34, 68, 68); x.restore(); } if (g && g.st === 'mine') { x.strokeStyle = '#2fd39b'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(p.x, p.y, 16, 7, 0, 0, 7); x.stroke(); } shadow(p.n, p.r, p.f, p.x, p.y, p.fl); });
    var C = x; if (light !== 'noon') { C = lx; lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, layer.width, layer.height); lx.setTransform(s, 0, 0, s, (jx - V.l) * s, (jy - V.t) * s); }
    all.forEach(function (p) { sprite(C, p.n, p.r, p.f, p.x, p.y, p.fl); });
    if (C === lx) { tint(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(layer, 0, 0); x.restore(); }
    /* trees and the bus stand in front */
    var T = img['tree_' + light]; if (T) { x.drawImage(T, V.l - 88, H - 270, 160, 200); x.save(); x.translate(V.r, 0); x.scale(-1, 1); x.drawImage(T, -92, H - 262, 160, 200); x.restore(); }
    var b = R.bus; if (b) { var by = H - 25 + (b.st === 'stop' ? 0 : Math.sin(t * 34) * .7); x.fillStyle = 'rgba(5,8,16,.42)'; x.beginPath(); x.ellipse(b.x + 4, by + 3, 96, 11, 0, 0, 7); x.fill(); x.drawImage(img['bus_' + light], b.x - 105, by - 112, 215, 140); }
    /* rain */
    wetShow += ((c ? (c.on ? 1 : c.p * .55) : 0) - wetShow) * Math.min(1, dt * 3); if (wetShow > .02) { x.fillStyle = 'rgba(22,34,58,' + (.42 * wetShow) + ')'; x.fillRect(V.l - 9, V.t - 9, V.r - V.l + 18, H + 18); }
    if (c && c.on) { x.strokeStyle = 'rgba(205,225,255,.5)'; x.lineWidth = 1; x.beginPath(); var vw = V.r - V.l; for (i = 0; i < vw / 5; i++) { var ax = V.l + (i * 53.7 + t * 40) % (vw + 20) - 5, ay = (t * (620 + i % 5 * 60) + i * 97) % (H + 40) - 30; x.moveTo(ax, ay); x.lineTo(ax - 4, ay + 19); } x.stroke(); x.strokeStyle = 'rgba(215,232,255,.55)'; for (i = 0; i < 22; i++) { var ph = (t * 2.6 + i * .37) % 1, sd = Math.floor(t * 2.6 + i * .37); x.globalAlpha = 1 - ph; x.beginPath(); x.ellipse(V.l + (i * 71 + sd * 47) % vw, 190 + (i * 89 + sd * 61) % (H - 200), 2 + ph * 6, 1 + ph * 2.4, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; }

    /* signs and labels over everything */
    if (R.broken) { for (i = 0; i < 7; i++) { var a = (t * .5 + i / 7) % 1; x.fillStyle = 'rgba(215,220,228,' + (.42 * (1 - a)) + ')'; x.beginPath(); x.arc(MA[0] + Math.sin(i * 9 + t * 2) * 8, MA[1] - 18 - a * 58, 5 + a * 16, 0, 7); x.fill(); } ring(MA[0], MA[1], 28 + Math.sin(t * 8) * 2, Math.max(.001, R.fix / R.fixT), '#3fe07f', 6); pill('W', MA[0] - 6, MA[1] - 46); if (!R.fixing) pill('W', MA[0] - 6, MA[1] + 44, 14, 'HOLD HERE'); }
    else if (q.length && q[0].st === 'wait') ring(MA[0], MA[1] - 32, 9, Math.min(1, R.serve / R.serveT), P ? '#ffd95e' : '#3fe07f', 5);
    if (R.tired && a3 < 2) { pill('W', HE[0] - 8, 66); dots(R.tired, HE[0], 140); txt('z z Z', HE[0] + 22, 86 - (t * 9 % 8), 13, '#fff', '#22304a'); }
    if (c && R.aw < R.awTaps) { pill('T', AW[0], 64, 12, 'Threat: rain'); dots(R.awTaps - R.aw, AW[0], 112); if (!c.on) ring(AW[0] + 62, 64, 9, 1 - c.p, c.p > .65 ? '#ff5a4a' : '#8fc3ff', 5); if (Math.sin(t * 7) > -.3 && !R.broken) pill('T', AW[0], 90, 13, 'TAP TO OPEN THE AWNING'); }
    R.threats.forEach(function (q) { if (q.dead) return; pill('T', q.x, q.y - (q.k === 'goose' ? 56 : 82), 12, TNAME[q.k]); dots(q.hp, q.x, q.y + 13); });
    if (R.dark) { var fu = Race.FUSE; rr(fu[0] - 13, fu[1] - 18, 26, 34, 4, '#8d99a8'); rr(fu[0] - 10, fu[1] - 15, 20, 28, 3, '#2a3442'); txt('\u26A1', fu[0], fu[1], 17, '#ffd95e'); pill('T', 92, 64, 13, 'Threat: power cut'); pill('T', 100, fu[1] + 30, 13, 'TAP THE FUSE BOX'); dots(R.dark, fu[0] + 46, fu[1]); }
    if (R.closed > 0) { rr(28, 92, 128, 34, 6, '#fff'); rr(31, 95, 122, 28, 5, '#cf3036'); txt('CLOSED  ' + Math.ceil(R.closed), 92, 110, 18, '#fff'); }
    if (R.show > 0) { for (i = 0; i < 18; i++) { var ca = (t * .8 + i * .31) % 1; x.globalAlpha = 1 - ca; x.fillStyle = ['#ffd95e', '#ff5a4a', '#fff', '#8fc3ff'][i % 4]; x.beginPath(); x.arc(270 + Math.sin(i * 7.1) * 88, 60 + ca * 150, 3.2, 0, 7); x.fill(); } x.globalAlpha = 1; pill('T', 270, 64, 14, 'Threat: big show'); ring(344, 64, 9, R.show / 6, '#ff5a4a', 5); }
    var o = R.ord; if (o && o.st === 'stop') { pill('O', o.x, o.y - 82, 12, 'Big order: 4 pieces'); ring(o.x + 34, o.y - 46, 10, o.t / o.T, o.t < 1.6 ? '#ff5a4a' : '#f0b13a', 5); } if (o && o.st === 'wait') pill('O', o.x, o.y - 82, 12, 'Still ' + o.left);
    if (R.ins && R.ins.st !== 'go') pill('T', R.ins.x, R.ins.y - 82, 12, 'Inspector'); if (R.dog) pill('O', R.dog.x, R.dog.y - 58, 12, 'Lost dog: tap!');
    if (tv) { if (tv.st === 'stop') { pill('O', tv.x, tv.y - 82, 12, 'Opportunity: TV'); ring(tv.x + 34, tv.y - 46, 10, tv.t / tv.T, tv.t < 1.6 ? '#ff5a4a' : '#f0b13a', 5); } if (tv.st === 'film') pill('O', tv.x, tv.y - 82, 12, 'You are on TV!'); if (tv.st === 'other') pill('T', tv.x, tv.y - 82, 12, sub('He films {R}')); }
    if (b && b.st === 'stop') { pill('O', b.x + 6, H - 112 - Math.abs(Math.sin(t * 6)) * 4, 15); ring(b.x + 82, H - 112, 12, b.t / R.busWait, b.t / R.busWait < .35 ? '#ff5a4a' : '#f0b13a', 6); }
    R.g.forEach(function (g) { if (g.critic && g.st !== 'in') txt('x6', g.x, g.y - 76, 18, '#e7b8ff', '#35104a'); if (g.star && g.slot < 0 && g.st !== 'in') txt('x3', g.x, g.y - 72, 17, '#ffd95e', '#3a2200'); if (g.mad && g.why !== 'bus') txt('!', g.x, g.y - 72, 22, '#ff5a4a', '#fff'); if (g.st === 'wait' && (g.wait > R.patience * .45 || g.critic)) { var u = 1 - g.wait / R.patience; rr(g.x - 13, g.y - 73, 26, 6, 3, 'rgba(8,14,26,.75)'); rr(g.x - 12, g.y - 72, 24 * Math.max(0, u), 4, 2, u < .25 ? '#ff5a4a' : '#ffd95e'); } });
    fx.forEach(function (f) {
      if (f.t < 0) return; var k = f.t / f.d; if (f.k === 'p') { x.globalAlpha = 1 - k; x.fillStyle = f.c; x.beginPath(); x.arc(f.x, f.y, f.z * (1 - k * .5), 0, 7); x.fill(); x.globalAlpha = 1; }
      if (f.k === 't') { x.globalAlpha = k > .7 ? (1 - k) / .3 : 1; txt(f.s, f.x, f.y - k * 34, f.z * (k < .15 ? .6 + k * 3.3 : 1.1), f.c, 'rgba(8,14,26,.85)'); x.globalAlpha = 1; }
      if (f.k === 'b') { var z = k < .1 ? k / .1 : k > .85 ? (1 - k) / .15 : 1; x.save(); x.globalAlpha = z; x.translate(180, V.t + 27); x.font = '600 23px Oswald'; var bw = x.measureText(f.s).width, sc = Math.min(1, 296 / bw); bw = bw * sc + 34; rr(-bw / 2 - 2, -23, bw + 4, 46, 10, 'rgba(255,255,255,.95)'); rr(-bw / 2, -21, bw, 42, 9, f.c); txt(f.s, 0, 1, 23 * sc, '#fff'); x.restore(); }
    });
    if (sayT > 0 && beanSay) { x.font = '600 14px Oswald'; var sw = x.measureText(beanSay).width + 20, sx = Math.min(V.r - sw - 5, 318 - sw / 2); rr(sx, 92, sw, 25, 7, '#fff'); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(310, 115); x.lineTo(324, 115); x.lineTo(318, 124); x.fill(); txt(beanSay, sx + sw / 2, 105, 14, '#a01f26'); }
    if (R.rush && state === 'race') { x.strokeStyle = 'rgba(255,190,60,' + (.55 + Math.sin(t * 8) * .3) + ')'; x.lineWidth = 6; x.strokeRect(V.l + 3, V.t + 3, V.r - V.l - 6, V.b - V.t - 6); }
    if (L) dark(t);
  }
  /* evening light on the people only */
  function tint() { lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-atop'; lx.globalAlpha = light === 'night' ? .42 : .18; lx.fillStyle = light === 'night' ? '#0a1436' : '#c2500f'; lx.fillRect(0, 0, layer.width, layer.height); lx.restore(); }

  /* ---------- finger ---------- */
  function pt(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / K + V.l, (e.clientY - b.top) / K + V.t]; }
  function near(a, X, Y, w, h) { return Math.abs(a[0] - X) < w && Math.abs(a[1] - Y) < (h || w); }
  function guestAt(a, r) { var best = null, bd = r; R.g.forEach(function (g) { if (!R.can(g)) return; var d = Math.hypot(a[0] - g.x, Math.max(0, Math.abs(a[1] - (g.y - 30)) - 16)) - (g.star ? 9 : 0); if (d < bd) { bd = d; best = g; } }); return best; }
  function down(e) {
    A.init(); e.preventDefault(); if (state !== 'race') return; try { cv.setPointerCapture(e.pointerId); } catch (_) { } var a = pt(e), id = L && L.id;
    if (L) { if (L.k === 'S') return; var q0 = L.at(); if (q0 && Math.hypot(a[0] - q0[0], a[1] - q0[1]) > L.r + 16) { A.play('bad'); return; } }
    if (R.broken && near(a, MA[0], MA[1], 40, 56) && (!L || id === 'weak')) { pts[e.pointerId] = { hold: 1 }; R.hold(true); A.play('spin'); return; }
    if (R.dark && near(a, Race.FUSE[0], Race.FUSE[1], 52, 44) && (!L || id === 'dark')) { R.tapFuse(); if (L && !R.dark) done(); events(); return; }
    if (R.storm && R.aw < R.awTaps && a[0] > -6 && a[0] < 184 && a[1] < 150 && (!L || id === 'rain')) { R.tapAwning(); if (L && R.aw >= R.awTaps) done(); events(); return; }
    if (R.tired && near(a, HE[0], HE[1], 40, 48) && (!L || id === 'tired')) { R.wake(); if (L && !R.tired) done(); events(); return; }
    var q = R.threats.filter(function (q) { return !q.dead && near(a, q.x, q.y - 32, 34, 50); })[0]; if (q && (!L || id === q.k)) { R.hit(q); if (L && q.dead) done(); events(); return; }
    var g0 = R.dog; if (g0 && near(a, g0.x, g0.y - 18, 48, 40) && (!L || id === 'dog')) { R.catchDog(); if (L) done(); events(); return; }
    var o = R.ord; if (o && o.st === 'stop' && near(a, o.x, o.y - 32, 32, 52) && (!L || id === 'order')) { R.takeOrder(); if (L) done(); events(); return; }
    var v = R.tv; if (v && v.st === 'stop' && near(a, v.x, v.y - 32, 34, 54) && (!L || id === 'tv')) { R.catchTv(); if (L) done(); events(); return; }
    var b = R.bus; if (b && b.st === 'stop' && near(a, b.x, H - 52, 106, 50) && (!L || id === 'bus')) { R.catchBus(); if (L) done(); events(); return; }
    if (L && id !== 'guest') return; pts[e.pointerId] = { drag: 1 }; var g = guestAt(a, 30); if (g) { R.call(g); if (L) done(); events(); }
  }
  function move(e) { var p = pts[e.pointerId]; if (!p || !p.drag || state !== 'race' || L) return; var g = guestAt(pt(e), 20); if (g && R.freeSlot() >= 0) { R.call(g); events(); } }
  function up(e) { var p = pts[e.pointerId]; if (p && p.hold && R) R.hold(false); delete pts[e.pointerId]; }


  /* ---------- lessons: everything is dark, only the right thing is lit ---------- */
  function dark(t) { var q = L.at(), r = L.r * (1 + Math.sin(t * 6) * .04); x.save(); x.fillStyle = 'rgba(6,12,24,.74)'; x.beginPath(); x.rect(V.l - 20, V.t - 20, V.r - V.l + 40, H + 40); if (q) { x.moveTo(q[0] + r, q[1]); x.arc(q[0], q[1], r, 0, 6.2832, true); x.closePath(); } x.fill('evenodd'); x.restore(); if (q) { x.strokeStyle = '#f4c65a'; x.lineWidth = 3.5; x.beginPath(); x.arc(q[0], q[1], r, 0, 7); x.stroke(); var d = L.id === 'weak' ? 0 : Math.abs(Math.sin(t * 5)) * 12; if (img.hand && !L.look) x.drawImage(img.hand, q[0] - 8 + d * .5, q[1] - 2 + d, 52, 52); } }
  function teach(id, l) {
    if (S.les[id] || L) return false; L = Object.assign({ id: id }, l); var e = $('.les'), q = L.at(); e.innerHTML = tag(L.k) + '<b>' + sub(L.h) + '</b>' + sub(L.b) + (L.look ? '<button class="btn">OK</button>' : ''); e.className = 'les' + (L.low ? ' low' : '') + (L.look ? ' act' : '') + (q && q[0] > 180 ? ' lf' : ' rt'); e.hidden = false; if (L.look) $('.btn', e).onclick = function () { A.play('btn'); done(); };
    $('.btm').classList.toggle('lit', L.k === 'S'); A.play('clue'); return true;
  }
  function done() { if (!L) return; S.les[L.id] = 1; Save.write(); L = null; $('.les').hidden = true; $('.btm').classList.remove('lit'); last = performance.now(); }
  function lessons() {
    if (L) return; if (!S.les.guest) { var g = R.t > .9 && R.g.find(function (g) { return g.st === 'walk' && g.x > 100 && g.x < 270 && g.y < H - 110; }); if (g) teach('guest', { k: '', r: 44, at: function () { return [g.x, g.y - 30]; }, h: 'Touch a guest!', b: 'The guest comes to your shop. You have ' + R.places + ' waiting places.' }); return; }
    var c = R.storm, man = function (k, y) { return R.threats.find(function (q) { return q.k === k && !q.dead && (q.on || q.y > y || (k === 'goose' || k === 'spy') && q.x < 300 || k === 'thief' && q.x > 80); }); }, p = function (o) { return function () { return [o.x, o.y - 34]; }; }, s = man('sign', 262), f = man('talk', 224), go = man('goose', 999), sp = man('spy', 999), th = man('thief', 999), taps = function (n) { return n === 1 ? 'once' : n + ' times'; }, o = R.ord, w = LV.WORLDS[LVL.w];
    if (c && c.p > .18 && R.aw < R.awTaps && !S.les.rain) return teach('rain', { k: 'T', r: 74, low: 1, at: function () { return [84, 84]; }, h: 'Rain is coming!', b: 'You cannot stop the rain. But you can be ready: tap ' + taps(R.awTaps) + ' to open the awning.' });
    if (s && !S.les.sign) return teach('sign', { k: 'T', r: 52, at: p(s), h: w.cheap, b: 'With this sign, everybody goes to {R}. Tap the man ' + taps(R.manTaps) + ' and he leaves.' });
    if (f && !S.les.talk) return teach('talk', { k: 'T', r: 52, low: 1, at: p(f), h: 'He wants your waiting guests!', b: 'This man works for {R} and takes guests from your queue. Tap him away!' });
    if (go && !S.les.goose) return teach('goose', { k: 'T', r: 46, low: 1, at: function () { return [go.x, go.y - 18]; }, h: 'An angry goose!', b: 'Nobody planned this. It scares your waiting guests. Tap it away!' });
    if (sp && !S.les.spy) return teach('spy', { k: 'T', r: 52, low: 1, at: p(sp), h: 'A spy from {R}!', b: 'He copies your Strength, and your green bar goes down. Tap him away!' });
    if (th && !S.les.thief) return teach('thief', { k: 'T', r: 52, low: 1, at: p(th), h: 'A thief has your money!', b: 'Tap him before he leaves the street. If you are fast, you get a reward.' });
    if (R.dark && !S.les.dark) return teach('dark', { k: 'T', r: 46, low: 1, at: function () { return Race.FUSE; }, h: 'Power cut!', b: 'Your shop is dark, and you cannot serve. Tap the fuse box 3 times.' });
    if (R.show > 0 && !S.les.show) return teach('show', { k: 'T', r: 90, low: 1, look: 1, at: function () { return [270, 130]; }, h: '{R} makes a big show!', b: 'For 6 seconds everybody runs to {him}. Your Strength stops the show at once. Keep it ready for the big race!' });
    if (R.ins && R.ins.st === 'in' && R.ins.x < 290 && !S.les.inspect) return teach('inspect', { k: 'T', r: 52, low: 1, look: 1, at: p(R.ins), h: 'An inspector!', b: 'You cannot stop her. If your machine is broken when she arrives, she closes your shop. If all is OK, you get 5 points.' });
    if (R.broken && !S.les.weak) return teach('weak', { k: 'W', r: 46, low: 1, at: function () { return MA; }, h: 'Your {m} is broken!', b: 'You cannot serve guests. Hold your finger here to repair it.' });
    if (R.tired && !S.les.tired) return teach('tired', { k: 'W', r: 42, low: 1, at: function () { return HE; }, h: 'Your helper is tired!', b: 'The work is very slow now. Tap your helper 3 times.' });
    if (R.tv && R.tv.st === 'stop' && !S.les.tv) return teach('tv', { k: 'O', r: 50, at: p(R.tv), h: 'A TV reporter looks for a story!', b: 'Tap him fast. He films your shop, and guests come by themselves. If you wait, he films {R}.' });
    if (o && o.st === 'stop' && !S.les.order) return teach('order', { k: 'O', r: 52, low: 1, at: p(o), h: 'A big order!', b: 'He wants 4 pieces for his team, and you get 8 points. But your queue must wait. Tap him to say yes.' });
    if (R.dog && R.dog.x > 60 && R.dog.x < 300 && !S.les.dog) return teach('dog', { k: 'O', r: 48, low: R.dog.y < H - 150, at: function () { return [R.dog.x, R.dog.y - 18]; }, h: 'A lost dog!', b: 'Tap it to help. Its owner tells everybody about your kind shop: two star guests come!' });
    var cr = R.g.find(function (g) { return g.critic && g.slot >= 0 && g.st === 'wait'; }); if (cr && !S.les.critic) return teach('critic', { k: 'O', r: 46, low: 1, look: 1, at: p(cr), h: 'A critic is in your queue!', b: 'She counts 6, but she hates to wait. Serve fast! If she leaves, {R} gets the 6 points.' });
    if (R.bus && R.bus.st === 'stop' && !S.les.bus) return teach('bus', { k: 'O', r: 104, at: function () { return [R.bus.x, H - 56]; }, h: 'A bus full of tourists!', b: 'Tap it fast! Tourists count double. If you wait, they go to {R}.' });
    if (R.power >= 1 && !S.les.power) return teach('power', { k: 'S', r: 0, at: function () { return null; }, h: 'Your Strength is ready!', b: 'Press the green button. For ' + R.powLen + ' seconds everybody runs to you. Next time, choose the best moment!' });
  }

  /* ---------- what you see and hear when something happens ---------- */
  var CB = { SO: ['Strength + Opportunity!', '#b87a0c'], ST: ['Strength beats Threat!', '#1f8a4c'], WO: ['Repaired in time for the bus!', '#7b4bd0'] }, GC = ['#2fd39b', '#bfffe4', '#fff', '#f4c65a'], MAD = { full: 'No free place!', rain: 'Too wet!', talk: 'To {R}!', goose: 'Help! A goose!', tired: 'Too slow!', late: 'Too slow!', dark: 'So dark here!', closed: 'It is closed!', critic: 'Terrible!' }, NO = '#cf3036', OKC = '#1f8a4c', OP = '#b87a0c', WE = '#7b4bd0', GR = '#4a5568';
  function events() {
    var E = R.ev, w = LV.WORLDS[LVL.w]; R.ev = []; E.forEach(function (e) {
      var g = e.g, q = e.q;
      if (e.t === 'call') { A.play(g.star ? 'star' : 'pick'); burst(g.x, g.y - 30, GC, g.star ? 16 : 7, 70); fly(g.star ? 'STAR!' : w.ask, g.x, g.y - 66, g.star ? '#ffd95e' : '#7dffd0', g.star ? 21 : 13); buzz(8); }
      if (e.t === 'mad') { fly(e.why === 'broken' ? w.no : sub(MAD[e.why] || '!'), g.x, g.y - 72, '#ff8a7a', 14); if (e.why === 'full') { A.play('bad'); buzz([20, 30, 20]); } }
      if (e.t === 'sold') { A.play('coin'); fly('+' + e.v, 42, 148, '#7dffd0', 17 + Math.min(6, e.v) * 3); } if (e.t === 'lost') fly('+' + e.v, 222, 148, '#ff8a7a', 14 + Math.min(6, e.v) * 2.5);
      if (e.t === 'storm') A.play('boss'); if (e.t === 'awn') { A.play('land'); buzz(15); burst(AW[0], 80, ['#fff', '#8fd8c8'], 6, 80); }
      if (e.t === 'dry') { A.play('right'); banner(e.late ? 'Open! Your guests are dry again' : 'You are ready for the rain!', OKC, 1.3); buzz(30); } if (e.t === 'wet') { A.play('crack'); banner('Your guests get wet!', NO, 1.5); buzz([60, 40, 60]); }
      if (e.t === 'threat') { A.play('boss'); if (q.k === 'sign') say(w.cheap); if (q.k === 'talk') say('Bring me these guests!'); if (q.k === 'spy') say('Copy everything!'); if (q.k === 'thief') banner('A thief! Tap him!', NO, 1.4); }
      if (e.t === 'tap') { A.play('land'); burst(q.x, q.y - 34, ['#fff', '#ff8a7a', '#f4c65a'], 8, 100); buzz(20); }
      if (e.t === 'block') { A.play('boom'); burst(q.x, q.y - 34, [NO, '#fff', '#f4c65a'], 20, 160); banner(q.k === 'thief' ? 'You got your money back! +$5' : q.k === 'goose' ? 'The goose is gone!' : 'Threat stopped!', q.k === 'thief' ? OKC : NO, 1.1); if (q.k !== 'goose' && q.k !== 'thief') { say('Not fair!'); mood = -1.5; } buzz(40); }
      if (e.t === 'hit') { A.play('crack'); shake = .6; banner(q.k === 'sign' ? 'Everybody wants the $1 sale!' : q.k === 'goose' ? 'The goose scares your guests!' : q.k === 'spy' ? 'The spy copies your Strength!' : 'He takes your waiting guests!', NO, 1.5); buzz([60, 40, 60]); }
      if (e.t === 'stolen') { A.play('wrong'); banner('The thief took $' + e.v + '!', NO, 1.6); buzz([60, 40, 60]); }
      if (e.t === 'show') { A.play('burst'); shake = .5; banner(sub('{R}\'s big show!'), NO, 1.4); say('Look at me!'); } if (e.t === 'showEnd') { A.play('boom'); mood = -2; say('My show!'); }
      if (e.t === 'dark') { A.play('dark'); shake = .4; buzz([50, 30, 50]); } if (e.t === 'fuse') { A.play(e.done ? 'right' : 'land'); buzz(15); if (e.done) banner('The light is back!', OKC, 1.1); }
      if (e.t === 'closed') { A.play('wrong'); banner('The inspector closed your shop!', NO, 1.8); buzz([60, 40, 60]); } if (e.t === 'clean') { A.play('right'); banner('All OK! The inspector gives you +' + e.v, OKC, 1.5); fly('+' + e.v, 180, 150, '#7dffd0', 26); mood = 1.5; }
      if (e.t === 'break') { A.play('wrong'); A.play('boom'); shake = .5; buzz([40, 40, 40]); } if (e.t === 'fixed') { A.play('right'); burst(MA[0], MA[1], GC, 24, 150); banner('Weakness repaired!', WE, 1.1); mood = 1.5; buzz(30); }
      if (e.t === 'tired') A.play('wrong'); if (e.t === 'wake') { A.play(e.done ? 'right' : 'land'); buzz(15); if (e.done) { banner('Your helper is awake!', WE, 1.1); mood = 1.8; } }
      if (e.t === 'busStop' || e.t === 'tvStop' || e.t === 'orderStop') A.play('door'); if (e.t === 'busOk') { A.play('make'); burst(e.b.x, H - 80, ['#f0b13a', '#fff', '#ffe9b0'], 26, 170); banner('Opportunity! ' + LVL.tour + ' tourists for you', OP, 1.2); mood = 1.5; buzz(35); } if (e.t === 'busNo') { A.play('wrong'); banner('Bus missed: +' + LVL.tour * (R.rush ? 4 : 2) + sub(' for {R}'), GR, 1.6); say('Thank you!'); }
      if (e.t === 'tvOk') { A.play('make'); banner('You are on TV! Guests come', OP, 1.3); mood = 2; buzz(35); } if (e.t === 'tvNo') { A.play('wrong'); banner(sub('The reporter films {R}'), GR, 1.5); say('Look at me!'); }
      if (e.t === 'orderOk') { A.play('make'); banner('Big order! 4 pieces', OP, 1.2); buzz(35); } if (e.t === 'piece') { A.play('land'); fly('Ready!', q.x, q.y - 66, '#ffe9b0', 14); } if (e.t === 'orderNo') { A.play('wrong'); banner(sub('The big order goes to {R}'), GR, 1.5); }
      if (e.t === 'dog') A.play('found'); if (e.t === 'dogOk') { A.play('make'); burst(q.x, q.y - 20, ['#f0b13a', '#fff', '#ffb3c7'], 24, 150); banner('Good heart! Two star guests come', OP, 1.4); buzz(35); } if (e.t === 'critic') A.play('clue');
      if (e.t === 'ready') A.play('found'); if (e.t === 'power') { A.play('rocket'); A.play('combo'); banner('Strength: ' + w.str + '!', OKC, 1.2); burst(90, 120, ['#bfffe4', '#f4c65a', '#fff'], 40, 260); buzz([20, 20, 60]); }
      if (e.t === 'combo') { var c = CB[e.k], me = run; setTimeout(function () { if (R && run === me && state === 'race') { banner(c[0], c[1], 1.6); A.play('win'); } }, 700); }
      if (e.t === 'rush') { A.play('burst'); banner('Rush hour! All guests count double', '#c2660c', 1.9); buzz([30, 30, 30]); }
    });
  }
  function hud(force) {
    if (!$('#s1')) return; ['me', 'bean'].forEach(function (k, i) { if (R[k] !== shown[k] || force) { shown[k] = R[k]; var e = $('#s' + (i + 1)); e.textContent = R[k]; e.classList.remove('pp'); void e.offsetWidth; e.classList.add('pp'); } }); $('.tug i').style.width = 50 + Math.max(-46, Math.min(46, (R.me - R.bean) * 2.2)) + '%';
    var left = Math.max(0, Math.ceil(Race.DAY - R.t)), tm = $('.tm'); if (tm.textContent != left) { tm.textContent = left; tm.classList.toggle('hot', left <= 10); if (left <= 5 && left > 0 && state === 'race') A.play('pick'); }
    var b = $('.str'), p = R.powT > 0 ? R.powT / R.powLen : R.power; b.style.setProperty('--p', p * 100 + '%'); b.disabled = R.power < 1 || R.powT > 0; b.classList.toggle('rdy', R.power >= 1); b.classList.toggle('on', R.powT > 0); var m = R.powT > 0 ? 'Everybody runs to you!' : R.power >= 1 ? R.show > 0 ? 'Stop the show now!' : 'Ready! Press it at the best moment' : 'Serve guests to fill it'; if ($('small', b).textContent !== m) $('small', b).textContent = m;
  }
  function loop(n) {
    raf = requestAnimationFrame(loop); var dt = Math.max(0, Math.min(.05, (n - last) / 1000)); last = n; if (!R || document.hidden || UI.isOpen()) return; if (state === 'race') dt *= LV.SPEED[S.set.speed][0]; clock += dt; shake = Math.max(0, shake - dt * 2.4); sayT = Math.max(0, sayT - dt); mood = mood > 0 ? Math.max(0, mood - dt) : Math.min(0, mood + dt);
    if (state === 'race') {
      if (L) { if (L.id === 'weak') { if (R.fixing) { R.fix += dt; if (R.fix >= R.fixT) { R.repaired(); done(); } } else R.fix = Math.max(0, R.fix - dt); } } else { R.update(dt); if (!R.over) lessons(); }
      events(); hud(); if (R.over) finish();
    }
    fx.forEach(function (f) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 330 * dt; } }); fx = fx.filter(function (f) { return f.t < f.d; }); draw(dt);
  }
  async function finish() {
    state = 'end'; var me = run, win = R.me > R.bean, tie = R.me === R.bean; pts = {}; A.mode('cafe'); A.play(win ? 'burst' : 'lose'); mood = win ? 9 : 0; if (!win) { say('I win again!'); sayT = 9; } banner(win ? 'You win!' : tie ? 'A tie!' : sub('{R} wins!'), win ? OKC : NO, 2.2); if (win) for (var i = 0; i < 4; i++) burst(60 + i * 80, 200, ['#f4c65a', '#fff', '#2fd39b'], 22, 260); await wait(1900); if (me === run) stop({ end: true });
  }
  async function pause() {
    if (!R || state === 'end' || state === 'load' || UI.isOpen()) return; var me = run, r = await UI.pause(); if (me !== run) return; last = performance.now(); if (r === 'again') stop({ again: true }); if (r === 'home') stop({ quit: true });
  }
  document.addEventListener('visibilitychange', function () { A.hidden(document.hidden); if (document.hidden && state === 'race') pause(); });
  window.Game = { play: play, pause: pause, quit: function () { stop({ quit: true }); }, sub: sub, tag: tag, face: face, get state() { return state; }, get R() { return R; }, get L() { return L; }, get K() { return K; }, get H() { return H; }, get V() { return V; }, get LVL() { return LVL; } };
})();
