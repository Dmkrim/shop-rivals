/* HiProgress product strip (same style as Promotion Warfare V19).
   Random products, different on every screen, new ones every 10 seconds with a 3D flip.
   A picture that was seen once is kept on the phone. Without internet a new product shows a 3D shelf icon. */
(function () {
  'use strict';
  var D = window.HP19, el, timer = 0, bag = [], shown = {}, block = 0;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function next() {
    if (!bag.length) { bag = D.list.map(function (_, i) { return i; }); for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; } }
    for (var k = 0; k < bag.length; k++) if (!shown[bag[k]]) return bag.splice(k, 1)[0]; return bag.shift();
  }
  function build() {
    var n = el.clientWidth >= 370 ? 3 : el.clientWidth >= 230 ? 2 : 1; if (el.getAttribute('data-n') == n) return;
    var h = '<a class="hp-ad" href="' + D.site + '" target="_blank" rel="noopener noreferrer" aria-label="Ad: HiProgress products"><i>Ad</i></a>'; for (var i = 0; i < n; i++) h += '<a class="hp-card" target="_blank" rel="noopener noreferrer"></a>';
    el.innerHTML = h; el.setAttribute('data-n', n);
  }
  function fill(a, p) {
    a.href = D.site + p[1] + '.html'; a.setAttribute('aria-label', p[0] + ' (HiProgress product)');
    a.innerHTML = '<b class="pic">' + SMUI.ic('product', 30) + '<img alt="" referrerpolicy="no-referrer" src="' + D.img + p[2] + '"></b><span>' + esc(p[0]) + '</span>';
    a.querySelector('img').onerror = function () { this.remove(); };
  }
  function render(animate) {
    if (!el) return; build(); var old = shown; shown = Object.assign({}, old); var now = {};
    [].forEach.call(el.querySelectorAll('.hp-card'), function (a, i) {
      var k = next(), p = D.list[k]; shown[k] = now[k] = 1; if (!animate || !a.innerHTML) { fill(a, p); return; }
      clearTimeout(a._t); a._t = setTimeout(function () { a.classList.remove('in'); a.classList.add('out'); a._t = setTimeout(function () { fill(a, p); a.classList.remove('out'); a.classList.add('in'); }, 430); }, i * 160);
    }); shown = now;
  }
  function restart() { clearInterval(timer); timer = setInterval(function () { if (!document.hidden) render(true); }, 10000); }
  window.HPStrip = {
    init: function () {
      el = document.getElementById('strip'); if (!D || !D.list) { el.style.display = 'none'; return; } render(false); restart();
      el.addEventListener('click', function (e) { if (Date.now() < block) { e.preventDefault(); e.stopPropagation(); } }, true);
      var rw = 0; addEventListener('resize', function () { clearTimeout(rw); rw = setTimeout(function () { el.removeAttribute('data-n'); render(false); }, 300); });
    },
    page: function () { if (el) { render(true); restart(); } }, guard: function () { block = Date.now() + 500; }
  };
})();
