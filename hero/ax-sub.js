// (10 Dec, Krispin) Subpages: the homepage header, menu and footer, with no hero scene. Reuses the homepage's static layout
// (astraeus-hero.js staticLayout and placeHeader, static branch): the logo docked at the header size, the nav bar centred on it,
// the menu button on mobile. Values from config.json: wmHdrX 0.035, wmHdrY 0.044, wmHdrH 0.0416, heroHdrPx 120.
// (11 Dec, Krispin) desktop: the logo a fixed 35 px tall on every screen (wmHdrPx, Sara's Figma nav frame), centred on the header
// line (heroHdrPx / 2, 60 px) as on the homepage; the nav is centred on the logo. Mobile unchanged.
(() => {
const C = { wmHdrX: 0.035, wmHdrY: 0.044, wmHdrH: 0.0416, wmHdrPx: 35, heroHdrPx: 120 };
const q = s => document.querySelector(s);
const el = { logo: q('[data-ax="logo"]'), nav: q('[data-ax="nav"]'), toggle: q('[data-ax="menu-toggle"]'), close: q('[data-ax="menu-close"]'), menu: q('[data-ax="menu"]') };
const logoSvg = el.logo && el.logo.querySelector('svg'), vb = logoSvg ? logoSvg.viewBox.baseVal : { width: 1226, height: 234 };
const WM_W = vb.width, WM_H = vb.height, menu = { open: false, lastFocus: null };
document.documentElement.classList.add('ax-static-page', 'ax-sub');

function fitOnce(e, name, cap, avail){ if (!e) return;
  e.style.setProperty(name, cap); const h = e.offsetHeight;
  let k = Math.max(0.15, Math.min(cap, cap * avail / Math.max(1, h))); e.style.setProperty(name, k.toFixed(4));
  const h2 = e.offsetHeight; if (h2 > avail + 0.5){ k = Math.max(0.15, k * avail / Math.max(1, h2)); e.style.setProperty(name, k.toFixed(4)); } }
let navW1 = 0; function navBase(){ if (!navW1 && el.nav){ const ns = el.nav.style, o = ns.getPropertyValue('--nk'); ns.setProperty('--nk', '1'); navW1 = el.nav.scrollWidth; ns.setProperty('--nk', o || '1'); if (document.fonts && document.fonts.status !== 'loaded'){ const w = navW1; navW1 = 0; return w; } } return navW1; }

function placeHeader(){
  const W = innerWidth, H = innerHeight, mobile = W <= 767, side = C.wmHdrX * W;
  const lr = { h: mobile ? C.wmHdrH * H : C.wmHdrPx }; lr.w = lr.h * WM_W / WM_H; lr.x = Math.max(16, C.wmHdrX * W); lr.y = mobile ? C.wmHdrY * H : C.heroHdrPx / 2 - lr.h / 2; const cy = lr.y + lr.h / 2;
  if (el.logo){ const s = el.logo.style; s.left = lr.x + 'px'; s.top = lr.y + 'px'; s.width = lr.w + 'px'; s.height = lr.h + 'px'; }
  for (const b of [el.toggle, el.close]){ if (!b) continue; b.style.top = (cy - 22) + 'px'; b.style.right = (side - 10) + 'px'; }
  if (el.toggle){ el.toggle.style.opacity = 1; el.toggle.style.visibility = 'visible'; }
  if (el.nav && !mobile){ const ns = el.nav.style, nk0 = Math.min(1, W / 1440), nb = navBase(), nav0 = Math.max(0, W - 2 * side - lr.w - 40), nk = nb > 0 ? Math.min(nk0, nav0 / nb) : nk0;
    ns.setProperty('--nk', nk.toFixed(4)); ns.top = cy + 'px'; ns.right = side + 'px'; ns.opacity = 1; ns.visibility = 'visible'; }
  if (el.menu){ const lg = el.menu.querySelector('.ax-menu-logo'), nav = el.menu.querySelector('nav');
    if (lg){ lg.style.left = side + 'px'; lg.style.top = lr.y + 'px'; lg.style.height = lr.h + 'px'; lg.style.width = lr.w + 'px'; }
    if (nav){ nav.style.left = side + 'px'; nav.style.right = side + 'px'; nav.style.top = (C.heroHdrPx + 0.04 * H) + 'px'; }
    const cta = el.menu.querySelector('.ax-menu-cta'); if (cta){ cta.style.left = side + 'px'; if (cta.offsetHeight) el.menu.style.setProperty('--mcta', cta.offsetHeight + 'px'); } }
}
function stepFits(){ const nav = el.menu && el.menu.querySelector('nav'); if (nav && menu.open) fitOnce(nav, '--mf', 1, innerHeight - (C.heroHdrPx + 0.04 * innerHeight) - 32); }

// nav bar dropdowns: open on hover and on click, close on mouse-out, a click outside or Escape (as on the homepage)
function navClose(except){ if (!el.nav) return; el.nav.querySelectorAll('.ax-nav-dd.is-open').forEach(d => { if (d === except) return; d.classList.remove('is-open'); const b = d.querySelector('.ax-nav-b'); if (b) b.setAttribute('aria-expanded', 'false'); }); }
function navOpen(d){ navClose(d); d.classList.add('is-open'); const b = d.querySelector('.ax-nav-b'); if (b) b.setAttribute('aria-expanded', 'true'); }
if (el.nav){
  el.nav.querySelectorAll('.ax-nav-dd').forEach(d => { let t = 0; const b = d.querySelector('.ax-nav-b');
    d.addEventListener('mouseenter', () => { clearTimeout(t); navOpen(d); }); d.addEventListener('mouseleave', () => { t = setTimeout(() => { d.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); }, 150); });
    b.addEventListener('click', e => { e.preventDefault(); if (d.classList.contains('is-open')) navClose(); else navOpen(d); }); });
  addEventListener('click', e => { if (!el.nav.contains(e.target)) navClose(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && el.nav.querySelector('.ax-nav-dd.is-open')){ const o = el.nav.querySelector('.ax-nav-dd.is-open .ax-nav-b'); navClose(); if (o) o.focus(); } });
}
// pages not built yet: # placeholders (data-ax-ph) do nothing; every other link navigates
document.querySelectorAll('a[data-ax-ph]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

// mobile menu (as on the homepage): groups open as an accordion, one at a time; Escape and Tab stay in the menu
function menuDD(open){ if (!el.menu) return; el.menu.querySelectorAll('.ax-menu-dd').forEach(d => { const on = d === open, b = d.querySelector('.ax-menu-b'), p = d.querySelector('.ax-menu-p');
  d.classList.toggle('is-open', on); if (b) b.setAttribute('aria-expanded', String(on)); if (p) p.hidden = !on; }); stepFits(); }
function setMenu(open){
  if (!el.menu || menu.open === open) return;
  menu.open = open; el.toggle && el.toggle.setAttribute('aria-expanded', String(open));
  if (open){ menu.lastFocus = document.activeElement; document.documentElement.style.overflow = 'hidden'; document.body.style.overflow = 'hidden';
    menuDD(null); el.menu.hidden = false; placeHeader(); stepFits(); void el.menu.offsetWidth; el.menu.classList.add('is-open');
    setTimeout(() => { const a = el.menu.querySelector('.ax-menu-list a, .ax-menu-b'); a && a.focus(); }, 30); }
  else { el.menu.classList.remove('is-open'); document.documentElement.style.overflow = ''; document.body.style.overflow = '';
    setTimeout(() => { if (!menu.open) el.menu.hidden = true; }, 260);
    (menu.lastFocus && menu.lastFocus.focus ? menu.lastFocus : el.toggle).focus(); }
}
if (el.menu && logoSvg){ const c = logoSvg.cloneNode(true); c.removeAttribute('class'); c.setAttribute('class', 'ax-menu-logo'); el.menu.insertBefore(c, el.menu.firstChild); }
if (el.toggle) el.toggle.addEventListener('click', () => setMenu(true));
if (el.close) el.close.addEventListener('click', () => setMenu(false));
if (el.menu){
  el.menu.addEventListener('click', e => { const tg = e.target; if (tg === el.menu || tg.tagName === 'NAV' || (tg.classList && tg.classList.contains('ax-menu-list'))) setMenu(false); });
  el.menu.querySelectorAll('.ax-menu-dd').forEach(d => { const b = d.querySelector('.ax-menu-b');
    b.addEventListener('click', e => { e.preventDefault(); menuDD(d.classList.contains('is-open') ? null : d); }); });
  el.menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { if (!a.hasAttribute('data-ax-ph') && (a.getAttribute('href') || '').charAt(0) === '#') setMenu(false); }));
}
addEventListener('keydown', e => {
  if (!menu.open) return;
  if (e.key === 'Escape'){ e.preventDefault(); setMenu(false); return; }
  if (e.key === 'Tab'){ const f = [...el.menu.querySelectorAll('a, .ax-menu-b')].filter(n => n.offsetParent); if (el.close) f.push(el.close);
    const i = f.indexOf(document.activeElement); e.preventDefault();
    f[e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length].focus(); }
});
addEventListener('resize', () => { placeHeader(); stepFits(); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { navW1 = 0; placeHeader(); });
placeHeader();

// ---------- Deployment: the process bar slides to the hovered step, back to 01 on leaving (Sara's file) ----------
document.querySelectorAll('[data-flowsteps]').forEach(ol => { const bar = ol.parentNode.querySelector('[data-flowbar]'); if (!bar) return;
  [...ol.children].forEach((li, i) => li.addEventListener('mouseenter', () => bar.style.setProperty('--step', i)));
  ol.addEventListener('mouseleave', () => bar.style.setProperty('--step', 0)); });

// ---------- Careers forms: the browser's own required-field checks run on Submit; nothing is sent (no form endpoint yet) ----------
document.querySelectorAll('form[data-form]').forEach(f => f.addEventListener('submit', e => e.preventDefault()));

// ---------- Legal: Privacy Policy and Terms of Service tabs (Sara's file); legal.html#terms opens Terms; arrow keys move between tabs;
// the contents list marks the section in view ----------
{ const tabs = [...document.querySelectorAll('.ltab[data-tab]')];
  if (tabs.length){
    const show = (k, focus) => { tabs.forEach(t => { const on = t.dataset.tab === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      document.querySelectorAll('[data-legal]').forEach(n => { n.hidden = n.dataset.legal !== k; }); spy(); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => { show(t.dataset.tab); history.replaceState(null, '', t.dataset.tab === 'terms' ? '#terms' : location.pathname + location.search); });
      t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; show(n.dataset.tab, true); } }); });
    function spy(){ const doc = document.querySelector('.doc[data-legal]:not([hidden])'); if (!doc) return; const links = [...doc.querySelectorAll('.a-toc a[href^="#"]')];
      let cur = links[0]; for (const a of links){ const h = document.getElementById(a.getAttribute('href').slice(1)); if (h && h.getBoundingClientRect().top < innerHeight * 0.3) cur = a; }
      links.forEach(a => a.classList.toggle('is-on', a === cur)); }
    addEventListener('scroll', spy, { passive: true });
    const h = location.hash.slice(1), tdoc = document.querySelector('.doc[data-legal="terms"]');
    show(h === 'terms' || (h && tdoc && tdoc.querySelector('[id="' + h + '"]')) ? 'terms' : 'privacy');
    if (h && h !== 'terms'){ const n = document.getElementById(h); if (n) setTimeout(() => n.scrollIntoView(), 50); } } }

// ---------- Architecture: Sara's diagram options (DiagramA to F), ?diagram=A..F in place of the page's own flow ----------
const dg = (new URLSearchParams(location.search).get('diagram') || '').toUpperCase(), box = dg && q('.adg[data-dg="' + dg + '"]'), slot = q('[data-dg-slot]');
if (box && slot){ slot.hidden = true; box.classList.add('is-on'); }
// hover states for A, B and C, as Sara's renderVals (D, E and F are CSS only)
const TR = (on, ...props) => props.map(p => p + ' ' + (on ? '.45s' : '.35s') + ' cubic-bezier(.45,0,.2,1)').join(', ');   // (10 Dec, Krispin) homepage hover timing
const VALS = {
  A: h => { const v = {}; for (let i = 0; i < 5; i++){ const on = h === i;
    v['b' + i] = { display: 'grid', gridTemplateColumns: '72px minmax(0,1fr) minmax(0,1fr) 40px', alignItems: 'center', gap: '24px', minHeight: '96px', padding: '0 32px', boxSizing: 'border-box', textDecoration: 'none', background: on ? '#001334' : (i === 4 ? '#001334' : '#fff'), color: on || i === 4 ? '#fff' : '#001334', border: '1px solid ' + (on ? '#001334' : (i === 4 ? '#001334' : '#DDD8CF')), transition: TR(on, 'background', 'color', 'border-color') };
    v['n' + i] = { fontFamily: "'Space Grotesk',sans-serif", fontSize: '15px', fontWeight: 600, color: on || i === 4 ? '#EAB358' : '#147A82', transition: TR(on, 'color') };
    v['s' + i] = { fontSize: '15px', color: on || i === 4 ? 'rgba(255,255,255,.72)' : '#66625C', transition: TR(on, 'color') };
    v['a' + i] = { display: 'flex', justifyContent: 'flex-end', color: on ? '#EAB358' : (i === 4 ? 'rgba(255,255,255,.6)' : '#948E83'), transform: on ? 'translateX(4px)' : 'none', transition: TR(on, 'transform', 'color') }; }
    return v; },
  B: h => { const v = {}; for (let i = 0; i < 5; i++){ const on = h === i, past = h >= 0 && i <= h;
    v['n' + i] = { fontFamily: "'Space Grotesk',sans-serif", fontSize: '15px', fontWeight: 600, color: past ? '#EAB358' : 'rgba(255,255,255,.55)', transition: TR(on, 'color') };
    v['d' + i] = { width: on ? '22px' : '14px', height: on ? '22px' : '14px', margin: on ? '-4px 0' : '0', borderRadius: '50%', boxSizing: 'border-box', background: past ? '#EAB358' : '#001334', border: '2px solid ' + (past ? '#EAB358' : 'rgba(255,255,255,.55)'), boxShadow: on ? '0 0 0 8px rgba(234,179,88,.16)' : 'none', transition: TR(on, 'all') };
    v['t' + i] = { fontFamily: "'Space Grotesk',sans-serif", fontSize: '20px', fontWeight: 700, lineHeight: 1.3, color: '#fff', maxWidth: '200px' };
    v['s' + i] = { fontFamily: "'Space Grotesk',sans-serif", fontSize: '14px', fontWeight: 600, color: '#EAB358', opacity: on ? 1 : 0, transform: on ? 'translateY(0)' : 'translateY(-6px)', transition: TR(on, 'opacity', 'transform') }; }
    v.fill = { position: 'absolute', top: '44px', left: '10%', height: '2px', background: '#EAB358', width: h < 0 ? '0%' : (h * 20) + '%', transition: TR(h >= 0, 'width') };
    return v; },
  C: h => { const v = {}; for (let i = 0; i < 5; i++){ const on = h === i;
    v['c' + i] = { height: '220px', boxSizing: 'border-box', padding: '24px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textDecoration: 'none', background: on ? '#001334' : '#fff', color: on ? '#fff' : '#001334', border: '1px solid ' + (on ? '#001334' : '#DDD8CF'), borderTop: '3px solid ' + (on ? '#EAB358' : '#DDD8CF'), transform: on ? 'translateY(-6px)' : 'none', boxShadow: on ? '0 16px 32px -16px rgba(0,19,52,.45)' : 'none', transition: TR(on, 'all') };
    v['n' + i] = { fontFamily: "'Space Grotesk',sans-serif", fontSize: '14px', fontWeight: 600, color: on ? '#EAB358' : '#147A82', transition: TR(on, 'color') };
    v['i' + i] = { width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? '#EAB358' : 'transparent', color: on ? '#001334' : '#66625C', border: '1px solid ' + (on ? '#EAB358' : '#C8C2B7'), transition: TR(on, 'all') }; }
    return v; }
};
document.querySelectorAll('.adg').forEach(sec => { const f = VALS[sec.getAttribute('data-dg')]; if (!f) return;
  const render = h => { const v = f(h); sec.querySelectorAll('[data-s]').forEach(n => { const s = v[n.getAttribute('data-s')]; if (s){ n.removeAttribute('style'); Object.assign(n.style, s); } }); };
  sec.querySelectorAll('[data-e]').forEach(a => a.addEventListener('mouseenter', () => render(+a.getAttribute('data-e'))));
  const lv = sec.querySelector('[data-leave]'); if (lv) lv.addEventListener('mouseleave', () => render(-1));
  render(-1); });
})();
