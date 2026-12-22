// (26 Nov) Insights (N): the section after Trust & Security. Step 1, structure only (Krispin): title and subline, three V5 cards
// (locked 26 Nov, Insights card exploration round 4) and the Explore insights button, as HTML over the particle layers.
// The engine passes progress through window.__axNHook.step({ p }): 0 at the end of Trust & Security, 1 at the end of this section.
// The transition, the background and the card entrance are later steps; until then the layer fades in over the middle of N.
const ART = [   // placeholder: the live Insights articles (excerpts as truncated on the live site), one keyframe capture as the image
  ['Press', 'Astraeus Launches AI-Native Infrastructure for Wealth Management Firms', 'New platform to help advisory firms move beyond fragmented technology stacks and build intelligent, auditable,…', '2 min read', 'insights-astraeus-launches.html'],
  ['Institutional Architecture', 'Open Architecture Was the First Principle. Open Weights Are the Second.', 'Open architecture reshaped wealth management by separating advice from captive product shelves. Now the same p…', '3 min read', 'insights-open-architecture.html'],
  ['Institutional Architecture', 'Architecture Before Autonomy: The Path To AI-Native Wealth', 'The transition from automation to agency in wealth management is not a feature rollout. It is a staged institu…', '5 min read', 'insights-architecture-before-autonomy.html']
];
// (26 Nov) settings from config.json (Sandbox panel: the live config of the host page). Groups trustSecurity and insights
const CFG = await (async () => { try { const h = parent !== window && parent.axSandbox && parent.axSandbox.config; if (h) return h; } catch (e) {}
  try { const r = await fetch('config.json', { cache: 'no-store' }); return r.ok ? await r.json() : {}; } catch (e) { return {}; } })();
const NC = Object.assign({ nCardIn: 0.78, nCardOut: 0.72, nCardDur: 1.0, nCardBack: 0.35, nCardGap: 0.12, nHoverScale: 1.05, nHoverDim: 0.55 }, CFG.insights || {});
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const css = `
.ax-n{position:fixed;inset:0;z-index:11;pointer-events:none;visibility:hidden;opacity:0;color:var(--ax-white);overflow:hidden}
.ax-n-h{position:absolute;left:0;right:0;text-align:center}
.ax-n-h h2{margin:0;font:700 var(--fh,64px)/var(--hl,1.05) var(--ax-display);letter-spacing:0}
.ax-n-h p{margin:var(--pg,.55em) auto 0;max-width:var(--pw,min(92vw,36em));text-wrap:balance;font:400 var(--fs,28px)/var(--pl,1.3) var(--ax-body)}
.ax-n-trio.is-dfit .ax-n-img{aspect-ratio:auto;height:var(--dih,auto)}   /* (9 Dec, Krispin) desktop: the image gives height so the cards sit above the button */   /* (4 Dec, Krispin 13:32, option a) two even lines, as M's subtitle */
.ax-n-trio{position:absolute;left:50%;transform:translateX(-50%);width:var(--tw,1080px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;font-size:var(--u,16px)}
.ax-n-card{position:relative;display:flex;flex-direction:column;color:var(--ax-white);text-decoration:none;background:#0a2149;border:1px solid rgba(243,241,236,.2);border-radius:8px;box-shadow:inset 0 1px 0 rgba(243,241,236,.06);will-change:transform;transition:background .35s,border-color .35s,transform .35s,opacity .35s,filter .35s}
.ax-n:not(.is-mob) .ax-n-card,.ax-n:not(.is-mob) .ax-n-card:hover,.ax-n:not(.is-mob) .ax-n-card:focus-visible{border-color:transparent}   /* (22 Dec, Octo, AS-233) desktop: the outline is .ax-n-ring, drawn at screen size on whole device pixels; the card's own 1 px border was scaled to 0.92 px and came out thin or thick from side to side */
.ax-n-ring{position:absolute;box-sizing:border-box;pointer-events:none;border:1px solid rgba(243,241,236,.2);transform-origin:0 0;will-change:transform;z-index:3}
.ax-n.is-mob .ax-n-ring{display:none}
.ax-n-card:hover>.ax-n-ring,.ax-n-card:focus-visible>.ax-n-ring{border-color:var(--ax-gold)}
.ax-n-trio>.ax-n-card{transform:translateY(3em) scale(.92);z-index:1;filter:brightness(.88)}   /* (26 Nov) Krispin: solid; darkened a little to sit behind */
.ax-n-trio>.ax-n-card:first-child{margin-right:-1.75em}.ax-n-trio>.ax-n-card:last-child{margin-left:-1.75em}
.ax-n-trio>.ax-n-card.c{transform:none;z-index:2;filter:none}
.ax-n-img{aspect-ratio:40/27;overflow:hidden;border-radius:7px 7px 0 0;background:#000b1f;border-bottom:1px solid rgba(243,241,236,.08)}
.ax-n-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}
.ax-n-b{display:flex;flex-direction:column;flex:1;padding:1.875em 1.75em}
@media (min-width:768px){.ax-n-b{padding:2.8125em 2em}}   /* (9 Dec, Krispin) narrower cards: side padding 2.625 to 2 em, more room for the text */   /* (3 Dec, Krispin) desktop: more padding, 30 / 28 to 45 / 42 at 16 px (x1.5, his 16 to 24 example) */
.ax-n-eb{font:700 .75em/1.2 var(--ax-body);letter-spacing:.06em;text-transform:uppercase;color:var(--ax-gold)}
.ax-n-t{font:700 1.3125em/1.18 var(--ax-display);margin:.67em 0 0}
.ax-n-x{font:500 .9375em/1.55 var(--ax-body);color:rgba(243,241,236,.72);margin:1.07em 0 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ax-n-f{display:flex;justify-content:space-between;align-items:center;gap:.75em;margin-top:auto;padding-top:2em}
.ax-n-m{font:500 .8125em var(--ax-body);color:rgba(243,241,236,.5)}
.ax-n-go{font:700 .9375em var(--ax-display);color:var(--ax-white);text-decoration:underline;text-decoration-color:rgba(243,241,236,.5);text-decoration-thickness:1px;text-underline-offset:.22em}
.ax-n-card:hover,.ax-n-card:focus-visible{background:#0d2650;border-color:var(--ax-gold)}   /* (2 Dec, QA 32 and 35) rest border 20% (was 8%); gold on focus; 8 px corners */
.ax-n-card:hover .ax-n-go{color:var(--ax-gold);text-decoration-color:var(--ax-gold)}
/* (26 Nov) hover expansion (Sara: BlueYard mechanic; 23 Nov: hover brings a card forward): the hovered card comes forward and in front,
   a side card rises to the centre's level, the other two dim */
.ax-n-trio>.ax-n-card:hover{z-index:3;filter:none}
.ax-n-trio>.ax-n-card.c:hover{transform:scale(var(--hs,1.05))}
.ax-n-trio>.ax-n-card:not(.c):hover{transform:translateY(0) scale(1)}
.ax-n-trio:has(>.ax-n-card:hover)>.ax-n-card:not(:hover){filter:brightness(var(--hd,.55))}   /* (2 Dec, QA 33) only while a card is hovered: the strips the scaled side cards leave inside the trio darkened all three */
.ax-n-trio>.ax-n-card:not(.c)::after{content:'';position:absolute;left:0;right:0;top:100%;height:0}
.ax-n-trio>.ax-n-card:not(.c):hover::after{height:2em}   /* (2 Dec, QA 34) a raised side card keeps the band it rose from (1.6 em): its bottom edge no longer leaves the pointer and drops back */   /* darken, not fade: the wall must not show through */
.ax-n-card:focus-visible{outline:none}
.ax-n-cta{position:absolute;left:50%;transform:translateX(-50%)}
.ax-n.ax-n-anim .ax-n-card{transition:none}
@media (prefers-reduced-motion:reduce){.ax-n-card,.ax-n-img img{transition:none}}
/* (8 Dec, Krispin) mobile: a classic carousel. The first card centred, the next one peeking from the right; a sideways swipe moves one card */
.ax-n.is-mob .ax-n-trio{left:0;display:flex;gap:var(--ng,12px);transform:translateX(var(--nx,0px));transition:transform .4s cubic-bezier(.2,.7,.2,1);touch-action:pan-y}
.ax-n.is-mob .ax-n-trio.is-drag{transition:none}
.ax-n.is-mob .ax-n-trio>.ax-n-card,.ax-n.is-mob .ax-n-trio>.ax-n-card:hover,.ax-n.is-mob .ax-n-trio>.ax-n-card.c:hover{flex:0 0 var(--nw,80vw);box-sizing:border-box;margin:0;transform:none;filter:none;z-index:1}
.ax-n-slot{flex:0 0 auto;display:flex;align-items:center;justify-content:center}
.ax-n-slot .ax-n-cta{position:static;transform:none}   /* (8 Dec, Krispin) mobile: Explore insights is the carousel's fourth item, centred on the cards' height */
.ax-n.is-mob .ax-n-card:hover,.ax-n.is-mob .ax-n-card:focus,.ax-n.is-mob .ax-n-card:focus-visible,.ax-n.is-mob .ax-n-card:active{background:#0a2149;border-color:rgba(243,241,236,.2);outline:none}
.ax-n.is-mob .ax-n-card:hover .ax-n-go,.ax-n.is-mob .ax-n-card:active .ax-n-go{color:var(--ax-white);text-decoration-color:rgba(243,241,236,.5)}
.ax-n.is-mob .ax-n-card,.ax-n.is-mob .ax-n-cta{-webkit-tap-highlight-color:transparent}   /* (8 Dec, Krispin) mobile: no selected state on the cards (no gold outline, no gold link) */
.ax-n.is-mob .ax-n-img{aspect-ratio:auto;height:var(--nih,auto)}
.ax-n.is-mob .ax-n-b{padding-top:var(--npv,1.875em);padding-bottom:var(--npv,1.875em)}
.ax-n.is-mob .ax-n-trio.is-x2 .ax-n-x{-webkit-line-clamp:2}
.ax-n.is-mob .ax-n-trio:has(>.ax-n-card:hover)>.ax-n-card:not(:hover){filter:none}
@media (prefers-reduced-motion:reduce){.ax-n.is-mob .ax-n-trio{transition:none}}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const el = document.createElement('section'); el.className = 'ax-n'; el.setAttribute('data-ax', 'n'); el.setAttribute('aria-label', 'Insights');
el.innerHTML = '<div class="ax-n-h"><h2>Insights</h2><p>Ideas for a more capable wealth firm. Practical perspectives on firm data, AI adoption, and the work of delivering advice at scale.</p></div>' +
  '<div class="ax-n-trio">' + ART.map(([c, t, x, r, u], i) => `<a class="ax-n-card${i === 1 ? ' c' : ''}" href="${u}" data-ax="n-card"><div class="ax-n-img"><img src="ins-kf${i + 1}.jpg" alt="" loading="lazy"></div>` +
    `<div class="ax-n-b"><span class="ax-n-eb">${esc(c)}</span><h3 class="ax-n-t">${esc(t)}</h3><p class="ax-n-x">${esc(x)}</p><div class="ax-n-f"><span class="ax-n-m">${esc(r)}</span><span class="ax-n-go">Read more</span></div></div></a>`).join('') + '</div>' +
  '<a class="ax-btn ax-n-cta" href="insights.html" data-ax="n-explore"><span class="ax-btn-l">Explore insights</span></a>';
document.body.appendChild(el); el.style.setProperty('--hs', NC.nHoverScale); el.style.setProperty('--hd', NC.nHoverDim);
el.querySelectorAll('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));   // placeholders until the article links exist
/* (11 Dec, Krispin; call with Sara 10 Dec) an article opened from these cards: the browser's Back returns to the Insights section (N),
   not the top of the page. The homepage's own entry in the history becomes home.html?go=N (the deep link the subpages use) */
el.querySelectorAll('[data-ax="n-card"]').forEach(a => a.addEventListener('click', () => { try { const p = new URLSearchParams(location.search); p.delete('gok'); p.set('go', 'N'); history.replaceState(history.state, '', location.pathname + '?' + p.toString()); } catch (e) {} }));
const head = el.querySelector('.ax-n-h'), trio = el.querySelector('.ax-n-trio'), cta = el.querySelector('.ax-n-cta'), nSlot = document.createElement('div'); nSlot.className = 'ax-n-slot';
/* (8 Dec, Krispin) mobile carousel swipe: sideways moves one card (the page's own vertical steps never see it); up and down go on as before */
{ const T = { x: 0, y: 0, ax: '', dx: 0, t: 0, moved: false };
  el.addEventListener('touchstart', e => { if (!nMob || !e.touches[0]) return; T.x = e.touches[0].clientX; T.y = e.touches[0].clientY; T.ax = ''; T.dx = 0; T.t = performance.now(); T.moved = false; }, { passive: true });
  el.addEventListener('touchmove', e => { if (!nMob || !e.touches[0]) return; const dx = e.touches[0].clientX - T.x, dy = e.touches[0].clientY - T.y;
    if (!T.ax){ if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; T.ax = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v'; if (T.ax === 'h') trio.classList.add('is-drag'); }
    if (T.ax !== 'h') return; e.stopPropagation(); if (e.cancelable) e.preventDefault(); T.moved = true;
    T.dx = (nI === 0 && dx > 0) || (nI === nLast() && dx < 0) ? dx * 0.3 : dx; nGo(nI, T.dx); }, { passive: false });
  const end = () => { if (T.ax !== 'h') return; trio.classList.remove('is-drag'); const v = T.dx / Math.max(1, performance.now() - T.t);
    nGo(Math.abs(T.dx) > nW * 0.2 || Math.abs(v) > 0.4 ? nI - Math.sign(T.dx) : nI); T.ax = ''; };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  trio.addEventListener('click', e => { if (T.moved){ e.preventDefault(); e.stopPropagation(); T.moved = false; } }, true); }
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// layout: the title sits where the Trust & Security title sits (same size and top); the trio below it, scaled with the same factor,
// so the whole section fits the screen; the button under the trio
let lastKey = '', nMob = false, nW = 0, nG = 12, nI = 0;
// (8 Dec) mobile carousel: card i centred
const nLast = () => 2;   // (9 Dec, Sara call item 10, Krispin) the button left the carousel: three cards on mobile too
function nGo(i, dx){ nI = Math.max(0, Math.min(nLast(), i)); const w = nMob && nI === 3 ? nSlot.offsetWidth : nW;   /* (8 Dec, Krispin) the button's slot is only as wide as the button: it sits a gap after the last card and peeks in from there */
  trio.style.setProperty('--nx', ((innerWidth - w) / 2 - nI * (nW + nG) + (dx || 0)).toFixed(1) + 'px'); }
function layout(){
  const mh = document.querySelector('.ax-m-h'); if (!mh) return;
  const fh = parseFloat(mh.style.getPropertyValue('--fh')) || 64, k = fh / 64, key = [innerWidth, innerHeight, fh, mh.style.top].join('|'); if (key === lastKey) return; lastKey = key;
  head.style.top = mh.style.top || '80px'; head.style.setProperty('--fh', fh + 'px'); head.style.setProperty('--fs', (mh.style.getPropertyValue('--fs') || (28 * k + 'px')));
  /* (9 Dec, Krispin: no Insights frame in Sara's Figma; fit it to the rest of the site) title and subtitle as M (Sara's Figma 1440 x 900):
     title Space Grotesk Bold 50 (line 64) at top 129, 24 to the subtitle (Public Sans 25, line 29) in a 947 box (Contact's; two lines); mobile at 0.55 of
     desktop, as the other sections: 27.5 / 14, 13 apart */
  { const s9 = Math.min(innerWidth / 1440, innerHeight / 900);
    const V = innerWidth <= 767 ? [['--fh', '27.5px'], ['--hl', 'normal'], ['--fs', '14px'], ['--pl', 'normal'], ['--pg', '13px']]
      : [['--fh', 50 * s9 + 'px'], ['--hl', '1.28'], ['--fs', 25 * s9 + 'px'], ['--pl', '1.16'], ['--pg', 24 * s9 + 'px'], ['--pw', 947 * s9 + 'px']];
    head.style.removeProperty('--pw'); for (const [a, b] of V) head.style.setProperty(a, b);
    if (innerWidth > 767) head.style.top = (129 * s9) + 'px'; }
  const hb = head.getBoundingClientRect().bottom, room = innerHeight - hb - 48 - 40 - 64;   // space for the trio: below the title, above the button and margins
  /* (30 Nov, mobile build) mobile: the centre card at a readable size (mob.u px type, card mob.card of the screen width), the side
     cards behind it running off the screen edges, as the desktop fan */
  const mob = innerWidth <= 767, MB = NC.nMob || {}, u0 = mob ? (MB.u ?? 14) : Math.max(11, Math.min(16, 13.2 * Math.min(innerWidth / 1440, innerHeight / 900))),   // (9 Dec) desktop card type as before (13.2 at 1440 x 900), now from the screen, not the title
    tw0 = mob ? innerWidth * (MB.card ?? 0.7) * 3 - 3.5 * u0 : Math.min((NC.nTrioW ?? 1053) * u0 / 16, innerWidth * (NC.nTrioVw ?? 0.9));   /* (3 Dec, Krispin; 2 Dec call) bigger, wider cards: 1080 to 1300, 86 to 90% of the screen */   /* (9 Dec, Krispin) desktop cards narrower: 1300 to 1170, then 10% more to 1053 */
  el.classList.toggle('is-mob', mob); nMob = mob;
  if (cta.parentNode === nSlot){ el.appendChild(cta); nSlot.remove(); }   /* (9 Dec, Sara call item 10, Krispin) mobile too: Explore insights below the cards, always in view */
  trio.style.fontSize = u0 + 'px'; trio.style.width = mob ? '' : tw0 + 'px'; trio.style.top = (hb + (mob ? (MB.gapTop ?? 32) : 48)) + 'px';   /* (8 Dec, Krispin) mobile: title to cards 48 to 32 */
  /* (8 Dec, Krispin) mobile carousel: card width from the screen width, so the peek (nMob.peek of the width) shows on every phone */
  if (mob){ nG = MB.gap ?? 12; nW = innerWidth - 2 * (innerWidth * (MB.peek ?? 0.10) + nG); trio.style.setProperty('--ng', nG + 'px'); trio.style.setProperty('--nw', nW + 'px'); }
  const th = trio.getBoundingClientRect().height + 3 * u0, f = mob && th > room ? Math.max(0.85, room / th) : 1;   // (9 Dec) desktop: the type keeps its size; the image gives height instead (below)   // shrink to fit short screens
  if (f < 1 && !mob){ trio.style.fontSize = (u0 * f) + 'px'; trio.style.width = (tw0 * f) + 'px'; }
  /* (8 Dec, Krispin) mobile: card and button always fit, with at least nMob.bottom (16) px under the button on every phone. The card keeps
     its width; in order: its image gets shorter (to nMob.imgMin), the gaps close (to 24), the type shrinks (to 85%), the image gives the rest */
  let gB = 40;
  /* (9 Dec, Sara call item 10, Krispin: apply all) mobile: the cards and the button below them fit with nMob.bottom (16) px under the button.
     In order, as far as each phone needs: 1. the image gets shorter (to nMob.imgMin); 2. the gaps close (title to cards 32 to 16, cards to
     button 24 to 16); 3. the card's padding above and below closes (1.875 em to 16 px); 4. the excerpt drops to two lines; 5. the type
     shrinks (to 85%); 6. the image gives the rest (it stays a band) */
  if (mob){ const fitH = () => trio.getBoundingClientRect().height, iNat = nW * 27 / 40, iMin = MB.imgMin ?? 64, bH = cta.offsetHeight || 45;
    let gT = MB.gapTop ?? 32; gB = MB.gapBtn ?? 24; const avail = () => innerHeight - (MB.bottom ?? 16) - bH - gB - (hb + gT);
    trio.style.setProperty('--nih', iNat + 'px'); trio.style.removeProperty('--npv'); trio.classList.remove('is-x2');
    if (fitH() > avail()) trio.style.setProperty('--nih', Math.max(iMin, iNat - (fitH() - avail())) + 'px');   // 1
    if (fitH() > avail()){ const d = fitH() - avail(), g0 = MB.gapTop ?? 32, b0 = MB.gapBtn ?? 24, r = (g0 - 16) + (b0 - 16), k2 = Math.min(1, d / Math.max(1, r)); gT = g0 - (g0 - 16) * k2; gB = b0 - (b0 - 16) * k2; trio.style.top = (hb + gT) + 'px'; }   // 2
    if (fitH() > avail()){ const p0 = 1.875 * u0, d = fitH() - avail(); trio.style.setProperty('--npv', Math.max(16, p0 - d / 2) + 'px'); }   // 3
    if (fitH() > avail()) trio.classList.add('is-x2');   // 4
    for (let it = 0, u1 = u0; it < 4 && fitH() > avail() && u1 > u0 * 0.85; it++){ u1 = Math.max(u0 * 0.85, u1 * avail() / fitH()); trio.style.fontSize = u1 + 'px'; }   // 5
    if (fitH() > avail()) trio.style.setProperty('--nih', Math.max(0, parseFloat(trio.style.getPropertyValue('--nih')) - (fitH() - avail())) + 'px');   // 6
    { const sp = avail() - fitH(), ih = parseFloat(trio.style.getPropertyValue('--nih')) || 0; if (sp > 0.5 && ih < iNat) trio.style.setProperty('--nih', Math.min(iNat, ih + sp) + 'px'); }   // 7. room left over (a step saved more than needed) goes back to the image
    nGo(nI); cta.style.top = (trio.getBoundingClientRect().bottom + gB) + 'px'; }
  const tb = trio.getBoundingClientRect().bottom + (mob ? 0 : 3 * u0 * f); if (!mob) cta.style.top = (tb + gB) + 'px';
  /* (3 Dec, final copy, Sara's Figma 1440 x 900) desktop: the button sits at top 790, kept clear of the cards */
  /* (9 Dec, Krispin) desktop: the cards sit 40 above the button (Figma top 790), at least 40 under the subtitle; the image gets shorter
     (to 45%) if they do not fit */
  if (!mob){ const s9 = Math.min(innerWidth / 1440, innerHeight / 900), bt = 790 * s9, gb = 40 * s9, gt = 40 * s9, ex = 3 * u0 * f, im = trio.querySelector('.ax-n-img');
    trio.classList.add('is-dfit'); const nat = im ? im.offsetWidth * 27 / 40 : 0; trio.style.setProperty('--dih', nat + 'px');
    const tot = () => trio.getBoundingClientRect().height + ex, roomD = bt - gb - (hb + gt);
    if (tot() > roomD) trio.style.setProperty('--dih', Math.max(nat * 0.45, nat - (tot() - roomD)) + 'px');
    trio.style.top = Math.max(hb + gt, bt - gb - tot()) + 'px';
    cta.style.top = Math.max(trio.getBoundingClientRect().bottom + ex + gb, bt) + 'px'; }
  else trio.classList.remove('is-dfit');
  rings();
}
/* (22 Dec, Octo, AS-233) each card's outline: its edges on whole device pixels, the same width on every side, whatever the card's scale */
function rings(){ if (nMob) return; const D = window.devicePixelRatio || 1, T = trio.getBoundingClientRect(), fs = parseFloat(getComputedStyle(trio).fontSize) || 16;
  [...trio.querySelectorAll('.ax-n-card')].forEach((x, i) => { let r = x.querySelector('.ax-n-ring'); if (!r){ r = document.createElement('i'); r.className = 'ax-n-ring'; r.setAttribute('aria-hidden', 'true'); x.appendChild(r); }
    const s = i === 1 ? 1 : 0.92, cs = getComputedStyle(x), bb = cs.boxSizing === 'border-box', w = (bb && parseFloat(cs.width)) || x.offsetWidth, h = (bb && parseFloat(cs.height)) || x.offsetHeight, br = x.getBoundingClientRect(), tm = cs.transform && cs.transform !== 'none' ? new DOMMatrix(cs.transform).m41 : 0, cx = br.width ? (br.left + br.right) / 2 - tm : T.left + x.offsetLeft + w / 2, cy = T.top + x.offsetTop + h / 2 + (i === 1 ? 0 : 3 * fs), l0 = cx - w * s / 2, t0 = cy - h * s / 2;   // the rest place (CSS), not the present one
    const rd = v => Math.round(v * D) / D, l = rd(l0), t = rd(t0), R = rd(l0 + w * s), B = rd(t0 + h * s);
    r.style.left = ((l - l0) / s - 1).toFixed(3) + 'px'; r.style.top = ((t - t0) / s - 1).toFixed(3) + 'px'; r.style.width = (R - l) + 'px'; r.style.height = (B - t) + 'px';
    r.style.borderWidth = Math.max(1, Math.round(D)) / D + 'px'; r.style.borderRadius = (8 * s) + 'px'; r.style.transform = `scale(${(1 / s).toFixed(6)})`; }); }
// (26 Nov) card entrance E, fan-out (Krispin), triggered: crossing into the card part of N (nIn) starts it, then it plays in time
// (dur s): the title fades in, the centre card fades up, the side cards appear tucked behind it and slide out to their places, the
// button comes last. Back above nOut the layer folds away quickly (back s); the next scroll down plays it again
const E = { nIn: NC.nCardIn, nOut: NC.nCardOut, dur: NC.nCardDur, back: NC.nCardBack };   // (26 Nov) nIn: the wall has just formed (0.7 of its own pace x 1/1.5)
if (matchMedia('(prefers-reduced-motion: reduce)').matches){ E.dur = 0.01; E.back = 0.01; }
if (/[?&]ax-dev/.test(location.search)) window.__axNE = E;   // dev check only
let prePend = false, pre = 0, np = 0, fo = 1, shown = false, q = 0, tgt = 0, last = 0, raf = 0, nUp = false;
const cards = [...el.querySelectorAll('.ax-n-card')], eo = t => 1 - Math.pow(1 - t, 3);
function paint(){
  const on = q > 0.001;
  if (q >= 0.999){ cards.forEach(x => { x.style.transform = ''; x.style.opacity = ''; }); }   // settled: the CSS states (rest and hover) take over
  if (on !== shown){ shown = on; if (on){ nI = 0; lastKey = ''; layout(); pre = 2; prePend = true; } }   /* (8 Dec) mobile: arriving shows the first card */
  el.style.visibility = on && fo > 0.001 ? 'visible' : 'hidden';
  if (!on) return;
  el.style.opacity = fo.toFixed(3); el.classList.toggle('ax-n-anim', q < 0.999); el.style.pointerEvents = q > 0.9 && fo > 0.99 ? 'auto' : 'none';
  head.style.opacity = sm(0, 0.3, q).toFixed(3); cta.style.opacity = sm(0.82, 1, q).toFixed(3);
  /* (2 Dec, QA 36: text shrank and the line spacing jumped on focus) each card is its own layer (will-change), drawn once at its largest
     (hovered) scale while still invisible as the section appears, so focus and unfocus only scale that drawing and never redraw the text */
  /* (8 Dec, Krispin) mobile: the cards simply appear with the section, no fan */
  if (nMob){ pre = 0; const a = sm(0.04, 0.4, q).toFixed(3); cards.forEach(x => { x.style.transform = ''; x.style.opacity = q >= 0.999 ? '' : a; }); cta.style.opacity = q >= 0.999 ? '' : a; return; }
  if (pre > 0){ pre--; cards.forEach((x, i) => { x.style.opacity = '0.001'; x.style.transform = i === 1 ? `scale(${NC.nHoverScale ?? 1.05})` : 'translateY(0) scale(1)'; }); return; }
  if (q >= 0.999) return;
  const c = cards[1], ca = sm(0.04, 0.4, q);
  c.style.opacity = ca.toFixed(3); c.style.transform = `translateY(${((1 - eo(ca)) * 1.5).toFixed(3)}em) scale(${(0.96 + 0.04 * eo(ca)).toFixed(4)})`;
  // (26 Nov) Krispin: rhythm 1-2-3: centre, then left, then right a moment later
  [cards[0], cards[2]].forEach((s, i) => { const o = i * NC.nCardGap, dx = (c.offsetLeft + c.offsetWidth / 2) - (s.offsetLeft + s.offsetWidth / 2), a2 = sm((NC.nSideA0 ?? 0.26) + o, (NC.nSideA1 ?? 0.42) + o, q)   /* (5 Dec, Krispin 19:41: too rapid) the side cards' fade, wider in config */, mx = sm(0.32 + o, 0.86 + o * 1.17, q), m = nUp ? Math.pow(mx, NC.nCollapsePow ?? 2) : eo(mx);   /* (6 Dec, Krispin 11:18) going up the side cards slow down as they slide back under the centre card (ease out of the collapse); going down unchanged */
    s.style.opacity = a2.toFixed(3); s.style.transform = `translateX(${(dx * (1 - m)).toFixed(1)}px) translateY(${(3 * m).toFixed(3)}em) scale(0.92)`; });
}
function tick(now){ const dt = Math.min(0.05, (now - last) / 1000); last = now;
  q = tgt > q ? Math.min(tgt, q + dt / E.dur) : Math.max(tgt, q - dt / E.back); paint();
  raf = q !== tgt || pre > 0 ? requestAnimationFrame(tick) : 0; }
/* (5 Dec, Krispin 19:44: scroll up and down the same, only the direction differs) the cards follow N's own progress from nIn to the
   end of N, as the other transitions follow theirs: scrolling up plays exactly the reverse, at the glide's pace. The timed play
   (tick, nCardDur, nCardBack) is kept for insights.nCardTimed 1 */
function frame(){
  if (NC.nCardTimed){ if (np >= E.nIn) tgt = 1; else if (np < E.nOut) tgt = 0; if (q !== tgt && !raf){ last = performance.now(); raf = requestAnimationFrame(tick); } return; }
  const nIn = nUp ? (NC.nCardInUp ?? E.nIn) : E.nIn, k = Math.min(1, Math.max(0, (np - nIn) / Math.max(0.01, 1 - nIn)));   /* (6 Dec, Krispin 11:18) going up the cards' collapse and fade take 10% longer: their part of N starts at nCardInUp (0.76) instead of nIn (0.78), which on the N glide back (2.5 s, ease out 2.2) is 0.294 s instead of 0.267 s */ if (Math.abs(k - q) > 1e-5 || prePend){ q = k < 1e-4 ? 0 : k > 0.995 ? 1 : k;   /* (14 Dec, Octo, AS-217) the N rest lands a fraction short of p 1 (fractional scrollY: p 0.9997, k 0.9987), so the cards never settled and the hover scale (CSS) lost to the inline transform; settle from k 0.995 */ const hp = pre > 0; paint(); prePend = pre > 0 || (hp && !(pre > 0)); if (!hp && !(pre > 0)) prePend = false; }
  if (prePend && !raf) raf = requestAnimationFrame(() => { raf = 0; frame(); });   // finish the invisible first draw (pre), then paint once more, even if N rests
}
addEventListener('resize', () => { lastKey = ''; if (shown) layout(); });
// (26 Nov) Contact us (O): the section leaves first (fade 1 to 0), then the wall turns into the sea (ocean.js sets it)
window.__axNHook = { step(o){ const p1 = Math.min(1, Math.max(0, +o.p || 0)); if (p1 < np - 1e-6) nUp = true; else if (p1 > np + 1e-6) nUp = false; np = p1; frame(); }, fade(f){ f = Math.min(1, Math.max(0, f)); if (f !== fo){ fo = f; paint(); } }, get p(){ return np; }, get done(){ return q >= 0.999; } };
