/* Rules of Shop Race, without pictures. The two shops stand between x 0 and 360, your shop is on the left.
   The street can be wider (phone turned sideways): L and E are its left and right end, H is its height. */
(function (root) {
  'use strict';
  var DAY = 60, RUSH = 50, DOOR = [[37, 176], [217, 176]], MACHINE = [143, 112], HELPER = [98, 112], AWNING = [66, 84], FUSE = [62, 146];
  var LV = root.Levels || (typeof require !== 'undefined' && require('./levels.js'));
  function Race(level, up, H, seed) {
    var s = this, V = function (k) { return LV.val(k, up); }; this.lvl = level; this.H = H || 560; this.L = 0; this.E = 360; this.sd = (seed || Math.random() * 1e9) % 2147483647 || 7;
    this.t = 0; this.me = 0; this.bean = 0; this.g = []; this.id = 1; this.ev = []; this.over = false; this.rush = false; this.stolen = 0; this.caught = 0;
    this.places = V('bench'); this.serveT = V('helper'); this.serve = 0; this.need = V('recipe'); this.powLen = V('time'); this.power = 0; this.powT = 0;
    this.wear = 0; this.life = Math.round(level.life * V('machine')); this.broken = false; this.fix = 0; this.fixT = V('tools'); this.tired = 0; this.dark = 0; this.darkT = 0; this.closed = 0;
    this.awTaps = V('awning'); this.aw = 0; this.storm = null; this.rain = 0; this.manTaps = V('loyal'); this.threats = []; this.sale = false; this.show = 0;
    this.bus = null; this.busWait = level.wait + V('stop'); this.tv = null; this.tvMe = 0; this.tvBean = 0; this.ord = null; this.dog = null; this.ins = null;
    this.pull = level.pull - V('sign'); this.patience = level.patience + V('comfort'); this.every = level.every; this.next = .2; this.nStar = V('fame'); this.fanT = level.fan;
    this.by = {}; this.mine = {}; this.log = [];      /* where the points came from, and when */
    this.n = { called: 0, full: 0, busOk: 0, busNo: 0, tvOk: 0, tvNo: 0, star: 0, starNo: 0, block: 0, hit: 0, brk: 0, fixed: 0, tired: 0, pow: 0, powGot: 0, so: 0, st: 0, wo: 0, order: 0, dog: 0, critic: 0, inspect: 0, drag: 0, chain: 0 };
    this.plan = level.plan.slice(); this.starT = level.star ? 8 + this.r() * 4 : 1e9; for (var i = 0; i < 6; i++) { s.spawn(); s.g[i].x = 40 + s.r() * 280; }
  }
  var P = Race.prototype; Object.assign(Race, { DAY: DAY, RUSH: RUSH, DOOR: DOOR, MACHINE: MACHINE, HELPER: HELPER, AWNING: AWNING, FUSE: FUSE });
  P.r = function () { this.sd = this.sd * 16807 % 2147483647; return this.sd / 2147483647; };
  P.e = function (t, o) { this.ev.push(Object.assign({ t: t }, o)); };
  P.top = function () { return Math.min(276, this.H - 160); }; P.bot = function () { return this.H - 100; };
  P.spawn = function (star) {
    var dir = this.r() < .5 ? 1 : -1, top = this.top(), bot = this.bot();
    var g = { id: this.id++, look: star ? 'star' : this.newLook(), star: !!star, val: star ? 3 : 1, dir: dir, dx: dir, dy: 0, x: dir > 0 ? this.L - 24 : this.E + 24, y: top + this.r() * (bot - top), v: star ? 74 : 36 + this.r() * 20 + this.lvl.speed, st: 'walk', ph: this.r() * 10, at: 110 + this.r() * 150, dec: false, slot: -1 };
    this.g.push(g); return g;
  };
  /* the same person never comes twice in a row; people who work in this street are not guests */
  P.newLook = function () { var L = this.last = this.last || [], k, no = this.skip || []; do { k = Math.floor(this.r() * 10); } while (L.indexOf(k) >= 0 || no.indexOf(k) >= 0); L.push(k); if (L.length > 5) L.shift(); return 'g' + k; };
  P.slotXY = function (i) { return [26 + (i % 4) * 38 + (i > 3 && i < 8 ? 15 : 0), i > 7 ? 251 : i > 3 ? 228 : 205]; };
  P.queue = function () { return this.g.filter(function (g) { return g.slot >= 0; }).sort(function (a, b) { return a.slot - b.slot; }); };
  P.freeSlot = function () { var q = this.queue(); return q.length < this.places ? q.length : -1; };
  P.go = function (g, x, y, v) {
    var dx = x - g.x, dy = y - g.y, d = Math.sqrt(dx * dx + dy * dy), m = v * this.dt; g.dx = dx; g.dy = dy; g.now = v; if (Math.abs(dx) > 1) g.dir = dx > 0 ? 1 : -1;
    if (d <= m || d < .001) { g.x = x; g.y = y; return true; } g.x += dx / d * m; g.y += dy / d * m; g.ph += m * (v > 88 ? .11 : .175); return false;
  };
  P.toBean = function (g, why, angry) { g.st = 'bean'; g.slot = -1; g.mad = !!angry; g.why = why; g.v = angry ? 120 : Math.max(g.v, 60); if (angry) this.e('mad', { g: g, why: why }); };
  /* why does a waiting guest go away now? */
  P.reason = function () { return this.dark ? 'dark' : this.closed > 0 ? 'closed' : this.rain ? 'rain' : this.broken ? 'broken' : this.tired ? 'tired' : 'late'; };
  /* ---------- the finger ---------- */
  P.can = function (g) { return !g.mad && !g.critic && g.slot < 0 && (g.st === 'walk' || g.st === 'bean'); };
  P.call = function (g, self) {
    if (!this.can(g)) return false; var i = this.freeSlot(); if (i < 0) { this.n.full++; this.toBean(g, 'full', true); return false; }
    g.slot = i; g.st = 'mine'; g.wait = 0; g.src = self || (g.star ? 'star' : 'touch'); this.n.called++; if (g.star) this.n.star++; this.e('call', { g: g }); return true;
  };
  P.tourists = function (why) { for (var i = 0; i < this.lvl.tour; i++) { var g = this.spawn(); g.look = 't' + i % 2; g.tour = 1; g.val = 2; g.x = this.bus.x - 70 + i * 150 / this.lvl.tour; g.y = this.H - 82; g.dec = true; if (why) { g.st = 'bean'; g.v = 105; g.mad = 1; g.why = 'bus'; } else { g.st = 'mine'; g.slot = this.queue().length; g.wait = -2; g.v = 100; g.src = 'bus'; } } };
  P.combo = function (k) { this.n[k.toLowerCase()]++; this.e('combo', { k: k }); };
  P.catchBus = function () { var b = this.bus; if (!b || b.st !== 'stop') return false; b.st = 'go'; b.got = true; this.n.busOk++; this.tourists(); this.e('busOk', { b: b }); if (this.powT > 0) this.combo('SO'); return true; };
  P.catchTv = function () { var c = this.tv; if (!c || c.st !== 'stop') return false; c.st = 'film'; c.t = 7; this.tvMe = 7; this.n.tvOk++; this.e('tvOk', { q: c }); return true; };
  P.takeOrder = function () { var o = this.ord; if (!o || o.st !== 'stop') return false; o.st = 'wait'; o.left = 4; this.serve = 0; this.e('orderOk', { q: o }); return true; };
  P.catchDog = function () { var d = this.dog, i, g; if (!d) return false; this.dog = null; this.n.dog++; this.e('dogOk', { q: d }); for (i = 0; i < 2; i++) { g = this.spawn(true); g.x = d.dir > 0 ? this.L - 24 - i * 40 : this.E + 24 + i * 40; g.dir = g.dx = d.dir; g.y = d.y + (i ? 14 : -10); g.src2 = 'dog'; } return true; };
  P.tapAwning = function () { if (!this.storm || this.aw >= this.awTaps) return false; this.aw++; this.e('awn'); if (this.aw >= this.awTaps) { this.n.block++; this.rain = 0; this.e('dry', { late: this.storm.on }); } return true; };
  P.tapFuse = function () { if (!this.dark) return false; this.dark--; this.e('fuse', { done: !this.dark }); if (!this.dark) this.n.block++; return true; };
  P.wake = function () { if (!this.tired) return; this.tired--; this.e('wake', { done: !this.tired }); };
  P.hold = function (on) { this.fixing = on && this.broken; };
  P.hit = function (q) {
    if (q.dead) return; q.hp--; q.sh = .2; this.e('tap', { q: q }); if (q.hp > 0) return;
    q.dead = true; q.on = false; this.n.block++; if (q.k === 'thief') this.caught++; this.e('block', { q: q });
  };
  /* people (and a goose) who bring trouble: where they come from, where they go, how long they stay */
  P.man = function (k) {
    var far = k === 'goose' || k === 'spy', q = { k: k, hp: this.manTaps, x: far ? this.E + 24 : 300, y: far ? 250 : 214, dir: -1, dx: -1, dy: 0, ph: 0, sh: 0, bite: 1.2, life: 9 }, low = Math.min(318, this.bot());
    if (k === 'sign') { q.tx = 186; q.ty = low; q.life = 8; } if (k === 'talk') { q.tx = 176; q.ty = 236; } if (k === 'goose') { q.tx = 178; q.ty = 226; q.life = 7; } if (k === 'spy') { q.tx = 178; q.ty = 214; q.life = 10; }
    if (k === 'thief') { q.x = 37; q.y = 182; q.hp = Math.min(2, q.hp); q.dir = q.dx = 1; } q.max = q.hp; this.threats.push(q); this.e('threat', { q: q });
  };
  P.use = function () {
    if (this.power < 1) return false; this.power = 0; this.powT = this.powLen; this.n.pow++; this.e('power');
    if (this.show > 0) { this.show = 0; this.n.block++; this.e('showEnd', { won: true }); this.combo('ST'); } else if (this.rain || this.sale || this.threats.some(function (q) { return q.on; })) this.combo('ST'); else if (this.tvMe > 0 || this.queue().some(function (g) { return g.tour || g.critic; })) this.combo('SO'); return true;
  };
  P.breakIt = function () { if (this.broken) return; this.broken = true; this.fix = 0; this.wear = 0; this.n.brk++; this.e('break'); };
  P.add = function (v, me, why) { v *= this.rush ? 2 : 1; var m = me ? this.mine : this.by; m[why] = (m[why] || 0) + v; this[me ? 'me' : 'bean'] += v; this.log.push([this.t, me ? v : -v, why]); return v; };
  /* ---------- something from the plan starts ---------- */
  P.start = function (k) {
    if (k === 'bus') { if (!this.bus) { this.bus = { x: this.E + 120, y: this.H - 38, st: 'in', t: 0 }; this.e('bus', { b: this.bus }); } }
    else if (k === 'tv') { if (!this.tv) { this.tv = { x: this.E + 32, y: Math.min(356, this.bot()), st: 'in', t: 0, dir: -1, ph: 0 }; this.e('tv', { q: this.tv }); } }
    else if (k === 'order') { if (!this.ord) { this.ord = { x: this.E + 24, y: 262, st: 'in', t: 0, ph: 0, dir: -1 }; } }
    else if (k === 'dog') { if (!this.dog) { var d = this.r() < .5 ? 1 : -1; this.dog = { x: d > 0 ? this.L - 30 : this.E + 30, y: this.top() + 12 + this.r() * (this.bot() - this.top() - 20), dir: d, ph: 0 }; this.e('dog', { q: this.dog }); } }
    else if (k === 'critic') { var c = this.spawn(); c.look = 'critic'; c.critic = 1; c.val = 6; c.dir = -1; c.x = this.E + 24; c.y = this.top() + 14; c.v = 66; c.at = 250; this.e('critic', { g: c }); }
    else if (k === 'inspect') { if (!this.ins) { this.ins = { x: this.E + 24, y: 262, st: 'in', dir: -1, ph: 0, bad: this.r() < .6 }; this.e('inspect', { q: this.ins }); } }
    else if (k === 'rain') { if (!this.storm) { this.storm = { p: 0, t: 8, on: false }; this.aw = 0; this.e('storm'); } }
    else if (k === 'dark') { if (!this.dark) { this.dark = 3; this.darkT = 11; this.n.hit++; this.e('dark'); } }
    else if (k === 'show') { if (this.show <= 0) { this.show = 6; this.n.hit++; this.e('show'); } }
    else if (k === 'tired') { if (!this.storm && !this.broken && !this.dark) { this.tired = 3; this.n.tired++; this.e('tired'); } }
    else if (!this.threats.some(function (q) { return q.k === k && !q.dead; })) this.man(k);
  };
  P.update = function (dt) {
    if (this.over) return; var s = this, V = this.lvl; this.dt = dt; this.t += dt; if (this.t >= DAY) { this.over = true; this.e('end'); return; }
    if (V.rush && !this.rush && this.t >= RUSH) { this.rush = true; this.e('rush'); }
    if ((this.next -= dt) <= 0) { this.spawn(); this.next = this.every * (.6 + this.r() * .8) * (this.rush ? .75 : 1); }
    if (this.t > this.starT) { this.spawn(true); this.starT = this.t + this.nStar * (.8 + this.r() * .5); this.e('star'); }
    while (this.plan.length && this.plan[0][0] <= this.t) this.start(this.plan.shift()[1]);
    if (V.fan && (this.fanT -= dt) <= 0) { var fan = this.spawn(); fan.x = this.E + 24; fan.dir = -1; fan.at = this.E - 10; fan.fan = 1; fan.v = 50; this.fanT = V.fan * (.8 + this.r() * .4); }
    this.show = Math.max(0, this.show - dt); this.closed = Math.max(0, this.closed - dt); if (this.dark && (this.darkT -= dt) <= 0) { this.dark = 0; this.e('fuse', { done: true }); }
    /* rain */
    var c = this.storm; if (c) { if (!c.on) { c.p += dt / V.storm; if (c.p >= 1) { c.p = 1; c.on = true; if (this.aw < this.awTaps) { this.rain = 1; this.n.hit++; this.e('wet'); } } } else if ((c.t -= dt) <= 0) { this.storm = null; this.rain = 0; this.aw = 0; this.e('sun'); } }
    /* the rival's men, the goose, the spy and the thief */
    this.sale = false; this.threats.forEach(function (q) {
      q.sh = Math.max(0, q.sh - dt); if (q.dead) { if (s.go(q, s.E + 60, q.y + 10, q.k === 'thief' ? 90 : 120) || q.x > s.E + 35) q.gone = true; return; }
      if (q.k === 'thief') { if (s.go(q, s.E + 40, Math.min(300, s.bot()), 58 + V.men * .55)) { q.gone = true; var a = Math.max(5, Math.round(s.me * .15)); s.stolen += a; s.n.hit++; s.e('stolen', { v: a }); } return; }
      if (!q.on) { if (s.go(q, q.tx, q.ty, V.men * (q.k === 'goose' ? 1.25 : 1))) { q.on = true; s.n.hit++; s.e('hit', { q: q }); } return; }
      q.life -= dt; if (q.life <= 0) { q.dead = true; q.on = false; return; }
      if (q.k === 'sign') { s.sale = true; if (V.move) { if (s.go(q, q.goal || 290, q.ty, 46)) q.goal = q.goal === 100 ? 290 : 100; } } else if (q.k === 'spy') { s.power = Math.max(0, s.power - dt * .11); }
      else if ((q.bite -= dt) <= 0) { q.bite = q.k === 'goose' ? 1.5 : 1.9; var l = s.queue().filter(function (g) { return !g.tour; }).pop(); if (l) s.toBean(l, q.k, true); }
    }); this.threats = this.threats.filter(function (q) { return !q.gone; });
    /* bus, TV, big order, dog, inspector */
    var b = this.bus; if (b) { if (b.st === 'in') { b.x -= 190 * dt; if (b.x <= 180) { b.x = 180; b.st = 'stop'; b.t = this.busWait; this.e('busStop', { b: b }); } } else if (b.st === 'stop') { if ((b.t -= dt) <= 0) { b.st = 'go'; this.n.busNo++; this.tourists('bus'); this.e('busNo', { b: b }); } } else { b.x -= 240 * dt; if (b.x < this.L - 120) this.bus = null; } }
    var f = this.tv; if (f) { if (f.st === 'in') { f.x -= 60 * dt; f.ph += 60 * dt * .175; if (f.x <= 232) { f.st = 'stop'; f.t = f.T = this.busWait + .4; this.e('tvStop', { q: f }); } } else if (f.st === 'stop') { if ((f.t -= dt) <= 0) { f.st = 'other'; f.t = 6; this.tvBean = 6; this.n.tvNo++; this.e('tvNo', { q: f }); } } else if (f.st === 'go') { f.x += 70 * dt; f.dir = 1; f.ph += 70 * dt * .175; if (f.x > this.E + 35) this.tv = null; } else if ((f.t -= dt) <= 0) f.st = 'go'; }
    this.tvMe = Math.max(0, this.tvMe - dt); this.tvBean = Math.max(0, this.tvBean - dt);
    var o = this.ord; if (o) { if (o.st === 'in') { if (this.go(o, 176, 258, 74)) { o.st = 'stop'; o.t = o.T = this.busWait + .4; this.e('orderStop', { q: o }); } } else if (o.st === 'stop') { if ((o.t -= dt) <= 0) { o.st = 'lost'; this.e('orderNo'); } } else if (o.st === 'lost') { if (this.go(o, DOOR[1][0], DOOR[1][1], 90)) { this.ord = null; this.e('lost', { v: this.add(8, 0, 'order') }); } } else if (o.st === 'go' && this.go(o, this.E + 60, 262, 90)) this.ord = null; }
    var d = this.dog; if (d) { d.x += d.dir * (84 + V.speed) * dt; d.ph += dt * 15; if (d.x < this.L - 40 || d.x > this.E + 40) { this.dog = null; this.e('dogNo'); } }
    var I = this.ins; if (I) { if (I.st === 'in') { if (I.bad && I.x < 250) { I.bad = false; this.breakIt(); } if (this.go(I, 180, 224, 44)) { I.st = 'look'; I.t = 1.4; } } else if (I.st === 'look') { if ((I.t -= dt) <= 0) { I.st = 'go'; if (this.broken || this.tired || this.dark || this.rain) { this.closed = 6; this.n.hit++; this.e('closed'); } else { this.n.inspect++; this.e('clean', { v: this.add(5, 1, 'inspect') }); } } } else if (this.go(I, this.E + 50, 262, 80)) this.ins = null; }
    /* machine and serving */
    if (this.powT > 0) { this.powT -= dt; if (this.powT <= 0) this.e('powerEnd'); }
    if (this.broken) { if (this.fixing) { this.fix += dt; if (this.fix >= this.fixT) this.repaired(); } else this.fix = Math.max(0, this.fix - dt * .6); }
    var q = this.queue(); q.forEach(function (g, i) { g.slot = i; }); var first = q[0], big = o && o.st === 'wait', shut = this.broken || this.dark > 0 || this.closed > 0;
    if ((this.powT > 0 || this.tvMe > 0) && q.length < this.places && (this.powT > 0 || (this.tvG = (this.tvG || 0) - dt) <= 0)) { this.tvG = .75; var w = this.g.filter(function (g) { return s.can(g) && !g.fan && g.x > s.L + 10 && g.x < s.E - 10; }).sort(function (a, d) { return Math.abs(a.x - 70) + a.y - Math.abs(d.x - 70) - d.y; })[0]; if (w && this.call(w, w.star ? 'star' : this.powT > 0 ? 'power' : 'tv')) { w.v = 180; this.n.powGot++; } }
    if ((big || first && first.st === 'wait') && !shut) {
      this.serve += dt * (this.powT > 0 ? 3.4 : 1) * (this.tired && !this.powT ? .35 : 1) * (big ? 1.7 : 1);
      if (this.serve >= this.serveT) { this.serve = 0; if (big) { this.e('piece', { q: o }); if (--o.left <= 0) { o.st = 'go'; this.n.order++; this.e('sold', { v: this.add(8, 1, 'order') }); } } else { first.st = 'in'; first.slot = -1; first.v = 86; this.e('served'); } if (++this.wear >= this.life) this.breakIt(); }
    } else this.serve = Math.max(0, this.serve - dt);
    /* guests */
    this.g.forEach(function (g) {
      if (g.st === 'walk') {
        g.x += g.dir * g.v * dt; g.dx = g.dir; g.dy = 0; g.now = g.v; g.ph += g.v * dt * .175;
        if (!g.dec && (g.dir > 0 ? g.x > g.at : g.x < g.at)) {
          g.dec = true; var fr = s.freeSlot(); if (g.critic) { if (fr >= 0) { g.slot = fr; g.st = 'mine'; g.wait = 0; g.src = 'critic'; g.hurry = 1; } else s.toBean(g, 'critic', true); return; }
          var r = s.r(), he = s.show > 0 ? 'show' : s.sale ? 'sign' : s.tvBean > 0 ? 'tv' : '', p = g.fan ? 1 : g.star ? .6 : he ? .97 : s.pull; if (r < p) s.toBean(g, g.fan ? 'fan' : g.star ? 'star' : he || 'free'); else if (!s.rain && r > .93 && fr >= 0) { g.slot = fr; g.st = 'mine'; g.wait = 0; g.src = 'self'; }
        }
        if (g.x < s.L - 30 || g.x > s.E + 30) g.done = g.x < s.L - 30 && g.dir > 0 || g.x > s.E + 30 && g.dir < 0 ? 0 : 1;
      } else if (g.st === 'mine' || g.st === 'wait') {
        var xy = s.slotXY(Math.min(g.slot, 11)); if (s.go(g, xy[0], xy[1], g.st === 'wait' ? 70 : Math.max(g.v, 125))) { g.st = 'wait'; g.idle = 1; } else g.idle = 0;
        if (g.st === 'wait') { g.wait += dt * (s.powT > 0 ? 0 : s.rain ? 3.2 : 1) * (g.hurry ? 1.25 : 1); if (g.wait > s.patience) s.toBean(g, g.critic ? 'critic' : s.reason(), true); }
      } else if (g.st === 'in') { if (s.go(g, DOOR[0][0], DOOR[0][1], g.v)) { g.done = 1; var v = s.add(g.val, 1, g.src2 || g.src || 'touch'); if (g.critic) s.n.critic++; if (s.powT <= 0) { var was = s.power; s.power = Math.min(1, s.power + Math.min(3, g.val) / s.need); if (was < 1 && s.power >= 1) s.e('ready'); } s.e('sold', { g: g, v: v }); } }
      else if (g.st === 'bean') { if (s.go(g, DOOR[1][0], DOOR[1][1], g.v)) { g.done = 1; if (g.star) s.n.starNo++; s.e('lost', { g: g, v: s.add(g.val, 0, g.why || 'free') }); } }
    }); this.g = this.g.filter(function (g) { return !g.done; });
  };
  P.repaired = function () { this.broken = false; this.fixing = false; this.n.fixed++; this.e('fixed'); if (this.bus && this.bus.st === 'stop') this.combo('WO'); };
  /* the phone was turned: everybody gets a place in the new street */
  P.turnField = function (L, E, H) { var s = this, a = this.top(), b = this.bot(); this.L = L; this.E = E; this.H = H; var c = this.top(), d = this.bot(); this.g.forEach(function (g) { if (g.st === 'walk' && g.y >= a - 1) g.y = c + (g.y - a) / Math.max(1, b - a) * (d - c); else if (g.y > d + 18) g.y = d + 18; g.x = Math.max(L - 24, Math.min(E + 24, g.x)); }); if (this.dog) this.dog.y = Math.min(this.dog.y, d); if (this.tv) this.tv.y = Math.min(356, d); this.threats.forEach(function (q) { if (q.k === 'sign') { q.ty = Math.min(318, d); if (q.on) q.y = q.ty; } }); };
  /* the worst 7 seconds of the race: when, and why */
  P.turn = function () { var L = this.log, best = null; L.forEach(function (a) { var w = {}, sum = 0; L.forEach(function (b) { if (b[0] >= a[0] && b[0] < a[0] + 7) { sum += b[1]; if (b[1] < 0) w[b[2]] = (w[b[2]] || 0) - b[1]; } }); if (!best || sum < best.sum) best = { t: a[0], sum: sum, why: Object.keys(w).sort(function (x, y) { return w[y] - w[x]; })[0] }; }); return best; };
  root.Race = Race; if (typeof module !== 'undefined') module.exports = Race;
})(typeof window !== 'undefined' ? window : globalThis);
