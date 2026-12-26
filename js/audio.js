/* All sounds and music are made by code (Web Audio). No sound files. */
(function () {
  'use strict';
  var A, out, mus, fx, set = { music: true, sound: true }, playing = false, step = 0, nextT = 0, timer = 0, mode = 'cafe', noise;
  var S = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
  function f(n) { return 261.63 * Math.pow(2, n / 12); }
  function init() {
    if (A) { if (A.state === 'suspended') A.resume(); return; } var X = window.AudioContext || window.webkitAudioContext; if (!X) return; A = new X();
    out = A.createDynamicsCompressor(); out.connect(A.destination); mus = A.createGain(); mus.gain.value = .3; mus.connect(out); fx = A.createGain(); fx.gain.value = .55; fx.connect(out);
    noise = A.createBuffer(1, A.sampleRate, A.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; if (playing) music(true);
  }
  function tone(n, t, d, v, type, to, slide) { if (!A) return; var o = A.createOscillator(), g = A.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f(n), t); if (slide != null) o.frequency.exponentialRampToValueAtTime(f(slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(to || fx); o.start(t); o.stop(t + d + .02); }
  function hiss(t, d, v, f0, f1, to, q) { if (!A) return; var s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q || .8; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(to || fx); s.start(t); s.stop(t + d); }
  function mar(n, t, v, to) { tone(n, t, .42, v, 'sine', to); tone(n + 24, t, .1, v * .35, 'triangle', to); }
  var FX = {
    btn: function (t) { mar(12, t, .3); mar(19, t + .05, .2); }, pick: function (t) { mar(16, t, .22); }, swap: function (t) { hiss(t, .14, .22, 500, 1800); tone(4, t, .12, .15, 'triangle', null, 11); }, bad: function (t) { tone(-5, t, .16, .3, 'triangle', null, -9); tone(-5, t + .13, .2, .25, 'triangle', null, -12); },
    match: function (t, c) { var b = S[Math.min(c || 1, 11)]; mar(b, t, .4); mar(b + 4, t + .05, .3); mar(b + 7, t + .1, .3); hiss(t, .12, .12, 2500, 5500); }, land: function (t) { tone(-14, t, .07, .16, 'sine'); }, make: function (t) { [0, 4, 7, 12, 16].forEach(function (n, i) { mar(n + 12, t + i * .045, .25); }); },
    rocket: function (t) { hiss(t, .5, .5, 400, 4200); tone(-5, t, .45, .16, 'sawtooth', null, 19); }, boom: function (t) { tone(-12, t, .5, .8, 'sine', null, -36); hiss(t, .45, .6, 900, 90); }, idea: function (t) { for (var i = 0; i < 9; i++) tone(12 + ((i * 7) % 24), t + i * .05, .14, .12, 'square'); hiss(t, .5, .2, 3000, 7000); }, fly: function (t) { tone(5, t, .5, .1, 'sawtooth', null, 14); tone(5.3, t, .5, .1, 'sawtooth', null, 14.3); },
    clue: function (t) { hiss(t, .3, .25, 900, 3500); [7, 12, 16].forEach(function (n, i) { mar(n, t + .1 + i * .07, .3); }); }, right: function (t) { [0, 4, 7, 12].forEach(function (n, i) { mar(n + 12, t + i * .07, .38); }); tone(-20, t, .12, .5); }, wrong: function (t) { tone(3, t, .25, .25, 'triangle'); tone(-2, t + .16, .4, .28, 'triangle'); }, star: function (t, i) { var b = [12, 16, 19][i || 0]; mar(b, t, .5); mar(b + 12, t + .06, .35); hiss(t, .3, .14, 5000, 9000); }, coin: function (t) { tone(23, t, .07, .18, 'square'); tone(28, t + .06, .25, .16, 'square'); },
    dark: function (t) { tone(-24, t, 2.2, .7, 'sawtooth', lp(220), -31); hiss(t, 1.8, .7, 70, 160, null, .5); hiss(t + .5, .7, .5, 1800, 200); }, found: function (t) { [12, 19, 24, 28].forEach(function (n, i) { mar(n, t + i * .05, .3); }); }, spin: function (t) { hiss(t, 1.1, .5, 200, 4500); tone(-12, t, 1.1, .2, 'sawtooth', lp(900), 24); }, crack: function (t) { hiss(t, .3, .9, 4500, 600); for (var i = 0; i < 7; i++) tone(24 + Math.random() * 18, t + i * .025, .1, .14, 'triangle'); FX.boom(t); }, door: function (t) { [0, 4, 7, 12, 16, 19, 24].forEach(function (n, i) { tone(n, t + i * .06, 1.6, .16, 'triangle'); tone(n + .06, t + i * .06, 1.6, .08, 'sawtooth', lp(1400)); }); }, burst: function (t) { FX.boom(t); hiss(t, 1, .4, 1000, 8000); },
    win: function (t) { [0, 4, 7, 12, 7, 12, 16, 24].forEach(function (n, i) { mar(n + 12, t + i * .11, .42); tone(n, t + i * .11, .3, .1, 'triangle'); }); }, lose: function (t) { [7, 4, 0, -5].forEach(function (n, i) { mar(n, t + i * .2, .35); }); }, boss: function (t) { tone(-17, t, .5, .5, 'sawtooth', lp(600), -24); tone(-12, t + .1, .5, .4, 'square', lp(500), -19); }, wind: function (t) { hiss(t, .9, .5, 300, 1800); }, combo: function (t) { [0, 7, 12, 19, 24].forEach(function (n, i) { tone(n + 5, t + i * .04, .3, .14, 'sawtooth', lp(3000)); }); }
  };
  function lp(h) { var b = A.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = h; b.connect(fx); return b; }
  /* light music, played note by note. Every world has its own key, speed, chords, melody and sound.
     k key, t speed, w sound, c chords (steps from the key), m melody ('.' is a pause, letters a to m go up) */
  var TH = [null,
    { k: 0, t: .235, w: 'triangle', c: [[0, 4, 7], [9, 12, 16], [2, 5, 9], [7, 11, 14]], m: 'e.f.h...h.f...d.f.h...h.d...c.d.f...d.c...e.g.i...g.e...' },
    { k: 5, t: .2, w: 'square', c: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], m: 'c.e.g.e.h.g.e.c.d.f.h.f.i...h...c.e.g.e.h.g.e.c.i.h.g.e.c...' },
    { k: 2, t: .215, w: 'sine', c: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], m: 'h..h..g.e...g...h..h..i.g.......j..j..i.h...g...e..g..h.e.......' },
    { k: 7, t: .19, w: 'triangle', c: [[0, 4, 7], [0, 4, 7], [5, 9, 12], [7, 10, 14]], m: 'c.cde.g.e.g.h...d.dfg.i.h.g.e...c.cde.g.h.i.j...i.h.g.e.c.......' },
    { k: -3, t: .23, w: 'square', c: [[0, 3, 7], [5, 8, 12], [0, 3, 7], [7, 10, 14]], m: 'c...c.e.f...f.e.c...c.e.g.......h...h.g.f...f.e.c...e.f.c.......' },
    { k: 4, t: .175, w: 'sawtooth', c: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], m: 'h.h.h.g.h...e...g.g.g.f.g...d...h.h.h.i.j...h...g.f.e.d.c.......' },
    { k: -2, t: .27, w: 'sine', c: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], m: 'g.....h...e.....f.....g...d.....e.....f...c.....d...f...h.......' },
    { k: 1, t: .185, w: 'square', c: [[0, 3, 7], [3, 7, 10], [8, 12, 15], [10, 14, 17]], m: 'c.g.h.g.c.g.h.g.e.h.j.h.e.h.j.h.d.g.i.g.d.g.i.g.c.e.g.h.j...h...' },
    { k: -5, t: .205, w: 'triangle', c: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [7, 11, 14]], m: 'c..c..c.e...c...f..f..e.c.......c..c..c.g...f...e..d..c.c.......' },
    { k: 0, t: .2, w: 'sawtooth', c: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], m: 'e...g.h.j...h...i...g.f.i...g...h...j.l.k.j.h...g.h.i.j.h.......' }];
  var th = TH[1], boss = false;
  function tick() {
    if (!A || !playing) return; while (nextT < A.currentTime + .25) {
      var s = step % 8, b = Math.floor(step / 16) % th.c.length, c = th.c[b], k = th.k - (boss ? 2 : 0), t = nextT + (step % 2 ? .02 : 0), d = th.t * (boss ? .84 : 1);
      if (mode === 'dark') { if (s === 0) { tone(-24, t, 1.7, .5, 'sawtooth', mus); tone(-23.8, t, 1.7, .3, 'triangle', mus); } }
      else { if (s === 0 || s === 5) tone(c[0] - 24 + k, t, .38, .5, 'triangle', mus); if (s === 4) tone(c[2] - 24 + k, t, .3, .4, 'triangle', mus); if (s === 2 || s === 6 || s === 3) c.forEach(function (n) { tone(n - (n > 12 ? 12 : 0) + k, t, .2, th.w === 'sine' ? .12 : .055, th.w, mus); });
        var m = th.m.charCodeAt(step % th.m.length) - 97; if (m >= 0 && Math.floor(step / 64) % 4 !== 3) { var sc = th.c[0][1] === 3 ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]; mar(sc[m % 5] + 12 * Math.floor(m / 5) + k, t, .2, mus); }
        if (s % 2 === 0) hiss(t, .05, .09, 7000, 9000, mus); if (s === 4) hiss(t, .1, .13, 1500, 3000, mus); if (boss && s % 4 === 0) tone(-30, t, .18, .8, 'sine', mus, -40); }
      nextT += d; step++;
    }
  }
  function music(on) { playing = on; clearInterval(timer); if (on && set.music && A) { nextT = A.currentTime + .1; timer = setInterval(tick, 90); } }
  window.SMAudio = { init: init, play: function (n, a) { if (!A || !set.sound || !FX[n] || A.state !== 'running') return; try { FX[n](A.currentTime + .005, a); } catch (e) { } }, music: music, world: function (w) { if (TH[w] && th !== TH[w]) { th = TH[w]; step = 0; } }, mode: function (m) { mode = m; if (m !== 'dark') boss = m === 'boss'; if (mus) mus.gain.setTargetAtTime(m === 'dark' ? .22 : .3, A.currentTime, .2); }, set: function (k, v) { set[k] = v; if (k === 'music') music(playing); }, hidden: function (h) { if (!A) return; if (h) { A.suspend(); } else { A.resume(); nextT = A.currentTime + .1; } } };
})();
