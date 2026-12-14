/* octo-sub.js — Octo Agency add-on for the Astraeus subpages.
   AS-220 / AS-223: same-page hash links used the browser's own smooth scroll,
   which over a long distance starts so slowly that it reads as a 1–2 s delay.
   Webflow's anchor animation (distance-based duration) made it worse.
   This replaces both with a fixed-length ease-out scroll (max ~650 ms). */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  doc.style.scrollBehavior = 'auto';            // native smooth off; we drive it

  function marginTop(el) {
    var m = parseFloat(getComputedStyle(el).scrollMarginTop);
    return isNaN(m) ? 0 : m;
  }
  function headerOffset() {                      // as Webflow's own anchor scroll: a fixed <header> keeps the target below it
    var h = document.querySelector('header, body > .header, body > .w-nav');
    return h && getComputedStyle(h).position === 'fixed' ? h.offsetHeight : 0;
  }
  function targetY(el) {
    var y = el.getBoundingClientRect().top + window.pageYOffset - marginTop(el) - headerOffset();
    var max = doc.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(y, max));
  }
  function jump(y) { try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } }
  var raf = 0;
  function scrollToEl(el, done) {
    cancelAnimationFrame(raf);
    var from = window.pageYOffset, to = targetY(el), d = to - from;
    if (reduce || Math.abs(d) < 2) { jump(to); if (done) done(); return; }
    var dur = Math.min(650, Math.max(300, Math.abs(d) * 0.25));
    var t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);                 // ease-out cubic
      jump(from + d * e);
      if (p < 1) raf = requestAnimationFrame(step); else if (done) done();
    })(t0);
  }

  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) !== '#' || href === '#') return;
    var id = decodeURIComponent(href.slice(1));
    var el = document.getElementById(id);
    if (!el) return;
    ev.preventDefault();
    ev.stopPropagation();                        // keeps Webflow's own anchor animation out of it
    scrollToEl(el, function () {
      if (history.pushState) history.pushState(null, '', href);
      else location.hash = href;
    });
  }, true);
})();
