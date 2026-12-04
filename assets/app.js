// 5StarGardens.com - site behaviour (dev tools live in devtools.js)
(function () {
  // Mobile menu
  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  if (btn) btn.addEventListener('click', function () { nav.classList.toggle('open'); });

  // Product tabs
  document.querySelectorAll('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.tabs button,.tab-panel').forEach(function (el) { el.classList.remove('on'); });
      b.classList.add('on');
      document.getElementById(b.dataset.tab).classList.add('on');
    });
  });
})();
