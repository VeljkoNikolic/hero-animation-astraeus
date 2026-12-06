// (26 Nov) Insights (N): the section after Trust & Security. Step 1, structure only (Krispin): title and subline, three V5 cards
// (locked 26 Nov, Insights card exploration round 4) and the Explore insights button, as HTML over the particle layers.
// The engine passes progress through window.__axNHook.step({ p }): 0 at the end of Trust & Security, 1 at the end of this section.
// The transition, the background and the card entrance are later steps; until then the layer fades in over the middle of N.
const ART = [   // placeholder: the live Insights articles (excerpts as truncated on the live site), one keyframe capture as the image
  ['Press', 'Astraeus Launches AI-Native Infrastructure for Wealth Management Firms', 'New platform to help advisory firms move beyond fragmented technology stacks and build intelligent, auditable,…', '2 min read'],
  ['Institutional Architecture', 'Open Architecture Was the First Principle. Open Weights Are the Second.', 'Open architecture reshaped wealth management by separating advice from captive product shelves. Now the same p…', '3 min read'],
  ['Institutional Architecture', 'Architecture Before Autonomy: The Path To AI-Native Wealth', 'The transition from automation to agency in wealth management is not a feature rollout. It is a staged institu…', '5 min read']
];
// (26 Nov) settings from config.json (Sandbox panel: the live config of the host page). Groups trustSecurity and insights
const CFG = await (async () => { try { const h = parent !== window && parent.axSandbox && parent.axSandbox.config; if (h) return h; } catch (e) {}
  try { const r = await fetch('config.json', { cache: 'no-store' }); return r.ok ? await r.json() : {}; } catch (e) { return {}; } })();
const NC = Object.assign({ nCardIn: 0.78, nCardOut: 0.72, nCardDur: 1.0, nCardBack: 0.35, nCardGap: 0.12, nHoverScale: 1.05, nHoverDim: 0.55 }, CFG.insights || {});
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const css = `
.ax-n{position:fixed;inset:0;z-index:11;pointer-events:none;visibility:hidden;opacity:0;color:var(--ax-white);overflow:hidden}
.ax-n-h{position:absolute;left:0;right:0;text-align:center}
.ax-n-h h2{margin:0;font:700 var(--fh,64px)/1.05 var(--ax-display);letter-spacing:0}
.ax-n-h p{margin:.55em auto 0;max-width:min(92vw,36em);text-wrap:balance;font:400 var(--fs,28px)/1.3 var(--ax-body)}   /* (4 Dec, Krispin 13:32, option a) two even lines, as M's subtitle */
.ax-n-trio{position:absolute;left:50%;transform:translateX(-50%);width:var(--tw,1080px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;font-size:var(--u,16px)}
.ax-n-card{position:relative;display:flex;flex-direction:column;color:var(--ax-white);text-decoration:none;background:#0a2149;border:1px solid rgba(243,241,236,.2);border-radius:8px;box-shadow:inset 0 1px 0 rgba(243,241,236,.06);will-change:transform;transition:background .35s,border-color .35s,transform .35s,opacity .35s,filter .35s}
.ax-n-trio>.ax-n-card{transform:translateY(3em) scale(.92);z-index:1;filter:brightness(.88)}   /* (26 Nov) Krispin: solid; darkened a little to sit behind */
.ax-n-trio>.ax-n-card:first-child{margin-right:-1.75em}.ax-n-trio>.ax-n-card:last-child{margin-left:-1.75em}
.ax-n-trio>.ax-n-card.c{transform:none;z-index:2;filter:none}
.ax-n-img{aspect-ratio:40/27;overflow:hidden;border-radius:7px 7px 0 0;background:#000b1f;border-bottom:1px solid rgba(243,241,236,.08)}
.ax-n-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}
.ax-n-b{display:flex;flex-direction:column;flex:1;padding:1.875em 1.75em}
@media (min-width:768px){.ax-n-b{padding:2.8125em 2.625em}}   /* (3 Dec, Krispin) desktop: more padding, 30 / 28 to 45 / 42 at 16 px (x1.5, his 16 to 24 example) */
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
@media (prefers-reduced-motion:reduce){.ax-n-card,.ax-n-img img{transition:none}}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const el = document.createElement('section'); el.className = 'ax-n'; el.setAttribute('data-ax', 'n'); el.setAttribute('aria-label', 'Insights');
el.innerHTML = '<div class="ax-n-h"><h2>Insights</h2><p>Ideas for a more capable wealth firm. Practical perspectives on firm data, AI adoption and the work of delivering advice at scale.</p></div>' +
  '<div class="ax-n-trio">' + ART.map(([c, t, x, r], i) => `<a class="ax-n-card${i === 1 ? ' c' : ''}" href="#" data-ax="n-card"><div class="ax-n-img"><img src="ins-kf${i + 1}.jpg" alt="" loading="lazy"></div>` +
    `<div class="ax-n-b"><span class="ax-n-eb">${esc(c)}</span><h3 class="ax-n-t">${esc(t)}</h3><p class="ax-n-x">${esc(x)}</p><div class="ax-n-f"><span class="ax-n-m">${esc(r)}</span><span class="ax-n-go">Read more</span></div></div></a>`).join('') + '</div>' +
  '<a class="ax-btn ax-n-cta" href="#" data-ax="n-explore"><span class="ax-btn-l">Explore insights</span></a>';
document.body.appendChild(el); el.style.setProperty('--hs', NC.nHoverScale); el.style.setProperty('--hd', NC.nHoverDim);
el.querySelectorAll('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));   // placeholders until the article links exist
const head = el.querySelector('.ax-n-h'), trio = el.querySelector('.ax-n-trio'), cta = el.querySelector('.ax-n-cta');
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// layout: the title sits where the Trust & Security title sits (same size and top); the trio below it, scaled with the same factor,
// so the whole section fits the screen; the button under the trio
let lastKey = '';
function layout(){
  const mh = document.querySelector('.ax-m-h'); if (!mh) return;
  const fh = parseFloat(mh.style.getPropertyValue('--fh')) || 64, k = fh / 64, key = [innerWidth, innerHeight, fh, mh.style.top].join('|'); if (key === lastKey) return; lastKey = key;
  head.style.top = mh.style.top || '80px'; head.style.setProperty('--fh', fh + 'px'); head.style.setProperty('--fs', (mh.style.getPropertyValue('--fs') || (28 * k + 'px')));
  const hb = head.getBoundingClientRect().bottom, room = innerHeight - hb - 48 - 40 - 64;   // space for the trio: below the title, above the button and margins
  /* (30 Nov, mobile build) mobile: the centre card at a readable size (mob.u px type, card mob.card of the screen width), the side
     cards behind it running off the screen edges, as the desktop fan */
  const mob = innerWidth <= 767, MB = NC.nMob || {}, u0 = mob ? (MB.u ?? 14) : Math.max(11, Math.min(16, 16 * k)),
    tw0 = mob ? innerWidth * (MB.card ?? 0.7) * 3 - 3.5 * u0 : Math.min((NC.nTrioW ?? 1300) * u0 / 16, innerWidth * (NC.nTrioVw ?? 0.9));   /* (3 Dec, Krispin; 2 Dec call) bigger, wider cards: 1080 to 1300, 86 to 90% of the screen */
  trio.style.fontSize = u0 + 'px'; trio.style.width = tw0 + 'px'; trio.style.top = (hb + 48) + 'px';
  const th = trio.getBoundingClientRect().height + 3 * u0, f = th > room ? Math.max(mob ? 0.85 : 0.7, room / th) : 1;   // shrink to fit short screens
  if (f < 1){ trio.style.fontSize = (u0 * f) + 'px'; trio.style.width = (tw0 * f) + 'px'; }
  const tb = trio.getBoundingClientRect().bottom + 3 * u0 * f; cta.style.top = (tb + 40) + 'px';
  /* (3 Dec, final copy, Sara's Figma 1440 x 900) desktop: the button sits at top 790, kept clear of the cards */
  if (!mob){ const s9 = Math.min(innerWidth / 1440, innerHeight / 900); cta.style.top = Math.max(tb + 24, 790 * s9) + 'px'; }
}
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
  if (on !== shown){ shown = on; if (on){ lastKey = ''; layout(); pre = 2; prePend = true; } }
  el.style.visibility = on && fo > 0.001 ? 'visible' : 'hidden';
  if (!on) return;
  el.style.opacity = fo.toFixed(3); el.classList.toggle('ax-n-anim', q < 0.999); el.style.pointerEvents = q > 0.9 && fo > 0.99 ? 'auto' : 'none';
  head.style.opacity = sm(0, 0.3, q).toFixed(3); cta.style.opacity = sm(0.82, 1, q).toFixed(3);
  /* (2 Dec, QA 36: text shrank and the line spacing jumped on focus) each card is its own layer (will-change), drawn once at its largest
     (hovered) scale while still invisible as the section appears, so focus and unfocus only scale that drawing and never redraw the text */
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
  const nIn = nUp ? (NC.nCardInUp ?? E.nIn) : E.nIn, k = Math.min(1, Math.max(0, (np - nIn) / Math.max(0.01, 1 - nIn)));   /* (6 Dec, Krispin 11:18) going up the cards' collapse and fade take 10% longer: their part of N starts at nCardInUp (0.76) instead of nIn (0.78), which on the N glide back (2.5 s, ease out 2.2) is 0.294 s instead of 0.267 s */ if (Math.abs(k - q) > 1e-5 || prePend){ q = k < 1e-4 ? 0 : k > 0.9995 ? 1 : k; const hp = pre > 0; paint(); prePend = pre > 0 || (hp && !(pre > 0)); if (!hp && !(pre > 0)) prePend = false; }
  if (prePend && !raf) raf = requestAnimationFrame(() => { raf = 0; frame(); });   // finish the invisible first draw (pre), then paint once more, even if N rests
}
addEventListener('resize', () => { lastKey = ''; if (shown) layout(); });
// (26 Nov) Contact us (O): the section leaves first (fade 1 to 0), then the wall turns into the sea (ocean.js sets it)
window.__axNHook = { step(o){ const p1 = Math.min(1, Math.max(0, +o.p || 0)); if (p1 < np - 1e-6) nUp = true; else if (p1 > np + 1e-6) nUp = false; np = p1; frame(); }, fade(f){ f = Math.min(1, Math.max(0, f)); if (f !== fo){ fo = f; paint(); } }, get p(){ return np; }, get done(){ return q >= 0.999; } };
