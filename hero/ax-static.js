// Octo (27 Dec 2026, AS-243): the homepage without the 3D scene. For Reduce Motion, no WebGL, a phone too slow for the scene, a lost
// graphics context, data-saver and very slow connections. Same sections, copy and order as the animated page, with stills of its scenes.
// The copy of A to L is read from the page's own markup; Trust & Security, Insights and Contact live in the handoff's modules, so their
// copy is kept below (COPY; build it again if msea.js, ins.js or ocean.js change).
(function () {
  if (window.__axStaticPage) return;
  var me = document.currentScript, base = me.src.replace(/[^\/?#]*([?#].*)?$/, ''), COPY = {"m": {"t": "Protect Your Data &amp; Control How It’s Used", "s": "Choose how the platform is deployed, who can access firm data, and where your team reviews AI-assisted work.", "soc": ["SOC 2 Type II", "Security and data protection controls undergo independent examination."], "it": [["Managed Deployment", "Choose Astraeus-managed infrastructure or deployment within your firm’s private cloud."], ["Monitoring &amp; Support", "Continuous monitoring, auditable logs, version history, and configurable retention."], ["Human Oversight", "Set review points for supported workflows and keep a record of all activity and changes."], ["Encryption", "Protected firm data in transit and at rest."], ["Access &amp; Permissions", "Control who can access data and use AI features through role-based permissions and tenant isolation."], ["Data Privacy", "Your data stays private. We do not use it to train or update AI models."]]}, "n": {"t": "Insights", "s": "Ideas for a more capable wealth firm. Practical perspectives on firm data, AI adoption, and the work of delivering advice at scale.", "c": [{"h": "insights-astraeus-launches.html", "e": "Press", "t": "Astraeus Launches AI-Native Infrastructure for Wealth Management Firms", "x": "New platform to help advisory firms move beyond fragmented technology stacks and build intelligent, auditable,…", "m": "2 min read"}, {"h": "insights-open-architecture.html", "e": "Institutional Architecture", "t": "Open Architecture Was the First Principle. Open Weights Are the Second.", "x": "Open architecture reshaped wealth management by separating advice from captive product shelves. Now the same p…", "m": "3 min read"}, {"h": "insights-architecture-before-autonomy.html", "e": "Institutional Architecture", "t": "Architecture Before Autonomy: The Path To AI-Native Wealth", "x": "The transition from automation to agency in wealth management is not a feature rollout. It is a staged institu…", "m": "5 min read"}], "b": ["insights.html", "Explore insights"]}, "o": {"t": "What Could Your Firm Do With<br class=\"ax-o-br\"> More Capacity?", "s": "Bring us a workflow your team wants to improve. We’ll show how Astraeus connects the data, supports the work, and fits your operating model.", "b": ["contact.html", "See us in action"]}};
  var CSS = `
.axs-on .ax-root,.axs-on .pin-spacer,.axs-on .ax-m,.axs-on .ax-n,.axs-on .ax-o,.axs-on .ax-reveal,.axs-on #ax-loader{display:none!important}
html.axs-on,html.axs-on body{overflow:visible!important;overscroll-behavior:auto!important}
.axs{position:relative;z-index:1;background:#001334;color:#fff;font:400 17px/1.55 var(--ax-body)}
.axs *{box-sizing:border-box}.axs h1,.axs h2,.axs h3,.axs p,.axs ul{margin:0}
.axs-s{position:relative;overflow:hidden;padding:72px 20px;scroll-margin-top:var(--axsh,84px)}
.axs-in{position:relative;max-width:1240px;margin:0 auto}
.axs-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
.axs h1{font:700 clamp(33px,8.6vw,64px)/1.16 var(--ax-display)}
.axs h2{font:700 clamp(28px,7.2vw,50px)/1.18 var(--ax-display);text-wrap:balance}
.axs h3{font:700 21px/1.3 var(--ax-display)}
.axs-lead{margin-top:16px!important;max-width:680px;color:rgba(255,255,255,.88)}
.axs-gold{color:#EAB358}
.axs-c{text-align:center}.axs-c .axs-lead{margin-left:auto;margin-right:auto}
.axs-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:28px;padding:0 30px;border-radius:999px;background:#fff;color:#000!important;font:700 17px/1 var(--ax-body);text-decoration:none!important}
.axs-btn:focus-visible,.axs a:focus-visible{outline:2px solid #EAB358;outline-offset:4px}
.axs-a{min-height:100vh;min-height:100svh;display:flex;align-items:center;padding-top:calc(var(--axsh,84px) + 20px)}
.axs-a .axs-in{width:100%}@media (max-width:767px){.axs-a{align-items:flex-start;padding-top:calc(var(--axsh,84px) + 5vh)}}.axs-a .axs-lead{text-shadow:0 0 14px #001334,0 0 14px #001334}
.axs-e .axs-bg{opacity:.45}.axs-i .axs-bg{opacity:.42}
.axs-e .axs-bg,.axs-i .axs-bg,.axs-m .axs-bg,.axs-o .axs-bg{-webkit-mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent)}
.axs-o .axs-lead,.axs-i .axs-lead{text-shadow:0 0 12px #001334,0 0 12px #001334,0 0 4px #001334}
.axs-list{display:grid;gap:56px;margin-top:44px}
.axs-list p,.axs-card p,.axs-z p{margin-top:10px;color:rgba(255,255,255,.88)}
.axs-vis .ax-kc-b,.axs-vis .ax-kc-p,.axs-vis .ax-kc-f,.axs-vis .ax-kc-w,.axs-vis .ax-kc-ph{opacity:1!important;visibility:visible!important;transition:none!important;animation:none!important}
.axs-vis{position:relative;overflow:hidden;margin-top:0}.axs-vis>*{position:absolute!important;left:0;top:0;transform-origin:0 0}
.axs-e .axs-vis{border-radius:10px;margin-bottom:20px;max-width:620px}
.axs-h{background:#000}.axs-h h2,.axs-h p{color:#EAB358}.axs-h p{margin-top:16px;max-width:760px;margin-left:auto;margin-right:auto}
.axs-h .axs-bg{opacity:.6}
.axs-w{padding-top:56px;padding-bottom:56px}.axs-w h2{font-size:clamp(23px,5.8vw,38px)}
.axs-card{border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:24px 20px;background:rgba(255,255,255,.025)}
.axs-cards{display:grid;gap:20px;margin-top:36px}
.axs-n{display:block;margin-bottom:10px;color:#EAB358;font:300 30px/1 var(--ax-display)}
.axs-k .axs-card a span{padding:0}.axs-j img{mix-blend-mode:lighten;display:block;width:100%;height:auto;margin:0 auto 14px;max-width:440px}
.axs-k .axs-claim{color:#EAB358!important;font-weight:600}
.axs-k ul{margin-top:14px;padding-left:20px;color:rgba(255,255,255,.88)}.axs-k li{margin-top:6px}
.axs-k .axs-card a{color:#EAB358;margin:0;padding:0}.axs-k .axs-vis{margin-top:22px}
.axs-bld{display:block;width:100%;height:auto;margin:20px auto 0}
.axs-l .axs-bg{height:auto;bottom:auto;top:0}
.axs-z .axs-claim{color:#EAB358!important;font-weight:600}
.axs-m .axs-bg{opacity:.6}.axs-soc{display:flex;gap:18px;align-items:center;margin-top:32px}.axs-soc img{width:72px;height:auto;flex:none}
.axs-m h3{color:#EAB358;font-family:var(--ax-body)}
.axs-dots{display:grid;gap:26px;margin-top:36px}.axs-dots>div{position:relative;padding-left:32px}.axs-dots>div::before{content:"";position:absolute;left:0;top:7px;width:14px;height:14px;border-radius:50%;background:#EAB358}
.axs-dots p,.axs-soc p{margin-top:6px;color:rgba(255,255,255,.88)}
.axs-ins a.axs-card{display:flex;flex-direction:column;padding:0;overflow:hidden;color:#fff!important;text-decoration:none!important;background:#0a2149}
.axs-ins a.axs-card:hover{border-color:#EAB358}
.axs-ins a.axs-card img{display:block;width:100%;aspect-ratio:40/27;object-fit:cover}.axs-ins a.axs-card>div{display:flex;flex-direction:column;flex:1;padding:22px 20px}
.axs-ins .axs-eb{color:#EAB358;font:700 13px/1.3 var(--ax-body);letter-spacing:.08em;text-transform:uppercase;margin-bottom:10px}
.axs-ins .axs-f{display:flex;justify-content:space-between;margin-top:auto;padding-top:18px;font-size:14px}.axs-ins .axs-f b{text-decoration:underline}
.axs-o{min-height:78vh;display:flex;align-items:center}.axs-o .axs-in{width:100%}
.axs-on .ax-header::before{opacity:1!important;visibility:visible!important}
.axs-on .ax-header{position:fixed!important}.axs-on .ax-header .ax-logo,.axs-on .ax-header .ax-menu-toggle{position:fixed!important}.axs-on .ax-logo svg{opacity:1!important}
.axs-on .ax-footer{position:relative;z-index:2}.axs-on .ax-footer::before{content:none!important}
@media (min-width:768px){.axs{font-size:18px}.axs-s{padding:112px 56px}
.axs-list{grid-template-columns:repeat(3,minmax(0,1fr));gap:40px;align-items:start}.axs-e .axs-vis{max-width:none}
.axs-j .axs-cards,.axs-l .axs-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.axs-l .axs-cards{grid-template-columns:repeat(3,minmax(0,1fr))}
.axs-ins .axs-cards{grid-template-columns:repeat(3,minmax(0,1fr))}
.axs-k .axs-card{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:48px;align-items:center;padding:48px}.axs-k .axs-vis{margin-top:0}
.axs-dots{grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 48px}.axs-m .axs-lead{max-width:760px}}
@media (min-width:768px) and (max-width:1023px){.axs-list,.axs-ins .axs-cards,.axs-l .axs-cards{grid-template-columns:1fr;gap:32px}.axs-k .axs-card{display:block;padding:32px}.axs-k .axs-vis{margin-top:24px}.axs-dots{grid-template-columns:1fr 1fr}}`;

  function $(s, r) { return (r || document).querySelector(s); }
  function all(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function H(s, r) { var e = $(s, r); return e ? e.innerHTML.replace(/<br[^>]*>/gi, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : ''; }
  function bg(n, eager) { return '<picture><source media="(min-width:768px)" srcset="' + base + 'still/' + n + '-d.webp"><img class="axs-bg" src="' + base + 'still/' + n + '-m.webp" alt="" decoding="async"' + (eager ? '' : ' loading="lazy"') + '></picture>'; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function sec(id, cls, inner, back) { return '<section class="axs-s ' + cls + '" id="axs-' + id + '">' + (back || '') + '<div class="axs-in">' + inner + '</div></section>'; }

  function build() {
    var e = all('[data-ax="copy-block"]'), h = $('[data-ax="problem"]'), s = [];
    s.push(sec('A', 'axs-a axs-c', '<h1>' + H('[data-ax="hero-statement"]') + '</h1><p class="axs-lead">' + H('[data-ax="hero-sub"]') + '</p><a class="axs-btn" href="#axs-J" data-axs-go="J">Explore the foundation</a>', bg('A', 1)));
    s.push(sec('E', 'axs-e', '<h2>' + H('[data-ax="copy-title"]') + '</h2><div class="axs-list">' + e.map(function (b, i) { return '<div><div class="axs-vis" data-axs-pj="' + i + '"></div><h3>' + H('h3', b) + '</h3><p>' + H('p', b) + '</p></div>'; }).join('') + '</div>', bg('E')));
    if ($('[data-ax="what-we-do"]')) s.push(sec('G', 'axs-w axs-c', '<h2>' + H('[data-ax="what-we-do"]') + '</h2>'));
    if (h) s.push(sec('H', 'axs-h axs-c', '<h2>' + H('h2', h) + '</h2>' + all('p', h).map(function (p) { return '<p>' + p.innerHTML + '</p>'; }).join(''), bg('H')));
    s.push(sec('I', 'axs-i axs-c', '<h2>' + H('[data-ax="solution"] h2') + '</h2><p class="axs-lead">' + H('[data-ax="solution"] p') + '</p>', bg('I')));
    s.push(sec('J', 'axs-j', '<div class="axs-cards">' + all('[data-ax-step]').map(function (b, i) { return '<div class="axs-card"><img src="' + base + 'still/J' + (i + 1) + '.webp" width="728" height="610" loading="lazy" alt=""><span class="axs-n">' + two(i + 1) + '</span><h3>' + H('h3', b) + '</h3><p>' + H('p', b) + '</p></div>'; }).join('') + '</div>'));
    var ks = all('[data-ax-k]').sort(function (a, b) { return a.getAttribute('data-ax-k') - b.getAttribute('data-ax-k'); });
    s.push(sec('K', 'axs-k', '<h2>' + H('[data-ax="k-title"] h2') + '</h2><p class="axs-lead">' + H('[data-ax="k-title"] p') + '</p><picture><source media="(min-width:768px)" srcset="' + base + 'still/K-w.webp"><img class="axs-bld" src="' + base + 'still/K-s.webp" alt="" loading="lazy"></picture><div class="axs-cards">' +
      ks.map(function (c, i) { return '<div class="axs-card" id="axs-K' + (i + 1) + '"><div><span class="axs-n">' + two(i + 1) + '</span><h3>' + H('h3', c) + '</h3>' +
        [].slice.call(c.children).filter(function (n) { return n.tagName !== 'H3' && n.tagName !== 'NAV'; }).map(function (n) { var x = n.cloneNode(true); x.removeAttribute('style'); x.className = /k-claim/.test(n.className) ? 'axs-claim' : ''; all('[style]', x).forEach(function (y) { y.removeAttribute('style'); }); all('a', x).forEach(function (y) { y.className = ''; y.removeAttribute('tabindex'); }); return x.outerHTML; }).join('') +
        '</div><div class="axs-vis" data-axs-k="' + c.getAttribute('data-ax-k') + '"></div></div>'; }).join('') + '</div>'));
    s.push(sec('L', 'axs-l', '<h2>' + H('[data-ax="l-title"] h2') + '</h2><p class="axs-lead">' + H('[data-ax="l-title"] p') + '</p><picture><source media="(min-width:768px)" srcset="' + base + 'still/L-w.webp"><img class="axs-bld" src="' + base + 'still/L-s.webp" alt="" loading="lazy"></picture><div class="axs-cards">' +
      ['2', '0', '1'].map(function (z) { var b = $('[data-ax-l="' + z + '"]'); return b ? '<div class="axs-z axs-card"><h3>' + H('h3', b) + '</h3><p class="axs-claim">' + H('.ax-l-line', b) + '</p><p>' + H('.ax-l-body', b) + '</p></div>' : ''; }).join('') + '</div>'));
    var m = COPY.m, n = COPY.n, o = COPY.o;
    s.push(sec('M', 'axs-m', '<h2>' + m.t + '</h2><p class="axs-lead">' + m.s + '</p><div class="axs-soc"><img src="' + base + 'soc-badge.webp" alt="AICPA SOC" width="240" height="252"><div><h3>' + m.soc[0] + '</h3><p>' + m.soc[1] + '</p></div></div><div class="axs-dots">' + m.it.map(function (i) { return '<div><h3>' + i[0] + '</h3><p>' + i[1] + '</p></div>'; }).join('') + '</div>', bg('M')));
    s.push(sec('N', 'axs-ins axs-c', '<h2>' + n.t + '</h2><p class="axs-lead">' + n.s + '</p><div class="axs-cards" style="text-align:left">' + n.c.map(function (c, i) { return '<a class="axs-card" href="' + c.h + '"><img src="' + base + 'ins-kf' + (i + 1) + '.webp" alt="" loading="lazy"><div><span class="axs-eb">' + c.e + '</span><h3>' + c.t + '</h3><p>' + c.x + '</p><span class="axs-f"><span>' + c.m + '</span><b>Read more</b></span></div></a>'; }).join('') + '</div><a class="axs-btn" href="' + n.b[0] + '">' + n.b[1] + '</a>'));
    s.push(sec('O', 'axs-o axs-c', '<h2>' + o.t.replace(/<br[^>]*>/g, ' ') + '</h2><p class="axs-lead">' + o.s + '</p><a class="axs-btn" href="' + o.b[0] + '">' + o.b[1] + '</a>', bg('O')));
    return s.join('');
  }

  var main = null;
  /* the product screens are the page's own, moved here at the width there is; a page that never loaded them (very slow connection) goes without */
  function visuals() {
    all('.axs-vis', main).forEach(function (v) {
      var i = v.getAttribute('data-axs-pj'), k = v.getAttribute('data-axs-k'), c = v.firstElementChild;
      if (!c) { var src = i != null ? all('[data-ax="pj-i"] .ax-pj-s')[i] : $('[data-ax-k-shot="' + k + '"]'); c = src && src.firstElementChild; if (!c) { v.style.display = 'none'; return; }
        if (i == null) { var kc = c.matches('.ax-kc') ? c : c.querySelector('.ax-kc'); if (kc && kc._orig) { kc.setAttribute('style', kc._orig.kc); var kb = kc.querySelector('.ax-kc-b'), ff = all('.ax-kc-f', kc); if (kb) kb.setAttribute('style', kc._orig.big); ff.forEach(function (f, q) { f.setAttribute('style', kc._orig.fs[q]); }); if (kc._orig.bl != null) kc.setAttribute('data-kbleed', kc._orig.bl); } }
        else { var pi = src.closest('[data-ax="pj-i"]'); c.removeAttribute('style'); c.style.width = pi.getAttribute('data-w') + 'px'; c.style.height = pi.getAttribute('data-h') + 'px'; }
        v.appendChild(c); v.style.setProperty('--axkr', '14px'); }
      v.style.display = ''; var hasStyle = c.getAttribute('data-axs-w'); if (!hasStyle) { c.style.transform = 'none'; c.setAttribute('data-axs-w', c.offsetWidth + 'x' + c.offsetHeight + 'x' + (+c.getAttribute('data-kbleed') || 0)); }
      var d = c.getAttribute('data-axs-w').split('x'), w = +d[0], h = +d[1], W = v.clientWidth; if (!w || !W) return; var s = W / (w + 2 * d[2]);
      c.style.transform = 'translateX(' + (d[2] * s).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')'; v.style.height = Math.ceil(h * s) + 'px';
      if (k === '0' && window.__axFoundText) try { window.__axFoundText(v, s, 11); } catch (e) {}
    });
  }
  function head() { var l = $('.ax-logo'), hd = $('.ax-header'); if (!l || !hd) return; var r = l.getBoundingClientRect(), h = Math.round(Math.max(64, r.top * 2 + r.height)); hd.style.setProperty('--axhb', h + 'px'); document.documentElement.style.setProperty('--axsh', h + 'px'); }
  function go(id) { var t = document.getElementById(id === 'P' ? '' : 'axs-' + ({ F: 'G', B: 'A', C: 'A', D: 'A', end: 'O' }[id] || id)) || (id === 'P' ? $('[data-ax="footer"]') : null); if (t) window.scrollTo(0, id === 'A' ? 0 : t.getBoundingClientRect().top + window.pageYOffset - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--axsh')) || 84) + 1); }

  window.__axStaticPage = function (reason, at) {
    if (main) return; var de = document.documentElement, f = $('[data-ax="footer"]'), st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    main = document.createElement('main'); main.className = 'axs'; main.innerHTML = build();
    de.classList.add('axs-on', 'ax-static-page'); de.classList.remove('ax-loading'); de.style.overflow = ''; document.body.style.overflow = '';
    f && f.parentNode ? f.parentNode.insertBefore(main, f) : document.body.appendChild(main);
    visuals(); head(); setTimeout(head, 400); setTimeout(visuals, 1200); addEventListener('resize', function () { visuals(); head(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { visuals(); head(); });
    main.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-axs-go]'); if (a) { e.preventDefault(); go(a.getAttribute('data-axs-go')); } });
    /* the header, the menu and the footer keep calling axHero: here they go to the same section of this page */
    window.axHero = { goTo: go, goK: function (i) { go('K' + Math.max(1, Math.min(6, i | 0 || 1))); }, where: function () { return {}; }, static: true };
    if (at && at !== 'A') go(at);
    document.documentElement.setAttribute('data-axs', reason || '');
  };
  if (window.__axStaticAsk) window.__axStaticPage(window.__axStaticAsk[0], window.__axStaticAsk[1]);
})();
