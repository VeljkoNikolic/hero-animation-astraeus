// Octo boot for the Astraeus homepage in Webflow (handoff 11 Dec 2026). Not part of the designer's handoff: it leaves every handoff file unchanged.
// Load it with  <script src=".../hero/octo-boot.js"></script>  in the page footer, in place of the handoff's six script tags. Keep it a classic script.
// 1. config.json: msea.js, ins.js and ocean.js fetch 'config.json' from the page's own path (README 7, open item). On Webflow the
//    config sits on jsDelivr, so that one request is sent to the root's data-ax-config URL.
// 2. soc-badge.png and ins-kf1..3.jpg: the modules write them as page-relative <img> paths; they are pointed at this folder.
// 3. Subpage links: ins.js and ocean.js write links to the prototype's file names (insights.html, contact.html, the article pages).
//    They are rewritten to Webflow paths: "name.html" becomes "/name". Pages with another slug are listed in the root's
//    data-ax-links attribute, e.g. deployment.html=/deployment-options, about.html=/about-us. Links built in Webflow are set there directly.
// 4. The E product screens (data-ax="pj") and the K collages (data-ax="k-shot") are too large to build in Webflow. They are
//    the reference.html markup unchanged, kept in octo-fragments.json, and placed into their empty Webflow elements.
// 5. Then the handoff's scripts load in the README's order (eexp.js classic, then the modules), as ordered as static tags.
(function () {
  /* (27 Dec, Octo, AS-245: Safari, homepage to Insights, the first click hung for seconds) while the next page loads, the homepage kept
     drawing its particles and Safari gave the new page almost no time. A click on a link to another page now pauses every animation until
     the browser leaves (or 6 s have passed, or the page is brought back) */
  var raf0 = window.requestAnimationFrame, caf0 = window.cancelAnimationFrame, held = null, hid = 0, resT = 0;
  window.requestAnimationFrame = function (f) { if (!held) return raf0.call(window, f); held.push([--hid, f]); return hid; };
  window.cancelAnimationFrame = function (i) { if (i < 0) { if (held) held = held.filter(function (h) { return h[0] !== i; }); return; } caf0.call(window, i); };
  var resume = function () { clearTimeout(resT); if (!held) return; var h = held; held = null; h.forEach(function (x) { raf0.call(window, x[1]); }); };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    if (a.origin !== location.origin || (a.pathname === location.pathname && a.search === location.search)) return;
    if (!held) held = []; clearTimeout(resT); resT = setTimeout(resume, 6000);
  });
  addEventListener('pageshow', resume);
  var me = document.currentScript, base = me.src.replace(/[^\/?#]*([?#].*)?$/, '');
  var root = document.querySelector('[data-ax="root"]');
  var cfg = (root && root.getAttribute('data-ax-config')) || base + 'config.json';
  var map = {};   // data-ax-links: "file.html=/slug, other.html=/other-slug" (Webflow attribute values cannot hold quotes, so no JSON)
  ((root && root.getAttribute('data-ax-links')) || '').split(',').forEach(function (p) {
    var i = p.indexOf('='); if (i > 0) map[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  });

  var f0 = window.fetch;
  window.fetch = function (u, o) { if (u === 'config.json') u = cfg; return f0.call(this, u, o); };

  var IMG = /^(soc-badge\.png|ins-kf\d\.jpg)$/;
  var PAGE = /^([a-z0-9-]+)\.html((?:[?#].*)?)$/i;
  var fixImg = function (img) { var s = img.getAttribute('src'); if (s && IMG.test(s)) img.setAttribute('src', base + s.replace(/\.(png|jpg)$/, '.webp')); };   // (23 Dec) WebP copies of the same four images
  var fixA = function (a) {
    var h = a.getAttribute('href'), m = h && h.match(PAGE); if (!m) return;
    var f = m[1] + '.html';
    a.setAttribute('href', (map[f] != null ? map[f] : (m[1] === 'home' ? location.pathname : '/' + m[1])) + m[2]);
  };
  var fix = function (n) {
    if (n.nodeType !== 1) return;
    if (n.tagName === 'IMG') fixImg(n); else if (n.tagName === 'A') fixA(n);
    if (n.querySelectorAll) { n.querySelectorAll('img').forEach(fixImg); n.querySelectorAll('a[href]').forEach(fixA); }
  };
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') { fix(m.target); return; }
      m.addedNodes.forEach(fix);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'src'] });
  fix(document.body);

  /* (27 Dec, Octo, AS-243) the page without the scene (ax-static.js): asked for by the scene itself (Reduce Motion, no WebGL, too slow, context
     lost), or from here: data-saver or a 2G connection at once, any other connection when the scene is not running 15 s after the page */
  window.__axGoStatic = function (why, at) {
    if (window.__axStaticOn) return; window.__axStaticOn = why || 'fallback'; window.__axStaticAsk = [why, at];
    if (window.__axStaticPage) { window.__axStaticPage(why, at); return; }
    var s = document.createElement('script'); s.src = base + 'ax-static.js'; document.body.appendChild(s);
  };
  var N0 = navigator.connection || {}, low = N0.saveData || /(^|-)2g$/.test(N0.effectiveType || '');
  if (low) window.__axGoStatic('slow connection');
  else setTimeout(function () { if (!window.axHero && !document.querySelector('[data-ax-mode="static"]')) window.__axGoStatic('slow loading'); }, 15000);

  function load() {
    if (low) { try { window.__axLoaded && window.__axLoaded(); } catch (e) {} return; }
    [['eexp.js', 0], ['msea.js', 1], ['lm.js', 1], ['ins.js', 1], ['ocean.js', 1], ['astraeus-hero.js', 1]].forEach(function (x) {
      var s = document.createElement('script'); s.src = base + x[0]; if (x[1]) s.type = 'module'; s.async = false;
      document.body.appendChild(s);
    });
  }
  if (low) load(); else f0.call(window, base + 'octo-fragments.json').then(function (r) { return r.json(); }).then(function (fr) {
    Object.keys(fr).forEach(function (k) {
      var el = document.querySelector('[data-ax="' + k + '"]');
      if (el && !el.children.length) el.innerHTML = fr[k];
    });
  }).catch(function (e) { console.warn('Astraeus boot: fragments not loaded', e); }).then(load);
  /* (27 Dec, Octo, AS-245) the files every subpage needs are fetched once the homepage has been still for a while, and a subpage itself as
     soon as its link is pointed at or touched, so the first visit is as quick as the next ones. Not on data-saver or slow connections */
  var net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || ''), got = {};
  var warm = function (u) { if (slow || got[u]) return; got[u] = 1; try { f0.call(window, u, { priority: 'low', credentials: 'same-origin' }).then(function (r) { return r.text(); }).catch(function () {}); } catch (e) {} };
  var SUB = 'https://cdn.jsdelivr.net/gh/VeljkoNikolic/hero-animation-astraeus@5cf40963ddc21db55f7c70aef6ecb803363c9ec2/hero/';
  addEventListener('load', function () { setTimeout(function () { ['astraeus-hero.css', 'sp.css', 'sub.css', 'ax-sub.js'].forEach(function (f) { warm(SUB + f); }); }, 7000); });
  var hint = function (e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a && a.origin === location.origin && a.pathname !== location.pathname) warm(a.href.split('#')[0]); };
  document.addEventListener('pointerover', hint, { passive: true }); document.addEventListener('touchstart', hint, { passive: true });
})();
