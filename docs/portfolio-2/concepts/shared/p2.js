/* Portfolio 2.0 — Phase 01 shared prototype behavior.
   Plain JS so each concept stays an isolated static page.
   In production these become small client components (theme, header, motion, graphics). */
(function () {
  'use strict';
  var root = document.documentElement;
  var mqDark = matchMedia('(prefers-color-scheme: dark)');
  var mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  var P2 = (window.P2 = { reduced: mqReduce.matches });
  root.classList.add('js');

  /* ---------- Theme: system | light | dark, persisted, no flash (head script sets initial) ---------- */
  var themeOrder = ['system', 'light', 'dark'];
  function applyTheme(pref, persist) {
    var dark = pref === 'dark' || (pref === 'system' && mqDark.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.pref = pref;
    if (persist) localStorage.setItem('p2-theme', pref);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      var label = pref[0].toUpperCase() + pref.slice(1);
      b.querySelector('[data-theme-label]').textContent = label;
      b.setAttribute('aria-label', 'Theme: ' + label + '. Change theme');
    });
    window.dispatchEvent(new CustomEvent('p2:theme'));
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-theme-toggle]');
    if (!b) return;
    applyTheme(themeOrder[(themeOrder.indexOf(root.dataset.pref) + 1) % 3], true);
  });
  mqDark.addEventListener('change', function () { if (root.dataset.pref === 'system') applyTheme('system'); });
  applyTheme(root.dataset.pref || 'system');

  /* ---------- Motion preference + pause control (WCAG 2.2.2) ---------- */
  P2.paused = P2.reduced || sessionStorage.getItem('p2-paused') === '1';
  function applyMotion() {
    root.classList.toggle('motion-paused', P2.paused);
    document.querySelectorAll('[data-motion-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(P2.paused));
      b.querySelector('[data-motion-label]').textContent = P2.paused ? 'Play motion' : 'Pause motion';
    });
    window.dispatchEvent(new CustomEvent('p2:motion'));
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-motion-toggle]')) return;
    P2.paused = !P2.paused;
    sessionStorage.setItem('p2-paused', P2.paused ? '1' : '0');
    applyMotion();
  });
  mqReduce.addEventListener('change', function () { P2.reduced = mqReduce.matches; P2.paused = P2.reduced; applyMotion(); });
  applyMotion();

  /* ---------- Header: compact surface on scroll, active section ---------- */
  function onScroll() { root.classList.toggle('is-scrolled', scrollY > 24); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var links = [].slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));
  if ('IntersectionObserver' in window && links.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id); if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });
  }

  /* ---------- Mobile menu: disclosure, Escape, focus return ---------- */
  var menuBtn = document.querySelector('[data-menu-btn]');
  var menu = document.getElementById('mobile-menu');
  if (menuBtn && menu) {
    function setMenu(open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.querySelector('[data-menu-label]').textContent = open ? 'Close' : 'Menu';
      menu.hidden = !open;
      if (open) menu.querySelector('a').focus();
    }
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
    });
  }

  /* ---------- Entrance + one-time reveals ---------- */
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('entered'); }); });
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal-mask').forEach(function (el) { rio.observe(el); });
    // Clipped media: observe the unclipped parent so a fully masked element still triggers.
    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.__reveal.classList.add('in'); mio.unobserve(en.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -15% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { var host = el.parentElement; host.__reveal = el; mio.observe(host); });
  } else {
    document.querySelectorAll('.reveal-mask, [data-reveal]').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Hero keyword: clipped vertical swap, pausable, never announced ---------- */
  document.querySelectorAll('.kw').forEach(function (kw) {
    var words = [].slice.call(kw.children), i = 0;
    if (words.length < 2) return;
    setInterval(function () {
      if (P2.paused || document.hidden) return;
      var cur = words[i], next = words[(i + 1) % words.length];
      cur.classList.remove('on'); cur.classList.add('out');
      next.classList.remove('out'); next.classList.add('on');
      setTimeout(function () { cur.classList.remove('out'); }, 650);
      i = (i + 1) % words.length;
    }, 2800);
  });

  /* ---------- Theme-aware WebGL canvas helper ----------
     Uniforms: r (px), t (s), lt (1 = light theme), base/acc/hi (theme RGB 0..1), ptr (0..1, eased), sp (hero scroll 0..1)
     Suspends offscreen, when hidden, when paused/reduced (draws one still frame); handles context loss. */
  P2.glCanvas = function (opts) {
    var c = opts.canvas, fallback = opts.fallback;
    var gl = c.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var head = 'precision mediump float;uniform vec2 r;uniform float t;uniform float lt;uniform vec3 base;uniform vec3 acc;uniform vec3 hi;uniform vec2 ptr;uniform float sp;\n';
    var prog, U = {}, visible = true, last = 0, t0 = performance.now(), ptr = [0.5, 0.5], ptrT = [0.5, 0.5], raf = 0;
    function compile() {
      function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); } return s; }
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, head + opts.frag));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var l = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      ['r', 't', 'lt', 'base', 'acc', 'hi', 'ptr', 'sp'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      return true;
    }
    if (!compile()) return null;
    function rgb(name) { return getComputedStyle(root).getPropertyValue(name).split(',').map(function (v) { return parseFloat(v) / 255; }); }
    var colors;
    function readColors() { colors = { base: rgb('--graphic-base'), acc: rgb('--graphic-accent'), hi: rgb('--graphic-hi') }; }
    readColors();
    var mobile = innerWidth < 760;
    var scale = Math.min(devicePixelRatio || 1, 1.5) * (mobile ? (opts.mobileScale || .45) : (opts.scale || .7));
    function size() { c.width = Math.max(1, c.clientWidth * scale | 0); c.height = Math.max(1, c.clientHeight * scale | 0); gl.viewport(0, 0, c.width, c.height); }
    size(); addEventListener('resize', function () { size(); draw(performance.now()); });
    function heroProgress() { var b = c.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height))); }
    function draw(now) {
      ptr[0] += (ptrT[0] - ptr[0]) * 0.06; ptr[1] += (ptrT[1] - ptr[1]) * 0.06;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.r, c.width, c.height);
      gl.uniform1f(U.t, (opts.timeOffset || 0) + (P2.paused ? 0 : (now - t0) / 1000));
      gl.uniform1f(U.lt, root.dataset.theme === 'light' ? 1 : 0);
      gl.uniform3fv(U.base, colors.base); gl.uniform3fv(U.acc, colors.acc); gl.uniform3fv(U.hi, colors.hi);
      gl.uniform2f(U.ptr, ptr[0], ptr[1]); gl.uniform1f(U.sp, heroProgress());
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    var fps = mobile ? (opts.mobileFps || 24) : (opts.fps || 30);
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden || P2.paused) return;
      if (now - last < 1000 / fps) return;
      last = now; draw(now);
    }
    if (opts.pointer && matchMedia('(pointer: fine)').matches) {
      addEventListener('pointermove', function (e) {
        var b = c.getBoundingClientRect();
        ptrT = [(e.clientX - b.left) / Math.max(1, b.width), 1 - (e.clientY - b.top) / Math.max(1, b.height)];
      }, { passive: true });
    }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(c);
    addEventListener('p2:theme', function () { readColors(); draw(performance.now()); });
    addEventListener('p2:motion', function () { if (P2.paused) { t0 = performance.now() - 8000; draw(performance.now()); } });
    c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); cancelAnimationFrame(raf); c.style.opacity = '0'; if (fallback) fallback.style.opacity = '1'; });
    c.addEventListener('webglcontextrestored', function () { if (compile()) { c.style.opacity = '1'; if (fallback) fallback.style.opacity = '0'; raf = requestAnimationFrame(loop); } });
    if (fallback) fallback.style.opacity = '0';
    c.classList.add('ready');
    draw(performance.now());
    raf = requestAnimationFrame(loop);
    return { draw: draw };
  };
})();
