/* LM Academy - vanilla JS (no frameworks) */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- WhatsApp links (prefilled message) ---------- */
  var WA = 'https://wa.me/918098000121?text=' + encodeURIComponent(
    'Hi LM Academy, I am interested in learning about your ROOT Concept trading course. Please share the course details, fees and batch timings. Thank you!');
  document.querySelectorAll('.js-wa').forEach(function (a) { a.href = WA; });

  /* ---------- helpers ---------- */
  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function rng(seed) { // small deterministic PRNG so graphics look identical every load
    return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  }

  /* ---------- Sticky nav state ---------- */
  var nav = document.getElementById('topnav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* close mobile menu after choosing a link */
  var menu = document.getElementById('navMenu');
  document.querySelectorAll('#navMenu .nav-link:not(.dropdown-toggle)').forEach(function (l) {
    l.addEventListener('click', function () {
      if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });

  /* ---------- Active nav link ---------- */
  var links = {};
  document.querySelectorAll('#navMenu .nav-link:not(.dropdown-toggle)').forEach(function (l) { links[l.getAttribute('href').slice(1)] = l; });
  var ids = Object.keys(links);
  function setActive() {
    var y = window.scrollY + 140, cur = ids[0], best = -1;
    ids.forEach(function (id) {
      var s = document.getElementById(id);
      var top = s ? s.getBoundingClientRect().top + window.scrollY : -1;
      if (s && top <= y && top > best) { best = top; cur = id; }
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = 'contact';
    ids.forEach(function (id) {
      links[id].classList.toggle('active', id === cur);
      if (id === cur) links[id].setAttribute('aria-current', 'true'); else links[id].removeAttribute('aria-current');
    });
  }
  setActive();
  window.addEventListener('scroll', setActive, { passive: true });

  /* ---------- Scroll effects: directions + stagger ---------- */
  function mark(sel, cls) { document.querySelectorAll(sel).forEach(function (n) { n.classList.add(cls); }); }
  mark('#root .row.align-items-center > .col-lg-6:first-child, #about .row.align-items-center > .col-lg-5, .fb-photo', 'fx-left');
  mark('#root .row.align-items-center > .col-lg-6:last-child, #about .row.align-items-center > .col-lg-7, .fb-people', 'fx-right');
  mark('.stages-ui, .method-grid, .compare-panel, .pay-grid, .fb-layout', 'fx-zoom');
  // stagger siblings that sit in the same row/grid
  var groups = ['.row', '.how-row', '.pay-steps', '.pay-grid', '.compare-panel', '.why-grid', '.accordion'];
  groups.forEach(function (g) {
    document.querySelectorAll(g).forEach(function (box) {
      var kids = Array.prototype.filter.call(box.children, function (c) { return c.classList.contains('reveal') || c.querySelector('.reveal'); });
      if (kids.length < 2) return;
      kids.forEach(function (k, i) { if (!k.hasAttribute('style') || k.style.getPropertyValue('--rd') === '') k.style.setProperty('--rd', (Math.min(i, 6) * 0.09).toFixed(2) + 's'); });
    });
  });

  /* ---------- Title split: plain text from the left, gold text from the right ---------- */
  function splitTitle(h) {
    if (h.getAttribute('data-split')) return;
    h.setAttribute('data-split', '1');
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var t = n.textContent.trim();
        if (!t) return;
        var s = document.createElement('span');
        s.className = 'tw tw-l'; s.textContent = t;
        h.replaceChild(s, n);
        h.insertBefore(document.createTextNode(' '), s.nextSibling);
      } else if (n.nodeType === 1) { n.classList.add('tw', 'tw-r'); }
    });
  }
  document.querySelectorAll('.section h2, .final-cta h2, .fb-head h3').forEach(splitTitle);

  /* ---------- Cards converge from both sides ---------- */
  function converge(container, kids) {
    var list = kids || Array.prototype.filter.call(container.children, function (c) { return c.classList.contains('reveal'); });
    var n = list.length;
    list.forEach(function (c, i) {
      c.classList.remove('fx-left', 'fx-right');
      if (n === 2) c.classList.add(i === 0 ? 'fx-left' : 'fx-right');
      else if (i < (n - 1) / 2) c.classList.add('fx-left');
      else if (i > (n - 1) / 2) c.classList.add('fx-right');
    });
  }
  document.querySelectorAll('#root .row.mt-4, #concepts .row.g-4, #audience .row, .how-row, .pay-grid, .method-grid').forEach(function (c) { converge(c); });
  var whyCols = document.querySelectorAll('.why-grid > [class*="col-"]');
  whyCols.forEach(function (col, i) {
    col.classList.add('reveal');
    col.style.setProperty('--rd', ((i % 3) * 0.1).toFixed(2) + 's');
    col.classList.add(i % 3 === 0 ? 'fx-left' : (i % 3 === 2 ? 'fx-right' : 'fx-up'));
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.01, rootMargin: '0px 0px -4% 0px' });
    revealEls.forEach(function (n) { io.observe(n); });
  } else {
    revealEls.forEach(function (n) { n.classList.add('in'); });
  }

  /* ---------- Stage tabs: hint hand + next buttons ---------- */
  var hand = document.getElementById('tapHand');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.stage-tab'));
  var visited = [true, false, false];   // stage 1 is open on load
  var current = 0;
  function placeHand() {
    if (!hand) return;
    var next = -1, i;
    for (i = current + 1; i < tabs.length; i++) if (!visited[i]) { next = i; break; }
    if (next < 0) for (i = 0; i < current; i++) if (!visited[i]) { next = i; break; }
    if (next < 0) { hand.classList.add('gone'); return; }   // all stages seen
    var t = tabs[next];
    hand.style.left = (t.offsetLeft + t.offsetWidth * 0.58) + 'px';
    hand.style.top = (t.offsetTop + t.offsetHeight * 0.62) + 'px';
    hand.classList.remove('gone');
  }
  tabs.forEach(function (t, idx) {
    t.addEventListener('shown.bs.tab', function () { current = idx; visited[idx] = true; placeHand(); });
  });
  placeHand();
  window.addEventListener('resize', placeHand);
  document.querySelectorAll('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () {
      var tab = document.getElementById(b.getAttribute('data-go'));
      if (!tab) return;
      bootstrap.Tab.getOrCreateInstance(tab).show();
      var box = document.querySelector('.stage-tabs');
      var top = box.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Copy buttons (payment) ---------- */
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    var label = btn.querySelector('span'), icon = btn.querySelector('i');
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function done() {
        btn.classList.add('done'); label.textContent = 'Copied \u2713'; icon.className = 'bi bi-check2';
        setTimeout(function () { btn.classList.remove('done'); label.textContent = 'Copy'; icon.className = 'bi bi-clipboard'; }, 2000);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { label.textContent = 'Press Ctrl+C'; }
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------- Pause heavy animation when hero is off-screen ---------- */
  var heroEl = document.getElementById('home');
  if (heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { heroEl.classList.toggle('hero-off', !en[0].isIntersecting); }).observe(heroEl);
  }

  /* ---------- Decorative candlestick backgrounds ---------- */
  function candles(svg, count, seed) {
    var W = 1200, H = 600, r = rng(seed), price = 300, step = W / count;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    for (var i = 0; i < count; i++) {
      var open = price, move = (r() - 0.47) * 60;
      var close = Math.max(120, Math.min(480, open + move));
      var hi = Math.max(open, close) + r() * 30, lo = Math.min(open, close) - r() * 30;
      price = close;
      var up = close >= open, col = up ? '#00C853' : '#E53935', x = i * step + step / 2;
      var g = el('g', { 'class': 'c', style: '--s:' + (1 + r() * 0.25).toFixed(2) + ';animation-delay:' + (-r() * 6).toFixed(2) + 's' }, svg);
      el('line', { x1: x, x2: x, y1: H - hi, y2: H - lo, stroke: col, 'stroke-width': 1.5, opacity: 0.55 }, g);
      el('rect', { x: x - step * 0.22, width: step * 0.44, y: H - Math.max(open, close), height: Math.max(3, Math.abs(close - open)), fill: col, opacity: 0.35 }, g);
    }
  }
  var hc = document.getElementById('heroCandles'); if (hc) candles(hc, 24, 7);
  var cc = document.getElementById('ctaCandles'); if (cc) candles(cc, 28, 21);

  /* ---------- Golden ROOT tree: big fruit-bearing crown, strong roots ---------- */
  var tree = document.getElementById('rootTree');
  if (tree) {
    var r2 = rng(5), cx = 260, base = 372;
    var defs = el('defs', {}, tree);
    var gr = el('linearGradient', { id: 'tg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': '#F5CC65' }, gr);
    el('stop', { offset: '1', 'stop-color': '#c79b2c' }, gr);
    var rgd = el('linearGradient', { id: 'rg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': '#D4AF37' }, rgd);
    el('stop', { offset: '1', 'stop-color': '#9a6f1d' }, rgd);
    var cg = el('radialGradient', { id: 'cglow', cx: '50%', cy: '50%', r: '50%' }, defs);
    el('stop', { offset: '0', 'stop-color': 'rgba(0,200,83,.28)' }, cg);
    el('stop', { offset: '1', 'stop-color': 'rgba(0,200,83,0)' }, cg);
    var gg = el('radialGradient', { id: 'gglow', cx: '50%', cy: '50%', r: '50%' }, defs);
    el('stop', { offset: '0', 'stop-color': 'rgba(212,175,55,.2)' }, gg);
    el('stop', { offset: '1', 'stop-color': 'rgba(212,175,55,0)' }, gg);
    el('ellipse', { cx: cx, cy: 190, rx: 250, ry: 190, fill: 'url(#cglow)' }, tree);
    el('ellipse', { cx: cx, cy: 560, rx: 250, ry: 220, fill: 'url(#gglow)' }, tree);
    el('line', { x1: 30, x2: 490, y1: base, y2: base, stroke: '#D4AF37', 'stroke-opacity': 0.4, 'stroke-dasharray': '2 6' }, tree);

    var gRoot = el('g', { fill: 'none', stroke: 'url(#rg)', 'stroke-linecap': 'round' }, tree);
    var gTrunk = el('g', { fill: 'none', stroke: 'url(#tg)', 'stroke-linecap': 'round' }, tree);
    var gLeaf = el('g', { 'class': 'leafg' }, tree);
    var gFruit = el('g', { 'class': 'fruitg' }, tree);
    var greens = ['#12924a', '#1fae5a', '#00C853', '#3ddc84', '#7be495', '#0e7a3d'];
    var fruitCols = ['#F5CC65', '#ffb02e', '#ff8a3d', '#ffd36b'];

    function foliage(x, y, delay, big) {
      var n = big ? 3 : 2, i;
      for (i = 0; i < n; i++) {
        var a = r2() * 360, d = r2() * (big ? 22 : 14);
        var lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * 0.8;
        var rx = (big ? 14 : 10) + r2() * (big ? 12 : 8);
        el('ellipse', { cx: lx.toFixed(0), cy: ly.toFixed(0), rx: rx.toFixed(0), ry: (rx * 0.55).toFixed(0),
          transform: 'rotate(' + Math.round(r2() * 180) + ' ' + lx.toFixed(0) + ' ' + ly.toFixed(0) + ')',
          fill: greens[Math.floor(r2() * greens.length)], 'fill-opacity': (0.78 + r2() * 0.22).toFixed(2) }, gLeaf);
      }
      if (r2() > (big ? 0.25 : 0.55)) {
        var fx = x + (r2() - 0.5) * 22, fy = y + 4 + r2() * 12, fr = 4.5 + r2() * 2.6;
        el('circle', { cx: fx.toFixed(0), cy: fy.toFixed(0), r: fr.toFixed(1), fill: fruitCols[Math.floor(r2() * fruitCols.length)] }, gFruit);
      }
    }

    function branch(x, y, ang, len, w, depth, dir, delay, group, crown) {
      var x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len * dir;
      var bend = (r2() - 0.5) * len * 0.45;
      var mx = (x + x2) / 2 + Math.cos(ang) * bend, my = (y + y2) / 2 + Math.sin(ang) * bend * dir;
      var p = el('path', { d: 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1),
        'stroke-width': Math.max(1.2, w).toFixed(1), 'class': 'branch', style: '--bd:' + delay.toFixed(2) + 's' }, group);
      p.style.setProperty('--len', Math.ceil(len * 1.3));
      if (crown && depth <= 3) foliage(x2, y2, 0, depth <= 1);
      if (depth <= 0) return;
      var n = crown ? (depth > 3 ? 2 : 3) : (depth > 2 ? 2 : 3);
      for (var i = 0; i < n; i++) {
        var spread = (i - (n - 1) / 2) * ((crown ? 0.72 : 0.55) + r2() * 0.22) + (r2() - 0.5) * 0.18;
        branch(x2, y2, ang + spread, len * (0.72 + r2() * 0.07), w * 0.68, depth - 1, dir, delay + 0.26, group, crown);
      }
    }
    // roots first (below), then the big crown
    branch(cx, base, 0.0, 112, 17, 5, -1, 0.0, gRoot, false);
    branch(cx, base + 4, -0.95, 100, 11, 4, -1, 0.35, gRoot, false);
    branch(cx, base + 4, 0.95, 100, 11, 4, -1, 0.35, gRoot, false);
    branch(cx, base, 0.0, 112, 17, 5, 1, 0.0, gTrunk, true);
  }

  /* ---------- Mini illustrative charts ---------- */
  document.querySelectorAll('.mini-chart').forEach(function (box, idx) {
    var kind = box.getAttribute('data-kind'), r = rng(40 + idx * 9), W = 240, H = 90;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, box);
    var n = 16, step = W / n, price = 50, pts = [];
    for (var i = 0; i < n; i++) {
      var o = price, c = Math.max(18, Math.min(72, o + (r() - 0.45) * 18)); price = c;
      var up = c >= o, col = up ? '#00C853' : '#E53935', x = i * step + step / 2;
      var hi = Math.max(o, c) + r() * 7, lo = Math.min(o, c) - r() * 7;
      var special = (kind === 'imo' && i === 10) || (kind === 'lo' && i === 12);
      if (special) { col = '#F5CC65'; hi += 8; lo -= 8; }
      el('line', { x1: x, x2: x, y1: H - hi, y2: H - lo, stroke: col, 'stroke-width': 1, opacity: special ? 1 : 0.7 }, svg);
      el('rect', { x: x - (special ? 6 : 3), width: special ? 12 : 6, y: H - Math.max(o, c) - (special ? 4 : 0), height: Math.max(3, Math.abs(c - o)) + (special ? 8 : 0), fill: col, opacity: special ? 1 : 0.65 }, svg);
      pts.push([x, H - (o + c) / 2]);
    }
    if (kind === 'avg') {
      var sm = pts.map(function (p, i) { var a = pts[Math.max(0, i - 2)][1], b = pts[Math.min(pts.length - 1, i + 2)][1]; return [p[0], (a + p[1] + b) / 3]; });
      var d = sm.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
      el('path', { d: d, fill: 'none', stroke: '#D4AF37', 'stroke-width': 1.6 }, svg);
    }
  });


  /* ---------- Soft parallax (transform only) ---------- */
  var heroBg = document.querySelector('.hero-bg');
  var heroPhoto = document.querySelector('.hero-photo');
  var aboutImg = document.querySelector('.about-photo img');
  var treeSvg = document.querySelector('.tree-wrap svg');
  var ticking = false;
  function offsetIn(el, speed) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -100 || r.top > vh + 100) return null;
    return ((r.top + r.height / 2) - vh / 2) * speed;
  }
  function frame() {
    ticking = false;
    var y = window.scrollY;
    if (reduce) return;
    if (heroBg && y < window.innerHeight * 1.2) heroBg.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
    if (heroPhoto && y < window.innerHeight * 1.2) heroPhoto.style.transform = 'translate3d(0,' + (y * -0.05).toFixed(1) + 'px,0)';
    var a = aboutImg && offsetIn(aboutImg, -0.06); if (a !== null && a !== false && aboutImg) aboutImg.style.transform = 'translate3d(0,' + a.toFixed(1) + 'px,0) scale(1.06)';
    var t = treeSvg && offsetIn(treeSvg, -0.05); if (t !== null && t !== false && treeSvg) treeSvg.style.transform = 'translate3d(0,' + t.toFixed(1) + 'px,0)';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener('resize', frame);
  frame();

  /* ---------- Reviews: show more / fewer ---------- */
  var rvBtn = document.getElementById('rvToggle'), rvGrid = document.getElementById('reviewsGrid');
  if (rvBtn && rvGrid) {
    rvBtn.addEventListener('click', function () {
      var open = rvGrid.classList.toggle('open');
      rvBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      rvBtn.firstChild.nodeValue = open ? 'Show fewer reviews ' : 'Show more reviews ';
      rvBtn.querySelector('i').className = open ? 'bi bi-chevron-up ms-2' : 'bi bi-chevron-down ms-2';
    });
  }
})();
