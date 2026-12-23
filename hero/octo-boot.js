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

  function load() {
    [['eexp.js', 0], ['msea.js', 1], ['lm.js', 1], ['ins.js', 1], ['ocean.js', 1], ['astraeus-hero.js', 1]].forEach(function (x) {
      var s = document.createElement('script'); s.src = base + x[0]; if (x[1]) s.type = 'module'; s.async = false;
      document.body.appendChild(s);
    });
  }
  f0.call(window, base + 'octo-fragments.json').then(function (r) { return r.json(); }).then(function (fr) {
    Object.keys(fr).forEach(function (k) {
      var el = document.querySelector('[data-ax="' + k + '"]');
      if (el && !el.children.length) el.innerHTML = fr[k];
    });
  }).catch(function (e) { console.warn('Astraeus boot: fragments not loaded', e); }).then(load);
})();
