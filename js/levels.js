/* Shop Race: the ten streets, the 100 levels, the upgrades and all numbers that make a level easy or hard. */
(function (root) {
  'use strict';
  /* ---------- the ten streets ---------- */
  var F = { he: 'she', him: 'her', his: 'her' }, M = { he: 'he', him: 'him', his: 'his' };
  var WORLDS = [null,
    { street: 'Tea Street', shop: 'Tea Shop', rival: 'King Bean', p: M, face: 'bean', help: 'help', ask: 'Tea, please!', no: 'No tea here?', mach: 'tea machine', str: 'Special tea', cheap: 'Tea for only $1!', light: 'noon', learn: 'You have a small shop and a strong neighbor. First learn to see what is good, what is weak, and what comes from outside.' },
    { street: 'Baker Street', shop: 'Bakery', rival: 'Bella Crumb', p: F, face: 'bella', help: 'help', ask: 'Fresh bread!', no: 'No bread?', mach: 'oven', str: 'Hot fresh bread', cheap: 'Bread for only $1!', light: 'sunset', skip: 4, learn: 'A good shop is not only good food. It is also speed, order and a rested team.' },
    { street: 'Beach Street', shop: 'Ice Cream Shop', rival: 'Mr Frost', p: M, face: 'frost', help: 'help', ask: 'Ice cream!', no: 'No ice cream?', mach: 'ice cream machine', str: 'Mango ice cream', cheap: 'Ice cream for $1!', light: 'noon', learn: 'Every season brings chances and dangers. Be ready before they come.' },
    { street: 'Garden Street', shop: 'Flower Shop', rival: 'Rosa Thorn', p: F, face: 'rosa', help: 'hgard', ask: 'Red roses!', no: 'No flowers?', mach: 'flower stand', str: 'Wedding flowers', cheap: 'Roses for only $1!', light: 'sunset', learn: 'Big orders are wonderful, but only if you have enough hands.' },
    { street: 'Pizza Square', shop: 'Pizza Shop', rival: 'Don Crust', p: M, face: 'don', help: 'help', ask: 'One pizza!', no: 'No pizza?', mach: 'pizza oven', str: 'Grandma\'s pizza', cheap: 'Pizza for only $1!', light: 'night', learn: 'A strong rival copies you. Protect what makes you special.' },
    { street: 'Play Street', shop: 'Toy Shop', rival: 'Captain Play', p: M, face: 'captain', help: 'hshop', ask: 'A toy, please!', no: 'No toys?', mach: 'gift machine', str: 'Toy of the year', cheap: 'Toys for only $1!', light: 'noon', skip: 1, learn: 'When the lights go out, a business with a plan opens again first.' },
    { street: 'Book Street', shop: 'Book Shop', rival: 'Professor Page', p: M, face: 'page', help: 'hshop', ask: 'A good book!', no: 'No books?', mach: 'computer', str: 'Book of the month', cheap: 'Books for only $1!', light: 'sunset', skip: 7, skip2: 1, learn: 'One happy big group is better than ten people who only look.' },
    { street: 'Electric Street', shop: 'Phone Shop', rival: 'Max Volt', p: M, face: 'volt', help: 'hshop', ask: 'A new phone!', no: 'No phones?', mach: 'computer', str: 'Free repair day', cheap: 'Phones for only $1!', light: 'night', skip: 1, learn: 'In a fast market, guests do not wait. Speed is a strength.' },
    { street: 'Fashion Street', shop: 'Fashion Shop', rival: 'Lady Silk', p: F, face: 'silk', help: 'hshop', ask: 'So beautiful!', no: 'No dress?', mach: 'sewing machine', str: 'New collection', cheap: 'Dresses for $1!', light: 'noon', skip: 0, skip2: 1, learn: 'Two problems often come together. Solve the bigger one first.' },
    { street: 'Royal Square', shop: 'Grand Cafe', rival: 'King Bean', p: M, face: 'bean', help: 'help', ask: 'Coffee, please!', no: 'No coffee?', mach: 'coffee machine', str: 'Royal breakfast', cheap: 'Coffee for only $1!', light: 'night', learn: 'King Bean is back, with everything he learned. Now use everything YOU learned.' }
  ];
  /* ---------- a new thing in these levels: [key, part of SWOT, name, what it is, what it means in real business] ---------- */
  var NEW = {
    1: ['bus', 'O', 'Tourist bus', 'Tap the bus fast. Tourists count double.', 'An opportunity comes from outside and does not wait. A festival, a new office next door, a holiday: be the first.'],
    2: ['weak', 'W', 'Broken machine', 'Hold your finger on the machine to repair it.', 'A weakness is inside your business. The good news: you can repair it yourself.'],
    3: ['star', 'O', 'Star guest', 'The golden guest counts 3.', 'Some customers bring more than others. Know who they are and keep a place for them.'],
    4: ['tv', 'O', 'TV reporter', 'Tap him, and he films your shop.', 'Free news about your business is better than an ad. Say yes before your competitor does.'],
    5: ['rush', '', 'Rush hour', 'In the last 10 seconds all guests count double.', 'Most shops earn half of their money in a few busy hours. Prepare for these hours.'],
    7: ['talk', 'T', 'Flyer man', 'He takes your waiting guests. Tap him away.', 'Competitors talk to your customers too. Do not leave your customers alone.'],
    9: ['tired', 'W', 'Tired helper', 'Tap your helper to wake the helper up.', 'A tired team is slow and makes mistakes. Rest is not lost money.'],
    10: ['show', 'T', 'Big show', 'The rival makes a big show. Use your Strength to stop it!', 'Do not copy the big show of a rival. Answer with the thing you do best.'],
    12: ['order', 'O', 'Big order', 'A worker wants 4 pieces. You get 8, but your queue must wait.', 'A big order is an opportunity only if you have the hands for it. Look at your queue first.'],
    15: ['goose', 'T', 'Angry goose', 'It scares your waiting guests. Tap it away.', 'Some threats are silly and nobody plans for them. React fast and stay calm.'],
    18: ['thief', 'T', 'Thief', 'He runs away with your money. Tap him before he leaves!', 'Theft, fraud, unpaid bills: protect the money that you already earned.'],
    22: ['inspect', 'T', 'Inspector', 'If something is broken when he comes, he closes your shop.', 'A check comes when you do not expect it. Repair your weaknesses before somebody finds them.'],
    26: ['move', 'T', 'Moving sales man', 'The man with the $1 sign walks now.', 'A price war moves from place to place. Do not run after it. Stop it at the start.'],
    31: ['dog', 'O', 'Lost dog', 'Tap the dog to help it. Its owner sends you two star guests.', 'Do something good for your street. People remember it and tell their friends.'],
    36: ['critic', 'O', 'Food critic', 'The guest with the violet hat counts 6, but hates to wait.', 'One review can bring hundreds of guests or send them away. Fast and friendly, every time.'],
    42: ['spy', 'T', 'Spy', 'He copies your Strength, and your green bar goes down. Tap him away!', 'If your strength is easy to copy, it is not a strength for long. Protect it.'],
    51: ['dark', 'T', 'Power cut', 'Your shop is dark. Tap the fuse box 3 times.', 'Who has a plan B opens again first. Write yours before you need it.'],
    61: ['big', 'O', 'Big bus', 'Now 8 tourists come with one bus.', 'When the opportunity grows, your shop must grow with it.'],
    71: ['fast', 'W', 'Guests in a hurry', 'Guests wait less time now.', 'Customers get used to fast service. What was fast last year is slow today.'],
    81: ['pair', 'T', 'Double trouble', 'Two threats come at the same time.', 'You cannot do everything at once. Stop first the threat that takes the most guests.']
  };
  /* ---------- a small theme for every level ---------- */
  var DAYS = { calm: ['Quiet day', 'A normal day in the street.'], market: ['Market day', 'More people in the street.'], rainy: ['Rainy day', 'Dark clouds all day.'], tour: ['Tourist day', 'More buses than usual.'], press: ['TV day', 'Reporters and big orders.'], sale: ['Price war', 'The rival sells everything for $1.'], wild: ['Crazy day', 'Everything can happen.'], boss: ['The big race', 'Win it, and the whole street is yours!'] };
  function theme(id) { if (id % 10 === 0) return 'boss'; if (id < 6) return 'calm'; return ['calm', 'market', 'sale', 'tour', 'rainy', 'press', 'wild'][(id * 3 + Math.floor(id / 7)) % 7]; }
  function lerp(id, a, b, pow) { return a + (b - a) * Math.pow((Math.min(id, 130) - 1) / 99, pow || 1); }
  function nThr(id) { return id <= 5 ? [0, 2, 3, 3, 4, 4][id] : id < 12 ? 5 : id < 25 ? 6 : id < 55 ? 7 : id < 80 ? 8 : 9; }
  function nOpp(id) { return id < 3 ? 2 : id < 10 ? 3 : id < 40 ? 4 : 5; }
  function has(id, n) { return id >= n; }
  /* form: 0 to 10, how well the player played his last races. The rival has more or fewer fans, so the game is never boring and never too hard. */
  function newForm(form, stars) { return Math.max(0, Math.min(10, form + [-1.5, 0, .5, 1][stars])); }
  /* ---------- one level: all numbers and the plan of the day. seed is fixed, so a level is the same when you play it again ---------- */
  function level(id, fails, special, form) {
    var w = Math.min(10, Math.floor((id - 1) / 10) % 10 + 1), th = special ? special.theme : theme(id), f = Math.min(4, fails || 0), sd = (special ? special.seed : id * 7919 + 13) % 2147483647, r = function () { sd = sd * 16807 % 2147483647; return sd / 2147483647; }; r(); r();
    var L = { id: id, w: w, theme: th, boss: th === 'boss', fails: f };
    L.pull = lerp(id, .66, .90, .55) + (L.boss ? .02 : 0) - f * .03; L.every = lerp(id, .98, .76, .7) * (th === 'market' ? .85 : 1); L.fan = id < 6 ? 0 : 1 / (Math.pow(Math.min(id, 130) / 100, .6) * 1.15 * (.32 + .1 * (form == null ? 3 : form)) * (L.boss ? 1.15 : 1) * Math.min(1, (id - 4) / 9) * (1 - f * .13)); L.speed = lerp(id, 0, 16, .7);
    L.patience = id < 71 ? lerp(id, 12, 10, 1) : 8.5; L.life = id === 1 ? 99 : id < 6 ? 10 : Math.round(lerp(id, 9, 6.5)); L.wait = lerp(id, 5.4, 4.2); L.men = lerp(id, 40, 60, .6); L.storm = lerp(id, 4.6, 3.2, .6); L.rush = id >= 5; L.move = id >= 26; L.tour = id >= 61 ? 8 : 5; L.star = id >= 3;
    /* the plan: [second, what] */
    var P = [], n = Math.max(2, nThr(id) - Math.floor(f / 2)), m = nOpp(id) + (th === 'tour' ? 1 : 0), pool = [], opp = [], i, last = '';
    function add(from, key, k) { if (has(id, from)) while (k-- > 0) pool.push(key); }
    if (id === 1) { P = [[14, 'rain'], [25, 'bus'], [38, 'rain'], [48, 'bus']]; }
    else {
      add(1, 'rain', th === 'rainy' ? 4 : 2); add(2, 'sign', th === 'sale' ? 5 : 2); add(7, 'talk', 2); add(15, 'goose', th === 'wild' ? 4 : 1); add(18, 'thief', 2); add(42, 'spy', 1); add(51, 'dark', 1); if (id >= 30 && id % 3 === 0) add(30, 'show', 1);
      var N = NEW[id], first = N && N[1] === 'T' && N[0] !== 'move' && N[0] !== 'pair' && N[0] !== 'inspect' ? N[0] : '';
      for (i = 0; i < n; i++) { var t = 9 + (i + .15 + r() * .5) * (44 / n), k, g = 0; do { k = pool[Math.floor(r() * pool.length)]; } while ((k === last || k === 'dark' && P.some(function (p) { return p[1] === 'dark'; })) && g++ < 12); if (i === 0 && first) k = first; if (L.boss && (i === 1 || i === n - 1)) k = 'show'; last = k; P.push([t, k]); if (id >= 81 && i % 3 === 1) { var k2 = pool[Math.floor(r() * pool.length)]; if (k2 !== k && k2 !== 'show') P.push([t + .8, k2]); } }
      [['bus', 1, 3], ['tv', 4, 2], ['order', 12, 2], ['dog', 31, 1], ['critic', 36, 2]].forEach(function (o) { if (has(id, o[1])) for (var j = 0; j < (th === 'tour' && o[0] === 'bus' ? 6 : th === 'press' && (o[0] === 'tv' || o[0] === 'order') ? 4 : o[2]); j++) opp.push(o[0]); }); last = '';
      for (i = 0; i < m; i++) { g = 0; do { k = opp[Math.floor(r() * opp.length)]; } while (k === last && g++ < 12); if (i === 0 && N && N[1] === 'O' && N[0] !== 'star' && N[0] !== 'big') k = N[0]; if (id === 61 && i === 0) k = 'bus'; last = k; P.push([6 + (i + .2 + r() * .55) * (46 / m), k]); }
      if (has(id, 9)) for (i = 0; i < (id < 40 ? 1 : 2); i++) P.push([15 + i * 21 + r() * 11, 'tired']); if (has(id, 22) && (id % 2 === 0 || L.boss)) P.push([22 + r() * 18, 'inspect']);
    }
    L.plan = P.sort(function (a, b) { return a[0] - b[0]; }); return L;
  }
  /* ---------- upgrades: they stay for all levels. n = how many you bought ---------- */
  var UP = {
    helper: { k: 'W', n: 'Better helper', max: 8, c: 60, g: 1.64, from: 1, v: function (n) { return 2.05 * Math.pow(.94, n); }, t: function (v) { return 'Serves a guest in ' + v.toFixed(1) + ' seconds'; }, i: 'face_help' },
    bench: { k: 'S', n: 'Longer bench', max: 6, c: 70, g: 1.92, from: 1, v: function (n) { return 4 + n; }, t: function (v) { return v + ' waiting places'; }, i: 'i_bench' },
    awning: { k: 'T', n: 'Electric awning', max: 2, c: 90, g: 3.2, from: 1, v: function (n) { return 3 - n; }, t: function (v) { return v === 1 ? 'Opens with 1 tap' : 'Opens with ' + v + ' taps'; }, i: 'i_roof' },
    stop: { k: 'O', n: 'Your own bus stop', max: 4, c: 65, g: 2.15, from: 1, v: function (n) { return n * .7; }, t: function (v) { return v ? 'Bus and TV wait ' + v.toFixed(1) + ' seconds longer' : 'Bus and TV wait the normal time'; }, i: 'i_stop' },
    machine: { k: 'W', n: 'Stronger machine', max: 6, c: 60, g: 1.8, from: 2, v: function (n) { return 1 + n * .25; }, t: function (v) { return v === 1 ? 'Breaks as often as before' : 'Works ' + Math.round((v - 1) * 100) + '% longer before it breaks'; }, i: 'i_machine' },
    tools: { k: 'W', n: 'Good tools', max: 4, c: 50, g: 2.15, from: 2, v: function (n) { return [1.4, 1.15, .9, .7, .5][n]; }, t: function (v) { return 'Repair in ' + v.toFixed(1) + ' seconds'; }, i: 'i_tools' },
    recipe: { k: 'S', n: 'Better Strength', max: 5, c: 75, g: 1.95, from: 1, v: function (n) { return 11 - n; }, t: function (v) { return 'Strength is ready after ' + v + ' guests'; }, i: 'i_recipe' },
    time: { k: 'S', n: 'Longer Strength', max: 4, c: 100, g: 2.1, from: 6, v: function (n) { return 6 + n * .75; }, t: function (v) { return 'Strength works ' + (v % 1 ? v.toFixed(2).replace(/0$/, '') : v) + ' seconds'; }, i: 'i_clock' },
    loyal: { k: 'T', n: 'Loyal guests', max: 2, c: 110, g: 3.2, from: 2, v: function (n) { return 3 - n; }, t: function (v) { return v === 1 ? '1 tap stops the rival\'s men' : v + ' taps stop the rival\'s men'; }, i: 'face_g' },
    fame: { k: 'O', n: 'You are famous', max: 4, c: 80, g: 2.1, from: 3, v: function (n) { return 15 - n * 1.75; }, t: function (v) { return 'A star guest every ' + Math.round(v) + ' seconds'; }, i: 'face_star' },
    sign: { k: 'S', n: 'Beautiful shop window', max: 5, c: 85, g: 1.95, from: 6, v: function (n) { return n * .02; }, t: function (v) { return v ? Math.round(v * 100) + '% fewer guests go to the rival' : 'Guests like the rival\'s window more'; }, i: 'i_window' },
    comfort: { k: 'W', n: 'Free water and music', max: 5, c: 60, g: 1.85, from: 6, v: function (n) { return n; }, t: function (v) { return v ? 'Guests wait ' + v + ' second' + (v > 1 ? 's' : '') + ' longer' : 'Guests wait the normal time'; }, i: 'i_water' }
  };
  function price(k, n) { var u = UP[k], c = u.c * Math.pow(u.g, n); return Math.round(c / 5) * 5; }
  function val(k, up) { return UP[k].v(Math.min(UP[k].max, (up && up[k]) || 0)); }
  /* ---------- money and stars after a race ---------- */
  var SPEED = { calm: [.8, 0], normal: [1, .1], fast: [1.25, .25] };
  function stars(me, bean) { var d = me - bean; return d <= 0 ? 0 : d >= 20 ? 3 : d >= 10 ? 2 : 1; }
  function money(R, L, old, speed) {
    var o = { sales: Math.round(R.me * (1 + (L.w - 1) * .1)), win: 0, star: 0, speed: 0, caught: R.caught * 5, stolen: -R.stolen }, s = stars(R.me, R.bean);
    if (s) { o.win = old ? 10 : 25 + Math.round(L.id * .9) + (L.boss ? 50 : 0); o.star = Math.max(0, s - (old || 0)) * 10; } o.speed = Math.round((o.sales + o.win) * SPEED[speed][1]); o.all = Math.max(0, o.sales + o.win + o.star + o.speed + o.caught + o.stolen); return o;
  }
  /* daily race: a surprise street with a surprise theme, the same for everybody on this day */
  function daily(day, top) { var s = day * 48271 % 2147483647, w = s % 10, T = ['market', 'sale', 'tour', 'rainy', 'press', 'wild'], id = Math.max(5, Math.min(100, top)); id = w * 10 + 1 + Math.min(8, (id - 1) % 10); var L = level(Math.max(5, Math.min(100, top)), 0, { theme: T[Math.floor(s / 10) % 6], seed: s }); L.w = w + 1; L.daily = true; L.boss = false; return L; }
  root.Levels = { WORLDS: WORLDS, NEW: NEW, DAYS: DAYS, UP: UP, SPEED: SPEED, level: level, newForm: newForm, price: price, val: val, stars: stars, money: money, daily: daily }; if (typeof module !== 'undefined') module.exports = root.Levels;
})(typeof window !== 'undefined' ? window : globalThis);
