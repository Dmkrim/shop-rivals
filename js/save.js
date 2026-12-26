/* What the phone remembers. S.stars[level] = 1 to 3. S.up = upgrades that were bought; they stay for all levels. */
(function () {
  'use strict';
  var KEY = 'shop-race-1', S = { cash: 0, top: 1, stars: {}, fails: {}, form: 3, up: {}, les: {}, seen: {}, my: {}, gift: { day: 0, n: 0 }, daily: { day: 0, best: 0, won: 0 }, tro: {}, name: '', c: { races: 0, won: 0, guests: 0, best: 0, earned: 0, bus: 0, block: 0, fixed: 0, combo: 0, order: 0, dog: 0, critic: 0, inspect: 0, thief: 0, perfect: 0, wide: 0 }, set: { music: true, sound: true, buzz: true, speed: 'calm' } };
  try { var o = JSON.parse(localStorage[KEY]); if (o) Object.keys(o).forEach(function (k) { S[k] = o[k] && typeof o[k] === 'object' && S[k] ? Object.assign(S[k], o[k]) : o[k]; }); } catch (e) { }
  if (!{ calm: 1, normal: 1, fast: 1 }[S.set.speed]) S.set.speed = 'calm';
  function write() { try { localStorage[KEY] = JSON.stringify(S); } catch (e) { } }
  window.Save = S; Object.defineProperty(S, 'write', { value: write, enumerable: false }); Object.defineProperty(S, 'clear', { value: function () { try { localStorage.removeItem(KEY); } catch (e) { } location.reload(); }, enumerable: false });
})();
