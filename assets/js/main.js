/* Giulio Gori site – small vanilla JS, no dependencies.
   1 theme toggle · 2 mobile menu · 3 scroll reveal · 4 hero flow animation
   5 CV tabs · 6 research filter + modal                                     */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Theme ------------------------------------------------------------- */
  var tbtn = document.getElementById('theme-toggle');
  if (tbtn) tbtn.addEventListener('click', function () {
    var dark = root.dataset.theme ? root.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* 2. Mobile menu ------------------------------------------------------- */
  var mbtn = document.getElementById('menu-btn'), links = document.getElementById('links');
  if (mbtn) mbtn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    mbtn.setAttribute('aria-expanded', open);
  });

  /* 3. Scroll reveal ----------------------------------------------------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('in'); });

  /* 4. Hero: potential flow around a cylinder, drawn as streaklines ------- */
  var cv = document.getElementById('flow');
  if (cv) (function () {
    var ctx = cv.getContext('2d'), W, H, R, cx, cy, parts = [], N, raf, running = true;
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W, H) * (W < 760 ? .16 : .19);
      cx = W * (W < 760 ? .5 : .8); cy = H * (W < 760 ? .78 : .5);
      N = Math.round(Math.min(900, W * H / 1800));
      ctx.fillStyle = '#070b14'; ctx.fillRect(0, 0, W, H);
      parts = []; for (var i = 0; i < N; i++) parts.push(spawn({}, true));
    }
    function spawn(p, anywhere) {
      p.x = anywhere ? Math.random() * W : -10;
      p.y = Math.random() * H; p.life = 0; return p;
    }
    function vel(x, y) {            /* potential flow, uniform stream U=1 */
      var dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy, R2 = R * R;
      if (r2 < R2) return [0, 0, 0];
      var k = R2 / (r2 * r2);
      var u = 1 - k * (dx * dx - dy * dy), v = -2 * k * dx * dy;
      return [u, v, Math.sqrt(u * u + v * v)];
    }
    function color(s) {              /* speed -> cyan..violet..pink */
      var t = Math.max(0, Math.min(1, (s - .2) / 1.6));
      return 'hsla(' + (190 + t * 150) + ',95%,' + (55 + t * 10) + '%,.85)';
    }
    function step() {
      ctx.fillStyle = 'rgba(7,11,20,.085)'; ctx.fillRect(0, 0, W, H);
      var sp = W / 260;
      ctx.lineWidth = 1.2;
      for (var i = 0; i < N; i++) {
        var p = parts[i], v = vel(p.x, p.y), nx = p.x + v[0] * sp, ny = p.y + v[1] * sp;
        ctx.strokeStyle = color(v[2]); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
        p.x = nx; p.y = ny; p.life++;
        if (p.x > W + 10 || p.y < -10 || p.y > H + 10 || p.life > 900) spawn(p, false);
      }
      /* the body */
      ctx.fillStyle = '#070b14'; ctx.beginPath(); ctx.arc(cx, cy, R * .98, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    function loop() { if (running) { step(); raf = requestAnimationFrame(loop); } }
    size();
    if (reduce) { for (var k = 0; k < 220; k++) step(); }   /* single still frame */
    else loop();
    window.addEventListener('resize', function () { size(); });
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden && !reduce; if (running) loop();
    });
  })();

  /* 5. CV tabs ----------------------------------------------------------- */
  var tabs = document.querySelectorAll('.tab');
  tabs.forEach(function (o, i) { var p = document.getElementById(o.getAttribute('aria-controls')); if (i) p.hidden = true; });
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) {
        var on = o === t; o.setAttribute('aria-selected', on);
        document.getElementById(o.getAttribute('aria-controls')).hidden = !on;
      });
    });
  });

  /* 2b. Nav background after scrolling (used on the home page) ---------- */
  var nav = document.querySelector('.nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* 5b. Click-to-load map ------------------------------------------------ */
  var mapBtn = document.getElementById('map-load');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var box = document.getElementById('map-box'), f = document.createElement('iframe');
    f.className = 'map'; f.src = box.dataset.src; f.loading = 'lazy'; f.allowFullscreen = true;
    f.title = 'Map: Department of Aerospace Science and Technology, Politecnico di Milano';
    box.innerHTML = ''; box.appendChild(f);
  });

  /* 6. Research filter + modal ------------------------------------------- */
  var chips = document.querySelectorAll('.chip'), tiles = document.querySelectorAll('.tile');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var tag = c.dataset.tag;
      chips.forEach(function (o) { o.setAttribute('aria-pressed', o === c); });
      tiles.forEach(function (t) {
        t.hidden = !(tag === 'all' || (' ' + t.dataset.tags + ' ').indexOf(' ' + tag + ' ') > -1);
      });
    });
  });
  var dlg = document.getElementById('modal');
  if (dlg) {
    tiles.forEach(function (t) {
      t.addEventListener('click', function () {
        dlg.querySelector('img').src = t.dataset.img;
        dlg.querySelector('img').alt = t.dataset.title;
        dlg.querySelector('h3').textContent = t.dataset.title;
        dlg.querySelector('.tags').innerHTML = t.querySelector('.tags').innerHTML;
        dlg.querySelector('.text').innerHTML = document.getElementById(t.dataset.text).innerHTML;
        dlg.showModal();
      });
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.querySelector('.close').addEventListener('click', function () { dlg.close(); });
  }
})();
