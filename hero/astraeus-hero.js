// Astraeus homepage hero: behaviour bundle.
// Reads structure and copy from the page (data-ax attributes) and settings from config.json (data-ax-config on the root).
// Uses the page's gsap and ScrollTrigger globals (Webflow's built-in GSAP); it never loads its own copy.
// (4 Dec) rects in stage layout px: the stage is scaled by vpScale (window.__axVPK), so screen rects and pointer positions are divided by it
const BR = e => { const r = e.getBoundingClientRect(), k = window.__axVPK ? window.__axVPK() : 1; if (k === 1) return r; return { left:r.left / k, top:r.top / k, right:r.right / k, bottom:r.bottom / k, width:r.width / k, height:r.height / k, x:r.x / k, y:r.y / k }; };
const PX = v => v / (window.__axVPK ? window.__axVPK() : 1), PXV = PX; window.__axBR = BR;   // PXV: same, for scopes that shadow PX (the J graph keeps its own PX array)
// Three.js r160 from the CDN.
// Engine 2 (27 Oct): one engine for the prototype and Sandbox 02. Mobile can override any setting (mobile.settings) and any
// keyframe value (mobile.keyframes). Sandbox 02 opens the page with ?ax-dev; only then the tuning interface (window.axHero)
// exists and the settings come from the sandbox panel. Without ?ax-dev the bundle behaves as before.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const ax = (name, scope = document) => scope.querySelector(`[data-ax="${name}"]`);
const axAll = (name, scope = document) => [...scope.querySelectorAll(`[data-ax="${name}"]`)];
const clamp01 = v => Math.min(1, Math.max(0, v));
const sm = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
// (27 Nov) Foundation card (Krispin): body copy at the size of the other cards. Where it does not fit the column (laptop screens),
// the column widens in 20 px steps until it fits, up to kFoundColMax of the card; the diagram fits into what is left
let foundKey = '', kShotKey = '';
// (7 Dec, Krispin, option B; option A for 02 to 06) mobile K, all six capabilities: the Foundation diagram sits under the copy at full width, cut by a fade above the step strip; the card's copy and diagram scroll inside the card to reveal it
const kScr = { s:0, max:0, on:false, wired:false, ac:null };
let j4CYm = null, j4Ym = null;
// (7 Dec, Krispin) mobile L: a tapped trigger opens its card where the view is (no turn); lMStay holds the camera's turn, pitch and step
let lMStay = null; const lTg = [0, 0, 0];   // (8 Dec) the camera's current targets (turn, pitch, step), for the mobile settle check   // (7 Dec, Krispin) mobile J 04: the building's centre (graph units) at the middle of 04's free space
// (4 Dec, Sara call item 4) right edge of the copy's text itself (its box can be up to kFoundColMax of the card, wider than the lines)
function foundTextR(ac){ let mx = 0; ac.querySelectorAll('h3,h4,p,li').forEach(n => { const rg = document.createRange(); rg.selectNodeContents(n); const q = rg.getBoundingClientRect(); if (q.width) mx = Math.max(mx, q.right); });
  return mx ? mx / (window.__axVPK ? window.__axVPK() : 1) : BR(ac).right; }
function foundFitCopy(ac, frame, colMax){ if (!ac || !frame) return; const key = innerWidth + 'x' + innerHeight; if (key === foundKey) return; foundKey = key;
  ac.style.width = ''; const fw = BR(frame).width, max = fw * colMax; let w = BR(ac).width;
  while (ac.scrollHeight > ac.clientHeight + 1 && w < max){ w = Math.min(max, w + 20); ac.style.width = w + 'px'; } }
// (27 Nov) diagram labels (Krispin): 12 to 14 px on screen. One factor for all the diagram's text, so the hierarchy holds: the smallest
// label renders at kFoundLabelPx (13); never larger than drawn. Two-line labels close up around their middle; the logo beside the
// environment title scales with it
let foundF = -1;
function foundText(sh, k, labelPx){ const svg = sh.querySelector('.axps-024-svg'); if (!svg || !k) return; const f = Math.min(1, labelPx / (21.8 * k)); if (Math.abs(f - foundF) < 0.005) return; foundF = f;
  const tx = [...svg.querySelectorAll(':scope > text')];
  tx.forEach(e => { if (!e.dataset.fs){ e.dataset.fs = e.getAttribute('font-size'); e.dataset.y = e.getAttribute('y'); e.dataset.x = e.getAttribute('x'); } e.setAttribute('font-size', (e.dataset.fs * f).toFixed(2)); e.setAttribute('y', e.dataset.y); e.setAttribute('x', e.dataset.x); });
  for (let i = 0; i + 1 < tx.length; i++){ const a = tx[i], b = tx[i + 1]; if (a.dataset.x !== b.dataset.x || a.dataset.fs !== b.dataset.fs) continue;   /* a two-line label: same x, same size */ const ya = +a.dataset.y, yb = +b.dataset.y, g = yb - ya; if (g <= 0 || g > 1.6 * a.dataset.fs) continue;
    const m = (ya + yb) / 2; a.setAttribute('y', (m - g * f / 2).toFixed(1)); b.setAttribute('y', (m + g * f / 2).toFixed(1)); i++; }
  const lg = svg.querySelector(':scope > svg'), tl = tx.find(e => /Managed Data Environment/.test(e.textContent));
  if (lg && tl){ if (!lg.dataset.w){ lg.dataset.w = lg.getAttribute('width'); lg.dataset.h = lg.getAttribute('height'); lg.dataset.y = lg.getAttribute('y'); }
    const lx = +lg.getAttribute('x'), w = lg.dataset.w * f, h = lg.dataset.h * f, cy = +lg.dataset.y + lg.dataset.h / 2;
    lg.setAttribute('width', w.toFixed(1)); lg.setAttribute('height', h.toFixed(1)); lg.setAttribute('y', (cy - h / 2).toFixed(1));
    tl.setAttribute('x', (lx + w + (+tl.dataset.x - lx - lg.dataset.w) * f).toFixed(1)); }
  // (27 Nov) environment box spacing (Krispin): the structure row is one line; every block keeps the same heading-to-content gap (the
  // Semantics one as drawn at this size); the space left between the title and the last row is shared equally before each block
  { const rects = [...svg.querySelectorAll(':scope > rect')]; rects.forEach(r => { if (!r.dataset.y) r.dataset.y = r.getAttribute('y'); });
    const T0 = e => +e.dataset.y, find = re => tx.find(e => re.test(e.textContent)), ttl = find(/Managed Data Environment/), hA = find(/^Put the structure/), hB = find(/^Semantics/), hC = find(/^Building Blocks/);
    const rowA = tx.filter(e => e.hasAttribute('data-ax-row')), noteB = tx.filter(e => e !== hB && T0(e) === T0(hB)), noteC = tx.filter(e => e !== hC && T0(e) === T0(hC));
    { const wm = Math.max(...rowA.map(e => e.getBBox().width)); if (wm > 250) rowA.forEach(e => e.setAttribute('font-size', (+e.getAttribute('font-size') * 250 / wm).toFixed(2))); }   // never into the next column; all four together, so they stay one size
    // (27 Nov, Krispin) the row spans the dividers and content blocks (150.5 to 1172.65) with equal space between the four labels
    { const L0 = 150.5, R0 = 1172.65, ws = rowA.map(e => e.getBBox().width), gap = (R0 - L0 - ws.reduce((a, b) => a + b, 0)) / Math.max(1, rowA.length - 1); let x = L0;
      rowA.forEach((e, i) => { e.setAttribute('x', x.toFixed(2)); const dx = e.getBBox().x - x; if (Math.abs(dx) > 0.01) e.setAttribute('x', (x - dx).toFixed(2)); x += ws[i] + gap; }); }
    const bxB = rects.filter(r => T0(r) > T0(hB) && T0(r) < T0(hC)), bxC = rects.filter(r => T0(r) > T0(hC) && T0(r) < 790), txB = tx.filter(e => T0(e) > T0(hB) && T0(e) < T0(hC) && !noteB.includes(e)), txC = tx.filter(e => T0(e) > T0(hC) && T0(e) < 790 && !noteC.includes(e));
    if (ttl && hA && hB && hC && rowA.length && bxB.length && bxC.length){ const hh = hB.getBBox().height, g = Math.max(4, T0(bxB[0]) - (T0(hB) + hh / 2)), rowH = Math.max(...rowA.map(e => e.getBBox().height));
      const tb = ttl.getBBox(), top = tb.y + tb.height, bot = Math.max(...bxC.map(r => T0(r) + +r.getAttribute('height'))), c0 = Math.min(...bxC.map(T0));
      const HA = hh + g + rowH, HB = hh + g + +bxB[0].getAttribute('height'), HC = hh + g + (bot - c0), S = (bot - top - HA - HB - HC) / 3;
      const put = (y0, head, notes, boxes, btx) => { head.setAttribute('y', (y0 + hh / 2).toFixed(1)); notes.forEach(e => e.setAttribute('y', (y0 + hh / 2).toFixed(1)));
        const ct = y0 + hh + g; if (boxes){ const d = ct - Math.min(...boxes.map(T0)); boxes.forEach(r => r.setAttribute('y', (T0(r) + d).toFixed(1))); btx.forEach(e => e.setAttribute('y', (T0(e) + d).toFixed(1))); } return ct; };
      const yA = top + S, ctA = put(yA, hA, [], null, null); rowA.forEach(e => e.setAttribute('y', (ctA + rowH / 2).toFixed(1)));
      const yB = yA + HA + S; put(yB, hB, noteB, bxB, txB); const yC = yB + HB + S; put(yC, hC, noteC, bxC, txC); } }
  // (27 Nov) dividers (Krispin): each exactly midway between the two content blocks it separates, measured from the text and boxes as
  // drawn at this size; the width of the content blocks (not touching the container)
  const bb = e => e.getBBox(), byTxt = re => tx.find(e => re.test(e.textContent)), d1 = svg.querySelector('[data-ax-div="1"]'), d2 = svg.querySelector('[data-ax-div="2"]');
  const sem = byTxt(/^Semantics/), bld = byTxt(/^Building Blocks/), row = tx.filter(e => e.hasAttribute('data-ax-row'));
  const semBoxes = [...svg.querySelectorAll(':scope > rect')].filter(r => sem && bld && +r.dataset.y > +sem.dataset.y && +r.dataset.y < +bld.dataset.y);
  if (d1 && d2 && sem && bld && row.length && semBoxes.length){ const rowB = Math.max(...row.map(e => { const b = bb(e); return b.y + b.height; })), semT = bb(sem).y,
      boxB = Math.max(...semBoxes.map(r => +r.getAttribute('y') + +r.getAttribute('height'))), bldT = bb(bld).y;
    d1.setAttribute('d', `M150.5 ${((rowB + semT) / 2).toFixed(1)} H1172.65`); d2.setAttribute('d', `M150.5 ${((boxB + bldT) / 2).toFixed(1)} H1172.65`); } }
const smoother = k => k * k * k * (k * (k * 6 - 15) + 10);
const ease = (rate, dt) => 1 - Math.pow(1 - rate, dt * 60);

// ---------- Boot ----------
const DEV = /[?&]ax-dev(=|&|$)/.test(location.search);
async function waitForGsap(){
  for (let i = 0; i < 200; i++){ if (window.gsap && window.ScrollTrigger) return; await new Promise(r => setTimeout(r, 25)); }
  throw new Error('Astraeus hero: gsap and ScrollTrigger globals not found on the page.');
}
async function boot(){
  const root = ax('root'); if (!root) return;
  const url = root.getAttribute('data-ax-config') || 'config.json';
  let host = null; if (DEV){ try { host = window.parent !== window && window.parent.axSandbox && window.parent.axSandbox.config ? window.parent.axSandbox : null; } catch (e) {} }
  const load = host ? Promise.resolve(JSON.parse(JSON.stringify(host.config))) : fetch(url).then(r => { if (!r.ok) throw new Error('config ' + r.status); return r.json(); });
  const [cfg] = await Promise.all([load, waitForGsap()]);
  window.gsap.registerPlugin(window.ScrollTrigger);
  start(root, cfg);
}
boot().catch(e => console.error(e));

function start(root, cfg){
// ---------- Settings ----------
// One flat settings object from the config groups; keyframes A to F hold the values that change over the scroll.
const GROUPS = ['scroll', 'story', 'keyframeF', 'type', 'screen', 'sphere', 'pillar', 'insightsWave', 'wordmark', 'particle', 'depthOfField', 'camera', 'colours', 'cursor', 'performance', 'whatWeDo', 'problem', 'solution', 'differentiators', 'products'];
const baseSettings = () => { const o = {}; for (const g of GROUPS) Object.assign(o, cfg[g]); return o; };
const C = baseSettings();
// (26 Nov) Trust & Security (M) and Insights (N) live in their own panel groups; the engine takes only its own keys from them
for (const [g, ks] of [['trustSecurity', ['mOn', 'mPx', 'mGlideS', 'mBackK', 'mCurve', 'mPull', 'mGlidePow', 'mMorphPow', 'mMorphOut', 'mUpK', 'mUpW']], ['insights', ['nOn', 'nPx', 'nGlideS', 'nBackK']], ['contact', ['oOn', 'oPx', 'oGlideS', 'oBackK', 'zQuiet', 'zQueueMs', 'zFlipMs', 'zFlipA', 'pGlideS', 'pBackK']]]) for (const k of ks) if (cfg[g] && k in cfg[g]) C[k] = cfg[g][k];
const KFD = cfg.keyframes, KF = ['A', 'E'];   // (20 Nov) A to E is one continuous transition: B, C and D are gone
const ANIM = Object.keys(KFD.A);
const CAM_KEYS = new Set(['camOrbit', 'camRoll', 'dist', 'camY', 'camLook', 'aimX']);
const P = { ...C, ...KFD.A };   // values of the current frame

// ---------- Elements ----------
const el = {
  canvas: ax('canvas', root), fallback: ax('fallback', root), statement: ax('hero-statement', root), sub: ax('hero-sub', root), cta: ax('cta-scroll', root), scue: ax('scroll-cue', root), question: ax('question', root), wwd: ax('what-we-do', root), problem: ax('problem', root), solution: ax('solution', root), diff: ax('diff-card', root),
  copy: ax('copy', root), title: ax('copy-title', root), blocks: axAll('copy-block', root),
  claims: ax('claims', root), claim: axAll('claim', root), note: ax('claims-note', root),
  logo: ax('logo'), toggle: ax('menu-toggle'), menu: ax('menu'), close: ax('menu-close'), nav: ax('nav')
};
el.row = el.claim[0] ? el.claim[0].parentElement : null;
el.pj = ax('pj', root); el.pjI = axAll('pj-i', root); el.pjLines = ax('pj-lines', root);   // (20 Nov) E2 to E4 projectors
el.fig = el.claim.map(c => ax('claim-figure', c)); el.line = el.claim.map(c => ax('claim-line', c));

// Stage layer: every hero child sits in one layer that is laid out at the stage size and scaled down as one image
// on screens shorter than minH.
const stage = document.createElement('div'); stage.className = 'ax-stage';
while (root.firstChild) stage.appendChild(root.firstChild);
root.appendChild(stage);

// ---------- Scroll sequence ----------
// (23 Nov) A to E is one motion through passing stops B, C and D (the original swirl sequence, values from the 20 Nov
// snapshot): the wave stands up and swirls (B, C), the swirl tightens (D), the swirl forms the sphere (E). No holds, no text
const aePass = () => (C.aePassOn ?? 1) && KFD.B && KFD.C && KFD.D;
const kfPos = () => aePass() ? [0, C.aePosB ?? 0.198, C.aePosC ?? 0.42, C.aePosD ?? 0.6, 1] : [0, 1];
// Monotone cubic through the keyframe stops: smooth speed across each stop, no overshoot between them
function mono(xs, ys, x){
  const n = xs.length; if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
  const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (xs[i + 1] - xs[i - 1]) / ((2 * xs[i + 1] - xs[i] - xs[i - 1]) / d[i - 1] + (xs[i + 1] + xs[i] - 2 * xs[i - 1]) / d[i]);
  let i = 0; while (x > xs[i + 1]) i++;
  const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
}
// Screen profile: 767 px and below uses the mobile profile (keyframe overrides from config.mobile.keyframes)
// The mobile profile overrides any setting (config.mobile.settings) and any keyframe value (config.mobile.keyframes)
const MOB = () => cfg.mobile || {};
let mobile = null, typeK = 1, KFA = KFD, KV = null;
function setProfile(m){
  mobile = m; KFA = {}; const mo = MOB();
  Object.assign(C, baseSettings(), (m && mo.settings) || {});
  for (const id of [...KF, 'F', ...['G', 'H', 'I', 'J', 'K', 'L'].filter(k => KFD[k])]) KFA[id] = { ...KFD[id], ...((m && mo.keyframes && mo.keyframes[id]) || {}) };
  const KS = aePass() ? ['A', 'B', 'C', 'D', 'E'] : KF;
  for (const id of KS) if (!KFA[id]) KFA[id] = { ...KFD[id], ...((m && mo.keyframes && mo.keyframes[id]) || {}) };
  KV = Object.fromEntries(ANIM.map(k => [k, KS.map(id => KFA[id][k])]));
  root.classList.toggle('ax-mobile', m);
}
function seqValues(x, out){ const xs = kfPos(); for (const k of ANIM) out[k] = mono(xs, KV[k], x);
  // (23 Nov) one motion: every value runs from A to E on its own window of the transition, one smootherstep each (zero speed
  // and zero acceleration at both ends of its window, no stop, no reversal in between). The windows overlap, so no two
  // values start or stop together: the wave stands, twists and turns into the swirl while the sphere is already forming
  if (C.aeSmooth ?? 0){ const W = C.aeWin || {}, dw = C.aeWinDefault || [0, 1], s5 = q => q * q * q * (q * (q * 6 - 15) + 10);
    const tw = C.aeTime;   // (23 Nov) time share: [u, t] = at u of the play the transition is at t (more time for the last part)
    if (Array.isArray(tw)) x = mono([0, tw[0], 1], [0, tw[1], 1], clamp01(x));
    for (const k of ANIM){ const a = KFA.A[k], e = KFA.E[k]; if (typeof a !== 'number' || typeof e !== 'number') continue;
      const w = W[k] || dw, q = clamp01((x - w[0]) / Math.max(1e-3, w[1] - w[0])); out[k] = a + (e - a) * s5(q); } } }
// Hold: at A the scene holds still for a stretch of scroll before the transition starts
const kfHolds = () => [C.holdA].map(v => Math.max(0, +v || 0) / Math.max(1, C.scrollLen));
const holdH = () => kfHolds().reduce((a, b) => a + b, 0);
function warp(u){ const xs = kfPos(), h = kfHolds(); let off = 0;
  for (let i = 0; i < h.length; i++){ const st = xs[i] + off; if (u < st) return u - off; if (u < st + h[i]) return xs[i]; off += h[i]; }
  return u - off; }
function unwarp(x){ const xs = kfPos(), h = kfHolds(); let off = 0; for (let i = 0; i < h.length; i++) if (x > xs[i] + 1e-9) off += h[i]; return x + off; }
const clLen = () => C.clFadePx + C.clHoldPx;
// claims steps: the three claims, then (noteLast, 29 Oct) the claims note as a fourth step of its own
const clSteps = () => (C.claimsOn ?? 1) ? 3 + (el.note && C.noteLast ? 1 : 0) : 0;   // (20 Nov) claimsOn 0: the claims are cut, E4 goes straight on to G
const gLen = () => (KFD.G ? Math.max(0, C.gPx || 0) : 0);   // what we do (G): claims fade out, camera pulls back to the centred sphere
const hLen = () => (KFD.H && gLen() ? Math.max(0, C.hPx || 0) : 0);   // the problem (H): the sphere comes apart, the colour drains, the text comes in
// Growth version (2 Nov): the expansion can run slower than the collapse (iGBuildSlow, 1.2 = 20% more scroll for the
// expansion). The stretch grows by that much; the collapse keeps its own scroll. iGrowQs: where the expansion starts (share
// of the original stretch), from the continuous curve.
function iGrowQs(){ const a0 = C.iCollapseFrom ?? 0.06, ov = Math.min(0.9, Math.max(0, C.iOverlap ?? 0.2)), y = (1 - ov) / 2, pw = Math.max(1, C.iEase ?? 2);
  const iB0 = Math.min(0.95, C.iBurstAt ?? 0.4), iB1 = Math.max(iB0 + 0.05, C.iBuildEnd ?? 0.8);
  const x = y < 0.5 ? 0.5 * Math.pow(2 * y, 1 / pw) : 1 - 0.5 * Math.pow(2 * (1 - y), 1 / pw); return a0 + (iB1 - a0) * x; }
const iSlow = () => ((C.iMode ?? 0) >= 0.5 && (C.iContinuous ?? 1)) ? Math.max(0.2, C.iGBuildSlow ?? 1) : 1;
const iPxEff = () => { const L = Math.max(0, C.iPx || 0), sl = iSlow(); if (sl === 1) return L; const qs = iGrowQs(); return L * (qs + (1 - qs) * sl); };
const iWarp = p => { const sl = iSlow(); if (sl === 1) return p; const qs = iGrowQs(), pL = p * (qs + (1 - qs) * sl); return pL <= qs ? pL : Math.min(1, qs + (pL - qs) / sl); };
// (1 Dec) QA item 15 (Sara): the knot held about 620 px, then the ring burst out in about 500 px. iBal retimes the I scroll
// along one smooth monotone curve (PCHIP) through (scroll share, animation share): the knot (0.37 to 0.54 of the animation) now
// takes 0.06 of the scroll (about 220 px at 1440 x 900), the sprout (0.54 to 0.68) takes 0.25 (about 900 px). Collapse, settle,
// text and the reading hold keep their place; iBalOn 0 turns it off
// (3 Dec, Krispin's log 13:07) the earlier curve slowed to about 0.3 in the middle of the sprout, then sped up to 1.6: a pause at
// half the sprout. Now the sprout and the growth to its end (animation 0.54 to 0.80) run at one steady pace (collinear knots), on into
// the settle; the growth takes 0.79 s in the I glide (was 0.77 s, uneven). The solution text starts 0.2 s before the growth ends
// (solution.iTextAt 0.74)
// (3 Dec, Sara call item 2) the growth started inside the steep knot segment and then slowed (strand speed 1.32, 1.00, 1.50: the step).
// Now the growth runs at one pace from its start (iGrowQs, 0.391) to 0.80, over 0.375 to 0.92 of the scroll: about 0.91 s in the I glide (was 0.77 s)
// (4 Dec, Krispin's log: a pause as the knot forms) the 0.37 to 0.375 jump is gone: one smooth curve, even pace from 0.37 to 0.8
const iBalF = (() => { const X = [0, 0.2, 0.37, 0.645, 0.92, 1], Y = [0, 0.2, 0.37, 0.585, 0.8, 1], n = X.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++){ const h0 = X[i] - X[i - 1], h1 = X[i + 1] - X[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = d[i - 1] * d[i] <= 0 ? 0 : (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  return p => { p = clamp01(p); let i = 0; while (i < n - 2 && p > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (p - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * h * m[i + 1]; }; })();
const iBal = p => (C.iBalOn ?? 1) ? iBalF(p) : p;
const iHold = () => Math.max(0, C.iHoldPx ?? 0);   // (27 Nov) Krispin: reading hold after the solution text is fully in; the J card waits for it
const iLen = () => (KFD.I && hLen() ? iPxEff() + iHold() : 0);   // the solution (I): the strands collapse into the centre and come back out as the new shape
// (4 Nov) J, differentiators: after I, the card slides in from the right over jPx (scrubbed); the ring loosens and turns behind it
const jLen = () => (KFD.J && iLen() ? Math.max(0, C.jPx || 0) : 0);
// (6 Nov) K, products & capabilities: after J, the card rolls out and the K object builds over kPx (scrubbed)
const kLen = () => (KFD.K && jLen() ? Math.max(0, C.kPx || 0) : 0);
// (6 Nov) K scroll steps after the build: the overview, then the six capabilities one at a time (kStepPx of scroll each)
// (9 Nov) kStepOut: a zoom-out step to the whole building after each floor (overview, floor 1, overview, floor 2, … floor 6, overview)
// (19 Nov) mobile, direction A (Krispin): arrival shows the title over a smaller building (no triggers); the first scroll is an extra
// step (kMA) that clears the title and brings the building up with its triggers; the capability steps follow. Desktop unchanged
const kMA = () => (mobile && (C.kMobA ?? 1) && !((C.kStepOut ?? 1)) ? 1 : 0);
const kIL = () => ((C.kStepOut ?? 1) ? 1 : 0), kN = () => (kIL() ? 12 : 6) + kMA(), kSel = s => (kIL() ? (s % 2 ? (s + 1) / 2 : 0) : kMA() ? Math.max(0, s - 1) : s);
const kStepsLen = () => (kLen() ? kN() * Math.max(50, C.kStepPx ?? 600) : 0);
const lLen = () => (kStepsLen() && KFD.L && (C.lOn ?? 1) && (C.kLook ?? 0) === 2 ? Math.max(0, C.lPx ?? 1800) : 0);   // (17 Nov) who we serve (L): after K's last step the camera rises to the top floor and moves into the room
// (24 Nov) trust and security (M): after who we serve, mPx of scroll; drawn by tsec.js (window.__axMHook)
const mLen = () => (lLen() && (C.mOn ?? 1) ? Math.max(0, C.mPx ?? 2000) : 0);
// (26 Nov) insights (N): after trust and security, nPx of scroll; drawn by ins.js (window.__axNHook)
const nLen = () => (mLen() && (C.nOn ?? 1) ? Math.max(0, C.nPx ?? 1200) : 0);
// (26 Nov) contact us (O): after insights, oPx of scroll; drawn by ocean.js (window.__axOHook)
const oLen = () => (nLen() && (C.oOn ?? 1) ? Math.max(0, C.oPx ?? 1000) : 0);
const seqMax = () => 1 + holdH() + (Math.max(0, C.copyPx) + Math.max(0, C.fPx) + clSteps() * clLen() + gLen() + hLen() + iLen() + jLen() + kLen() + kStepsLen() + lLen() + mLen() + nLen() + oLen()) / Math.max(1, C.scrollLen);
const seq = { cur:0, target:0 };
const sx = () => warp(seq.cur);

// Minimum stage height: below minH the stage is laid out as on a minH tall screen and scaled down as one image
// (4 Dec, Sara: text too small on large monitors) Large screens: the stage is laid out at screen / k and scaled up by k, so text,
// header, UI and scenes grow together, like a browser zoom. k = min(width / 1440, height / 900), from 1 to bigCap (1.6); desktop only
const bigK = () => ((C.bigOn ?? 1) && innerWidth > 767 && innerHeight >= (C.minH || 0)) ? Math.min(C.bigCap ?? 1.6, Math.max(1, Math.min(innerWidth / 1440, innerHeight / 900))) : 1;
// (11 Dec, Krispin) desktop header logo: a fixed 35 px tall (Sara's Figma nav frame, 183.6 x 35) on every screen size, not grown with the
// stage on large screens; centred on the header line (heroHdrPx / 2) as the nav. Mobile keeps wmHdrH / wmHdrY (share of the height).
const HDR_PX = () => C.wmHdrPx ?? 35;
const vpScale = () => (innerHeight < C.minH ? innerHeight / Math.max(1, C.minH) : bigK());
// (4 Dec) rects in stage layout px: the stage is scaled by vpScale, so screen rects are divided by it (pointer positions likewise, PX)
window.__axVPK = vpScale;
window.__axBigZoom = (() => { const ua = navigator.userAgent, saf = /AppleWebKit/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/.test(ua), v = +((ua.match(/Version\/(\d+)/) || [])[1] || 0);
  return () => { const q = new URLSearchParams(location.search).get('ax-bigzoom'), m = q != null ? q : (C.bigZoom ?? 'safari'); return m === 1 || m === '1' ? true : m === 0 || m === '0' ? false : (saf && v >= 18 && zoomOK()); };
  /* (27 Dec, Octo, AS-244: cards, graph and labels out of place in Safari on a 16-inch MacBook Pro) a scale by zoom only works if the browser
     measures zoomed elements in screen px, as the current standard says. Older Safari 18 versions report some of them unzoomed, so every
     position worked out from a measurement was off by the scale. The browser is asked once; if any answer is off, the scale goes as the
     transform, as in every other browser */
  function zoomOK(){ if (zoomOK.r != null) return zoomOK.r; if (!document.body) return false; const a = document.createElement('div');
    a.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:100px;zoom:1.25;visibility:hidden;pointer-events:none;contain:strict';
    a.innerHTML = '<div style="position:absolute;left:40px;top:20px;width:80px;height:40px"><div style="position:absolute;left:8px;top:8px;width:16px;height:16px;transform:translate(16px,8px)"></div></div>';
    document.body.appendChild(a); const b = a.firstChild, c = b.firstChild, q = b.getBoundingClientRect(), w = c.getBoundingClientRect(), n = (x, y) => Math.abs(x - y) < 0.6;
    const cs = parseFloat(getComputedStyle(b).width);
    zoomOK.r = n(q.left, 50) && n(q.top, 25) && n(q.width, 100) && n(w.left, 80) && n(w.top, 45) && n(w.width, 20) && b.offsetWidth === 80 && b.offsetLeft === 40 && b.clientWidth === 80 && n(cs, 80);
    a.remove(); return zoomOK.r; } })();   /* (15 Dec, Octo, AS-224) */
// (4 Dec, Krispin) K cards: no line ends with a single word on it. The last two words of each paragraph and bullet are joined by a
// non-breaking space, so a short last line always carries at least two words (works in every browser; text-wrap: pretty adds to it where supported)
document.querySelectorAll('.ax-k-card p, .ax-k-card li').forEach(n => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t, last = null;
  while ((t = w.nextNode())) if (t.nodeValue.trim()) last = t; if (!last) return; const v = last.nodeValue.replace(/\s+$/, ''), i = v.lastIndexOf(' ');
  if (i > 0 && (C.kNoWidow ?? 1)) last.nodeValue = v.slice(0, i) + '\u00a0' + v.slice(i + 1) + last.nodeValue.slice(v.length); });
// (4 Dec) hyphenated words (follow-up, client-record) never split at the hyphen: each is wrapped in a no-wrap span
document.querySelectorAll('.ax-k-card p, .ax-k-card li').forEach(n => { if (!(C.kNoWidow ?? 1)) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), ts = []; let t;
  while ((t = w.nextNode())) if (/[\w’']-[\w’']/.test(t.nodeValue)) ts.push(t);
  ts.forEach(t => { const f = document.createDocumentFragment(); t.nodeValue.split(/([\w’']+(?:-[\w’']+)+)/).forEach((part, k) => { if (!part) return;
    if (k % 2){ const sp = document.createElement('span'); sp.style.whiteSpace = 'nowrap'; sp.textContent = part; f.appendChild(sp); } else f.appendChild(document.createTextNode(part)); }); t.replaceWith(f); }); });
// (4 Dec, Krispin: lock the content width) desktop: header and section text sit in a centred band bandW layout px wide (1600 = 16:9 at
// the 900 tuning height); the scenes stay full width. GX(W): the side gutter for a stage W wide (band inset + wmHdrX of the band)
const GX = W => { const B = (!mobile && (C.bandOn ?? 1)) ? Math.min(W, C.bandW ?? 1600) : W; return (W - B) / 2 + (C.wmHdrX ?? 0.035) * B; };
// (4 Dec, Sara call 17:00) only the J and K cards keep the band; the header, logo and section text go back to the full-width gutter
// (wmHdrX of the stage, as before the band). GXP = the page gutter; bandPage 1 puts the page back in the band
const GXP = W => (C.bandPage ?? 0) ? GX(W) : (C.wmHdrX ?? 0.035) * W;
const VW = () => innerWidth / vpScale(), VH = () => innerHeight / vpScale();
// Scroll distances are set at the reference height vhRef and scale with the screen height, clamped
/* (17 Dec, Octo, AS-228) phones and tablets: the browser bar showing or hiding changes innerHeight by 50 to 120 px, but ScrollTrigger does
   not re-measure for it (ignoreMobileResize). Every stop (I, J, K, the room, M to O) was then worked out at the new height while the page
   stayed laid out at the old one: J lost its lock, glides landed between sections, and one swipe ran from J's first step into K. On a
   touch screen the scroll scale now keeps the height it was laid out at, and only takes a new one when the width changes (rotation).
   vhStableOn 0 = as before */
const vhTouch = (C.vhStableOn ?? 1) && (window.__axVhStable || (('ontouchstart' in window) && matchMedia('(pointer: coarse)').matches));
const vhS = { h: innerHeight, w: innerWidth };
const vhUse = () => { if (!vhTouch) return innerHeight; if (innerWidth !== vhS.w){ vhS.w = innerWidth; vhS.h = innerHeight; } return vhS.h; };
const vk = () => Math.min(C.vhMax, Math.max(C.vhMin, vhUse() / Math.max(100, C.vhRef)));
const unitPx = () => C.scrollLen * vk();

// ---------- Logo source ----------
const logoSvg = el.logo ? el.logo.querySelector('svg') : null;
const vb = logoSvg && logoSvg.viewBox && logoSvg.viewBox.baseVal && logoSvg.viewBox.baseVal.width ? logoSvg.viewBox.baseVal : { width:1226, height:234 };
const WM_W = vb.width, WM_H = vb.height;
const WM_PATHS = logoSvg ? [...logoSvg.querySelectorAll('path')].map(p => p.getAttribute('d')) : [];

// ---------- Fits (once per screen size, settings, font load and menu state) ----------
const menu = { open:false, lastFocus:null };
let fitKey = '', fontsReady = 0, heroMsgSize = C.heroMsgSize, wmHeroW = C.heroLogoW, heroFontPx = 0, heroFig = 0;
// Type scale (28 Oct): every text uses one named level. Desktop size tX is set at 1440 and follows the stage width up to typeCapW
// (never below the mobile size); mobile size tXM is set at 390 and holds below it (minimum), following the width up to 430. Written as --t-<level> on the root.
const LEVELS = ['D1', 'D2', 'D3', 'Statement', 'Heading', 'BodyL', 'Body', 'Caption'];
// (3 Nov) Short screens: each level is also capped by the screen height against the tuning height (typeRefHM on mobile, typeRefH
// on desktop), the same way the 3D scene scales, so text and shapes shrink together. At or above the tuning height nothing changes.
const typeHK = () => Math.min(1, VH() / Math.max(100, mobile ? (C.typeRefHM || 844) : (C.typeRefH || 900)));
function levelPx(n){ const W = VW(), d = C['t' + n], m = C['t' + n + 'M'], hk = typeHK();
  // (3 Nov) mobile minimum for running text (Body, Caption): typeMinM px, the floor for the smallest supported phone (360 x 780)
  if (mobile){ const v = m * Math.min(Math.min(Math.max(W, 390), 430) / 390, hk); return (n === 'Body' || n === 'Caption') ? Math.max(Math.min(m, C.typeMinM ?? 14), v) : v; }
  const bk = bigK(); if (bk > 1) return d * Math.max(1, Math.min(innerWidth, C.typeCapW || 1600) / 1440 / bk);   // (4 Dec) total = max(k, the width growth up to typeCapW): continuous at k = 1
  return Math.max(m * hk, d * Math.min(Math.min(W, C.typeCapW || 1600) / 1440, hk)); }
// (3 Nov) safe area: text keeps this far from the bottom edge, plus the phone's home bar inset where the browser reports one
let safeInset = 0;
{ const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden';
  document.body.appendChild(pr); const rd = () => { safeInset = pr.offsetHeight || 0; }; rd(); addEventListener('resize', rd); }
const safeB = () => (C.safeBottomPx ?? 32) + safeInset;
const lMb = () => (C.labBigOn ?? 1) ? 1 / bigK() : 1;   // (5 Dec, Krispin 14:50) the L triggers' ring (and the line and label clearance tied to it) shrink with the labels on large screens
function setTypeVars(){ const r = document.documentElement.style; r.setProperty('--labbig', (C.labBigOn ?? 1) ? (1 / bigK()).toFixed(4) : '1');   // (4 Dec, Krispin 15:26, B) K and L labels keep their 1440 x 900 size on large screens: the stage scale k is divided out
  for (const n of LEVELS) r.setProperty('--t-' + n.toLowerCase(), levelPx(n).toFixed(2) + 'px');
  r.setProperty('--wws', String(C.wwdScale ?? 1)); }   // (3 Nov) What we do statement size, a multiple of the Statement level
// hero anchors (share of the stage height): the logo centre and the statement centre. heroCentre = 1 centres the whole hero
// group (logo, statement, CTA) on the screen; otherwise the logo centre sits at wmHeroY as set
let heroY = C.wmHeroY, heroMY = C.heroMsgY;
// copyOnSphere = 1: the E copy column is centred on the sphere's centre as framed at keyframe E (stage px from the top);
// worked out once per screen size from the keyframe E camera, so the column does not drift while the camera moves
let sphereAtE = null, sphereAtG = null, sphereAtH = null;
// the sphere centre on screen (stage px) as framed by a keyframe's camera; .y from the top, .x from the left
function sphereOnScreen(id){
  const E = KFA[id], W = VW(), H = VH(), cam = new THREE.PerspectiveCamera(baseFov(), W / Math.max(1, H), 0.1, 200), o = E.camOrbit * Math.PI / 180, d = Math.max(0.05, E.dist);
  cam.position.set(E.aimX + Math.sin(o) * d, E.camY, C.aimZ + Math.cos(o) * d); cam.up.set(0, 1, 0);
  cam.lookAt(E.aimX, E.camLook, C.aimZ); cam.rotateZ(E.camRoll * Math.PI / 180); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const r = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), u = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
  const c = new THREE.Vector3(E.aimX, E.camLook, C.aimZ).addScaledVector(r, E.sphX).addScaledVector(u, E.sphY).project(cam);
  return { x:(c.x + 1) / 2 * W, y:(1 - c.y) / 2 * H };
}
const sphereScreenY = () => sphereOnScreen('E').y;
if (document.fonts){ document.fonts.ready.then(() => { fontsReady++; }); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { fontsReady++; }); }
function fitOnce(e, name, cap, avail, height){ if (!e) return;
  e.style.setProperty(name, cap); const h = height ? height() : e.offsetHeight;
  let k = Math.max(0.15, Math.min(cap, cap * avail / Math.max(1, h))); e.style.setProperty(name, k.toFixed(4));
  // (3 Nov) second pass: line wrapping changes with the size, so measure again and correct if it still overflows
  const h2 = height ? height() : e.offsetHeight; if (h2 > avail + 0.5){ k = Math.max(0.15, k * avail / Math.max(1, h2)); e.style.setProperty(name, k.toFixed(4)); } }
// hero group: statement plus text CTA below it (CTA at 40/70 of the statement size, gap 0.325 em of the CTA size)
const ctaGap = () => 0.325 * 0.5714 * parseFloat(el.statement.style.fontSize || 0);
// ctaBottom > 0: the CTA sits that many px above the bottom of the screen and leaves the hero group (mobile)
const ctaDocked = () => !!el.cta && C.ctaBottom > 0;
const heroMsgYv = H => (C.heroMsgY ?? 0.5) * H;
function heroGroupHeight(){ return el.statement.offsetHeight + (el.cta && !ctaDocked() ? ctaGap() + el.cta.offsetHeight : 0); }
let heroCtaPx = 0;
function setHeroFont(px, ctaPx){ el.statement.style.fontSize = px + 'px'; el.statement.style.lineHeight = heroFig ? Math.round(px * 1.276) + 'px' : '';   /* (3 Dec) Figma auto line height: size x 1.276, whole px */ if (el.cta) el.cta.style.fontSize = el.sub ? '' : (ctaPx || 0.5714 * px) + 'px'; }   /* (20 Nov) with the subheader, the hero button keeps its CSS size */
function stepFits(){
  if (isStatic){ const nav = el.menu && el.menu.querySelector('nav'); if (nav && menu.open) fitOnce(nav, '--mf', 1, innerHeight - (C.heroHdrPx + 0.04 * innerHeight) - 32); return; }
  const key = [VW(), VH(), typeK, fontsReady, menu.open].join('|');
  if (key === fitKey) return; fitKey = key;
  const H = VH(), W = VW(), avail = H - C.heroHdrPx - 16 - safeB();
  setTypeVars();
  // fits: text keeps its level size and shrinks only when a screen is too short for it
  fitOnce(el.copy, '--tsc', 1, avail);
  /* (9 Dec, Sara call item 5, Krispin) mobile: the hero subheader at the size of the next section's body copy (E), read from it */
  if (el.sub){ const ep = mobile && el.copy ? el.copy.querySelector('.ax-copy-block p') : null; el.sub.style.fontSize = ep ? (parseFloat(getComputedStyle(ep).fontSize) * (((cfg.story || {}).eMobTextK) ?? 1.25)).toFixed(2) + 'px' : ''; }   /* E's mobile copy is that size times eMobTextK (eexp.js) */
  fitOnce(el.question, '--tsq', 1, avail);
  if (el.wwd) fitOnce(el.wwd, '--tsw', 1, avail);
  el.claims.style.paddingTop = (C.heroHdrPx + 16) + 'px'; el.claims.style.paddingBottom = '32px';
  fitOnce(el.claims, '--clf', 1, avail, () => el.row.offsetHeight + (el.note ? el.note.offsetHeight + el.note.offsetTop - el.row.offsetTop - el.row.offsetHeight : 0));
  // (3 Nov) mobile: the claims are centred on the whole screen (like what we do, problem, solution), kept below the header and
  // inside the bottom safe area; desktop keeps centring in the band below the header
  if (mobile){ const hc = el.row.offsetHeight + (el.note ? el.note.offsetHeight + el.note.offsetTop - el.row.offsetTop - el.row.offsetHeight : 0), t0 = C.heroHdrPx + 16;
    el.claims.style.justifyContent = 'flex-start'; el.claims.style.paddingBottom = '0px';
    el.claims.style.paddingTop = Math.min(Math.max(t0, H / 2 - hc / 2), Math.max(t0, H - safeB() - hc)) + 'px'; }
  else el.claims.style.justifyContent = '';
  // hero group: logo + gap + statement + CTA, logo centre fixed at wmHeroY (or the whole group centred: heroCentre)
  { const cap = typeK; setHeroFont(levelPx('D2'));   // measured at the full level size; the logo keeps its own width (heroLogoW)
    const msgPer = heroGroupHeight() / cap, logoPer = C.heroLogoW * W * (WM_H / WM_W), gapPer = 109 * W / 1440, Cy = C.wmHeroY * H;
    const k3 = (W - 32) / Math.max(1, C.heroLogoW * W);   // the hero logo never runs into the side margins
    let tsH;
    if (C.heroCentre){
      // with the CTA at the bottom, the centred group keeps clear of it by the same margin at the top
      const ctaRoom = ctaDocked() ? 2 * (el.cta.offsetHeight + C.ctaBottom + 16) : 48;
      tsH = Math.max(0.15, Math.min(cap, (H - ctaRoom) / Math.max(1, msgPer + gapPer + logoPer), k3));
      const G = (msgPer + gapPer + logoPer) * tsH, cy = (H - G) / 2 + logoPer * tsH / 2;
      heroY = cy / H; heroMY = (cy + logoPer * tsH / 2 + gapPer * tsH + msgPer * tsH / 2) / H;
    } else {
      const k1 = (H - 24 - Cy) / Math.max(1, msgPer + gapPer + logoPer / 2), k2 = (Cy - 24) / Math.max(1, logoPer / 2);
      tsH = Math.max(0.15, Math.min(cap, k1, k2, k3)); heroY = C.wmHeroY; heroMY = C.heroMsgY;
    }
    heroMsgSize = C.heroMsgSize * tsH; wmHeroW = C.heroLogoW * tsH; heroFontPx = levelPx('D2') * tsH / cap; heroCtaPx = 0;
    // stacked hero (30 Oct, heroStack): the statement (level heroLevel) is centred on the screen at heroMsgY; the logo sits above
    // it at heroLogoRatio of the statement's width, heroGapEm of the statement size apart; the CTA keeps the Display 2 based
    // size and sits at ctaY (or docked at the bottom on mobile). Shrinks only when the screen is too short.
    if (C.heroStack){
      const lvl = C.heroLevel || 'D1', ctaBase = 0.5714 * levelPx('D2');
      setHeroFont(levelPx(lvl), ctaBase);
      const sw = el.statement.offsetWidth, sh = el.statement.offsetHeight, fpx = levelPx(lvl);
      const lw = (C.heroLogoRatio ?? 0.28) * sw, lh = lw * (WM_H / WM_W), gp = (C.heroGapEm ?? 0.4) * fpx;
      const top0 = 24, room = Math.min(heroMsgYv(H) - top0, H - heroMsgYv(H) - (ctaDocked() ? el.cta.offsetHeight + C.ctaBottom + 16 : 24));
      const need = Math.max(sh / 2 + gp + lh, sh / 2), kw = (!ctaDocked() && !mobile && C.heroStmtPx) ? C.heroStmtPx * W / (C.heroFrameW || 2560) / fpx : 1, k = Math.max(0.15, Math.min(kw, room / Math.max(1, need), (W - 32) / Math.max(1, sw)));
      heroMY = C.heroMsgY; heroFontPx = fpx * k; heroCtaPx = ctaBase * Math.min(1, k * 1.0);
      wmHeroW = lw * k / W; heroY = (heroMY * H - sh * k / 2 - gp * k - lh * k / 2) / H;
      setHeroFont(heroFontPx, heroCtaPx);
      /* (3 Dec, final copy, Sara's Figma 1440 x 900) desktop: logo 211.7 px wide, 50 below it the statement at 74 px (two lines), 20 below
         the subheader box (35), 50 below the button (52); the group (435.4) centred on the screen. Scales with min(W/1440, H/900) */
      if (!mobile && !ctaDocked() && (C.heroFig ?? 1)){
        const s9 = Math.min(W / 1440, H / 900); heroFig = s9; heroFontPx = 74 * s9; setHeroFont(heroFontPx, heroCtaPx);
        const sh9 = el.statement.offsetHeight, lw9 = 211.7 * s9, lh9 = lw9 * (WM_H / WM_W), T9 = (H - (lh9 + 50 * s9 + sh9 + 20 * s9 + 35 * s9 + 50 * s9 + 52 * s9)) / 2;
        heroFig = s9; wmHeroW = lw9 / W; heroY = (T9 + lh9 / 2) / H; heroMY = (T9 + lh9 + 50 * s9 + sh9 / 2) / H; } else heroFig = 0;
      /* (30 Nov, Krispin) mobile as desktop: logo, statement, subheader and button as one group, centred between the top margin and
         "Scroll to explore" (24 px clear of each); the statement shrinks only when the group does not fit */
      if (mobile && !ctaDocked() && el.sub && el.cta){
        const fix = () => (C.heroSubGap ?? 20) + el.sub.offsetHeight + (C.heroBtnGapM ?? 40) + el.cta.offsetHeight;
        const cueTop = el.scue ? H - el.scue.offsetHeight - (C.scueBottom ?? 32) : H - 24, A = cueTop - 24 - 24;
        const k2 = Math.max(0.15, Math.min(k, (A - fix()) / Math.max(1, sh + gp + lh)));
        if (k2 < k){ heroFontPx = fpx * k2; heroCtaPx = ctaBase * Math.min(1, k2); setHeroFont(heroFontPx, heroCtaPx); }
        const kk = Math.min(k, k2), G = (lh + gp) * kk + el.statement.offsetHeight + fix(), T = Math.min(24 + Math.max(0, A - G), Math.max(24 + Math.max(0, (A - G) / 2), H * (C.heroMobC ?? 0.5) - G / 2));   /* (9 Dec, Krispin) the group sits lower: centred on heroMobC of the screen, never closer than 24 px to Scroll to explore */
        heroMY = (T + (lh + gp) * kk + el.statement.offsetHeight / 2) / H; wmHeroW = lw * kk / W; heroY = (T + lh * kk / 2) / H; }
    }
  }
  sphereAtE = C.copyOnSphere ? sphereScreenY() : null;
  sphereAtG = KFA.G ? sphereOnScreen('G') : null; sphereAtH = KFA.H ? sphereOnScreen('H') : null;
  if (el.problem) fitOnce(el.problem, '--tsp', 1, avail);
  if (el.solution) fitOnce(el.solution, '--tss', 1, avail);   // the what-we-do statement is centred on the sphere at G
  // menu items
  const nav = el.menu && el.menu.querySelector('nav'); if (nav && menu.open && !el.menu.querySelector('.ax-menu-dd.is-open')){ const ls = nav.querySelector('.ax-menu-list'); fitOnce(nav, '--mf', 1, nav.clientHeight || (H - (C.heroHdrPx + 0.04 * H) - 32) * vpScale(), ls ? () => ls.offsetHeight : undefined); }   // (7 Dec) the list fits the space above the pinned Contact us, all groups closed
}

// Logo and hamburger positions (written by the scene each frame, or once in the static layout)
const wmSm = { off:null, m:null, t:0 };
const logoRect = { x:0, y:0, w:0, h:0 }, logoDock = { y:0, h:0 };   // (8 Dec) logoDock: the logo as docked in the header (where it ends up), for the J card

// ---------- Header and menu ----------
function placeHeader(){
  const k = isStatic ? 1 : vpScale(), W = isStatic ? innerWidth : VW(), H = isStatic ? innerHeight : VH(), cy = mobile ? (C.wmHdrY + C.wmHdrH / 2) * H * k : C.heroHdrPx / 2 * k, side = (isStatic ? C.wmHdrX * W : GXP(W)) * k;
  for (const b of [el.toggle, el.close]){ if (!b) continue; const c = b === el.toggle && logoRect.h > 0 ? logoRect.y + logoRect.h / 2 : cy; b.style.top = (c - 22) + 'px'; b.style.right = (side - 10) + 'px'; }   // (7 Dec, Krispin) the menu button centred on the docked logo's own box, as the nav bar
  const docked = wmSm.m === null ? 0 : clamp01((wmSm.m - 0.6) / 0.4);
  if (el.toggle){ el.toggle.style.opacity = docked; el.toggle.style.visibility = docked > 0.01 ? 'visible' : 'hidden'; }
  /* (5 Dec, Krispin; Sara's Figma nav) the nav bar: with the docked logo (after the hero), right edge on the page gutter, centred on the
     logo; Figma sizes at 1440 x 900 times the stage scale, and smaller on narrower windows so it never reaches the logo */
  if (el.nav && !mobile){ const ns = el.nav.style, nk0 = Math.min(1, innerWidth / 1440), nb = navBase(), lgW = (mobile ? C.wmHdrH * H * k : HDR_PX()) * WM_W / WM_H, nav0 = Math.max(0, innerWidth - 2 * side - lgW - 40 * k), nk = nb > 0 ? Math.min(nk0, nav0 / nb) : nk0; /* room: the page width less both gutters, the docked logo and 40 px */ ns.setProperty('--nk', nk.toFixed(4)); ns.top = (logoRect.h > 0 && docked > 0 ? logoRect.y + logoRect.h / 2 : cy) + 'px';   /* (5 Dec, Krispin 16:11) Figma sizes as drawn (22 px links), not grown with the stage on large screens (as the K and L labels); centred on the docked logo itself (Figma: logo, links and pill share one centre line) */ ns.right = side + 'px'; ns.opacity = docked; ns.visibility = docked > 0.01 ? 'visible' : 'hidden'; if (docked <= 0.01) navClose(); }
  if (el.logo){ const s = el.logo.style; s.left = logoRect.x + 'px'; s.top = logoRect.y + 'px'; s.width = logoRect.w + 'px'; s.height = logoRect.h + 'px'; }
  if (el.menu){ const lg = el.menu.querySelector('.ax-menu-logo'), nav = el.menu.querySelector('nav'), lh = mobile ? C.wmHdrH * H * k : HDR_PX();
    if (lg){ lg.style.left = side + 'px'; lg.style.top = (mobile ? C.wmHdrY * H * k : C.heroHdrPx / 2 * k - lh / 2) + 'px'; lg.style.height = lh + 'px'; lg.style.width = (lh * WM_W / WM_H) + 'px'; }
    if (nav){ nav.style.left = side + 'px'; nav.style.right = side + 'px'; nav.style.top = ((C.heroHdrPx + 0.04 * H) * k) + 'px'; }
    { const cta = el.menu.querySelector('.ax-menu-cta'); if (cta){ cta.style.left = side + 'px'; if (cta.offsetHeight) el.menu.style.setProperty('--mcta', cta.offsetHeight + 'px'); } } }
}
function menuDD(open){ if (!el.menu) return; el.menu.querySelectorAll('.ax-menu-dd').forEach(d => { const on = d === open, b = d.querySelector('.ax-menu-b'), p = d.querySelector('.ax-menu-p');
  d.classList.toggle('is-open', on); if (b) b.setAttribute('aria-expanded', String(on)); if (p) p.hidden = !on; }); }
function setMenu(open){
  if (!el.menu || menu.open === open) return;
  menu.open = open; el.toggle && el.toggle.setAttribute('aria-expanded', String(open));
  if (open){ menu.lastFocus = document.activeElement; document.documentElement.style.overflow = 'hidden'; document.body.style.overflow = 'hidden';
    menuDD(null); el.menu.hidden = false; stepFits(); void el.menu.offsetWidth; el.menu.classList.add('is-open');
    setTimeout(() => { const a = el.menu.querySelector('.ax-menu-list a, .ax-menu-b'); a && a.focus(); }, 30); }
  else { el.menu.classList.remove('is-open'); document.documentElement.style.overflow = ''; document.body.style.overflow = '';
    setTimeout(() => { if (!menu.open) el.menu.hidden = true; }, 260);
    (menu.lastFocus && menu.lastFocus.focus ? menu.lastFocus : el.toggle).focus(); }
}
// (5 Dec, Krispin) nav bar and footer links: sections jump with axHero.goTo, K capabilities with axHero.goK; pages that do not exist yet
// are # placeholders that do nothing (data-ax-ph). Dropdowns open on hover and on click, close on mouse-out, a click outside or Escape
let navW1 = 0; function navBase(){ if (!navW1 && el.nav){ const ns = el.nav.style, o = ns.getPropertyValue('--nk'), v = ns.visibility; ns.setProperty('--nk', '1'); navW1 = el.nav.scrollWidth; ns.setProperty('--nk', o || '1'); if (document.fonts && document.fonts.status !== 'loaded') { const w = navW1; navW1 = 0; return w; } } return navW1; }   // the bar's width at Figma size (once the fonts are in)
function navClose(except){ if (!el.nav) return; el.nav.querySelectorAll('.ax-nav-dd.is-open').forEach(d => { if (d === except) return; d.classList.remove('is-open'); const b = d.querySelector('.ax-nav-b'); if (b) b.setAttribute('aria-expanded', 'false'); }); }
function navOpen(d){ navClose(d); d.classList.add('is-open'); const b = d.querySelector('.ax-nav-b'); if (b) b.setAttribute('aria-expanded', 'true'); }
if (el.nav){
  el.nav.querySelectorAll('.ax-nav-dd').forEach(d => { let t = 0; const b = d.querySelector('.ax-nav-b');
    d.addEventListener('mouseenter', () => { clearTimeout(t); navOpen(d); }); d.addEventListener('mouseleave', () => { t = setTimeout(() => { d.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); }, 150); });
    b.addEventListener('click', e => { e.preventDefault(); if (d.classList.contains('is-open')) navClose(); else navOpen(d); }); });
  addEventListener('click', e => { if (!el.nav.contains(e.target)) navClose(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && el.nav.querySelector('.ax-nav-dd.is-open')){ const o = el.nav.querySelector('.ax-nav-dd.is-open .ax-nav-b'); navClose(); if (o) o.focus(); } });
}
document.querySelectorAll('[data-ax="nav"] a, [data-ax="footer"] .ax-f-col a, [data-ax="footer"] .ax-f-cta').forEach(a => a.addEventListener('click', e => {
  if ((a.getAttribute('href') || '#').charAt(0) !== '#') return;   // (10 Dec, Krispin) subpage links navigate normally
  e.preventDefault(); navClose(); if (!window.axHero) return;
  const g = a.getAttribute('data-ax-go'), kc = a.getAttribute('data-ax-gok');
  if (g) window.axHero.goTo(g); else if (kc && window.axHero.goK) window.axHero.goK(+kc); }));
// (10 Dec, Krispin) links from the subpages to homepage sections: home.html?go=J opens the homepage at section J, ?gok=N at K
// capability N, as the nav bar's own links, once the page has loaded (the loader has gone)
/* (17 Dec, Octo, AS-225: Explore insights, then the browser's Back, opened the homepage at the top instead of where the visitor had
   been) leaving the homepage stores the section in view (pagehide, below); a back/forward visit opens at that section again, as a
   ?go= link does, ahead of any ?go= still in the address. backRestore 0 = always the top, as before */
{ const p = new URLSearchParams(location.search); let back = null;
  try { const nv = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; if ((C.backRestore ?? 1) && nv && nv.type === 'back_forward'){ back = sessionStorage.getItem('ax-home-sec'); if (back === 'A') back = null; } } catch (e) {}
  const g = back || p.get('go'), kc = back ? null : p.get('gok');
  if (g || kc){ const t0 = performance.now(), run = () => { if (performance.now() - t0 > 20000) return;
    if (!window.axHero || document.documentElement.classList.contains('ax-loading')){ setTimeout(run, 100); return; }
    setTimeout(() => { if (back === 'K' && +sessionStorage.getItem('ax-home-k') > 0 && window.axHero.goK) window.axHero.goK(0, +sessionStorage.getItem('ax-home-k')); else if (g) window.axHero.goTo(g); else if (window.axHero.goK) window.axHero.goK(+kc); }, 300); }; run(); } }
if (el.toggle) el.toggle.addEventListener('click', () => setMenu(true));
if (el.close) el.close.addEventListener('click', () => setMenu(false));
if (el.menu){
  el.menu.addEventListener('click', e => { const tg = e.target; if (tg === el.menu || tg.tagName === 'NAV' || (tg.classList && tg.classList.contains('ax-menu-list'))) setMenu(false); });
  // (7 Dec, Krispin) the desktop nav in the mobile menu: groups open as an accordion, one at a time
  el.menu.querySelectorAll('.ax-menu-dd').forEach(d => { const b = d.querySelector('.ax-menu-b');
    b.addEventListener('click', e => { e.preventDefault(); menuDD(d.classList.contains('is-open') ? null : d); }); });
  // links as on the desktop nav: sections with axHero.goTo (the mark reveal for far jumps), K capabilities with axHero.goK, and close
  // the menu; # placeholders (data-ax-ph) do nothing
  el.menu.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href') || '';
    if (href.charAt(0) !== '#') return;   // real page links navigate normally
    e.preventDefault(); if (a.hasAttribute('data-ax-ph')) return;
    const g = a.getAttribute('data-ax-go'), kc = a.getAttribute('data-ax-gok'); setMenu(false); if (!window.axHero) return;
    if (g) window.axHero.goTo(g); else if (kc && window.axHero.goK) window.axHero.goK(+kc); }));
}
addEventListener('keydown', e => {
  if (!menu.open) return;
  if (e.key === 'Escape'){ e.preventDefault(); setMenu(false); return; }
  if (e.key === 'Tab'){ const f = [...el.menu.querySelectorAll('a, .ax-menu-b')].filter(n => n.offsetParent); if (el.close) f.push(el.close);
    const i = f.indexOf(document.activeElement); e.preventDefault();
    f[e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length].focus(); }
});
if (el.logo) el.logo.addEventListener('click', e => { if ((el.logo.getAttribute('href') || '').charAt(0) === '#'){ e.preventDefault(); if (window.axHero && window.axHero.goTo) window.axHero.goTo('A'); else scrollTo({ top:0, behavior:'smooth' }); } });   // (3 Dec) far jumps use the mark reveal

// ---------- Fallbacks ----------
// Static layout for no WebGL, reduced motion, or a device too slow for the scene: the hero becomes a normal page section
// with every text visible in reading order, and the page logo shows in the header.
let isStatic = false, renderer = null, st = null;
const figText = el.fig.map(f => f ? f.textContent : '');
// mobile layout unit: on phones 1% of the width is replaced by a fixed mobileUnit (px) for the logo and the spacing (text uses levels)
function typeFactor(w){ return innerWidth > 767 ? 1 : (C.mobileUnit || 9.283) / Math.max(1, w / 100); }
function staticLayout(){
  const W = innerWidth, H = innerHeight, mob = W <= 767;
  if (mob !== mobile) setProfile(mob);
  typeK = typeFactor(W);
  stage.style.setProperty('--vw', (W / 100) + 'px'); stage.style.setProperty('--tvw', (W / 100 * typeK) + 'px');
  logoRect.h = mobile ? C.wmHdrH * H : HDR_PX(); logoRect.w = logoRect.h * WM_W / WM_H; logoRect.x = Math.max(16, C.wmHdrX * W); logoRect.y = mobile ? C.wmHdrY * H : C.heroHdrPx / 2 - logoRect.h / 2;
  setTypeVars(); el.copy.style.setProperty('--tsc', 1); el.claims.style.setProperty('--clf', 1);
  wmSm.m = 1; placeHeader();
}
function goStatic(reason){
  if (isStatic) return; const at = (() => { try { return st && window.__axSec ? window.__axSec() : null; } catch (e) { return null; } })(); isStatic = true; try { if (snap.anim) cancelAnimationFrame(snap.anim); clearTimeout(snap.timer); mLockOn = jLock = false; document.documentElement.style.overflow = ''; } catch (e) {} window.__axAt = null; window.__axLMGate = null;
  if (window.__axGoStatic) setTimeout(() => window.__axGoStatic(reason, at), 0);   /* (27 Dec, Octo, AS-243) the full fallback page (ax-static.js); the plain layout below stays under it if that file cannot load */
  try { window.__axLoaded && window.__axLoaded(); } catch (e) {}
  if (st){ st.kill(true); st = null; }
  if (renderer){ try { renderer.dispose(); } catch (e) {} }
  root.classList.add('ax-static'); document.documentElement.classList.add('ax-static-page');
  for (const e of [stage, el.statement, el.sub, el.cta, el.scue, el.question, el.copy, el.title, ...el.blocks, el.claims, ...el.claim, ...el.fig, ...el.line, el.note, el.wwd, el.problem, el.solution]) if (e) e.removeAttribute('style');
  el.fig.forEach((f, i) => { if (f) f.textContent = figText[i]; });
  if (el.fallback && el.fallback.children.length) el.fallback.hidden = false;   // optional still image, shown only in the static layout
  staticLayout(); addEventListener('resize', staticLayout);
  root.setAttribute('data-ax-mode', 'static');
  console.info('Astraeus hero: static layout (' + reason + ')');
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
/* (3 Dec, Krispin) navigation jumps of more than one section: Lusion-style mark reveal.
   Cover: navy panel fades in with the A mark centred (revealCover s). Jump: instant, under the cover, scene settled.
   Reveal: the mark becomes a window and grows until the target fills the screen (revealOpen s, 0.805: 3 Dec, Krispin, A visible 15% longer). Reduced motion: plain cross-fade. */
let revealBusy = false, goQ = null;   // goQ (22 Dec, Octo): a nav link clicked while the A cover plays; taken once it ends
window.__axReveal = (j, o) => markReveal(j, o);   // dev hook (tests)
function markReveal(jump, o = {}){
  if (revealBusy) return; revealBusy = true;
  const NS = 'http://www.w3.org/2000/svg', W = innerWidth, H = innerHeight, rm = reducedMQ.matches;
  const tCover = (o.cover ?? C.revealCover ?? 0.35) * 1000, tOpen = (o.open ?? C.revealOpen ?? 0.805) * 1000;
  const src = [...document.querySelectorAll('.ax-logo svg path')].slice(0, 2).map(p => p.getAttribute('d'));
  const ov = document.createElement('div'); ov.className = 'ax-reveal'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `<svg xmlns="${NS}" width="${W}" height="${H}"><rect class="c" width="${W}" height="${H}" fill="${C.revealColor || '#001334'}"/><g class="m" fill="#fff">${rm ? '' : src.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
  document.body.appendChild(ov);
  const cov = ov.querySelector('.c'), mk = ov.querySelector('.m');
  /* (3 Dec, Krispin) solid A: the mark stays opaque and grows; the navy cover fades out behind it, so the page appears by a fade,
     never through the letter (section motion inside the letter read as a jump). The A is gone by a third of the screen height. */
  const OX = 147, OY = 115, s0 = (W < 768 ? (C.revealMarkM ?? 48) : (C.revealMark ?? 64)) / 231, sEnd = Math.hypot(W, H) * 1.3 / 70, hGone = H * (C.revealMarkGone ?? 0.33);
  const tf = sc => `translate(${W / 2} ${H / 2}) scale(${sc}) translate(${-OX} ${-OY})`;
  mk.setAttribute('transform', tf(s0));
  const block = e => e.preventDefault(), keys = e => { if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) e.preventDefault(); };
  addEventListener('wheel', block, { passive:false }); addEventListener('touchmove', block, { passive:false }); addEventListener('keydown', keys);
  const tween = (ms, f) => new Promise(res => { const t0 = performance.now(); const tick = now => { const k = Math.min(1, Math.max(0, (now - t0) / ms)); f(k); k < 1 ? requestAnimationFrame(tick) : res(); }; requestAnimationFrame(tick); });
  const end = () => { removeEventListener('wheel', block); removeEventListener('touchmove', block); removeEventListener('keydown', keys); ov.remove(); revealBusy = false; if (goQ){ const q = goQ; goQ = null; setTimeout(() => window.axHero && window.axHero.goTo(q), 30); } };
  (async () => {
    try {
      await tween(rm ? 200 : tCover, k => { ov.style.opacity = String(1 - Math.pow(1 - k, 3)); });
      await jump();
      // (3 Dec) hold the cover until the new section draws steadily (the first frame into N set up its morph for 1.17 s)
      await new Promise(res => { let n = 0, last = performance.now(); const t0 = last; const f = now => { n = now - last < 34 ? n + 1 : 0; last = now; (n >= 3 || now - t0 > 2500) ? res() : requestAnimationFrame(f); }; requestAnimationFrame(f); });
      if (rm){ await tween(300, k => { ov.style.opacity = String(1 - k); }); return; }
      await tween(tOpen, k => {
        const sc = s0 * Math.pow(sEnd / s0, Math.pow(k, 2.2)), hm = 231 * sc;
        mk.setAttribute('transform', tf(sc));
        const g = Math.min(1, Math.max(0, (hm - 231 * s0) / Math.max(1, hGone - 231 * s0)));
        mk.style.opacity = String(1 - g * g * (3 - 2 * g));
        cov.style.opacity = String(1 - k * k * (3 - 2 * k));
      });
    } finally { end(); }
  })();
}
window.__axFoundText = foundText;
if (reducedMQ.matches){ goStatic('reduced motion'); return; }
if (window.__axStaticOn){ goStatic(window.__axStaticOn); return; }   // (27 Dec, Octo, AS-243) the scene arrived after the fallback page had taken over
try { renderer = new THREE.WebGLRenderer({ canvas:el.canvas, antialias:false, powerPreference:'high-performance' }); }
catch (e){ goStatic('no WebGL'); return; }
if (reducedMQ.addEventListener) reducedMQ.addEventListener('change', e => { if (e.matches) goStatic('reduced motion'); });
renderer.debug.onShaderError = () => goStatic('shader error');
el.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); goStatic('WebGL context lost'); });
// Low-power devices: start reduced on weak hardware, then step down by measured frame rate (pixel ratio 1, then fewer
// particles, then the static layout)
const lowSpec = (navigator.deviceMemory && navigator.deviceMemory <= C.lowMemoryGB) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= C.lowCores);
/* (17 Dec, Octo, AS-228) phones: iOS and Android close and reload a tab that uses too much memory (QA's iPhone recording and Veljko's
   phone: back to the loader and the hero, mostly at the building). iPhones report neither deviceMemory nor few cores, so they ran the
   full desktop particle counts (the building alone about 1.6 million points). Phones now draw at pixel ratio phonePr (1.5) and build the building at phoneKCount (0.4) of its points;
   phoneCountK 1 = as before */
const phoneDev = !!window.__axPhone || (('ontouchstart' in window) && matchMedia('(pointer: coarse)').matches && Math.min(screen.width || innerWidth, screen.height || innerHeight) <= 820);
/* (17 Dec, Octo, AS-228) the reload came at the building's steps 1 and 2 even at the lower counts: the product collages in the card are
   desktop-size DOM (up to 1584 x 1245 px) scaled down, and will-change plus the opacity and translate transitions gave each collage and
   each of its panels a layer of its own. Safari keeps such a layer at the unscaled size times the pixel ratio (about 70 MB for one
   collage on a 3x phone, several at once during a swap). On phones the collages and panels now have no layer of their own: they are
   painted at the size shown, and appear without the fade. phoneLiteK 0 = as before */
if (phoneDev && (C.phoneLiteK ?? 1)){ const s = document.createElement('style'); s.textContent = '.ax-k-shotc,.ax-k-shotc--c,.ax-kc-p,.ax-kc .ax-kc-pill,.ax-k-shot.is-swap .ax-k-shotc{will-change:auto!important;transition:none!important}.ax-k-shotc:not(.is-active){display:none!important}'; document.head.appendChild(s); document.documentElement.classList.add('ax-phone'); }
let prCap = lowSpec ? 1 : (phoneDev ? Math.min(2, C.phonePr ?? 1.5) : 2), countK = lowSpec ? C.countStep : (phoneDev ? Math.min(1, C.phoneCountK ?? 0.85) : 1);   /* (17 Dec, Veljko) phones: every scene at 85% of its points */
/* (17 Dec, Octo, Veljko) only the building (K, with the room) is thinned on phones: it holds most of the page's points (1.6 million of about 2). The other scenes keep their full counts. phoneKCount 1 = full building */
const phK = { fr:null, n:0, hid:false };
const kCnt = () => phoneDev ? Math.min(1, C.phoneKCount ?? 0.4) : countK;   /* the building's own figure on phones: phoneCountK does not thin it further */
const perf = { step: lowSpec ? 2 : 0, warm:0, t0:0, frames:0, done:false, low:0, since:0 };
document.addEventListener('visibilitychange', () => { perf.t0 = 0; perf.warm = 0; perf.low = 0; });

/* (22 Dec, Octo, AS-230) Webflow's base CSS hides the overflow of every svg (svg:not(:root)), which outranks the handoff's classes: the
   connector lines (Who We Serve, Client View) are drawn outside a 1 px svg and were cut off */
{ const s = document.createElement('style'); s.textContent = 'svg.ax-k-hov-line,svg.ax-k-link,svg.ax-kc-cvl,svg.ax-pj-lines{overflow:visible!important}'; document.head.appendChild(s); }
let strandN = 1, pjSlots = 0;
// ---------- Renderer ----------
renderer.setPixelRatio(Math.min(devicePixelRatio, prCap));
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(C.colBg);
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
scene.add(camera);
// The scene renders into a linear half-float target, then one pass writes it to the screen in sRGB
const rt = new THREE.WebGLRenderTarget(1, 1, { type:THREE.HalfFloatType });
const outScene = new THREE.Scene(), outCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const outMat = new THREE.ShaderMaterial({
  uniforms:{ tDiffuse:{ value:rt.texture }, uCap:{ value:(C.goldCap ?? 1) ? 1 : 0 } }, depthTest:false, depthWrite:false,
  vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform float uCap; varying vec2 vUv;
    vec3 toSRGB(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }
    // (4 Dec, Krispin 11:22) gold standard E: where overlapping particles add past full brightness the light is scaled back as a
    // whole (hue kept), so dense areas stay gold instead of clipping to yellow and white. Below full brightness nothing changes
    void main(){ vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb; float m = max(c.r, max(c.g, c.b)); if (uCap > 0.5 && m > 1.0) c /= m; gl_FragColor = vec4(toSRGB(c), t.a); }`
});
outScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), outMat));
// (20 Nov) E2 to E4 projector strands: drawn in screen space (px) into the same target after the scene, so they share its output pass
const pjScene = new THREE.Scene(), pjCam = new THREE.OrthographicCamera(0, 1, 0, -1, -1, 1);
let loadSent = false;   // (1 Dec) loader: the first rendered frame releases the page loader two frames later
function render(){
  if (!loadSent){ loadSent = true; requestAnimationFrame(() => requestAnimationFrame(() => { try { window.__axLoaded && window.__axLoaded(); } catch (e) {} })); }
  /* (5 Dec, Krispin 20:44) while lm.js draws the room, only the room's own particles are off here (uLRoomOff); the other particles keep
     drawing at their M fade (uLNon), so nothing switches on at the hand-over. Once they have faded out the room layer is skipped as before */
  const lmH = !!(window.__axLMHide && pts0()), U0 = kMat.uniforms, lmSkip = lmH && U0.uLNon.value < 0.001, lmV = lmSkip ? pts0().visible : false;
  if (lmSkip) pts0().visible = false; U0.uLRoomOff.value = lmH ? 1 : 0;
  renderer.setRenderTarget(rt); renderer.render(scene, camera); if (lmSkip) pts0().visible = lmV; U0.uLRoomOff.value = 0;
  if (pjScene.children.length && pjScene.children[0].visible){ const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(pjScene, pjCam); renderer.autoClear = ac; }
  outMat.uniforms.uCap.value = (C.goldCap ?? 1) ? 1 : 0;
  renderer.setRenderTarget(null); renderer.render(outScene, outCam);
}

// ---------- Particle material ----------
const U = {
  uTime:{value:0}, uAGlow:{value:0}, uANearPx:{value:1e5}, uPR:{value:renderer.getPixelRatio()}, uSize:{value:1}, uMinPx:{value:2.4},
  uCore:{value:1}, uCoreK:{value:70}, uBright:{value:1}, uDepthFade:{value:0.5}, uNear:{value:4}, uFar:{value:8},
  uPulseAmt:{value:0}, uPulseSpeed:{value:1}, uCoreCol:{value:new THREE.Color(C.colCore)},
  uFocus:{value:8.6}, uFocusRange:{value:1.2}, uBokeh:{value:3}, uBlurNear:{value:1}, uBlurFar:{value:1}, uBlurDim:{value:1.25},
  uMaskX:{value:0}, uMaskY:{value:0}, uMaskR:{value:0.55}, uMaskFeather:{value:0.7}, uMaskAspect:{value:1.6}, uMaskAngle:{value:0}, uAspect:{value:1.6},
  uCur:{value:new THREE.Vector2(9, 9)}, uCurOn:{value:0}, uCurAmt:{value:0.6}, uCurR:{value:0.25}, uTanHalf:{value:Math.tan(17.5 * Math.PI / 180)}, uCurVar:{value:0.6}, uCurMode:{value:0}, tFlow:{value:null},
  uCamRight:{value:new THREE.Vector3(1, 0, 0)}, uCamUp:{value:new THREE.Vector3(0, 1, 0)},
  uInsAmp:{value:0.35}, uInsFreq:{value:0.12}, uInsRoll:{value:1}, uInsPhase:{value:0}, uInsVar:{value:0}, uInsInd:{value:0}, uInsTurb:{value:0}, uInsTurbS:{value:0.45}, uInsCalm:{value:0.85},
  uStand:{value:0}, uPivX:{value:-8}, uPivY:{value:0}, uPillarLen:{value:16}, uGather:{value:0}, uWaist:{value:0.6}, uWaistAt:{value:0.6}, uTwist:{value:0}, uTurn:{value:0}, uDustFade:{value:0}, uHold:{value:0},
  uPjOn:{value:0}, uPjN:{value:1}, uPjSharp:{value:1}, uPjPx:{value:0.7}, uPjB:{value:1}, uPjCap:{value:0.97}, uPjNarrow:{value:0.8}, uPjFlow:{value:1}, uPjW:{value:0.02}, uPjRootW:{value:6}, uPjFrW:{value:0.3}, uPjRad:{value:[0, 0, 0]}, uPjUse:{value:[1, 1, 1]}, uPjV:{value:0}, uPjT:{value:0}, uPjWob:{value:1}, uPjDir:{value:Array.from({ length:3 }, () => new THREE.Vector3(-1, 0, 0))}, uPjOut:{value:Array.from({ length:3 }, () => new THREE.Vector3(-1, 0, 0))}, uPjBul:{value:[0, 0, 0]}, uPjP:{value:Array.from({ length:21 }, () => new THREE.Vector3())}, uPjD:{value:Array.from({ length:3 }, () => new THREE.Vector3(1, 1, -10))},
  uSph:{value:0}, uSphR:{value:2}, uSphC:{value:new THREE.Vector3()}, uSphAx:{value:new THREE.Vector3(0, 1, 0)}, uSphWind:{value:2.5}, uSphPrec:{value:0.5}, uSphShell:{value:0.04},
  uSphHalo:{value:1}, uSphSwirl:{value:1}, uSphStagger:{value:0.6}, uSphBright:{value:1}, uSphSpin:{value:0}, uChains:{value:11}, uSphTight:{value:0}, uSphRim:{value:0},
  uSphDustKeep:{value:1}, uSphDustSize:{value:1}, uSphSharp:{value:0}, uSphSize:{value:1}, uSphHaloFade:{value:0}, uSphHaloSoft:{value:0}, uSphKick:{value:0},
  uSolT:{value:0}, uJSharp:{value:0}, uJDis:{value:0}, uJCloudR:{value:1.6}, uJCloudKeep:{value:0.25}, uJCloudDrift:{value:0.02}, uJCloudB:{value:0.7}, uSolC:{value:0}, uSolB:{value:0}, uSolGRand:{value:0}, uSolGSet:{value:0}, uSolGSetP:{value:4}, uSolGSt:{value:Array.from({length:64}, () => new THREE.Vector2(0, 1))}, uSolMode:{value:0}, uSolOrder:{value:0.5}, uSolGrowDir:{value:1}, uSolCoreLen:{value:0.1}, uSolCorePx:{value:0.8}, uSolCoreB:{value:0.6}, uSolSuckR:{value:2.5}, uSolSuckK:{value:0.4}, uSolCurl:{value:0.7}, uSolWob:{value:0.03}, uSolStreak:{value:0.8}, uSolCoreR:{value:0.32}, uSolCoreWind:{value:1.5}, uSolCoreSoft:{value:0.12}, uSolLight:{value:0.15}, uSolLightR:{value:0.2}, uSolLightB:{value:1.2}, uSolSpiral:{value:1.6}, uSolReel:{value:0.15}, uSolKTurn:{value:2.5}, uSolCoreKeep:{value:1}, uSolLeftIn:{value:1}, uSolKOrb:{value:0.6}, uSolKTilt:{value:0.35}, uSolKEcc:{value:0}, uSolKArc:{value:1}, uSolKTex:{value:0}, uSolKLoose:{value:0}, uSolHeartGrow:{value:0}, uSolResuck:{value:0}, uSolResuckLead:{value:0.3}, uSolJoin:{value:0}, uSolUnify:{value:0}, uSolFlowT:{value:0}, uSolKnotR:{value:0.3}, uSolKnotW:{value:0.008}, uSolLumpy:{value:1}, uSolKnotRot:{value:4}, uSolKnotLoose:{value:0.6}, uSolKnotKick:{value:2}, uSolSurge:{value:1.8}, uSolWhip:{value:0.12}, uSolSettle:{value:0.35}, uSolSweep:{value:1.2}, uSolLeftKeep:{value:0.7}, uSolCloudSize:{value:0.85}, uSolLeftPull:{value:0.7}, uSolCloud:{value:0.8}, uSolOrbit:{value:0.6}, uSolOrbT:{value:0}, uSolLeftB:{value:0.6}, uSolKnotWind:{value:3}, uSolKnotTwist:{value:1}, uSolKnotSpin:{value:0.15}, uSolDrawLag:{value:0.25}, uSolTip:{value:1.5}, uSolRound:{value:0.5}, uSolPointR:{value:0.035}, uSolPointPx:{value:1}, uSolTimeVar:{value:1}, uSolMask:{value:0}, uSolMaskC:{value:new THREE.Vector2(0.4, 0.3)}, uSolMaskR:{value:0.5}, uSolMaskF:{value:0.8}, uSolMaskA:{value:1}, uSolMaskAng:{value:0}, uSolFlowVar:{value:0.3}, uSolLoose:{value:0.3}, uSolLooseR:{value:0.03}, uSolLooseB:{value:0.6}, uSolWander:{value:0.5}, uSolBokeh:{value:0}, uSolDofFar:{value:0.6}, uSolDof:{value:0}, uSolFocusZ:{value:10}, uSolRange:{value:1.75}, uSolPer:{value:2}, uSolTube:{value:1.1}, uSolFlat:{value:1}, uSolTwist:{value:0.5}, uSolYaw:{value:0.49}, uSolPitch:{value:0.1}, uSolSpin:{value:0}, uSolSize:{value:1.15}, uSolThick:{value:0.03}, uSolFillB:{value:0.35}, uSolSwirl:{value:3}, uSolFlash:{value:2}, uSolStag:{value:0.6}, uSolDust:{value:0.6},
  uBrk:{value:0}, uBrkT:{value:0}, uTxtDim:{value:0}, uTxtDimR:{value:0.9}, uBrkDust:{value:0.75}, uBrkStyle:{value:0}, uBrkSeg:{value:8}, uBrkDrift:{value:0.6}, uBrkAlign:{value:0}, uBrkFall:{value:0.5}, uBrkWarp:{value:0.35}, uBrkLobe:{value:0.25}, uBrkScatter:{value:1}, uBrkKeep:{value:0.5}, uBrkGap:{value:0.35},
  uSphOrg:{value:new THREE.Vector3(0.08, 0.4, 0.25)}, uSphMass:{value:0.6}, uGeoNode:{value:2}, uGeoGap:{value:0.035},
  uGeoM:{value:Array.from({ length:16 }, () => new THREE.Matrix3())}, uGeoK:{value:new Array(16).fill(0)},
  uSphFill:{value:0}, uSphFillB:{value:0.6}, uSphFillSize:{value:1}, uSphLineSize:{value:1}, uSphLineB:{value:1},
  uSphSlide:{value:0}, uSphSlideVar:{value:0.8}, uSphFloat:{value:0}, uSphCalm:{value:0.7},
  uFLook:{value:0}, uFIn:{value:0}, uFFloat:{value:0}, uHk:{value:1}, uMaxPt:{value:1e4}, uFloatAcc:{value:0}, uFloatAccL:{value:0}, uSlideAcc:{value:0}
};
const DOF_GLSL = `
  uniform float uFocus, uFocusRange, uBokeh, uBlurNear, uBlurFar;
  uniform float uMaskX, uMaskY, uMaskR, uMaskFeather, uMaskAspect, uMaskAngle, uAspect;
  // depth: nearer and further than the focus plane each blur by their own amount
  float depthBlur(float dist){
    return clamp((abs(dist - uFocus) - uFocusRange * 0.5) / (uFocusRange * 1.5 + 0.5), 0.0, 1.0) * (dist < uFocus ? uBlurNear : uBlurFar);
  }
  // screen: an elliptical sharp area, blur outside it
  float screenBlur(vec4 clip){
    vec2 d = clip.xy / clip.w - vec2(uMaskX, uMaskY);
    d.x *= uAspect;
    float c = cos(uMaskAngle), s = sin(uMaskAngle);
    d = vec2(c * d.x + s * d.y, -s * d.x + c * d.y);
    return smoothstep(uMaskR, uMaskR + uMaskFeather, length(vec2(d.x / uMaskAspect, d.y)));
  }
  float blurAll(float dist, vec4 clip){ return max(depthBlur(dist), screenBlur(clip)); }`;
const PARTICLE_VS = `
  attribute float aSize; attribute float aPhase; attribute float aFreq; attribute float aFlash; attribute float aSeed;
  attribute vec3 aMeshUV; attribute vec3 aJit; attribute vec4 aSph;
  // (20 Nov, v2) E2 to E4 projectors grown from the sphere. 1) Sprout: around each projector's fixed point on the sphere's outline
  // (uPjDir: direction from the centre, in the screen plane) the surface particles are drawn outward into a narrowing spike
  // (height uPjBul, cap uPjCap, taper uPjNarrow); the spike's tip is where the connector starts. 2) Line and frame: strand particles
  // with a slot (aPj >= 0, evenly spaced, set at build) leave the spike's tip and run out along the path (tip, frame right middle,
  // then round the frame by the top or the bottom) to their own place, as the build front passes. uPjP: per projector 7 points
  // (tip, right middle, top right, top left, left middle, bottom right, bottom left); uPjD: connector length, half frame, front
  attribute float aPj;
  uniform float uPjOn, uPjN, uPjSharp, uPjPx, uPjB, uPjCap, uPjNarrow, uPjFlow, uPjW, uPjRootW, uPjFrW; uniform vec3 uPjP[21]; uniform vec3 uPjD[3]; uniform vec3 uPjDir[3]; uniform vec3 uPjOut[3]; uniform float uPjBul[3]; uniform float uPjUse[3]; uniform float uPjV, uPjT, uPjWob;
  uniform float uPjRad[3];
  // half frame with rounded corners (radius uPjRad, concentric with the snippet's corners): from the right middle up (br 0) or
  // down (br 1), round the corner, along the edge, round the next corner, to the left middle
  vec3 pjAt(int i, float br, float d){
    vec3 A = uPjP[i * 7], E = uPjP[i * 7 + 1]; float Lc = uPjD[i].x;
    if (d <= Lc) return mix(A, E, clamp(d / max(Lc, 1e-5), 0.0, 1.0));
    d -= Lc;
    vec3 C1 = br < 0.5 ? uPjP[i * 7 + 2] : uPjP[i * 7 + 5], C2 = br < 0.5 ? uPjP[i * 7 + 3] : uPjP[i * 7 + 6], LM = uPjP[i * 7 + 4];
    float rad = uPjRad[i]; vec3 rx = normalize(C1 - C2), uy = normalize(C1 - E);
    float l1 = max(0.0, length(C1 - E) - rad), l2 = max(0.0, length(C1 - C2) - 2.0 * rad), l3 = max(0.0, length(C2 - LM) - rad), la = 1.5708 * rad;
    if (d <= l1) return E + uy * d; d -= l1;
    vec3 c1 = C1 - rx * rad - uy * rad;
    if (d <= la){ float a = d / max(rad, 1e-5); return c1 + rx * rad * cos(a) + uy * rad * sin(a); } d -= la;
    if (d <= l2) return C1 + uy * 0.0 - rx * (rad + d); d -= l2;
    vec3 c2 = C2 + rx * rad - uy * rad;
    if (d <= la){ float a = 1.5708 + d / max(rad, 1e-5); return c2 + rx * rad * cos(a) + uy * rad * sin(a); } d -= la;
    return C2 - uy * (rad + min(d, l3));
  }
  uniform float uSph, uSphR, uSphWind, uSphPrec, uSphShell, uSphHalo, uSphSwirl, uSphStagger, uSphBright, uSphSpin, uChains, uSphTight, uSphRim;
  uniform float uSphDustKeep, uSphDustSize, uSphSharp, uSphSize, uSphHaloFade, uSphHaloSoft, uSphKick, uSphMass, uGeoNode, uGeoGap;
  uniform float uTxtDim, uTxtDimR, uBrkDust, uBrkStyle;
  uniform vec2 uSolMaskC; uniform float uSolMask, uSolMaskR, uSolMaskF, uSolMaskA, uSolMaskAng;
  uniform float uSolTimeVar, uSolPointR, uSolPointPx, uSolRound, uSolKnotR, uSolKnotW, uSolLumpy, uSolKnotRot, uSolKnotLoose, uSolKnotKick, uSolSurge, uSolWhip, uSolSettle, uSolSweep, uSolLeftKeep, uSolCloudSize, uSolLeftPull, uSolCloud, uSolOrbit, uSolOrbT, uSolLeftB, uSolKnotWind, uSolKnotTwist, uSolKnotSpin, uSolDrawLag, uSolTip;
  uniform float uSolSuckR, uSolSuckK, uSolCurl, uSolWob, uSolStreak, uSolCoreR, uSolCoreWind, uSolCoreSoft, uSolLight, uSolLightR, uSolLightB, uSolSpiral, uSolReel, uSolKTurn, uSolCoreKeep, uSolLeftIn, uSolKOrb, uSolKTilt, uSolKEcc, uSolKArc, uSolKTex, uSolKLoose, uSolHeartGrow, uSolResuck, uSolResuckLead, uSolJoin, uSolUnify;
  uniform float uSolMode, uSolOrder, uSolGrowDir, uSolCoreLen, uSolCorePx, uSolCoreB;
  uniform vec2 uSolGSt[64]; uniform float uSolGRand, uSolGSet, uSolGSetP;
  uniform float uSolC, uSolB, uSolFlowT, uSolFlowVar, uSolLoose, uSolLooseR, uSolLooseB, uSolWander, uSolBokeh, uSolDofFar, uSolDof, uSolFocusZ, uSolRange, uSolPer, uSolTube, uSolFlat, uSolTwist, uSolYaw, uSolPitch, uSolSpin, uSolSize, uSolThick, uSolFillB, uSolSwirl, uSolFlash, uSolStag, uSolDust;
  uniform float uBrkAlign;
  uniform float uBrk, uBrkT, uBrkSeg, uBrkDrift, uBrkFall, uBrkWarp, uBrkLobe, uBrkScatter, uBrkKeep, uBrkGap;
  uniform float uSphFill, uSphFillB, uSphFillSize, uSphLineSize, uSphLineB, uSphSlide, uSphSlideVar, uSphFloat, uSphCalm;
  uniform mat3 uGeoM[16]; uniform float uGeoK[16];
  uniform float uFLook, uFIn, uFFloat, uHk, uMaxPt, uFloatAcc, uFloatAccL, uSlideAcc;
  uniform vec3 uSphOrg, uSphC, uSphAx;
  uniform float uBlurDim, uDustFade, uHold;
  uniform float uStand, uPivX, uPivY, uPillarLen, uGather, uWaist, uWaistAt, uTwist, uTurn;
  uniform float uInsAmp, uInsFreq, uInsRoll, uInsPhase, uInsVar, uInsInd, uInsTurb, uInsTurbS, uInsCalm;
  uniform float uAGlow, uANearPx;
  uniform float uSolT, uJSharp, uJDis, uJCloudR, uJCloudKeep, uJCloudDrift, uJCloudB;
  uniform float uTime, uPR, uSize, uMinPx, uDepthFade, uNear, uFar, uPulseAmt, uPulseSpeed;
  uniform vec2 uCur; uniform float uCurOn, uCurAmt, uCurR, uTanHalf, uCurVar, uCurMode; uniform sampler2D tFlow; uniform vec3 uCamRight, uCamUp;
  vec3 rotAx(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }
  ${DOF_GLSL}
  varying float vB; varying float vCoreScale; varying float vBlur;
  void main(){
    float t = uTime;
    // aMeshUV.z: 1 on a strand; above 1.5 a frayed particle (flag + 2) that "strands hold together" moves back onto its strand
    float onS = aMeshUV.z > 1.5 ? mix(aMeshUV.z - 2.0, 1.0, uHold) : aMeshUV.z;
    vec3 p = position + aJit * uHold;
    // Insights wave: travelling flow with organic lags (regions and particles run ahead or behind), rolling like water
    float x = p.x;
    float lS = uInsVar * 1.4 * sin(x * 0.23 + uInsPhase * 0.31 + 1.3);
    float lP = uInsInd * 0.9 * sin(aSeed * 6.2832 + uInsPhase * (0.4 + 0.3 * aSeed));
    float ip = uInsPhase + lS + lP;
    p.y += uInsAmp * (sin(x * uInsFreq - ip) - sin(x * uInsFreq));
    p.z += uInsAmp * uInsRoll * (cos(x * uInsFreq - ip) - cos(x * uInsFreq));
    float itb = uInsTurb * (1.0 - uInsCalm * onS), itw = t * uInsTurbS;
    p += itb * vec3(0.5 * sin(itw * 0.9 + aSeed * 41.0 + x * 0.3), 0.35 * sin(itw * 1.1 + aSeed * 73.0 + p.z * 0.4), 0.6 * sin(itw * 0.7 + aSeed * 19.0));
    // Pillar (keyframes B to D): gather, swirl and stand up around the pivot
    float s = (p.x - uPivX) / max(uPillarLen, 0.1);
    vec2 q = vec2(p.y - uPivY, p.z);
    float waist = exp(-pow((s - uWaistAt) / 0.6, 2.0));
    q *= 1.0 - uGather * (0.5 + 0.5 * uWaist * waist);
    float ang = uTwist * 6.2832 * s + uTurn * 0.0174533;
    float ca = cos(ang), sa = sin(ang);
    q = vec2(ca * q.x - sa * q.y, sa * q.x + ca * q.y);
    p.y = uPivY + q.x; p.z = q.y;
    float st = uStand * 0.0174533, cs = cos(st), ss = sin(st);
    vec2 r = vec2(p.x - uPivX, p.y - uPivY);
    p.x = uPivX + cs * r.x - ss * r.y; p.y = uPivY + ss * r.x + cs * r.y;
    // Sphere (keyframe E): each particle travels from the swirl to its place on the sphere ('loops' pattern)
    float pjK = 0.0, pjThin = 1.0;
    float solPx = 1.0, kS = 0.0, kL = 0.0, sphB = 1.0, sphPx = 1.0, sphFillK = 0.0, sphSoft = 0.0, geoNode = 0.0;
    if (uSph > 0.001){
      float g1 = sqrt(-2.0 * log(max(aSph.z, 1e-4))) * cos(6.2832 * aSph.w), g2 = sqrt(-2.0 * log(max(aSph.z, 1e-4))) * sin(6.2832 * aSph.w);
      vec3 b;
      if (aSph.x >= 0.0){
        // strand frame: strand normals spread evenly over the sphere (Fibonacci)
        float sr = fract(aSeed * 31.17), sv = 1.0 + uSphSlideVar * (2.0 * sr - 1.0) * 0.8;
        // strand particles float only along their strand, so the lines stay crisp
        float fAl = uSphFloat * (1.0 - uSphCalm) * sin(uFloatAcc * (0.5 + fract(aSeed * 7.77)) * 0.9 + aSeed * 41.0);
        // Geodesic organisation: the strand's loop frame turns into the frame of its great circle (uGeoM, per strand on the CPU);
        // its turns become 3 to 5 laps, each lap one lane further; at gk = 0 this is the ball of yarn
        int gi = int(min(aSph.x, 15.0) + 0.5);
        float gk = uGeoK[gi];
        mat3 GM = uGeoM[gi];
        float u01g = 0.5 * (aSph.y + 1.0);
        float hk = fract(sin(aSph.x * 91.7 + 3.1) * 43758.5453), nl = 3.0 + floor(hk * 2.999);
        float th = 6.2832 * mix(uSphWind, nl, gk) * u01g + aSph.x * 1.7 + fAl + uSphSlide * mix(1.0, 0.3, gk) * sin(uSlideAcc * sv + 6.2832 * fract(aSeed * 13.3));
        float pa = (1.0 - gk) * uSphPrec * th / 6.2832;
        vec3 cl = rotAx(vec3(cos(th), sin(th), 0.0), vec3(1.0, 0.0, 0.0), pa);
        // Closed circles: over the last 15% of the organisation each lap settles onto its own lane
        float ln = nl * u01g - 0.5 * nl, lq = min(floor(nl * u01g), nl - 1.0) + 0.5 - 0.5 * nl;
        float lane = mix(ln, lq, smoothstep(0.85, 1.0, gk));
        float o = gk * uGeoGap * (lane + 0.25 * sin(lane * 2.1 + aSph.x * 3.0));
        cl = normalize(cl * cos(o) + vec3(0.0, 0.0, 1.0) * sin(o));
        float loose = (1.0 - clamp(onS, 0.0, 1.0)) * (1.0 - uSphTight), sc = (uSphShell + loose * 0.05) * (1.0 - 0.8 * gk);
        b = (GM * cl) * uSphR * (1.0 + (1.0 - gk) * 0.03 * sin(3.0 * th + aSph.x) + sc * g1) + (GM * rotAx(vec3(0.0, 0.0, 1.0), vec3(1.0, 0.0, 0.0), pa)) * uSphR * sc * 0.5 * g2;
        if (gk > 0.0){
          float gfn = aSph.x < 3.5 ? 0.0 : (aSph.x < 7.5 ? 1.0 : 2.0);
          vec3 Pn = normalize(gfn < 0.5 ? vec3(0.42, 0.80, 0.43) : (gfn < 1.5 ? vec3(-0.85, 0.05, 0.52) : vec3(0.40, -0.50, 0.77)));
          geoNode = gk * uGeoNode * exp(-(1.0 - abs(dot(normalize(b), Pn))) / 0.004);
        }
        // Fill: a share of the strand particles spreads evenly over the sphere surface
        sphFillK = step(fract(aSeed * 53.17), uSphFill);
        if (sphFillK > 0.5){
          float zz = 2.0 * fract(aSeed * 91.7 + aSph.z) - 1.0, rr = sqrt(max(0.0, 1.0 - zz * zz)), ph = 6.2832 * fract(aSph.w + aSeed * 7.3);
          b = vec3(rr * cos(ph), zz, rr * sin(ph)) * uSphR * (1.0 + uSphShell * g1);
          b = mix(b, normalize(b) * uSphR * 0.95 * pow(fract(aSeed * 5.31 + 0.17), 0.3333), uFIn);
        }
      } else {
        float zz = 2.0 * aSph.z - 1.0, rr = sqrt(max(0.0, 1.0 - zz * zz)), ph = 6.2832 * aSph.w;
        b = vec3(rr * cos(ph), zz, rr * sin(ph)) * uSphR * (1.04 + uSphHalo * pow(fract(aSeed * 17.31), 2.0));
        b = mix(b, normalize(b) * uSphR * 0.95 * pow(fract(aSeed * 5.31 + 0.17), 0.3333), uFIn);
      }
      if (aSph.x < 0.0 || sphFillK > 0.5){ float fs = 0.5 + fract(aSeed * 7.77);
        b += (uSphFloat + uFFloat) * uSphR * vec3(sin(uFloatAccL * fs * 0.9 + aSeed * 41.0), sin(uFloatAccL * fs * 1.1 + aSeed * 73.0), sin(uFloatAccL * fs * 0.7 + aSeed * 19.0)); }
      // free particles off the surface dim and soften with their distance from it
      float offS = aSph.x >= 0.0 && sphFillK > 0.5 ? abs(length(b) / max(uSphR, 1e-3) - 1.0) / max(uSphFloat, 0.005) : 0.0;
      float haloK = 1.0 - uSphHaloFade * 0.85 * smoothstep(0.0, 1.0, offS);
      sphSoft = uSphHaloSoft * (aSph.x < 0.0 ? 1.0 : smoothstep(0.0, 0.8, offS));
      // The problem (H, 28 Oct): the sphere comes apart in place. Each strand is cut into pieces (uBrkSeg per strand, varied); the
      // ribbons go wavy and unstructured (uBrkWarp), the outline goes uneven (uBrkLobe), a share of strands fades (uBrkKeep) and pieces open up (uBrkGap); pieces drift
      // apart outwards (uBrkDrift), scatter as they go (uBrkScatter) and sink or rise against each other (uBrkFall). Pieces break at their own moments; the
      // motion keeps living with time (uBrkT) after the scroll stops.
      float brkVis = 1.0; vec3 b0 = b;
      if (uBrk > 0.001){
        float sidB = aSph.x >= 0.0 ? aSph.x : floor(fract(aSeed * 3.17) * uChains);
        float uu = (aSph.x >= 0.0 && sphFillK < 0.5) ? 0.5 * (aSph.y + 1.0) : fract(aSeed * 13.17);
        int st = int(uBrkStyle + 0.5);   // blob style: 0 tangle, 1 drift (jellyfish behaviour), 2 random cuts, 3 shards, 4 slippage
        float nSeg = max(1.0, floor(uBrkSeg * (st == 2 ? 2.0 : 1.0) * (0.6 + 0.8 * fract(sin(sidB * 7.13 + 0.3) * 4375.85))));
        float sg = floor(uu * nSeg), sf = fract(uu * nSeg);
        vec3 hv = fract(sin(vec3(sidB * 12.9 + sg * 78.2, sidB * 39.3 + sg * 11.1, sidB * 73.1 + sg * 27.7)) * 43758.5453);
        vec3 rnd = hv * 2.0 - 1.0;
        float bk = clamp(uBrk * 1.6 - 0.6 * hv.x, 0.0, 1.0); bk = bk * bk * (3.0 - 2.0 * bk);
        vec3 nb = normalize(b + vec3(1e-4)), n0 = nb;
        vec3 hs0 = fract(sin(vec3(sidB * 17.7 + 0.3, sidB * 31.9 + 1.7, sidB * 5.3 + 2.9)) * 43758.5453);
        float bk0 = clamp(uBrk * 1.4 - 0.2, 0.0, 1.0); bk0 = bk0 * bk0 * (3.0 - 2.0 * bk0);
        bool solid = st == 3;
        b += (solid ? 0.3 : (st == 4 ? 0.5 : 1.0)) * uBrkWarp * uSphR * bk * 0.5 * vec3(sin(uu * 17.0 + sidB * 2.3 + uBrkT * 0.7), sin(uu * 13.0 + sidB * 5.1 + uBrkT * 0.5), sin(uu * 19.0 + sidB * 1.7 + uBrkT * 0.6));
        // uneven outline (fixed shape, no breathing; 28 Oct: the time-varying bulge and the radial tremble read as pulsing)
        float lobe = sin(3.0 * nb.x + 2.0 * nb.y + 1.3) * sin(2.0 * nb.z - 3.0 * nb.y + 0.4);
        b *= 1.0 + (solid ? 0.0 : uBrkLobe) * uBrk * lobe;
        // fewer strands: a share of the strands fades out (uBrkKeep); open breaks: each piece loses its ends (uBrkGap)
        if (aSph.x >= 0.0 && sphFillK < 0.5){
          float keep = step(fract(sin(sidB * 45.17 + 2.9) * 23421.631), uBrkKeep);
          float gp = (solid ? 0.0 : 0.5) * uBrkGap * (0.6 + 0.8 * hv.y), open = solid ? 1.0 : smoothstep(gp, gp + 0.06, sf) * smoothstep(gp, gp + 0.06, 1.0 - sf);
          brkVis = mix(1.0, keep * open, bk);
        } else brkVis = 1.0 - uBrkDust * uBrk;   // fill and dust particles fade, so the broken strands carry the shape
        float dist = uBrkDrift * uSphR * bk * (0.4 + 0.9 * hv.z) * mix(1.0, 0.3 + 1.4 * sf, 0.6);
        float R = uSphR, lowK = smoothstep(0.15, -0.7, nb.y);
        if (st == 1){
          // drift (jellyfish behaviour, not its shape): the upper part floats as a loose cap, the lower part hangs in long
          // trailing strands that sway slowly with a lag, as if suspended in water
          b += normalize(nb * 0.8 + rnd * 0.9) * dist * (1.0 - lowK) * 0.6;
          b.y *= 1.0 - 0.18 * uBrk * (1.0 - lowK);
          float trail = uBrk * lowK * R * uBrkFall * 2.2 * (0.35 + hv.z) * (0.4 + 0.6 * uu);
          b.y -= trail;
          b.xz += uBrk * lowK * R * 0.22 * (0.3 + trail / R) * vec2(sin(uBrkT * 0.45 + sidB * 1.3 - trail * 1.2), cos(uBrkT * 0.38 + sidB * 2.1 - trail * 1.1));
          b.y += uBrk * R * 0.45;   // keeps the mass centred
        } else if (st == 2){
          // random cuts: short pieces leave the surface on their own paths and turn slowly, like debris
          // (3 Nov) the tumble leans towards the sphere's spin axis and turns the same way as the spin (uBrkAlign), so the debris
          // follows the mass's rotation; each piece still keeps its own tilt and amount
          vec3 off = b - nb * R, ax3 = normalize(mix(rnd + vec3(0.01, 0.02, 0.03), vec3(0.0, 1.0, 0.0), uBrkAlign));
          float ang = (6.2832 * mix(hv.x, 0.25 + 0.75 * hv.x, uBrkAlign) + uBrkT * 0.3 * mix(hv.y - 0.5, 0.3 + 0.4 * hv.y, uBrkAlign)) * bk;
          b = nb * R * (1.0 + 0.25 * uBrk) + rotAx(off, ax3, ang) + normalize(rnd + nb * 0.3) * dist * 2.2;
        } else if (st == 3){
          // shards (silos): the surface splits into 14 curved pieces; each keeps its strands and curvature, tilts a little and
          // moves apart from the others, with clear gaps along the seams
          float d1 = -2.0, d2 = -2.0; vec3 c1 = vec3(0.0, 1.0, 0.0); float id1 = 0.0;
          for (int i = 0; i < 14; i++){ float fi = float(i), cz = 1.0 - 2.0 * (fi + 0.5) / 14.0, cr = sqrt(max(0.0, 1.0 - cz * cz));
            vec3 c = vec3(cr * cos(2.39996 * fi + 0.7), cz, cr * sin(2.39996 * fi + 0.7)); float d = dot(n0, c);
            if (d > d1){ d2 = d1; d1 = d; c1 = c; id1 = fi; } else if (d > d2) d2 = d; }
          vec3 sh = fract(sin(vec3(id1 * 12.9 + 1.1, id1 * 39.3 + 2.2, id1 * 73.1 + 3.3)) * 43758.5453);
          float bs = clamp(uBrk * 1.5 - 0.5 * sh.x, 0.0, 1.0); bs = bs * bs * (3.0 - 2.0 * bs);
          vec3 tAx = normalize(cross(c1, sh * 2.0 - 1.0 + vec3(0.01)));
          b = c1 * R * uBrkDrift * 0.9 * bs * (0.6 + 0.8 * sh.y) + c1 * R + rotAx(b - c1 * R, tAx, bs * (0.5 * (sh.z - 0.5) + 0.06 * sin(uBrkT * 0.3 + id1)));
          brkVis *= mix(1.0, smoothstep(0.0, 0.06, d1 - d2), bs);
          // uneven float inside each shard (29 Oct): strand pieces and single particles drift on their own, at their own speed
          // and reach, so a shard stays loose and alive rather than one rigid piece
          float fr = R * bs * (0.02 + 0.06 * hv.y * hv.y), fsp = 0.25 + 0.6 * hv.z;
          b += fr * vec3(sin(uBrkT * fsp + hv.x * 6.28 + uu * 4.0), sin(uBrkT * fsp * 0.8 + hv.y * 6.28 + uu * 3.0), sin(uBrkT * fsp * 1.1 + hv.z * 6.28 + uu * 5.0));
          float pf = 0.5 + fract(aSeed * 7.77);
          b += R * bs * 0.012 * fract(aSeed * 31.3) * vec3(sin(uBrkT * pf * 0.9 + aSeed * 41.0), sin(uBrkT * pf * 1.1 + aSeed * 73.0), sin(uBrkT * pf * 0.7 + aSeed * 19.0));
        } else if (st == 4){
          // slippage: the top holds; a failure front climbs with the scroll and the strand pieces below it come loose and
          // slide down one after another, accelerating as they go
          float front = -1.0 + 1.55 * uBrk;
          float sl = clamp((front - n0.y) / 0.45 * (0.6 + 0.8 * hv.x), 0.0, 1.0) * step(n0.y, 0.4);
          b.y -= R * uBrkFall * 1.3 * sl * sl * (0.6 + 0.6 * hv.z);
          b.xz += nb.xz * R * 0.05 * sl + vec2(rnd.x, rnd.z) * R * 0.05 * sl;
          b.y += uBrk * R * 0.18;   // keeps the mass centred
        } else {
          // tangle: broken wavy strands drift apart; pieces sink and rise against each other, so the blob stays centred
          b += normalize(nb * 0.8 + rnd * 0.9) * dist;
          b += vec3(g1, g2, 2.0 * fract(aSeed * 29.7) - 1.0) * dist * uBrkScatter * 0.25;
          b.y -= uBrkFall * uSphR * bk * bk * (hv.y - 0.5);
        }
      }
      // The solution (I, 29 Oct): the broken strands are drawn into the centre of the void (uSolC, with a swirl), gather there as a
      // point of light, then come back out of the centre and wrap round into the new shape (uSolB). Each loop is drawn outwards
      // from the centre point and closes on the far side. The shape: a ring with no hole, every loop passing through the centre
      // (a spindle torus, uSolTube = tube / ring radius; 1 closes the hole to a point).
      if (uSolC > 0.001 || uSolB > 0.001){
        float sidS = aSph.x >= 0.0 ? aSph.x : floor(fract(aSeed * 3.17) * uChains);
        bool lineS = aSph.x >= 0.0 && sphFillK < 0.5;
        float tS = lineS ? 0.5 * (aSph.y + 1.0) : fract(aSeed * 13.17);
        float per = max(1.0, floor(uSolPer + 0.5)), nL = uChains * per;
        float li = sidS * per + min(per - 1.0, floor(tS * per)), tl = lineS ? fract(tS * per) : fract(aSeed * 71.3);
        vec3 hS = fract(sin(vec3(li * 12.9 + 1.3, li * 39.3 + 2.1, li * 73.1 + 0.7)) * 43758.5453);
        vec3 jS = (fract(sin(vec3(aSeed * 91.7, aSeed * 37.3, aSeed * 53.9)) * 43758.5453) * 2.0 - 1.0);
        // flow (29 Oct): particles travel along each loop away from the centre point, from both ends towards the far side,
        // and fade there; the loop keeps its shape while it flows outwards (iFlow)
        float wc = 1.0 - abs(1.0 - 2.0 * tl), fadeF = 1.0;
        if (lineS){ float uF = fract(wc + uSolFlowT * (0.7 + 0.6 * hS.z) * (1.0 + uSolFlowVar * (fract(aSeed * 83.1) - 0.5) * 2.0)); fadeF = smoothstep(0.0, 0.04 * (1.0 - 0.85 * uSolJoin), uF) * smoothstep(1.0, mix(0.82, 0.97, uSolJoin), uF);   // (2 Nov) uSolJoin: strands run closer to the centre and to the far side, so they meet
          tl = tl < 0.5 ? uF * 0.5 : 1.0 - uF * 0.5; wc = uF; }
        // ---- Growth version (2 Nov, iMode 1) ----
        // Each loop is pushed out of the centre point from one end (uSolGrowDir: 1 starts towards the viewer), travels round and
        // closes back into the centre. The string is continuous at every moment: its particles lie on the part of the loop grown so
        // far (from uSolCoreLen of the loop, the core, to the whole loop). Loops start one after another (uSolOrder: 0 random,
        // 1 in turn round the ring), each easing out of the core and settling.
        float fLg = 0.0, tlG0 = 0.0, emitK = 0.0, sEg = -1.0, brkVis0 = brkVis;
        if (uSolMode > 0.5 && lineS){
          float hLg = fract(sin(li * 17.31 + 2.7) * 43758.5453), hL2g = fract(sin(li * 41.7 + 0.9) * 24634.63);
          float st0g = mix(hLg, min(1.0, 0.85 * (li + 0.5) / nL + 0.15 * hL2g), uSolOrder);
          float spanG = uSolStag / (1.0 + uSolStag), durG = (1.0 - st0g * spanG) * (0.75 + 0.25 * hL2g);
          // (3 Dec) organic sprouting: per-loop start and speed from JS (iGRand), starts spread with a random offset so none coincide
          if (uSolGRand > 0.5){ vec2 gq = uSolGSt[int(clamp(li, 0.0, 63.0))]; st0g = gq.x; durG = (1.0 - st0g * spanG) * gq.y; }
          fLg = clamp((uSolB - st0g * spanG) / max(0.05, durG), 0.0, 1.0);
          // (4 Dec, Krispin) each sprout slows down before it falls into place: gentle start, long deceleration (1 - (1 - x^a)^p,
          // a 1.8, p uSolGSetP 4: the last 10% of the path takes the last ~37% of the sprout's time), mixed in by uSolGSet (0 = smoothstep)
          { float eS = fLg * fLg * (3.0 - 2.0 * fLg), eL = 1.0 - pow(1.0 - pow(fLg, 1.8), uSolGSetP); fLg = mix(eS, eL, uSolGSet); }
          float gl = mix(uSolCoreLen, 1.0, fLg);
          tlG0 = uSolGrowDir > 0.0 ? tl : 1.0 - tl;
          // (2 Nov) extruded, not popped: each string leaves the knot one particle after another, the first out leading the tip.
          // A particle stays in the knot until its turn, then exits at the centre point and travels along the loop path behind
          // the ones before it, so the knot empties gradually as the ring grows
          float sE = tlG0 + gl - 1.0;
          emitK = smoothstep(-0.05, 0.01, sE); sEg = sE;
          tl = uSolGrowDir > 0.0 ? max(0.0, sE) : 1.0 - max(0.0, sE);
        }
        float RS = uSphR * uSolSize, Rm = RS / (1.0 + uSolTube), rT = RS * uSolTube / (1.0 + uSolTube);
        float th = 3.14159 + 6.2832 * tl, ph = 6.2832 * (li + 0.35 * (hS.x - 0.5)) / nL + uSolTwist * (tl - 0.5);
        if (!lineS){ th = 6.2832 * fract(aSeed * 29.1); ph = 6.2832 * fract(aSeed * 47.7); }
        float rr = Rm + rT * cos(th);
        vec3 S = vec3(rr * cos(ph), rT * sin(th) * uSolFlat, rr * sin(ph));
        // line width (uSolThick) and loose particles: a share (uSolLoose) leaves the line by up to uSolLooseR, at uSolLooseB brightness
        float looseK = lineS ? step(fract(aSeed * 61.37), uSolLoose) : 0.0;
        S += jS * RS * uSolThick * (1.0 - looseK) + jS * jS * jS * RS * uSolLooseR * (looseK + (lineS ? 0.0 : 1.0)) * 3.0;
        // organic movement: every particle drifts on its own slow path, each loop sways a little (uSolWander)
        { float fq = 0.25 + 0.5 * fract(aSeed * 13.7);
          S += RS * uSolWander * (0.008 * vec3(sin(uSolT * fq + aSeed * 41.0), sin(uSolT * fq * 1.3 + aSeed * 73.0), sin(uSolT * fq * 0.8 + aSeed * 19.0))
            + 0.015 * vec3(sin(uSolT * 0.21 + li * 1.7 + tl * 4.0), sin(uSolT * 0.17 + li * 2.3 + tl * 3.0), sin(uSolT * 0.19 + li * 0.9 + tl * 5.0))); }
        if (aSph.x < 0.0) S = normalize(b0 + vec3(1e-4)) * length(b0) * (0.9 + 0.3 * uSolSize);   // dust keeps its halo around the shape
        // orientation is set against the camera (29 Oct): the ring's axis leans from screen-up towards the viewer by uSolPitch and
        // turns in the screen plane by uSolYaw; the slow turn (uSolSpin) runs around that axis. The sphere's own turns, applied
        // below, are undone here so the shape keeps this framing.
        // (30 Oct) the ring turns with the knot while it forms and carries the knot's spin into its own slow turn: the scroll-tied
        // turn lands exactly on the locked framing at the end, and the momentum then runs on in time (uSolSpin) and settles
        float thK = uSolKnotRot * (0.55 * uSolC * uSolC + 0.45 * uSolB);
        S = rotAx(S, vec3(0.0, 1.0, 0.0), uSolSpin + thK - uSolKnotRot);
        vec3 ringAx = vec3(0.0, 1.0, 0.0);
        { vec3 vz = normalize(cameraPosition - uSphC), vx = normalize(uCamRight - vz * dot(uCamRight, vz)), vy = cross(vz, vx);
          vec3 axN = vy * cos(uSolPitch) + vz * sin(uSolPitch), ex = vx, ez = cross(ex, axN);
          axN = rotAx(axN, vz, uSolYaw); ex = rotAx(ex, vz, uSolYaw); ez = rotAx(ez, vz, uSolYaw);
          S = S.x * ex + S.y * axN + S.z * ez;
          S = rotAx(rotAx(S, uSphAx, -uSphSpin), vec3(0.0, 1.0, 0.0), -uSphKick);
          ringAx = normalize(rotAx(rotAx(axN, uSphAx, -uSphSpin), vec3(0.0, 1.0, 0.0), -uSphKick)); }
        // ---- collapse into the knot (30 Oct) ----
        // The broken pieces of H keep their cut (same pieces as the come-apart) and each travels as one piece, leading end first,
        // so the collapse reads as strings being drawn in, not as dust. Pieces fall faster as they near the centre and spin up as
        // they close in (angular momentum), then wind into a knot of strings at the centre.
        // (2 Nov) one turning direction (uSolUnify): in the Growth version the inflow, knot, heart and loose particles all turn
        // round the ring's own axis, the same way the ring turns, so the event reads as one whirlpool from collapse to ring
        vec3 axG = (uSolMode > 0.5 && uSolUnify > 0.5) ? ringAx : normalize(vec3(0.3, 1.0, 0.2));
        int stS = int(uBrkStyle + 0.5);
        float nSegS = max(1.0, floor(uBrkSeg * (stS == 2 ? 2.0 : 1.0) * (0.6 + 0.8 * fract(sin(sidS * 7.13 + 0.3) * 4375.85))));
        float sgS = floor(tS * nSegS), sfS = fract(tS * nSegS);
        vec3 hP = fract(sin(vec3(sidS * 12.9 + sgS * 78.2, sidS * 39.3 + sgS * 11.1, sidS * 73.1 + sgS * 27.7)) * 43758.5453);
        float pieceK = lineS ? 1.0 : 0.0;
        float dl = mix(fract(aSeed * 7.77), hP.x, pieceK) * 0.45 * uSolTimeVar + pieceK * (1.0 - sfS) * 0.06;
        float kc = clamp((uSolC - dl) / max(0.1, 0.94 - 0.45 * uSolTimeVar), 0.0, 1.0);
        // the knot: every string winds round the centre on its own slowly tilting path; the cut pieces of one string line up
        // again, so the broken strings come back whole. Free particles float loosely round it; it keeps turning slowly.
        float rK = uSphR * uSolKnotR;
        vec3 K;
        { float zz = 1.0 - 2.0 * (sidS + 0.5) / uChains, rq = sqrt(max(0.0, 1.0 - zz * zz)), pq = 2.39996 * sidS;
          vec3 ax0 = vec3(rq * cos(pq), zz, rq * sin(pq));
          vec3 axT = rotAx(ax0, normalize(cross(ax0, vec3(0.31, 0.83, 0.47)) + vec3(1e-4)), 3.14159 * uSolKnotTwist * (tS - 0.5));
          vec3 e1 = normalize(cross(axT, abs(axT.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), e2 = cross(axT, e1);
          float aK = 6.2832 * (uSolKnotWind * tS + fract(sidS * 0.618));
          K = rK * (0.85 + 0.15 * sin(aK * 2.0 + sidS * 1.7)) * (cos(aK) * e1 + sin(aK) * e2);
          K += jS * rK * uSolKnotW;   // thread width in the knot
          // (30 Oct) as the strings pull out, the knot spins up and loosens
          K *= 1.0 + uSolKnotLoose * smoothstep(0.0, 0.8, uSolB);
          K = rotAx(K, normalize(vec3(0.3, 1.0, 0.2)), uSolT * uSolKnotSpin + 0.25 * sin(uSolT * 0.37) + uSolKnotKick * smoothstep(0.0, 0.9, uSolB)); }
        float kE = kc * kc * (3.0 - 2.0 * kc);
        vec3 rb = rotAx(b, (uSolMode > 0.5 && uSolUnify > 0.5) ? ringAx : vec3(0.0, 1.0, 0.0), uSolSwirl * kE * kE);
        float rIn = mix(length(rb), length(K), kE * kE * (3.0 - 2.0 * kE));
        vec3 bc = normalize(mix(normalize(rb + vec3(1e-4)), normalize(K + vec3(1e-4)), smoothstep(0.15, 1.0, kE)) + vec3(1e-4, 2e-4, 3e-4)) * rIn;
        // (30 Oct) the knot turns as a whole: it starts turning as the strings are drawn in and keeps turning as it shoots them
        // out, tied to the scroll so it never stops mid-event (uSolKnotRot, radians over the whole event)
        if (lineS) bc = rotAx(bc, ringAx, thK);
        // Growth (2 Nov): suction, as into a point sink. Each particle's distance to its place in the core shrinks by the sink law
        // (distance cubed falls at a steady rate): particles near the centre go first and fast, far ones barely move, then
        // accelerate in. So every floating string stretches towards the centre, its near end drawn in ahead of its far end, and
        // the far strings are still drifting when the near ones are gone (uSolSuckR: reach, in sphere radii; uSolSuckK: how hard
        // the last stretch accelerates, 0.33 is the true sink law). Paths curve gently, each string its own way (uSolCurl), and
        // the strings ripple a little while in flight (uSolWob).
        // Leftover particles follow the same law towards their place in the cloud, so the whole field visibly flows inwards.
        // Strings brighten while in flight (uSolStreak), so their motion reads as light being drawn in.
        float gS = 1.0, uS = 0.0, aaS = 1.0;
        if (uSolMode > 0.5){
          float r0 = length(rb), aa = clamp(pow(r0 / max(0.1, uSphR * uSolSuckR), 3.0), 0.03, 1.0);
          // reeled in (2 Nov): along each piece the particles leave one after another from its leading end (uSolReel), so the
          // piece slides in along its own length as a stream
          float lead = pieceK * (hP.z > 0.5 ? sfS : 1.0 - sfS);
          float u = clamp((uSolC - 0.15 * uSolTimeVar * mix(fract(aSeed * 7.77), hP.x, pieceK) - uSolReel * lead) / (1.0 - 0.15 * uSolTimeVar - uSolReel), 0.0, 1.0);
          gS = pow(max(0.0, 1.0 - u / aa), uSolSuckK); kE = 1.0 - gS; uS = u; aaS = aa;
        }
        // Growth core (2 Nov, A): a small round glow. Each string coils inside it on its own tilted circle at its own depth, so
        // the ball has no direction (uSolCoreR: size in sphere radii; uSolCoreWind: turns per string). It turns slowly. When a
        // loop starts, its string leaves the ball and is pushed out of the front along its loop path.
        vec3 Kg = vec3(0.0); float wG = 0.0, rcF = 0.0, lightK = 0.0, arcV = 1.0;
        if (uSolMode > 0.5 && lineS){
          float zz = 1.0 - 2.0 * (sidS + 0.5) / uChains, rq = sqrt(max(0.0, 1.0 - zz * zz)), pq = 2.39996 * sidS;
          vec3 ax0 = vec3(rq * cos(pq), zz, rq * sin(pq));
          // irregular coils: each string's circle tilts as it winds and its radius breathes, so the ball has no outline pattern
          ax0 = rotAx(ax0, normalize(cross(ax0, vec3(0.31, 0.83, 0.47)) + vec3(1e-4)), 1.4 * (tS - 0.5) * (0.5 + fract(sidS * 0.381)));
          vec3 e1 = normalize(cross(ax0, abs(ax0.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), e2 = cross(ax0, e1);
          rcF = 0.12 + 0.88 * sqrt(fract(sidS * 0.754877 + 0.13));
          float aC = 6.2832 * (uSolCoreWind * tS + fract(sidS * 0.618));
          float rB = rcF * (0.7 + 0.3 * sin(aC * 1.7 + sidS * 2.3) * sin(aC * 0.6 + sidS * 0.9));
          Kg = uSphR * uSolCoreR * rB * (cos(aC) * e1 + sin(aC) * e2) + jS * abs(jS) * uSphR * uSolCoreR * uSolCoreSoft * 2.0;   // soft spread round each coiled string (uSolCoreSoft)
          // (2 Nov) light and structure apart: a share of each string's particles (uSolLight) gathers into a small soft heart at the
          // centre (uSolLightR of the ball, brightness uSolLightB); the rest stay on the thin coils round it
          lightK = step(fract(aSeed * 19.73), uSolLight);
          if (lightK > 0.5){ vec3 jL = fract(sin(vec3(aSeed * 17.1, aSeed * 61.3, aSeed * 29.9)) * 43758.5453) * 2.0 - 1.0;
            // (2 Nov) the heart is a cloud, not a ball: densest at the centre and thinning out with no edge, uneven by direction
            // (soft lobes), each particle drifting on its own slow path
            vec3 dL = normalize(jL + vec3(1e-4));
            float lobL = 0.55 + 0.9 * (0.5 + 0.5 * (0.6 * sin(dot(dL, vec3(3.1, 1.7, 2.3)) * 1.6 + 1.3) + 0.4 * sin(dot(dL, vec3(-1.9, 4.2, 0.7)) * 1.6 + 0.4)));
            float rL = -log(max(0.02, fract(aSeed * 3.71))) * 0.45 * lobL;
            float fqL = 0.15 + 0.3 * fract(aSeed * 5.13);
            // (2 Nov) as the ring builds, the heart cloud spreads outwards and thins (uSolHeartGrow)
            Kg = dL * uSphR * uSolCoreR * uSolLightR * rL * (1.0 + uSolHeartGrow * smoothstep(0.0, 1.0, uSolB))
               + uSphR * uSolCoreR * uSolLightR * 0.18 * vec3(sin(uSolT * fqL + aSeed * 31.0), sin(uSolT * fqL * 1.21 + aSeed * 17.0), sin(uSolT * fqL * 0.87 + aSeed * 53.0)); }
          // the knot turns because of what flows into it: its turn follows the inflow (uSolKTurn, rad over the collapse) plus a slow drift
          Kg = rotAx(Kg, axG, uSolKTurn * smoothstep(0.0, 1.0, uSolC) + uSolT * 0.12 + 0.2 * sin(uSolT * 0.29));
          wG = emitK;
        }
        if (uSolMode > 0.5 && lineS){
          // drain (2 Nov): every strand flows into the one centre along a spiral round the knot's axis. The angle grows with the log
          // of the distance closed (r0 / r), the shape drains, hurricanes and galaxies make: wide and slow far out, tight and fast
          // close in (uSolSpiral: turns per e-fold, 0 = straight in). The last stretch settles the particle onto its coil.
          float g = gS;
          vec3 axD = axG;
          float r0 = max(length(rb), 1e-3), rk = max(length(Kg), 0.02 * uSphR), r = mix(rk, r0, g);
          vec3 dW = rotAx(rb / r0, axD, uSolSpiral * log(max(1.0, r0 / max(r, 1e-3))));
          vec3 pos = mix(Kg, dW * r, smoothstep(0.0, 0.3, g));
          // (2 Nov, b) the knot is built by the inflow itself: each strand spirals down into its own orbit plane (tilted from the
          // knot's axis by up to uSolKTilt), its height above the plane fading as it closes in, and on arrival it keeps circling
          // (uSolKOrb turns over the collapse). Strands that arrive first have travelled further round, so each strand lays itself
          // along its orbit in order and the knot grows strand by strand as they come in. The heart particles still fall to the centre.
          if (lightK < 0.5){
            vec3 hs3 = fract(sin(vec3(sidS * 12.7 + 1.1, sidS * 31.9 + 2.3, sidS * 57.3 + 0.7)) * 43758.5453) - 0.5;
            // orbit planes: from all square to the knot's axis (0) to evenly spread in every direction (1, a round knot)
            float zf = 1.0 - 2.0 * fract(sidS * 0.618034 + 0.31), rf = sqrt(max(0.0, 1.0 - zf * zf)), pf = 6.2832 * fract(sidS * 0.754877);
            vec3 nIso = vec3(rf * cos(pf), zf, rf * sin(pf));
            vec3 nS = normalize(mix(axD + 0.15 * hs3, nIso, clamp(uSolKTilt, 0.0, 1.0)) + vec3(1e-4));
            if (uSolUnify > 0.5 && dot(nS, axD) < 0.0) nS = -nS;   // same plane, every strand circling the same way round
            vec3 f1 = normalize(cross(nS, abs(nS.x) < 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))), f2 = cross(nS, f1);
            float h0 = dot(rb, nS); vec3 p0 = rb - nS * h0; float rp0 = max(length(p0), 1e-3);
            float th0 = atan(dot(p0, f2), dot(p0, f1)), rkS = uSphR * uSolCoreR * rcF, rp = mix(rkS, rp0, g);
            float thO = th0 + uSolSpiral * log(max(1.0, rp0 / max(rp, 1e-3))) + 6.2832 * uSolKOrb * max(0.0, uS - aaS);
            // (2 Nov, organic rings) 1 uneven orbits: the distance from the centre rises and falls round the orbit and the circle tips
            // and warps as it winds (uSolKEcc); 2 broken arcs: each strand is drawn along only part of its length (uSolKArc), its
            // ends fraying into loose, dimmer particles; 3 texture: thickness and density vary along the strand and its particles
            // drift a little off the line (uSolKTex)
            vec3 hq = fract(sin(vec3(sidS * 3.9 + 0.2, sidS * 8.3 + 1.7, sidS * 5.1 + 2.9)) * 43758.5453);
            // (2 Nov) the knot loosens as it empties: a strand's circle widens and slackens as the strand feeds out, and the whole
            // knot opens a little as the ring builds (uSolKLoose)
            float lsn = uSolKLoose * max(fLg, 0.5 * smoothstep(0.0, 1.0, uSolB));
            rp *= 1.0 + 0.8 * lsn;
            float ecc = uSolKEcc * (0.5 + hq.x) * (1.0 + 2.5 * lsn);
            // (2 Nov) re-suck: as a loop starts, the rest of its strand in the knot is drawn back into the centre just ahead of its
            // turn to leave (uSolResuckLead: how far ahead, in loop lengths), spinning faster as it closes in, so each knot strand
            // is seen to pour through the centre and become its ring loop (uSolResuck: strength)
            float pre = uSolResuck * smoothstep(-uSolResuckLead, -0.02, sEg) * step(0.0005, fLg);
            rp *= 1.0 - 0.97 * pre; thO += 2.5 * pre;
            rp *= 1.0 + (1.0 - g) * ecc * (0.6 * sin(thO + hq.y * 6.28) + 0.4 * sin(2.0 * thO + hq.z * 6.28));
            float hW = (1.0 - g) * rp * ecc * (0.9 * sin(thO + hq.z * 6.28) + 0.5 * sin(3.0 * thO + hq.x * 6.28));
            float aS = hq.y * (1.0 - uSolKArc), aE = aS + uSolKArc, fr = 0.12;
            float inArc = uSolKArc >= 0.999 ? 1.0 : smoothstep(aS - fr, aS + fr, tS) * (1.0 - smoothstep(aE - fr, aE + fr, tS));
            float txt = 0.5 + 0.5 * sin(tS * 23.0 + sidS * 1.7) * sin(tS * 9.0 + sidS * 0.9);
            float thick = uSolCoreSoft * 2.0 * (1.0 + uSolKTex * (2.0 * txt - 0.6)) + 0.06 * (1.0 - inArc);
            vec3 drift = uSolKTex * 0.06 * vec3(sin(uSolT * 0.3 + aSeed * 21.0), sin(uSolT * 0.26 + aSeed * 37.0), sin(uSolT * 0.33 + aSeed * 11.0));
            pos = nS * (h0 * g + hW * (1.0 - pre)) + rp * (cos(thO) * f1 + sin(thO) * f2) + (jS * abs(jS) * thick + drift) * uSphR * uSolCoreR * (1.0 - g) * (1.0 - pre);
            arcV = mix(0.35, 1.0, inArc) * (1.0 - uSolKTex * 0.5 * (1.0 - txt));
            pos = rotAx(pos, axD, (1.0 - g) * (uSolKTurn * smoothstep(0.0, 1.0, uSolC) + uSolT * 0.12 + 0.2 * sin(uSolT * 0.29)));
          }
          pos += RS * uSolWob * 4.0 * g * (1.0 - g) * vec3(sin(uSolT * 0.6 + tS * 9.0 + sidS), sin(uSolT * 0.5 + tS * 7.0 + sidS * 1.3), sin(uSolT * 0.7 + tS * 8.0 + sidS * 0.7));
          bc = mix(pos, S, wG);
        }   // same axis and angle as the forming ring, so the strings leave in the knot's spin
        // leftovers (30 Oct): particles not caught by the strings (surface and dust particles) are only partly pulled in, each by
        // its own amount, so the cloud keeps some of the broken blob's uneven shape and has no edge. Each orbits the knot on its own
        // tilted path, inner ones faster than outer ones (as in a real orbit), with its own slow drift, so the cloud shears into
        // wisps and nothing moves in step.
        if (!lineS){
          vec3 rnd3 = fract(sin(vec3(aSeed * 13.1, aSeed * 7.7, aSeed * 29.3)) * 43758.5453);
          float pullK = uSolLeftPull * (0.35 + 0.65 * rnd3.x);
          float rI0 = uSolMode > 0.5 ? 1.1 * uSolLeftIn : 1.1;   // Growth (2 Nov): the cloud reaches into the knot, densest at the centre (uSolLeftIn)
          float rO = rK * (rI0 + uSolCloud * (-log(max(1e-3, rnd3.y))) * (aSph.x < 0.0 ? 1.6 : 1.0));   // dense near the knot, thinning out
          vec3 dirB = normalize(rb + vec3(1e-4));
          // uneven, lobed cloud: the radius varies with direction (no round silhouette); the cloud shears into curved wisps
          float lob = 0.5 + 0.5 * (0.5 * sin(dot(dirB, vec3(3.1, 1.7, 2.3)) * 2.0 + 1.3) + 0.3 * sin(dot(dirB, vec3(-1.9, 4.2, 0.7)) * 2.0 + 0.4) + 0.2 * sin(dot(dirB, vec3(5.3, -2.1, 3.7)) + 2.2));
          rO = rK * rI0 + (rO - rK * rI0) * mix(1.0, 0.25 + 1.5 * lob, uSolLumpy);
          vec3 lp = mix(rb, dirB * rO, kE * pullK);
          vec3 axO = normalize(axG + (rnd3 - 0.5) * 1.4);
          float wO = uSolOrbit * (0.5 + rnd3.z) * pow(rK / max(length(lp), rK), 1.5);
          lp = rotAx(lp, axO, uSolOrbT * wO + rnd3.x * 6.2832 * kE);
          lp = rotAx(lp, normalize(axG * 0.9 + axO * 0.1), -uSolLumpy * 1.6 * log(max(1.0, length(lp) / rK)) * kE);   // curved wisps
          float fq = 0.2 + 0.5 * rnd3.z;
          lp += rK * 0.18 * kE * vec3(sin(uSolT * fq + aSeed * 41.0), sin(uSolT * fq * 1.27 + aSeed * 73.0), sin(uSolT * fq * 0.83 + aSeed * 19.0));
          bc = lp * mix(1.0, uSolCloudSize, kE);   // overall size of the leftover cloud (1 = as pulled)
        }
        // ---- the strings draw out of the knot (30 Oct) ----
        // Each ring loop is pulled out of the knot from the centre point: its two tips travel along the loop's path in both
        // directions and meet on the far side. Behind the tips the string lies on its path; between the knot and each tip the
        // string runs taut. Each loop starts at its own moment (uSolStag); the knot unwinds as the strings leave it.
        float hL = fract(sin(li * 17.31 + 2.7) * 43758.5453), hL2 = fract(sin(li * 41.7 + 0.9) * 24634.63);
        // (30 Oct) uneven departures: a few strings first, then a surge, then the stragglers (uSolSurge), each at its own speed
        float st0 = 0.5 + 0.5 * sign(hL - 0.5) * pow(abs(2.0 * hL - 1.0), uSolSurge);
        float span = uSolStag / (1.0 + uSolStag), dur = (1.0 - st0 * span) * (0.7 + 0.3 * hL2);
        float fL = clamp((uSolB - st0 * span) / max(0.05, dur), 0.0, 1.0);
        fL = 1.0 - (1.0 - fL) * (1.0 - fL);   // flung out fast, slowing as it reaches the far side
        float dS = lineS ? clamp((fL * (1.0 + uSolDrawLag) - wc) / uSolDrawLag, 0.0, 1.0) : clamp(uSolB * 1.6 - 0.6 * fract(aSeed * 47.3), 0.0, 1.0);
        dS = dS * dS * (3.0 - 2.0 * dS);
        // (30 Oct) whip and settle: the taut part between knot and tip bows; just behind the tip the string swings past its path and
        // settles back in a damped sway that runs down the string, like a rope coming to rest (uSolWhip, uSolSettle)
        vec3 offW = vec3(0.0);
        if (lineS && fL > 0.0){
          vec3 nR = normalize(S + vec3(1e-4)), nT = normalize(cross(nR, normalize(vec3(0.3, 1.0, 0.2) + hS * 0.3)) + vec3(1e-4));
          vec3 nW = normalize(nR * 0.8 + nT * (hS.y - 0.5) * 1.2);
          float u = fL * (1.0 + uSolDrawLag) - wc, age = max(0.0, u - uSolDrawLag) / max(0.02, uSolSettle);
          float sway = exp(-age * 2.6) * cos(age * 7.0 + hS.z * 1.5);
          offW = nW * RS * uSolWhip * sway * step(0.0, u) * (1.0 - smoothstep(0.9, 1.0, uSolB));
          offW += nT * RS * uSolWhip * 0.8 * sin(3.14159 * dS) * (1.0 - fL) * (hS.x - 0.5) * 2.0;   // bowed taut part
        }
        // (30 Oct) leftovers are swept round by the strings passing through them, then fall back into their drift
        if (!lineS){ float gust = 4.0 * uSolB * (1.0 - uSolB); bc = rotAx(bc, axG, uSolSweep * gust * (0.4 + 0.6 * fract(aSeed * 9.13)) * pow(rK / max(length(bc), rK), 0.5)); }
        b = mix(bc, S + offW, dS);
        float inKnot = kE * (1.0 - dS), tipK = lineS ? 4.0 * dS * (1.0 - dS) * step(0.001, fL) : 0.0;
        solPx = mix(1.0, uSolPointPx, lineS ? inKnot : 0.0);   // particle size inside the knot
        float visS = lineS ? fadeF * mix(1.0, uSolLooseB, looseK) : (aSph.x < 0.0 ? uSolDust : uSolFillB);
        float leftB = lineS ? 1.0 : mix(1.0, uSolLeftB * step(fract(aSeed * 71.9), uSolLeftKeep), kE * (1.0 - dS));   // a share of the leftovers fades out while the knot holds (density)
        brkVis = mix(brkVis, 1.0, kE) * mix(1.0, visS, dS) * mix(1.0, uSolFlash, lineS ? inKnot : 0.0) * leftB * (1.0 + uSolTip * tipK);
        // Growth: the string sits on its grown part of the loop; the core glows (uSolCoreB, uSolCorePx) and the leading tip brightens
        if (uSolMode > 0.5 && lineS){
          b = bc;
          float coreK = kE * (1.0 - wG), tipG = step(0.001, fLg) * (1.0 - fLg) * smoothstep(0.8, 1.0, tlG0);
          solPx = mix(1.0, uSolCorePx, coreK);
          // (22 Dec, Octo, AS-219.7) the first particles to arrive lit a white ball at once: the core's light now builds with the collapse
          brkVis = mix(brkVis0, 1.0, kE) * mix(1.0, pow(smoothstep(0.0, 1.0, 1.0 - sqrt(max(0.0, 1.0 - uSolC))), mix(1.0, 2.0, lightK)), coreK) * mix(1.0, visS, kE) * mix(1.0, mix(uSolCoreB * arcV * step(fract(aSeed * 57.31), uSolCoreKeep), uSolLightB / pow(1.0 + uSolHeartGrow * smoothstep(0.0, 1.0, uSolB), 1.5), lightK), coreK) * (1.0 + uSolTip * tipG) * (1.0 + uSolStreak * 4.0 * gS * (1.0 - gS));
        }
        // (4 Nov) J, background cloud: as the card slides in, every particle leaves the ring and drifts to its own random place in
        // an even cloud that fills the screen (uJCloudR: size, in ring radii); no lines are left. Only a share stays visible
        // (uJCloudKeep), at one brightness (uJCloudB) and normal size, each floating slowly on its own path (uJCloudDrift).
        if (uJDis > 0.001){
          vec3 hJ = fract(sin(vec3(aSeed * 17.31, aSeed * 43.77, aSeed * 71.13)) * 43758.5453);
          vec3 Q = (hJ * 2.0 - 1.0) * RS * uJCloudR;
          float fqJ = 0.2 + 0.4 * fract(aSeed * 9.71);
          Q += RS * uJCloudDrift * vec3(sin(uSolT * fqJ + aSeed * 31.0), sin(uSolT * fqJ * 1.17 + aSeed * 57.0), sin(uSolT * fqJ * 0.83 + aSeed * 13.0));
          float kJ = clamp(uJDis * 1.35 - 0.35 * fract(aSeed * 5.37), 0.0, 1.0); kJ = kJ * kJ * (3.0 - 2.0 * kJ);
          b = mix(b, Q, kJ);
          solPx = mix(solPx, 1.0, kJ);
          brkVis = mix(brkVis, uJCloudB * step(fract(aSeed * 23.17), uJCloudKeep), kJ);
        }
      }
      // turn through the result claims, then the slow idle turn
      b = rotAx(b, vec3(0.0, 1.0, 0.0), uSphKick);
      b = rotAx(b, uSphAx, uSphSpin);
      float w = aSph.x >= 0.0 ? abs(aSph.y) : fract(aSeed * 5.77);
      // Organic timing: each particle and each strand has its own delay and speed inside the transition
      float sid = aSph.x >= 0.0 ? aSph.x : floor(fract(aSeed * 3.17) * uChains);
      float hs1 = fract(sin(sid * 12.9898 + 4.1) * 43758.5453), hs2 = fract(sin(sid * 78.233 + 1.7) * 24634.6345);
      float T = min(0.6, uSphOrg.x + uSphOrg.y), rr2 = (uSphOrg.x * fract(aSeed * 61.37) + uSphOrg.y * hs1) / max(uSphOrg.x + uSphOrg.y, 1e-4);
      float wa = T * rr2, wb = 1.0 - T * 0.5 * (1.0 - rr2) * hs2;
      kS = clamp(uSph * (1.0 + uSphStagger) - uSphStagger * w, 0.0, 1.0);
      float mss = aSph.x >= 0.0 ? 0.5 + 0.5 * sin(aSph.y * 5.0 + sid * 1.9) : fract(aSeed * 47.13);
      wa += (wb - wa) * 0.35 * uSphMass * mss;
      wa = min(wa, wb - 0.5);
      kS = clamp((kS - wa) / max(wb - wa, 0.08), 0.0, 1.0); kS = kS * kS * kS * (kS * (kS * 6.0 - 15.0) + 10.0);
      // spiral path around the pillar axis: height, distance and angle blended separately, with extra turns
      vec3 ax = uSphAx, a = p - uSphC;
      float sw = 6.2832 * uSphSwirl;
      vec3 ra3 = rotAx(a, ax, sw * kS), rb3 = rotAx(b, ax, sw * kS);
      vec3 m = mix(ra3, rb3, kS);
      float hm = dot(m, ax); vec3 pm = m - ax * hm;
      float rTo = mix(length(a - ax * dot(a, ax)), length(b - ax * dot(b, ax)), kS), rm = length(pm);
      p = uSphC + ax * hm + (rm > 1e-4 ? pm * (rTo / rm) : pm);
      // wander in transit: zero at start and end, largest half way; strand neighbours drift together
      float wph = aSph.x >= 0.0 ? sid * 0.37 + aSph.y * 0.8 : aSeed * 7.1;
      p += uSphOrg.z * uSphR * sin(3.14159 * kS) * vec3(sin(6.2832 * (kS * 1.3 + wph)), sin(6.2832 * (kS * 0.9 + wph * 1.7 + 0.3)), sin(6.2832 * (kS * 1.1 + wph * 2.3 + 0.6)));
      // rim: particles where the surface turns away from the camera brighten
      float rim = 1.0 - abs(dot(normalize(b + vec3(1e-4)), normalize(cameraPosition - (uSphC + b))));
      sphB = mix(1.0, 0.25 + 1.5 * rim * rim, uSphRim) * (aSph.x >= 0.0 ? mix(uSphLineB, uSphFillB, sphFillK) : 1.0);
      if (aSph.x < 0.0){ sphB *= step(fract(aSeed * 23.71), uSphDustKeep) * mix(1.0, 0.35 * pow(1.0 - min(1.0, fract(aSeed * 17.31) * 1.2), 1.5), uSphHaloFade); sphPx = uSphDustSize; }
      else sphPx = mix(uSphLineSize, uSphFillSize, sphFillK);
      sphB *= haloK * brkVis;
      // into the sphere (F): strands return to the pillar look; loose particles keep the E look
      kL = kS * (1.0 - uFLook * step(0.0, aSph.x) * (1.0 - sphFillK));
      sphB = mix(1.0, sphB, kL) * (1.0 + geoNode * kS); sphPx = mix(1.0, sphPx * uSphSize, kL);
    }
    if (uPjOn > 0.5 && uSph > 0.5){
      // sprout: particles near each anchor direction are pulled out along it and drawn in towards its axis
      // (20 Nov) a particle belongs to the nearest sprout only, so two sprouts never pull at the same particles
      int own = -1; { vec3 q0 = p - uSphC; float ql0 = max(length(q0), 1e-4), best = uPjCap;
        for (int i = 0; i < 3; i++){ if (uPjBul[i] <= 0.0) continue; float c0 = dot(q0 / ql0, uPjDir[i]); if (c0 > best){ best = c0; own = i; } } }
      for (int i = 0; i < 3; i++){ float hb = uPjBul[i]; if (hb <= 0.0 || i != own) continue;
        vec3 q = p - uSphC; float ql = length(q); if (ql < 1e-4) continue;
        float ca = dot(q / ql, uPjDir[i]); if (ca <= uPjCap) continue;
        float w = smoothstep(uPjCap, 1.0, ca); w = w * w;
        // drawn out along the connector's own direction (uPjOut), so the lifted surface is the start of the line, not a bump;
        // the cap narrows onto the line through the anchor point
        vec3 o = uPjOut[i], rel = p - (uSphC + uPjDir[i] * length(q)), lat = rel - o * dot(rel, o);
        p += o * hb * w - lat * sqrt(w) * uPjNarrow * min(1.0, hb * 8.0);
        // the bulb's core keeps going: its particles run on along the connector (dense at the root, thinning out), so the
        // connector is the bulb stretched out, made of the same particles
        if (w > 0.35 && uPjD[i].z > 0.0){ float t = fract(fract(aSeed * 13.71 + aSph.w) + uPjT * uPjV / max(uPjD[i].x, 1e-4));   // flows out towards the frame
          float dd = t * min(uPjD[i].x * uPjFlow, uPjD[i].z), tn = clamp(dd / max(uPjD[i].x, 1e-4), 0.0, 1.0);
          vec3 j3 = (uCamRight * (fract(aSeed * 31.7) - 0.5) + uCamUp * (fract(aSeed * 57.3) - 0.5)) * uPjW * (1.0 + uPjRootW * pow(1.0 - tn, 2.0));
          p = mix(p, pjAt(i, 0.0, dd) + j3, smoothstep(0.35, 0.8, w)); } }
      // line and frame particles: out of the tip, along the path, each to its slot as the front passes
      if (aPj >= 0.0){
        int pi = int(mod(aPj, 3.0)); float r = floor(aPj / 3.0), hN = max(1.0, floor(uPjN / 2.0)), br = mod(r, 2.0);
        vec3 D = uPjD[pi]; float use = max(1.0, uPjUse[pi]), r2 = floor(r / 2.0), Lt = D.x + D.y;
        // fixed place along the half frame (never reassigned when the frame resizes, so nothing jumps); the flow moves it on from the
        // connector; each particle also drifts along and across the line at its own pace, so the outline lives like the sphere
        float sp = 0.5 + fract(aSeed * 7.77), ph = aSeed * 41.0;
        float dT = D.x + fract((r2 + 0.25 + 0.5 * br) / hN + uPjT * uPjV / max(D.y, 1e-4) + uPjWob * 0.004 * sin(uPjT * 0.9 * sp + ph)) * D.y;
        pjThin = 1.0 - smoothstep(use / hN, use / hN + 0.08, fract(aSeed * 5.13 + aSph.z));   // density for this frame's length: extra particles fade out
        float lead = 0.06 * Lt, k = clamp((D.z - dT) / lead + 1.0, 0.0, 1.0);
        if (k > 0.0 && pjThin > 0.001){ p = pjAt(pi, br, dT * smoothstep(0.0, 1.0, k)) + (uCamRight * (fract(aSeed * 31.7) - 0.5 + uPjWob * 0.35 * sin(uPjT * 1.1 * sp + ph * 1.7)) + uCamUp * (fract(aSeed * 57.3) - 0.5 + uPjWob * 0.35 * sin(uPjT * 0.8 * sp + ph * 2.3))) * uPjW * uPjFrW * smoothstep(0.0, 1.0, k); pjK = k; }
      }
    }
    vec4 cwp = modelMatrix * vec4(p, 1.0);
    // cursor: particles move aside around the pointer
    if (uCurOn > 0.001 && uCurMode > 0.5){
      // (2 Dec, QA 5, Krispin chose the trail) the pointer's recent movement, kept in a small screen image that fades (FLOW),
      // carries each particle by what is stored where it sits. Nothing moves while the pointer rests
      vec4 cp = projectionMatrix * viewMatrix * cwp;
      vec2 suv = cp.xy / cp.w * 0.5 + 0.5;
      if (suv.x > 0.0 && suv.x < 1.0 && suv.y > 0.0 && suv.y < 1.0){
        vec2 f = texture2D(tFlow, suv).xy;
        float own = mix(1.0, 0.15 + 1.7 * fract(aSeed * 13.7), uCurVar);
        cwp.xyz += (uCamRight * f.x + uCamUp * f.y) * uCurOn * own * cp.w * uTanHalf;
      }
    } else if (uCurOn > 0.001){
      vec4 cp = projectionMatrix * viewMatrix * cwp;
      vec2 dd = (cp.xy / cp.w - uCur) * vec2(uAspect, 1.0);
      float own = mix(1.0, 0.15 + 1.7 * fract(aSeed * 13.7), uCurVar);
      float reach = uCurR * (1.0 + uCurVar * 0.5 * (fract(aSeed * 7.31) - 0.5));
      float rr = length(dd), fall = exp(-pow(rr / (reach * 2.0), 2.0));
      vec2 dir = dd / max(rr, 1e-4);
      float core = rr / (rr + reach * 0.6);
      float push = uCurOn * uCurAmt * own * core * fall * uCurR * cp.w * uTanHalf;
      cwp.xyz += (uCamRight * dir.x + uCamUp * dir.y) * push;
    }
    vec4 mv = viewMatrix * cwp;
    gl_Position = projectionMatrix * mv;
    // point size follows the screen height (uHk); blurred points grow, capped at a share of the screen height
    float px = aSize * uSize * uPR * uHk * (260.0 / -mv.z) * sphPx * solPx;
    float minPx = uMinPx * uPR * 3.0 * uHk;
    vCoreScale = clamp(px / minPx, 1.0, 4.0);
    float blur = max(blurAll(-mv.z, gl_Position) * (1.0 - uSphSharp * kL), sphSoft * kL);
    if (aPj >= 0.0 && pjK > 0.0){ px *= uPjPx; blur *= 0.3; }   // frame strands: finer
    // solution (I): its own depth of field once the shape builds; the near side blurs more (uSolDof, focus uSolFocusZ, range uSolRange)
    if (uSolDof > 0.001){ float zd = -mv.z - uSolFocusZ;
      blur = max(blur, uSolDof * kL * clamp((abs(zd) - uSolRange * 0.5) / (uSolRange * 0.5 + 0.3), 0.0, 1.0) * (zd < 0.0 ? 1.0 : uSolDofFar)); }
    // solution (I): screen-area blur; sharp inside an ellipse (centre uSolMaskC, radius uSolMaskR, soft edge uSolMaskF), blurred outside
    if (uSolMask > 0.001){ vec2 dm = gl_Position.xy / max(gl_Position.w, 1e-4) - uSolMaskC; dm.x *= uAspect;
      float cm = cos(uSolMaskAng), sn = sin(uSolMaskAng); dm = vec2(cm * dm.x + sn * dm.y, -sn * dm.x + cm * dm.y);
      blur = max(blur, uSolMask * kL * smoothstep(uSolMaskR, uSolMaskR + uSolMaskF, length(vec2(dm.x / uSolMaskA, dm.y)))); }
    blur *= 1.0 - uJSharp;   // (4 Nov) J: particles turn sharp as the card slides in (size and the soft bokeh disc both)
    vBlur = blur;
    float grow = 1.0 + blur * max(max(uBokeh, 1.2 * sphSoft * kL), uSolBokeh * kL);
    // hero (A, 30 Oct): near particles may not grow past a share of the screen height (uANearPx, eased out towards B)
    gl_PointSize = min(min(max(px, minPx * solPx) * grow, uMaxPt), uANearPx);
    // pulse: each particle breathes at its own speed; a share flashes
    float s2 = 0.5 + 0.5 * sin(t * uPulseSpeed * aFreq + aPhase);
    float flash = pow(s2, 7.0);
    float g = mix(s2, 0.12 + 0.88 * flash, aFlash);
    float br = 1.0 - uPulseAmt * (1.0 - g);
    float near = smoothstep(uFar, uNear, -mv.z);
    br *= mix(1.0 - uDepthFade, 1.0, near);
    br /= pow(grow, uBlurDim);
    br *= 1.0 / (1.0 + uAGlow * blur * blur * 3.0);   // hero (A, 30 Oct): out-of-focus particles dim, so overlapping bokeh reads as depth, not a glow
    br *= 1.0 - uDustFade * (1.0 - clamp(onS, 0.0, 1.0));
    br *= mix(1.0, uSphBright, kL) * sphB;
    br *= mix(1.0, uPjB * smoothstep(0.0, 0.25, pjK) * pjThin, step(0.001, pjK));   // projector strands keep the sphere's own look; they fade in as they leave the tip
    br *= mix(1.0, smoothstep(0.2, 0.9, -mv.z), uFLook);
    // behind the problem text (H): particles dim towards the screen centre, so the gold text stands out (uTxtDim, radius uTxtDimR)
    if (uTxtDim > 0.001){ vec2 nd = gl_Position.xy / max(gl_Position.w, 1e-4) * vec2(uAspect, 1.0);
      br *= 1.0 - uTxtDim * (1.0 - smoothstep(uTxtDimR * 0.45, uTxtDimR, length(nd))); }
    vB = br;
  }`;
const mat = new THREE.ShaderMaterial({
  uniforms:U, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  vertexShader:PARTICLE_VS,
  fragmentShader:`
    uniform vec3 uCoreCol; uniform float uCore, uCoreK, uBright;
    varying float vB; varying float vCoreScale; varying float vBlur;
    void main(){
      vec2 c = gl_PointCoord - 0.5;
      float r = length(c) * 2.0;
      if (r > 1.0) discard;
      float core = exp(-r * r * uCoreK * vCoreScale * mix(1.0, 0.04, vBlur));
      vec3 col = uCoreCol * core * uCore * (1.0 - 0.6 * vBlur);
      gl_FragColor = vec4(col * vB * uBright, 1.0);
    }`
});

// ---------- Wordmark ----------
// The page's logo SVG is the source: its paths are drawn into a texture on a plane that faces the camera.
// A depth-only copy hides particles behind the wordmark; particles in front pass over it.
const wmCanvas = document.createElement('canvas');
const wmTex = new THREE.CanvasTexture(wmCanvas); wmTex.colorSpace = THREE.SRGBColorSpace; wmTex.anisotropy = 4;
let wmDrawn = null;
function drawWordmark(){ if (wmDrawn === C.wmCol) return; wmDrawn = C.wmCol; const sc = 4, pad = 8;
  wmCanvas.width = (WM_W + pad * 2) * sc / 2; wmCanvas.height = (WM_H + pad * 2) * sc / 2;
  const g = wmCanvas.getContext('2d'); g.setTransform(sc / 2, 0, 0, sc / 2, pad * sc / 2, pad * sc / 2);
  g.fillStyle = C.wmCol; for (const d of WM_PATHS) g.fill(new Path2D(d)); wmTex.needsUpdate = true; }
drawWordmark();
const WM_PAD = 8 / (WM_W + 16), WM_PADY = 8 / (WM_H + 16);
const wmGeo = new THREE.PlaneGeometry(1, 1);
const wmCol = new THREE.Mesh(wmGeo, new THREE.MeshBasicMaterial({ map:wmTex, transparent:true, depthWrite:false, depthTest:false }));
const wmDepth = new THREE.Mesh(wmGeo, new THREE.MeshBasicMaterial({ map:wmTex, alphaTest:0.5, colorWrite:false }));
wmCol.renderOrder = -1; wmDepth.renderOrder = -2;
camera.add(wmDepth); camera.add(wmCol);
/* (15 Dec, Octo, AS-221: the logo looked doubled on O and jumped on the way back to N) while the page logo (the SVG) stands in for the
   wordmark (ocean.js sets its opacity to 1 from the first O frame), the drawn wordmark was still under it until the ocean's own canvas
   took over, and the two renderings (a textured quad, softer on a 2x screen once the pixel ratio drops to 1, and the crisp SVG) sat on top
   of each other. The quad now goes while the SVG shows and comes back when it hides */
/* (16 Dec, Octo, AS-221 re-test: the logo changed its look as the scroll went up from N to M) the swap itself was the glitch: the two
   renderings never match exactly (the quad is softer and reads bolder), and it happened with the page at rest. Now the SVG stands in for
   the whole time the wordmark is docked in the header (wmDock, set in placeWordmark), so the only swap is at the end of the hero's move
   to the header, in motion and at full pixel ratio; O's request (wmO) is kept. wmSvgDock 0 = 15 Dec behaviour */
let wmO = false, wmDock = false;
const wmApply = () => { const s2 = wmO || wmDock; wmCol.visible = wmDepth.visible = !s2; if (logoSvg) logoSvg.style.opacity = s2 ? '1' : ''; };
window.__axWmHide = on => { wmO = !!on; wmApply(); };
// Menu logo: a copy of the page logo
if (el.menu && logoSvg){ const c = logoSvg.cloneNode(true); c.removeAttribute('class'); c.setAttribute('class', 'ax-menu-logo'); el.menu.insertBefore(c, el.menu.firstChild); }

// ---------- Particles ----------
/* (23 Dec, Octo) heavy one-off builds (the J graph, the K building) run in short slices between frames instead of one long block of
   up to a second and a half; the result is the same, number for number. A build that is needed before its slices are done finishes at once */
const octoSlices = (gen, done) => { let live = true; const ric = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 60 }) : f => setTimeout(f, 16);
  const go = dl => { if (!live) return; const t0 = performance.now(), bud = Math.min(12, Math.max(7, dl && dl.timeRemaining ? dl.timeRemaining() : 8)); let q;
    do { q = gen.next(); } while (!q.done && performance.now() - t0 < bud); if (q.done){ live = false; done(); } else ric(go); };
  ric(go); return { get live(){ return live; }, finish(){ if (!live) return; live = false; while (!gen.next().done); done(); } }; };
const octoSync = gen => { let q; do q = gen.next(); while (!q.done); return q.value; };
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Band of strands placed in 3D through a fixed reference camera. Top edge traced from Krispin's sketch (19 Oct): high on the
// left, shallow trough left of centre, crest at about 80% across. Strands run close in the centre, fan and fray towards the ends.
// Returns [x, y, z, strand flag, unused, hold offset x, y, z, strand index, place along the band].
function bandGenerator(rnd, gauss){
  const cam = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);
  cam.position.set(0, 1.6, 12); cam.lookAt(0, -0.2, 0); cam.updateMatrixWorld();
  const D0 = cam.position.distanceTo(new THREE.Vector3(0, -0.2, 0));
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
  const right = new THREE.Vector3().crossVectors(fwd, cam.up).normalize(), up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const hH = Math.tan(THREE.MathUtils.degToRad(17.5)), hW = hH * 16 / 9;
  const at = (x, y, d) => cam.position.clone().addScaledVector(fwd, d).addScaledVector(right, x * hW * d).addScaledVector(up, y * hH * d);
  const SK = [[-2.2,0.18],[-1.4,0.2],[-0.94,0.2],[-0.66,0.17],[-0.44,0.1],[-0.22,0.01],[0,-0.03],[0.23,0.02],[0.45,0.12],[0.68,0.2],[0.83,0.19],[0.95,0.12],[1.2,0.04],[2.2,0.02]];
  const amp = C.insHump / 1.8, shift = C.insHumpX / 6 - 0.13;
  const line = new THREE.CatmullRomCurve3(SK.map(([x, y]) => new THREE.Vector3(x + shift, y * amp + C.bandY, 0)));
  const LUT = [...Array(801)].map((_, i) => line.getPointAt(i / 800));
  const yAt = x => { let lo = 0, hi = 800; while (hi - lo > 1){ const m = (lo + hi) >> 1; if (LUT[m].x < x) lo = m; else hi = m; } if (x <= LUT[0].x) return LUT[0].y; if (x >= LUT[800].x) return LUT[800].y; const a = LUT[lo], b = LUT[hi]; return a.y + (b.y - a.y) * ((x - a.x) / ((b.x - a.x) || 1)); };
  const NC = Math.max(1, Math.round(C.insChains)), half = 1.15 * C.insFieldW / 26;
  const edge = x => Math.min(1.5, Math.abs(x - shift));
  const strandAt = (x, e2, i) => {
    const v = NC > 1 ? i / (NC - 1) - 0.5 : 0, fan = 1 + C.bandFan * e2;
    return { v, y: yAt(x) - 0.13 * C.insBand + v * 0.26 * C.insBand * fan + 0.012 * C.insBand * Math.sin(x * 4 + i * 1.7), d: D0 + v * 1.4 * C.insBand * fan + 0.4 * Math.sin(x * 2.5 + i) };
  };
  const point = () => {
    const x = shift + (rnd() * 2 - 1) * half, e = edge(x), e2 = e * e;
    if (rnd() >= C.insField){
      const i = Math.floor(rnd() * NC), { y, d } = strandAt(x, e2, i);
      // fraying: towards the ends more particles leave their strand; each keeps its place on the strand as a hold offset
      const ul = rnd(), loose = ul < C.insLoose + C.bandFray * e2, frayed = loose && ul >= C.insLoose;
      const j = (0.0015 + C.bandFray * e2 * 0.02) * C.insTight, j0 = 0.0015 * C.insTight;
      if (!loose){
        const g1 = gauss(), g2 = gauss(), g3 = gauss();
        const c = at(x + g1 * j, y + g2 * j, d + g3 * 0.03 * C.insTight), h = at(x + g1 * j0, y + g2 * j0, d + g3 * 0.03 * C.insTight);
        return [c.x, c.y, c.z, 2 + Math.max(0, 1 - C.bandFray * e2), 0, h.x - c.x, h.y - c.y, h.z - c.z, i, (x - shift) / half];
      }
      const r = 0.03 + 0.07 * e;
      const g1 = gauss(), g2 = gauss(), g3 = gauss();
      const c = at(x + g1 * r * 0.6, y + g2 * r, d + g3 * (0.5 + e));
      if (!frayed) return [c.x, c.y, c.z, 0, 0, 0, 0, 0, i, (x - shift) / half];
      const h = at(x + g1 * j0, y + g2 * j0, d + g3 * 0.03 * C.insTight);
      return [c.x, c.y, c.z, 2, 0, h.x - c.x, h.y - c.y, h.z - c.z, i, (x - shift) / half];
    }
    // dust around the band, thicker towards the ends
    const y = yAt(x) + gauss() * C.insFieldH * 0.12 * (1 + e);
    const c = at(x, y, D0);
    c.addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z).normalize(), gauss() * C.insFieldD * 0.2);
    return [c.x, c.y, c.z, 0, 0];
  };
  // extra string particles, weighted towards the band ends where the strings break up
  point.extra = () => {
    let x = shift, e = 0;
    for (let t = 0; t < 16; t++){ x = shift + (rnd() * 2 - 1) * half; e = edge(x); if (rnd() < (1 - C.xtraEnds) + C.xtraEnds * Math.pow(Math.min(1, e / 1.2), 1.5)) break; }
    const e2 = e * e, i = Math.floor(rnd() * NC), { y, d } = strandAt(x, e2, i);
    const j = (0.0015 + C.bandFray * e2 * 0.02) * C.insTight, j0 = 0.0015 * C.insTight;
    const g1 = gauss(), g2 = gauss(), g3 = gauss();
    const c = at(x + g1 * j, y + g2 * j, d + g3 * 0.03 * C.insTight), h = at(x + g1 * j0, y + g2 * j0, d + g3 * 0.03 * C.insTight);
    return [c.x, c.y, c.z, 2 + Math.max(0, 1 - C.bandFray * e2), 0, h.x - c.x, h.y - c.y, h.z - c.z, i, (x - shift) / half];
  };
  return point;
}
let points = null, builtKey = '';
// settings the particle cloud is generated from: a change rebuilds the cloud
const BUILD_KEYS = ['seed', 'insN', 'xtraN', 'xtraEnds', 'sizeVar', 'flashShare', 'bandY', 'bandFan', 'bandFray', 'insChains', 'insHump', 'insHumpX', 'insBand', 'insTight', 'insLoose', 'insField', 'insFieldW', 'insFieldD', 'insFieldH'];
const buildKey = () => BUILD_KEYS.map(k => C[k]).join('|') + '|' + countK;
function build(){
  builtKey = buildKey();
  const rnd = mulberry(C.seed * 9973 + 17);
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
  const pt = bandGenerator(rnd, gauss), NB = Math.round(C.insN * countK), N = NB + Math.round(C.xtraN * countK), rnd2 = mulberry(C.seed * 7919 + 3);
  const pos = new Float32Array(N * 3), uv = new Float32Array(N * 3), jit = new Float32Array(N * 3), sph = new Float32Array(N * 4);
  const size = new Float32Array(N), phase = new Float32Array(N), freq = new Float32Array(N), flash = new Float32Array(N), seed = new Float32Array(N);
  for (let i = 0; i < N; i++){
    const q = i < NB ? pt() : pt.extra();
    pos[i * 3] = q[0]; pos[i * 3 + 1] = q[1]; pos[i * 3 + 2] = q[2];
    uv[i * 3] = clamp01(q[0] / 50 + 0.5); uv[i * 3 + 1] = q[4]; uv[i * 3 + 2] = q[3];
    jit[i * 3] = q[5] || 0; jit[i * 3 + 1] = q[6] || 0; jit[i * 3 + 2] = q[7] || 0;
    sph[i * 4] = q[8] ?? -1; sph[i * 4 + 1] = Math.max(-1, Math.min(1, q[9] ?? 0)); sph[i * 4 + 2] = rnd2(); sph[i * 4 + 3] = rnd2();
    const tr = rnd(), tier = tr < 0.72 ? 1 : tr < 0.94 ? 1.9 : 3.2;
    size[i] = Math.pow(tier, C.sizeVar) * (0.8 + rnd() * 0.4) * 0.11;
    phase[i] = rnd() * 6.283; freq[i] = 0.35 + rnd() * 1.1; flash[i] = rnd() < C.flashShare ? 1 : 0; seed[i] = rnd();
  }
  strandN = 0; for (let i = 0; i < N; i++) if (sph[i * 4] >= 0) strandN++;
  // (20 Nov) projector slots: every m-th strand particle gets an even slot (slot % 3: projector; slot / 3: place along its path)
  const pjSlot = new Float32Array(N).fill(-1), pjWant = Math.round(C.pjCount ?? 12000), pjM = Math.max(1, Math.floor(strandN / Math.max(1, pjWant)));
  { let c = 0, si = 0; for (let i = 0; i < N; i++){ if (sph[i * 4] < 0) continue; if (si % pjM === 0 && c < pjWant) pjSlot[i] = c++; si++; } pjSlots = c; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aMeshUV', new THREE.BufferAttribute(uv, 3));
  geo.setAttribute('aJit', new THREE.BufferAttribute(jit, 3));
  geo.setAttribute('aSph', new THREE.BufferAttribute(sph, 4));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  geo.setAttribute('aFreq', new THREE.BufferAttribute(freq, 1));
  geo.setAttribute('aFlash', new THREE.BufferAttribute(flash, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aPj', new THREE.BufferAttribute(pjSlot, 1));
  if (points){ points.geometry.dispose(); scene.remove(points); }
  points = new THREE.Points(geo, mat); points.frustumCulled = false; points.renderOrder = 1; scene.add(points);
}

// Static uniforms (do not change over the scroll)
// ---------- Differentiators J3 graph (5 Nov): clean vector knowledge graph on the card ----------
// Modelled on the reference network graph: one tangled mesh. About 25 hubs of every size, each in a colour group; every dot links
// to its own hub and often to one to three more (mostly in its group, some across), so dots settle between their hubs and colours
// mix. A few hubs near the edge carry fans of single-link dots, and small satellite clusters hang off the side. Sizes follow the
// number of lines; labels scale with the hub. Lines take the colour of the hub the data flows from. Outside sources (neutral
// colour) sit outside and join the nearest large hub. Generated from the settings with a fixed seed, laid out once (lines pull,
// dots push apart), frozen, and redrawn only when the settings or the area size change. Label text: data-ax-label on the canvas.
const diffGraph = (() => {
  const cv = ax('diff-graph', root); if (!cv) return { update(){} };
  // (5 Nov) the lines and the dots are drawn once into their own layers; hubs, labels and sources are drawn on every frame, so the
  // step motion (lines spreading, hubs growing, sources arriving) stays light
  const main = cv.getContext('2d'), frameC = document.createElement('canvas'), linesC = document.createElement('canvas'), haloC = document.createElement('canvas'), dotsC = document.createElement('canvas'), tmpC = document.createElement('canvas'), tmp2C = document.createElement('canvas');
  let key = '', lay = null, layKey = '', ov = null;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hex = h => { h = String(h || '#ffffff').replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
  const lum = c => { const f = v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(',')})`;
  const rgb = c => c.map(v => Math.round(v * 255)).join(',');
  // line colour: the group colour, lifted towards white until it reads on the card (contrast jgLineCR); dots keep the exact colour
  const lift = (c, bg, min) => { let k = 0, o = c; while (cr(o, bg) < min && k < 1){ k += 0.05; o = c.map(v => v + (1 - v) * k); } return o; };
  const S = asp => ({ g: Math.max(1, Math.min(5, Math.round(C.jgGroups ?? 5))), n: Math.max(1, Math.round(C.jgDots ?? 550)), hubs: Math.max(1, Math.round(C.jgHubs ?? 25)),
    multi: C.jgMulti ?? 1.3, cross: C.jgCross ?? 0.3, fans: Math.max(0, Math.round(C.jgFans ?? 3)), fanN: Math.max(0, Math.round(C.jgFanN ?? 16)),
    sat: Math.max(0, Math.round(C.jgSat ?? 2)), shape: Math.round((C.jgShape ?? 1) * asp * 20) / 20,   // (5 Nov) the graph takes the visual area's proportions (jgShape adjusts), so it fills the width too
    src: Math.max(0, Math.round(C.jgSrc ?? 7)), seed: Math.round(C.jgSeed ?? 7), space: C.jgSpace ?? 0.06, own: C.jgOwnPull ?? 3, lay: Math.max(0, Math.round(C.jgLayoutDots ?? 0)) });
  function* buildG(s){
    const r = rng(s.seed * 9301 + 49297), N = [], E = [], seen = new Set();
    const link = (a, b, col, own) => { const k2 = a < b ? a + ',' + b : b + ',' + a; if (a === b || seen.has(k2)) return; seen.add(k2); E.push([a, b, col, own ? 1 : 0]); };
    const anchor = g => { if (g === 0) return [0, 0]; const a = 6.2832 * (g - 1) / Math.max(1, s.g - 1); return [Math.cos(a) * 1.6 * s.shape, Math.sin(a) * 1.6]; };
    // hubs: weights fall off with rank (a few very large, many medium); hub 0 is gold and the largest; the rest go round the groups
    const H = [];
    for (let h = 0; h < s.hubs; h++){
      const g = h % s.g, [ax0, ay0] = anchor(g), w = 1 / Math.pow(h + 1, 0.75);
      H.push(N.length); N.push({ g, hub: 1, w, x: ax0 + (r() - 0.5) * 1.6, y: ay0 + (r() - 0.5) * 1.6 });
    }
    const pick = (list) => { let t = 0; for (const i of list) t += N[i].w; let u = r() * t; for (const i of list){ u -= N[i].w; if (u <= 0) return i; } return list[list.length - 1]; };
    const byG = g => H.filter(i => N[i].g === g);
    // hubs link to a couple of other hubs, so the large ones sit inside the mass
    for (const i of H) for (let k = 0; k < 2; k++) link(i, pick(H), null);
    // dots: own hub by weight; extra links mostly within the group, a share (jgCross) across groups
    // (4 Dec, Sara call) the layout is built with jgLayoutDots dots (550: the arrangement of the hubs and rings before 3 Dec); only
    // jgDots of them are kept after the layout (see the end of build), so the composition is the earlier one with fewer dots
    const nL = s.lay > s.n ? s.lay : s.n;
    for (let i = 0; i < nL; i++){
      const own = pick(H), g = N[own].g, id = N.length;
      N.push({ g, hub: 0, x: N[own].x + (r() - 0.5) * 0.8, y: N[own].y + (r() - 0.5) * 0.8 }); link(own, id, own, 1);
      const extra = Math.floor(s.multi + r() * 0.999 - 0.5 + r());
      for (let k = 0; k < extra; k++){ const h = r() < s.cross ? pick(H) : pick(byG(g)); link(h, id, h); }
    }
    // phase 1, hubs only: placed through the whole ellipse (wider than tall by jgShape) by best-candidate sampling, so they are
    // evenly spaced inside the mass, gold at the centre; each group leans towards its own side so colour regions stay soft. Pinned.
    const placed = [];
    for (let p = 0; p < H.length; p++){ const i = H[p]; if (p === 0){ N[i].x = 0; N[i].y = 0; placed.push(i); continue; }
      const [gx, gy] = anchor(N[i].g); let best = null, bs = -1;
      for (let c = 0; c < 30; c++){ const a2 = r() * 6.2832, rr = Math.sqrt(r()), x = Math.cos(a2) * rr * s.shape, y = Math.sin(a2) * rr;
        let dm = 1e9; for (const j of placed){ const big2 = H.indexOf(j) < 8 && p < 8 ? 0.3 : 0; dm = Math.min(dm, Math.hypot((x - N[j].x) / s.shape, y - N[j].y) - big2); }   // the largest hubs keep more room between them
        const sc2 = dm - 0.35 * Math.hypot((x - gx * 0.55) / s.shape, y - gy * 0.55); if (sc2 > bs){ bs = sc2; best = [x, y]; } }
      N[i].x = best[0]; N[i].y = best[1]; placed.push(i); }
    // fans: the hubs nearest the edge (not gold) get single-link dots that spread out into the empty space beyond them
    const edge = H.slice(1).sort((a, b) => Math.hypot(N[b].x / s.shape, N[b].y) - Math.hypot(N[a].x / s.shape, N[a].y)).slice(0, s.fans);
    for (const h of edge){ const ang = Math.atan2(N[h].y, N[h].x);
      for (let q = 0; q < s.fanN; q++){ const a2 = ang + (r() - 0.5) * 1.6, d = 0.25 + r() * 0.15, id = N.length;
        N.push({ g: N[h].g, hub: 0, fan: 1, x: N[h].x + Math.cos(a2) * d, y: N[h].y + Math.sin(a2) * d }); link(h, id, h); } }
    // satellites: a small hub outside the ellipse with a few dots of its own, joined to the mesh by one line
    for (let q = 0; q < s.sat; q++){ const g = 1 + Math.floor(r() * Math.max(1, s.g - 1)) % s.g, a2 = r() * 6.2832, sx = Math.cos(a2) * 1.15 * s.shape, sy = Math.sin(a2) * 1.15, c = N.length;
      N.push({ g, hub: 1, w: 0.12, sat: 1, x: sx, y: sy });
      for (let j = 0; j < 6 + Math.floor(r() * 4); j++){ const a3 = r() * 6.2832, id = N.length; N.push({ g, hub: 0, fan: 1, x: sx + Math.cos(a3) * 0.12, y: sy + Math.sin(a3) * 0.12 }); link(c, id, c); }
      let near = H[0], bd = 1e9; for (const i of H){ const d = Math.hypot(N[i].x - sx, N[i].y - sy); if (d < bd){ bd = d; near = i; } } link(near, c, near); }
    const deg = N.map(() => 0); for (const [a, b] of E){ deg[a]++; deg[b]++; } N.forEach((n, i) => { n.deg = deg[i]; });
    // phase 2, dots: each starts at the average of its hubs, then lines pull, dots push each other apart (grid neighbourhood)
    // and are kept off the hubs. Hubs stay pinned, so dots with several hubs settle between them and colours mix.
    const nb = N.map(() => []); for (const [a, b] of E){ nb[a].push(b); nb[b].push(a); }
    N.forEach((n, i) => { if (n.hub || n.fan) return; let x = 0, y = 0; for (const j of nb[i]){ x += N[j].x; y += N[j].y; } n.x = x / nb[i].length + (r() - 0.5) * 0.15; n.y = y / nb[i].length + (r() - 0.5) * 0.15; });
    const k = C.jgSpace ?? 0.06, it = 300, cell = k * 4, cut2 = cell * cell, isHub = N.map(n => !!n.hub);
    /* (23 Dec, Octo) same steps and order as before, with numeric grid keys and flat arrays (about 4 times quicker), a pause every few steps */
    const nN = N.length, FX = new Float64Array(nN), FY = new Float64Array(nN), NX = Float64Array.from(N, n => n.x), NY = Float64Array.from(N, n => n.y);
    for (let t = 0; t < it; t++){ if ((t & 3) === 0) yield;
      const temp = 0.04 * (1 - t / it) + 0.0005, G = new Map(); FX.fill(0); FY.fill(0);
      for (let i = 0; i < nN; i++){ const c = Math.floor(NX[i] / cell) * 65536 + Math.floor(NY[i] / cell), L0 = G.get(c); if (L0) L0.push(i); else G.set(c, [i]); }
      for (let i = 0; i < nN; i++){ const gx0 = Math.floor(NX[i] / cell), gy0 = Math.floor(NY[i] / cell);
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++){ const L2 = G.get((gx0 + ox) * 65536 + gy0 + oy); if (!L2) continue;
          for (let q = 0; q < L2.length; q++){ const j = L2[q]; if (j <= i) continue; const dx = NX[i] - NX[j], dy = NY[i] - NY[j], d2 = dx * dx + dy * dy + 1e-7; if (d2 > cut2) continue;
            const hw = (isHub[i] || isHub[j]) ? 4 : 1, f = k * k * hw / d2; FX[i] += dx * f; FY[i] += dy * f; FX[j] -= dx * f; FY[j] -= dy * f; } } }
      for (const [a, b, , own] of E){ const dx = NX[b] - NX[a], dy = NY[b] - NY[a], d = Math.hypot(dx, dy) + 1e-6, f = d / k * 0.15 * (own ? (C.jgOwnPull ?? 3) : 1);
        FX[a] += dx * f; FY[a] += dy * f; FX[b] -= dx * f; FY[b] -= dy * f; }
      for (let i = 0; i < nN; i++){ if (isHub[i]) continue; const m = Math.hypot(FX[i], FY[i]) + 1e-9, st = Math.min(m * 0.01, temp); NX[i] += FX[i] / m * st; NY[i] += FY[i] / m * st; }
    }
    for (let i = 0; i < nN; i++){ N[i].x = NX[i]; N[i].y = NY[i]; } yield;
    // outside sources: spread evenly around the graph, outside its outline; each joins the nearest of the largest hubs (set in draw)
    let cx = 0, cy = 0; for (const n of N){ cx += n.x; cy += n.y; } cx /= N.length; cy /= N.length;
    const SRC = [];
    for (let q = 0; q < s.src; q++){ const a = -1.2 + 6.2832 * q / Math.max(1, s.src) + (r() - 0.5) * 0.25; let far = 0;
      for (const n of N){ const px = (n.x - cx) * Math.cos(a) + (n.y - cy) * Math.sin(a); far = Math.max(far, px); } SRC.push({ a, far }); }
    let big = H.slice().sort((a, b) => N[b].deg - N[a].deg).slice(0, 8);
    // thinning: drop (nL - jgDots) plain dots, chosen by a fixed hash, with their lines. Hubs, fans and satellites stay; every node
    // keeps the degree it had in the full layout, so ring sizes and the labelled rings are those of the full layout
    if (nL > s.n){ const plain = []; N.forEach((n, i) => { if (!n.hub && !n.fan) plain.push(i); });
      const hs = i => { let x = (i * 2654435761 + s.seed * 97) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x; };
      const drop = new Set(plain.sort((a, b) => hs(a) - hs(b)).slice(0, nL - s.n)), map = new Map(), N2 = [];
      N.forEach((n, i) => { if (!drop.has(i)){ map.set(i, N2.length); N2.push(n); } });
      const E2 = []; for (const e of E){ if (drop.has(e[0]) || drop.has(e[1])) continue; E2.push([map.get(e[0]), map.get(e[1]), e[2] == null ? e[2] : map.get(e[2]), e[3]]); }
      big = big.map(i => map.get(i));
      return { N: N2, E: E2, SRC, cx, cy, big }; }
    return { N, E, SRC, cx, cy, big };
  }
  let jJob = null, jAgain = false;
  const draw = () => { if (jJob){ jJob.finish(); return; } octoSync(drawG()); };
  function* drawG(){
    // the canvas covers the whole card; the guide (diff-area) sets where the graph sits and what size 1 fills
    const card = cv.parentElement, guide = ax('diff-area', card) || card, cb = BR(card), gb = BR(guide);
    const gw0 = gb.width, gh0 = gb.height, gx0 = gb.left - cb.left, gy0 = gb.top - cb.top, CW = card.clientWidth, CH = card.clientHeight; if (gw0 < 2 || gh0 < 2 || CW < 2) return;
    // (10 Nov) one composition at every size: the graph is laid out once in the 1440 reference frame (the 1440 × 900 graph area,
    // jgRefW × jgRefH, as approved in diagram.png) and drawn scaled like an image (see KS below). Breakpoints never change the layout.
    const ttl = card.querySelector('.ax-diff-title'), tb = ttl && ttl.offsetHeight ? BR(ttl).bottom - cb.top : gy0;   /* hidden title (mobile): none */
    const w = C.jgRefW ?? 733, h = C.jgRefH ?? 464; let ox = 0, oy = 0;
    const s = S(w / h); let dpr = Math.min(mobile ? (C.jgDprM ?? 2) : 3, window.devicePixelRatio || 1);   /* (27 Dec, Octo, AS-239) phones: 2 is less than half the pixels of 3 to move on every frame */ const lk = JSON.stringify(s);
    const k2 = [lk, w, h, gw0 | 0, gh0 | 0, gx0 | 0, gy0 | 0, tb | 0, C.jgLabelMinM, C.jgDenseRefM, C.jgTopGapM, C.jgMobRot, C.jgMobStretch, C.jgRotMin, C.jgMobStretchMax, C.jgLabFit, C.jgWideMax, C.jgHubGap, C.jgRingGap, C.jgSrcClear, C.jgDenseRef, C.jgDenseMin, C.jbLandXM, C.jbLandZ0M, C.jbLandFadeM, C.jbLandX, C.jbLandZ0, C.jbLandZ1, C.jbLandFade, C.jgTopGap, C.jgBotM, C.jgMaxK, CW, CH, dpr, C.jgDot, C.jgHubR, C.jgLine, C.jgLineA, C.jgGlow, C.jgGlowA, C.jgCore, C.jgDotGlow, C.jgScale, C.jgSrcR, C.jgHubGlow, C.jgRingW, C.jgRingFill, C.jgInner, C.jgSrcGap, C.jgLineCR, C.jgLabelPx, C.jgLabelMin, C.jgLabels, C.jgSrcCol, C.colBg, C.jgCol1, C.jgCol2, C.jgCol3, C.jgCol4, C.jgCol5, C.jgLook, C.jgRingDotK, C.jgColB1, C.jgColB2, C.jgColB3, C.jgColB4, C.jgColB5, C.kYaw, C.jbPitch, C.jbEye, C.jbDist, C.jbFill, C.jbX, C.jbCol, C.kLook, C.kFaceB, C.kCityOn, C.jbCityA, C.jbCityFade, C.jbCityBack, C.jbCityMinB, C.kLookY, C.kDist, C.kPitch, mobile].join('|');
    if (k2 === key){ compose(); return; } key = k2;
    if (lk !== layKey){ lay = yield* buildG(s); layKey = lk; } frameOK = false;
    const PW = Math.round(CW * dpr), PH = Math.round(CH * dpr);
    for (const c of [cv, frameC, linesC, haloC, dotsC, tmpC, tmp2C]){ c.width = PW; c.height = PH; } cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
    const { N, E, SRC, cx, cy, big } = lay, gap = C.jgSrcGap ?? 0.25;
    const P2 = N.map(n => [n.x, n.y]), SP = SRC.map(o => { const er = 1 / Math.hypot(Math.cos(o.a) / s.shape, Math.sin(o.a)), d = o.far + gap * er * 0.6; return [cx + Math.cos(o.a) * d, cy + Math.sin(o.a) * d]; });   // gap follows the ellipse, so top and bottom sources stay close
    SRC.forEach((o, q) => { let bd = 1e9; for (const i of big){ const d = Math.hypot(P2[i][0] - SP[q][0], P2[i][1] - SP[q][1]); if (d < bd){ bd = d; o.to = i; } } });
    // jgScale is one zoom for the whole graph: spacing, dots, hubs, rings, glows and labels all grow together
    const Z = C.jgScale ?? 1, sizeK = Math.min(1, Math.max(0.6, w / 700)) * Z, dotR = (C.jgDot ?? 2.6) * sizeK, hubR = (C.jgHubR ?? 46) * sizeK;   // smaller areas (mobile) scale sizes down
    const maxDeg = Math.max(...N.filter(n => n.hub).map(n => n.deg)), minHub = dotR * 2;
    const label = cv.dataset.axLabel || 'Placeholder', fontOf = px => `700 ${px}px "Space Grotesk", system-ui, sans-serif`;
    main.font = fontOf(10); const w10 = Math.max(main.measureText(label).width, ...(Array.isArray(C.jgLabelList) ? C.jgLabelList.map(t => main.measureText(String(t)).width) : [0])), LF = C.jgLabFit ?? 1.5, needR = (C.jgLabelMin ?? 10) * Z * w10 / 10 / LF;   /* (8 Dec, Krispin, Sara call) the rings fit the longest real label ("Investments"), with more room around it (text 1.5 radii wide, was 1.75) */
    // labelled: the largest hub of each colour group, one per colour
    const hubsBy = N.map((n, i) => i).filter(i => N[i].hub && !N[i].sat).sort((a, b) => N[b].deg - N[a].deg), firsts = [];
    for (let g = 0; g < 5; g++){ const f = hubsBy.find(i => N[i].g === g); if (f !== undefined) firsts.push(f); }
    const labelled = new Set(firsts.slice(0, Math.round(C.jgLabels ?? 5)));
    const rad0 = n => n.hub ? minHub + (hubR - minHub) * Math.pow(n.deg / maxDeg, 0.75) : dotR * Math.min(1.5, 0.85 + 0.15 * n.deg);
    const R = N.map((n, i) => labelled.has(i) ? Math.max(rad0(n), needR) : rad0(n));
    // fit: the whole drawing (graph and sources) contained in the guide, centred, uniform scale
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P2.concat(SP)){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const pad = Math.max(hubR * 0.6, (C.jgSrcR ?? 6) * sizeK * 2) + 4, sc = Z * Math.min((w - 2 * pad) / Math.max(1e-3, x1 - x0), (h - 2 * pad) / Math.max(1e-3, y1 - y0));   // above 1 it grows past the guide, up to the card edge
    const X = x => w / 2 + (x - (x0 + x1) / 2) * sc, Y = y => h / 2 + (y - (y0 + y1) / 2) * sc;
    // (5 Nov) no overlaps: dots are pushed apart until every pair keeps a small gap on screen; hubs and sources stay put. Two
    // arrangements: J1 (hubs still dot-sized, no space kept for them) and J2 on (dots pushed clear of each hub's full ring). As the
    // hubs grow (J1 to J2) the dots move from the first to the second, so the growing rings push them aside.
    const resolve = full => { const gapPx = 1.5 * Z, rD = (C.jgLook ?? 0) === 1 ? (C.jgRingDotK ?? 1) : 1, rS = i => N[i].hub ? (full ? R[i] : dotR * rD) : R[i] * rD, cell = Math.max(8, ((full ? hubR : dotR) + dotR) * 1.2);
      const px = P2.map(p => X(p[0])), py = P2.map(p => Y(p[1]));
      for (let it = 0; it < 16; it++){ const G = new Map(); for (let i = 0; i < N.length; i++){ const c = Math.floor(px[i] / cell) + ',' + Math.floor(py[i] / cell); (G.get(c) || G.set(c, []).get(c)).push(i); }
        let moved = false; const span = full ? Math.ceil((hubR * 1.6) / cell) : 1;
        for (let i = 0; i < N.length; i++){ const gx = Math.floor(px[i] / cell), gy = Math.floor(py[i] / cell), sp = N[i].hub ? span : 1;
          for (let ax2 = -sp; ax2 <= sp; ax2++) for (let ay2 = -sp; ay2 <= sp; ay2++){ const L2 = G.get((gx + ax2) + ',' + (gy + ay2)); if (!L2) continue;
            for (const j of L2){ if (j === i || (j < i && !N[j].hub && !N[i].hub) || (N[i].hub && N[j].hub) || (N[j].hub && !N[i].hub)) continue;
              const dx = px[j] - px[i], dy = py[j] - py[i], d = Math.hypot(dx, dy) || 0.01, need = rS(i) + rS(j) + gapPx;
              if (d >= need) continue; const push = need - d, ux = dx / d, uy = dy / d; moved = true;
              if (N[i].hub){ px[j] += ux * push; py[j] += uy * push; } else { px[i] -= ux * push / 2; py[i] -= uy * push / 2; px[j] += ux * push / 2; py[j] += uy * push / 2; } } } }
        if (!moved) break; }
      return [px, py]; };
    yield; const [p0x, p0y] = resolve(false); yield; const [p1x, p1y] = resolve(true); yield;
    // (10 Nov) mobile: the same composition turned upright (a quarter turn about its centre: the right side goes to the top), so it
    // fills the portrait space; labels stay level. RT turns a point; the arrangements are turned in place.
    // upright only when the space below the copy is taller than wide (an in-app browser can leave a short, wide space)
    let ROT = false; if (mobile && (C.jgMobRot ?? 0) === 1){   // (7 Dec, Krispin) mobile keeps the desktop (horizontal) composition: jgMobRot default 0
      const bl = [...card.querySelectorAll('[data-ax-step]')], act = card.querySelector('[data-ax-step].is-active') || bl[0], nav = card.querySelector('[data-ax=diff-nav]');
      if (act && nav){ const t0 = BR(act).top - cb.top, hM = Math.max(...bl.map(b => b.offsetHeight)), sh = BR(nav).top - cb.top - t0 - hM - 2 * (C.jgTopGapM ?? 12); ROT = sh > gw0 * (C.jgRotMin ?? 1.05); } }
    let SXv = 1; const MOBF = !!mobile, RT = (x, y) => ROT ? [w / 2 + (y - h / 2) * SXv, h / 2 - (x - w / 2)] : [w / 2 + (x - w / 2) * SXv, y];
    if (ROT) for (const [A, B] of [[p0x, p0y], [p1x, p1y]]) for (let i = 0; i < A.length; i++){ const q = RT(A[i], B[i]); A[i] = q[0]; B[i] = q[1]; }
    // KS: the composition's outer bounds (both arrangements with every circle's and ring's radius, the sources with theirs) scaled
    // to fit the space it may use: across, the graph area; down, from jgTopGap px under the section heading to jgBotM px above the
    // card's bottom edge. Centred in that space; never larger than jgMaxK. Everything scales with it; lines keep at least 0.75 px
    // and labels at least jgLabelMin px on screen.
    let KS = 1, rB = null, SRCX = null; const dpr0 = dpr; let KB = null;
    { const sR0 = (C.jgSrcR ?? 6) * sizeK, dRf = dotR * ((C.jgLook ?? 0) === 1 ? (C.jgRingDotK ?? 1.8) : 1); let a0, b0, a1, b1;
      const add = (x, y, r) => { a0 = Math.min(a0, x - r); a1 = Math.max(a1, x + r); b0 = Math.min(b0, y - r); b1 = Math.max(b1, y + r); };
      const bounds = () => { a0 = 1e9; b0 = 1e9; a1 = -1e9; b1 = -1e9;
        N.forEach((n, i) => { add(p0x[i], p0y[i], n.hub ? dRf : Math.max(dRf, R[i])); add(p1x[i], p1y[i], n.hub ? R[i] : Math.max(dRf, R[i])); });
        if (!MOBF) for (const q of SP){ const t = RT(X(q[0]), Y(q[1])); add(t[0], t[1], sR0 * 1.15); } };
      bounds();
      let bx0 = gx0, bx1 = gx0 + gw0, by0 = Math.max(tb + (C.jgTopGap ?? 40), 0), by1 = CH - (C.jgBotM ?? 16);
      // (10 Nov) mobile: the space runs from jgTopGapM px under the tallest step's copy (so the graph never moves between steps) to
      // jgTopGapM px above the counter; the graph sits at the top of it, close to the copy
      if (mobile){ const bl = [...card.querySelectorAll('[data-ax-step]')], act = card.querySelector('[data-ax-step].is-active') || bl[0], nav = card.querySelector('[data-ax=diff-nav]');
        if (act){ const t0 = BR(act).top - cb.top, hM = Math.max(...bl.map(b => b.offsetHeight)); by0 = t0 + hM + (C.jgTopGapM ?? 24); }
        if (nav) by1 = BR(nav).top - cb.top - (C.jgTopGapM ?? 24); }
      KS = Math.max(0.2, Math.min(C.jgMaxK ?? 1.3, (bx1 - bx0) / Math.max(1, a1 - a0), (by1 - by0) / Math.max(1, b1 - b0)));
      // (10 Nov) mobile upright: when the height limits the scale, the positions spread sideways to fill the width (circles, rings and
      // sources keep their size, so they get more room); a second pass checks the fit
      // (10 Nov) mobile: the stretch is set by the circles alone (the sources only show in J3), so J1 and J2 use the full width too;
      // the sources are then held inside the card margins (SRCX below). Height: the circles plus the sources' vertical reach.
      if (MOBF){ for (const q of SP){ const t = RT(X(q[0]), Y(q[1])); b0 = Math.min(b0, t[1] - sR0 * 1.15); b1 = Math.max(b1, t[1] + sR0 * 1.15); }
        KS = Math.max(0.2, Math.min(C.jgMaxK ?? 1.3, (bx1 - bx0) / Math.max(1, a1 - a0), (by1 - by0) / Math.max(1, b1 - b0))); }
      if (MOBF && (C.jgMobStretch ?? 1)){ const want = (bx1 - bx0) / KS, cx2 = w / 2, k3 = (want - 2 * Math.max(...R)) / Math.max(1, (a1 - a0) - 2 * Math.max(...R));
        const k4 = Math.min(k3, C.jgMobStretchMax ?? 1.5)   /* (7 Dec, Krispin) wider graph on mobile (was 1.25) */; if (k4 > 1.01){ const k3 = k4; SXv = k3; for (const A of [p0x, p1x]) for (let i = 0; i < A.length; i++) A[i] = cx2 + (A[i] - cx2) * k3; const B0 = b0, B1 = b1; bounds(); b0 = Math.min(b0, B0); b1 = Math.max(b1, B1);
          KS = Math.max(0.2, Math.min(C.jgMaxK ?? 1.3, (bx1 - bx0) / Math.max(1, a1 - a0), (by1 - by0) / Math.max(1, b1 - b0))); } }
      // (11 Nov) desktop, wide and short screens: when the height limits the scale, the positions spread sideways (up to jgWideMax)
      // to use the width; circles, rings, labels and sources keep their size. A second pass checks the fit
      if (!MOBF && (C.jgWideMax ?? 1) > 1.01){ const want = (bx1 - bx0) / KS, cx2 = w / 2, k3 = (want - 2 * Math.max(...R)) / Math.max(1, (a1 - a0) - 2 * Math.max(...R));
        const k4 = Math.min(k3, C.jgWideMax ?? 1); if (k4 > 1.01){ SXv = k4; for (const A of [p0x, p1x]) for (let i = 0; i < A.length; i++) A[i] = cx2 + (A[i] - cx2) * k4; bounds();
          KS = Math.max(0.2, Math.min(C.jgMaxK ?? 1.3, (bx1 - bx0) / Math.max(1, a1 - a0), (by1 - by0) / Math.max(1, b1 - b0))); } }
      const TX = (bx0 + bx1) / 2 - KS * (a0 + a1) / 2, TY = (by0 + by1) / 2 - KS * (b0 + b1) / 2;   /* (8 Dec, Krispin) mobile too: centred in the free space under the longest step copy (was top-aligned) */
      j4CYm = null; j4Ym = null; if (mobile){ const bl = [...card.querySelectorAll('[data-ax-step]')], b4 = bl[bl.length - 1], act = card.querySelector('[data-ax-step].is-active') || bl[0], nav = card.querySelector('[data-ax=diff-nav]');
        if (b4 && act && nav){ const yC = BR(act).top - cb.top + b4.offsetHeight, yN = BR(nav).top - cb.top; j4Ym = (yC + yN) / 2; j4CYm = (j4Ym - TY) / KS; } }   /* (7 Dec, Krispin) between 04's copy and the counter */
      dpr = dpr * KS; ox = TX / KS; oy = TY / KS; rB = [a0, b0, a1, b1, bx0, by0, bx1, by1, TX, TY]; KB = [bx0, by0, bx1, by1];
      if (MOBF) SRCX = [(bx0 - TX) / KS + sR0 * 1.15, (bx1 - TX) / KS - sR0 * 1.15]; }
    const labMin = mobile ? (C.jgLabelMinM ?? 8) : (C.jgLabelMin ?? 10);   // (7 Dec, Krispin, option C) mobile labels at least 8 px, so the rings come down
    let lwRef = Math.max(0.75, (C.jgLinePx ?? 1) * KS) / KS, labMinRef = Math.max(labMin * Z, labMin / KS);
    // (10 Nov) the rings as drawn: a labelled ring is at least as large as its label needs. A medium hub that would touch a labelled
    // ring (its own ring within jgHubGap px of it) is drawn as a small circle instead, so rings never overlap.
    const Rl = i => labelled.has(i) ? Math.max(R[i], labMinRef * w10 / 10 / LF) : R[i], demo = new Set();
    { const lab = [...labelled], gp = (C.jgHubGap ?? 4) / KS;
      N.forEach((n, i) => { if (!n.hub || labelled.has(i)) return; for (const j of lab){ if (Math.hypot(p1x[i] - p1x[j], p1y[i] - p1y[j]) < Rl(j) + R[i] + gp){ demo.add(i); break; } } });
      for (const i of demo) R[i] = dotR * Math.min(1.5, 0.85 + 0.15 * N[i].deg); }
    const isHubD = i => !!N[i].hub && !demo.has(i);
    // (10 Nov) mobile density: the same composition thinned so circles and lines keep the desktop density. Circles shown = all ×
    // (graph area on screen ÷ jgDenseRef px², the 1440 graph area), spread evenly (a fixed pick per circle); hubs always stay. Only
    // lines between circles that stay are drawn; hidden circles take no part in J4.
    const keep = new Uint8Array(N.length).fill(1);
    if (MOBF){ const scr = (rB[2] - rB[0]) * (rB[3] - rB[1]) * KS * KS, q = Math.max(C.jgDenseMin ?? 0.12, Math.min(1, scr / (C.jgDenseRefM ?? 220000)))   /* (7 Dec, Krispin) more small circles and lines on mobile (was jgDenseRef 390000) */, rk = rng(4421);
      N.forEach((n, i) => { const u = rk(); if (!n.hub && u > q) keep[i] = 0; }); }
    // (10 Nov) no ring touches another: rings (hubs as drawn) closer than jgRingGap px are pushed apart, each with its own circles
    // (the circles that hang on it); the graph is then fitted to its space again
    { const own = new Int32Array(N.length).fill(-1); for (const [a, b, , o2] of E) if (o2 && N[a].hub && !N[b].hub) own[b] = a;
      const rings = N.map((n, i) => i).filter(i => isHubD(i)), gp = (C.jgRingGap ?? 6) / KS, g0 = H0(), DX = new Float32Array(N.length), DY = new Float32Array(N.length);
      for (let it = 0; it < 40; it++){ let moved = false; DX.fill(0); DY.fill(0);
        for (let a = 0; a < rings.length; a++) for (let b = a + 1; b < rings.length; b++){ const i = rings[a], j = rings[b], dx = p1x[j] - p1x[i], dy = p1y[j] - p1y[i], d = Math.hypot(dx, dy) || 0.01, need = Rl(i) + Rl(j) + gp;
          if (d >= need) continue; moved = true; const ux = dx / d, uy = dy / d, push = need - d, wi = i === g0 ? 0 : j === g0 ? 1 : 0.5, wj = 1 - wi;
          DX[i] -= ux * push * wi; DY[i] -= uy * push * wi; DX[j] += ux * push * wj; DY[j] += uy * push * wj; }
        if (!moved) break;
        for (let i = 0; i < N.length; i++){ const hh = N[i].hub ? i : own[i]; if (hh < 0 || !(DX[hh] || DY[hh])) continue; const ddx = DX[hh] * 0.6, ddy = DY[hh] * 0.6; p0x[i] += ddx; p0y[i] += ddy; p1x[i] += ddx; p1y[i] += ddy; } }
      // (1 Dec) Krispin: a large circle pushes the small ones, never covers them. The labelled rings are enlarged for their label
      // (Rl, by a size that depends on the scale, so on the screen size) after the circles were spaced, so some small circles ended
      // up under a ring. Each small circle inside a ring (J2 arrangement) moves straight out to the ring's edge plus jgDotGap px;
      // a few passes, so a circle pushed out of one ring does not stay inside another
      const ringPush = () => { let nMv = 0; const dRp = dotR * ((C.jgLook ?? 0) === 1 ? (C.jgRingDotK ?? 1.8) : 1), gq = (C.jgDotGap ?? 3) / KS, gL = Math.max(C.jgDotGap ?? 3, C.jgLabDotGap ?? 8) / KS,
          // (4 Dec, Krispin) the gap differs per dot, from jgLabDotGapMin (never touching) to jgLabDotGap, so the pushed dots do not form a ring
          gLm = Math.min(gL, Math.max(C.jgDotGap ?? 3, C.jgLabDotGapMin ?? 6) / KS), gLr = i => { const h = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return gLm + (gL - gLm) * (h - Math.floor(h)); };   // (3 Dec, Krispin) small dots keep a visible gap (jgLabDotGap px) from the Placeholder rings
        for (let it = 0; it < 6; it++){ let moved = false;
          for (let i = 0; i < N.length; i++){ if (isHubD(i) || !keep[i]) continue; const ri = Math.max(dRp, R[i]);
            for (const j of rings){ const dx = p1x[i] - p1x[j], dy = p1y[i] - p1y[j], d = Math.hypot(dx, dy), need = Rl(j) + ri + (labelled.has(j) ? gLr(i) : gq); if (d >= need) continue;
              const ux = d > 1e-3 ? dx / d : Math.cos(i * 2.39996), uy = d > 1e-3 ? dy / d : Math.sin(i * 2.39996); p1x[i] = p1x[j] + ux * need; p1y[i] = p1y[j] + uy * need; moved = true; nMv++; } }
          if (!moved) break; } if (DEV) (window.__axJPush = window.__axJPush || []).push(nMv); };
      ringPush();
      // refit: the moved composition (shown circles and rings, sources) back into the same space
      const sR0 = (C.jgSrcR ?? 6) * sizeK, dRf = dotR * ((C.jgLook ?? 0) === 1 ? (C.jgRingDotK ?? 1.8) : 1); let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      const add = (x, y, r) => { a0 = Math.min(a0, x - r); a1 = Math.max(a1, x + r); b0 = Math.min(b0, y - r); b1 = Math.max(b1, y + r); };
      N.forEach((n, i) => { if (!keep[i]) return; const rr = isHubD(i) ? Rl(i) : Math.max(dRf, R[i]); add(p0x[i], p0y[i], isHubD(i) ? dRf : rr); add(p1x[i], p1y[i], rr); });
      if (!MOBF) for (const q2 of SP){ const t = RT(X(q2[0]), Y(q2[1])); add(t[0], t[1], sR0 * 1.15); }
      else for (const q2 of SP){ const t = RT(X(q2[0]), Y(q2[1])); b0 = Math.min(b0, t[1] - sR0 * 1.15); b1 = Math.max(b1, t[1] + sR0 * 1.15); }
      const [bx0, by0, bx1, by1] = KB, K2 = Math.max(0.2, Math.min(KS, (bx1 - bx0) / Math.max(1, a1 - a0), (by1 - by0) / Math.max(1, b1 - b0)));
      const TX = (bx0 + bx1) / 2 - K2 * (a0 + a1) / 2, TY = (by0 + by1) / 2 - K2 * (b0 + b1) / 2;   /* (8 Dec) centred on mobile too */
      KS = K2; dpr = dpr0 * KS; ox = TX / KS; oy = TY / KS; rB = [a0, b0, a1, b1, bx0, by0, bx1, by1, TX, TY]; if (j4Ym != null) j4CYm = (j4Ym - TY) / KS;   /* the J 04 building keeps its centre after the refit */
      if (MOBF) SRCX = [(bx0 - TX) / KS + sR0 * 1.15, (bx1 - TX) / KS - sR0 * 1.15];
      lwRef = Math.max(0.75, (C.jgLinePx ?? 1) * KS) / KS; labMinRef = Math.max(labMin * Z, labMin / KS);
      ringPush(); }   // (1 Dec) again at the final scale: the labelled rings grow when the refit scales down
    if (DEV) window.__axJKS = () => ({ KS, Z, ring: (C.jgRingW ?? 1.5) * Z * KS, glow: (C.jgHubGlow ?? 10) * Z * KS, src: (C.jgSrcR ?? 6) * sizeK * KS, w });   // (27 Nov) dev: J graph scale
    yield;
    // each outside source: its final place (inside the card margins on mobile) and the nearest large hub whose straight line reaches
    // it without crossing another ring
    // (10 Nov) a source never sits on a ring: one that touches a ring (within jgRingGap px) moves round that ring, to the nearest
    // free spot inside the graph's space that touches no ring and no other source
    const sRr = (C.jgSrcR ?? 6) * sizeK * 1.15, gpS = (C.jgSrcClear ?? 24) / KS,   // (10 Nov) sources keep jgSrcClear px from every ring
      ringsS = N.map((n, i) => i).filter(i => isHubD(i)), placedS = [];
    const yLo = (KB[1] - rB[9]) / KS + sRr, yHi = (KB[3] - rB[9]) / KS - sRr, xLo = SRCX ? SRCX[0] : (KB[0] - rB[8]) / KS + sRr, xHi = SRCX ? SRCX[1] : (KB[2] - rB[8]) / KS - sRr;
    const freeAt = (x, y) => x >= xLo && x <= xHi && y >= yLo && y <= yHi && ringsS.every(k => Math.hypot(x - p1x[k], y - p1y[k]) >= Rl(k) + sRr + gpS) && placedS.every(([u, v]) => Math.hypot(x - u, y - v) >= 2 * sRr + gpS);
    // each source keeps the hub it joins in the layout (as on desktop); if that hub is drawn as a small circle on this screen, it
    // joins the nearest labelled ring. It must sit free of rings and other sources, with a straight line to its hub that crosses no
    // other ring: if its place fails that, it moves to the nearest spot round its own hub's ring (then round any ring) that passes.
    const clearTo = (i, sx, sy) => N.every((n, k) => { if (k === i || !isHubD(k)) return true; const ax2 = p1x[i] - sx, ay2 = p1y[i] - sy, L2 = ax2 * ax2 + ay2 * ay2 || 1, u = Math.max(0, Math.min(1, ((p1x[k] - sx) * ax2 + (p1y[k] - sy) * ay2) / L2));
      return Math.hypot(sx + ax2 * u - p1x[k], sy + ay2 * u - p1y[k]) > Rl(k) + 2 / KS; });
    const labs = [...labelled];
    yield; const SRCF = SRC.map((o, q) => { const t = RT(X(SP[q][0]), Y(SP[q][1])); let sx = SRCX ? Math.min(SRCX[1], Math.max(SRCX[0], t[0])) : t[0], sy = t[1];
      let to = o.to; if (!isHubD(to)){ let bd = 1e9; for (const i of labs){ const d = Math.hypot(p1x[i] - sx, p1y[i] - sy); if (d < bd){ bd = d; to = i; } } }
      if (!(freeAt(sx, sy) && clearTo(to, sx, sy))){ let best = null, bd = 1e9;
        for (const k of [to].concat(ringsS.filter(k => k !== to))){ const r0 = Rl(k) + sRr + gpS + 1 / KS;
          for (let s2 = 0; s2 < 4; s2++) for (let a2 = 0; a2 < 72; a2++){ const an = a2 * Math.PI / 36, rr = r0 + s2 * sRr, x = p1x[k] + Math.cos(an) * rr, y = p1y[k] + Math.sin(an) * rr;
            const dd = Math.hypot(x - sx, y - sy); if (dd < bd && freeAt(x, y) && clearTo(to, x, y)){ bd = dd; best = [x, y]; } }
          if (best && k === to) break; }
        if (best){ sx = best[0]; sy = best[1]; } }
      placedS.push([sx, sy]); return { x: sx, y: sy, to }; });
    // (3 Dec, Sara call item 3) one long connector on the far-left labelled ring, pointing down-left, so the sources are not right-heavy.
    // Desktop only. Length jgSrcLongPx screen px from the ring (shortened in 10 px steps until the spot is free and the line is clear),
    // direction jgSrcLongDeg (screen degrees, 0 right, 90 down). It is added after the fit, so the graph keeps its size
    // (3 Dec, Krispin 19:36) it joins the drawn circle just below-right of that ring (nearest unlabelled one), so no Placeholder has two
    if (!MOBF && (C.jgSrcLong ?? 1) && labs.length){ const kL = labs.reduce((m, i) => p1x[i] < p1x[m] ? i : m, labs[0]), an = (C.jgSrcLongDeg ?? 115) * Math.PI / 180;
      let k = kL, bd = 1e9; for (const i of ringsS){ if (labelled.has(i) || p1x[i] <= p1x[kL] || p1y[i] <= p1y[kL]) continue; const d = Math.hypot(p1x[i] - p1x[kL], p1y[i] - p1y[kL]); if (d < bd){ bd = d; k = i; } }
      // (4 Dec, Krispin 17:33) the line is jgSrcLongK (0.9) of the length that fits
      for (let L = C.jgSrcLongPx ?? 200; L >= 60; L -= 10){ const d = Rl(k) + L / KS, x = p1x[k] + Math.cos(an) * d, y = p1y[k] + Math.sin(an) * d;
        if (freeAt(x, y) && clearTo(k, x, y)){ const d2 = Rl(k) + L * (C.jgSrcLongK ?? 0.9) / KS, x2 = p1x[k] + Math.cos(an) * d2, y2 = p1y[k] + Math.sin(an) * d2, ok = freeAt(x2, y2) && clearTo(k, x2, y2);
          placedS.push(ok ? [x2, y2] : [x, y]); SRCF.push(ok ? { x: x2, y: y2, to: k } : { x, y, to: k }); break; } } }
    // (4 Dec, Krispin 17:33, J 03/04) the source below Clients (the far-left labelled ring) leans left by jgSrcDownTilt degrees and its
    // line is jgSrcDownK (0.9) as long; kept where it was if the new spot is not free. Desktop only
    if (!MOBF && labs.length && (C.jgSrcDownK ?? 0.9) > 0){ const kL = labs.reduce((m, i) => p1x[i] < p1x[m] ? i : m, labs[0]);
      SRCF.forEach((f, q) => { if (f.to !== kL || q >= SRC.length) return; const dx = f.x - p1x[kL], dy = f.y - p1y[kL], ang = Math.atan2(dy, dx);
        if (Math.abs(ang - Math.PI / 2) > Math.PI / 6) return;   // only the one pointing down (within 30 degrees)
        const len = Math.hypot(dx, dy) - Rl(kL), a2 = ang + (C.jgSrcDownTilt ?? 12) * Math.PI / 180, d2 = Rl(kL) + len * (C.jgSrcDownK ?? 0.9), x2 = p1x[kL] + Math.cos(a2) * d2, y2 = p1y[kL] + Math.sin(a2) * d2;
        const pi = placedS.findIndex(([u, v]) => u === f.x && v === f.y), keep = pi >= 0 ? placedS.splice(pi, 1)[0] : null;
        if (freeAt(x2, y2) && clearTo(kL, x2, y2)){ f.x = x2; f.y = y2; placedS.push([x2, y2]); } else if (keep) placedS.push(keep); }); }
    // (5 Nov) version B (jgLook 1, exploration): small dots drawn as outlined circles like the hubs, and a neon colour set (gold kept)
    const LB = (C.jgLook ?? 0) === 1, dR0 = LB ? dotR * (C.jgRingDotK ?? 1.8) : dotR;
    const bg = hex(C.colBg ?? '#001334'), cols = (LB ? [C.jgColB1, C.jgColB2, C.jgColB3, C.jgColB4, C.jgColB5] : [C.jgCol1, C.jgCol2, C.jgCol3, C.jgCol4, C.jgCol5]).map(hex), src = hex(C.jgSrcCol ?? '#C8C2B7');
    const minCR = C.jgLineCR ?? 4.5, toW = (c, k3) => c.map(v => v + (1 - v) * k3), coreK = C.jgCore ?? 0.3;
    const lineCore = cols.map(c => css(toW(lift(c, bg, minCR), coreK))), srcCore = css(toW(lift(src, bg, minCR), coreK));
    const T = c => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr); return x; };   // drawing coordinates are those of the guide
    // layer 1, lines: a thin bright core over a blurred halo of the same lines, blended so crossings light up
    // (5 Nov) each line as data: from the hub the data flows from, to the other end. Where a line meets a hub it fades out over the
    // hub's full radius, so in J1 (hubs still dot-sized) the many lines meeting at a hub do not burn into one bright point; in J2
    // the grown ring covers that part. Each line also gets a start time for the J1 reveal: lines around a hub start near that
    // hub's own (random) moment, so the network lights up in clusters across the graph.
    const rr2 = rng(s.seed * 7 + 3), hubT = N.map(() => rr2());
    const EL = E.filter(([a, b]) => keep[a] && keep[b]).map(([a, b, hc]) => { const from = hc === null ? (N[a].deg >= N[b].deg ? a : b) : hc, to2 = from === a ? b : a;   // (10 Nov) ring radii as drawn (Rl), demoted hubs as small circles
      return { a: from, b: to2, c: lift(cols[N[from].g % 5], bg, minCR).map(v => v + (1 - v) * coreK),
        f1: isHubD(from) ? Rl(from) : 0, f2: isHubD(to2) ? Rl(to2) : 0, st: 0.6 * hubT[from] + 0.25 * rr2() }; });
    // AX, AY: where every element is drawn (absolute positions on screen)
    const paint = (x, e0, wd, k, AX, AY) => { const e = { x1: AX[e0.a], y1: AY[e0.a], x2: AX[e0.b], y2: AY[e0.b], f1: e0.f1, f2: e0.f2, c: e0.c };
      if (LB){ const L0 = Math.hypot(e.x2 - e.x1, e.y2 - e.y1) || 1, ux = (e.x2 - e.x1) / L0, uy = (e.y2 - e.y1) / L0, t = Math.min(dR0, L0 / 2);   // (10 Nov) lines stop at the ring: the small circles stay empty
        e.x1 += ux * t; e.y1 += uy * t; e.x2 -= ux * t; e.y2 -= uy * t; }
      const len = Math.hypot(e.x2 - e.x1, e.y2 - e.y1) || 1, cc = e0.cc || (e0.cc = rgb(e.c)), sx = e.x1 + (e.x2 - e.x1) * k, sy = e.y1 + (e.y2 - e.y1) * k;
      if (e.f1 || e.f2){ const g = x.createLinearGradient(e.x1, e.y1, e.x2, e.y2), a1 = Math.min(0.5, e.f1 / len), a2 = Math.max(a1, 1 - Math.min(0.5, e.f2 / len));
        g.addColorStop(0, `rgba(${cc},${e.f1 ? 0.1 : 1})`); g.addColorStop(a1, `rgba(${cc},1)`); g.addColorStop(a2, `rgba(${cc},1)`); g.addColorStop(1, `rgba(${cc},${e.f2 ? 0.1 : 1})`); x.strokeStyle = g; }
      else x.strokeStyle = `rgb(${cc})`;
      x.lineWidth = wd; x.beginPath(); x.moveTo(e.x1, e.y1); x.lineTo(sx, sy); x.stroke(); };
    // layer 2, dots (not the hubs): a soft glow, then a bright core
    const dg = (C.jgDotGlow ?? 5) * Z;
    const DD = []; N.forEach((n, i) => { if (!isHubD(i) && keep[i]) DD.push({ i, g: rgb(cols[n.g % 5]), core: css(toW(cols[n.g % 5], coreK)), rr: R[i] }); });
    // (10 Nov) look B: every small circle is one sprite per colour, drawn once at device resolution and placed on whole device
    // pixels, so all circles have exactly the same size and shape. The ring is empty: no fill, the glow only outside the ring
    const sprs = {}, ringLW = Math.max(0.8, (C.jgRingW ?? 1.5) * Z * 0.6), ringSpr = (core, g) => { const key = core + '|' + g; if (sprs[key]) return sprs[key];
      const gl = dg > 0 ? dg : 0, half = Math.ceil((dR0 + ringLW + gl) * dpr) + 2, cv = document.createElement('canvas'); cv.width = cv.height = half * 2;
      const c2 = cv.getContext('2d'), rP = dR0 * dpr, lwP = ringLW * dpr;
      if (gl > 0){ c2.save(); c2.shadowColor = `rgba(${g},0.55)`; c2.shadowBlur = gl * dpr; c2.strokeStyle = core; c2.lineWidth = lwP; c2.beginPath(); c2.arc(half, half, rP, 0, 6.2832); c2.stroke(); c2.restore();
        c2.globalCompositeOperation = 'destination-out'; c2.beginPath(); c2.arc(half, half, Math.max(0, rP - lwP / 2), 0, 6.2832); c2.fill(); c2.globalCompositeOperation = 'source-over'; }
      c2.strokeStyle = core; c2.lineWidth = lwP; c2.beginPath(); c2.arc(half, half, rP, 0, 6.2832); c2.stroke();
      return (sprs[key] = { cv, half }); };
    /* (1 Dec, QA 16, Tajana: J 01 to 02 the small circles move in a shaky way) a stamp at rest sits on whole pixels (crisp); in motion the
       snap made each circle jump a whole pixel at its own moment while the lines moved smoothly. sw: share of the snap (1 at rest, 0 in motion) */
    const ringStamp = (dc, core, g, x, y, sw = 1) => { const sp = ringSpr(core, g), xs0 = Math.round((x + ox) * dpr) / dpr - ox, ys0 = Math.round((y + oy) * dpr) / dpr - oy, xs = x + (xs0 - x) * sw, ys = y + (ys0 - y) * sw, hh = sp.half / dpr;
      dc.drawImage(sp.cv, xs - hh, ys - hh, hh * 2, hh * 2); };
    const dotPaint = (dc, d0, x, y, sw = 1) => { const rr = d0.rr;
      if (LB){ ringStamp(dc, d0.core, d0.g, x, y, sw); return; }
      if (dg > 0){ const gr = dc.createRadialGradient(x, y, 0, x, y, rr + dg); gr.addColorStop(0, `rgba(${d0.g},0.55)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = gr; dc.beginPath(); dc.arc(x, y, rr + dg, 0, 6.2832); dc.fill(); }
      dc.fillStyle = d0.core; dc.beginPath(); dc.arc(x, y, rr, 0, 6.2832); dc.fill(); };
    // the cached layers (lines, halo, dots) for one arrangement: 0 = J1, 1 = J2 on
    const buildLayers = st => { const AX = st ? p1x : p0x, AY = st ? p1y : p0y;
      { const lc = T(linesC); lc.globalCompositeOperation = 'screen'; lc.globalAlpha = C.jgLineA ?? 0.45; for (const e of EL) paint(lc, e, lwRef, 1, AX, AY); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over';
        const hc2 = T(haloC);
        if ((C.jgGlow ?? 6) > 0 && 'filter' in hc2){ const hx = T(tmpC); hx.globalCompositeOperation = 'screen'; hx.globalAlpha = (C.jgGlowA ?? 0.6) * (C.jgLineA ?? 0.45); for (const e of EL) paint(hx, e, (C.jgLine ?? 0.6) * 4 * Z, 1, AX, AY); hx.globalAlpha = 1; hx.globalCompositeOperation = 'source-over';
          hc2.save(); hc2.setTransform(1, 0, 0, 1, 0, 0); hc2.filter = `blur(${(C.jgGlow ?? 6) * Z * dpr}px)`; hc2.drawImage(tmpC, 0, 0); hc2.restore(); }
        /* (7 Dec, Krispin's phone) Safari on iPhone has no canvas filter, so the connectors had no glow there. Same glow by drawing the
           lines small and back up with smoothing (a blur that keeps each line's colour), twice for a softer edge */
        else if ((C.jgGlow ?? 6) > 0){ const hx = T(tmpC); hx.globalCompositeOperation = 'screen'; hx.globalAlpha = (C.jgGlowA ?? 0.6) * (C.jgLineA ?? 0.45); for (const e of EL) paint(hx, e, (C.jgLine ?? 0.6) * 4 * Z, 1, AX, AY); hx.globalAlpha = 1; hx.globalCompositeOperation = 'source-over';
          const bp = Math.max(1, (C.jgGlow ?? 6) * Z * dpr), f = Math.max(2, Math.round(bp / 1.5)), sw = Math.max(1, Math.round(tmpC.width / f)), sh = Math.max(1, Math.round(tmpC.height / f));
          const sm2 = (window.__axGlowC = window.__axGlowC || document.createElement('canvas')); if (sm2.width !== sw || sm2.height !== sh){ sm2.width = sw; sm2.height = sh; }
          const sc = sm2.getContext('2d'); sc.clearRect(0, 0, sw, sh); sc.imageSmoothingEnabled = true; sc.imageSmoothingQuality = 'high'; sc.drawImage(tmpC, 0, 0, sw, sh);
          hc2.save(); hc2.setTransform(1, 0, 0, 1, 0, 0); hc2.imageSmoothingEnabled = true; hc2.imageSmoothingQuality = 'high'; hc2.globalCompositeOperation = 'screen'; hc2.drawImage(sm2, 0, 0, tmpC.width, tmpC.height); hc2.drawImage(sm2, -f / 2, -f / 2, tmpC.width + f, tmpC.height + f); hc2.restore(); } }
      { const dc = T(dotsC); dc.globalCompositeOperation = 'screen'; for (const d0 of DD) dotPaint(dc, d0, AX[d0.i], AY[d0.i]); dc.globalCompositeOperation = 'source-over'; }
      ov.cs = st; ov.nx = AX; ov.ny = AY; };
    // hubs, labels and sources are drawn on every frame (few of them): kept as data
    // (4 Dec, Krispin) labels "Lasky 01" to "Lasky 05", numbered left to right (jgLabelText; the rings keep the size the measure text needs)
    const labTxt = new Map(); [...labelled].sort((a, b) => p1x[a] - p1x[b]).forEach((i, n) => labTxt.set(i, (Array.isArray(C.jgLabelList) && C.jgLabelList[n]) ? C.jgLabelList[n] : (C.jgLabelText ?? 'Lasky') + ' ' + String(n + 1).padStart(2, '0')));   // (4 Dec, Sara call) jgLabelList: Lasky's categories, left to right
    const gc = N[H0()] ? RT(X(P2[H0()][0]), Y(P2[H0()][1])) : [w / 2, h / 2]; let far = 0; for (const [x, y] of P2){ const t = RT(X(x), Y(y)); far = Math.max(far, Math.hypot(t[0] - gc[0], t[1] - gc[1])); }
    ov = { ks: KS, p0x, p0y, p1x, p1y, cs: -1, LB, dR0, ringStamp, ringDot: Math.max(0.8, (C.jgRingW ?? 1.5) * Z * 0.6), DD, dotPaint, T, nx: p0x, ny: p0y, nR: R.slice(), nHub: N.map((n, i) => isHubD(i)), ng: N.map(n => n.g % 5), Zs: Z, EL, paint, lwC: lwRef, laC: C.jgLineA ?? 0.45, j1Halo: C.jgJ1Halo ?? 0.55, dpr, ox, oy, CW, CH, dotR, dg, coreK, bg: css(bg), bgA: C.jgRingFill ?? 0.8, inner: C.jgInner ?? 0.35, hg: Math.min((C.jgHubGlow ?? 10) * Z, (C.jgGlowPxMax ?? 11) / KS), rw: Math.min((C.jgRingW ?? 1.5) * Z, (C.jgRingPxMax ?? 2.2) / KS),   /* (27 Nov, Krispin) ring and hex outline and glow held at the laptop size on screen (2.2 px, 11 px): on large screens the graph scales up, they no longer thicken with it */ gc, far,
      hubs: N.map((n, i) => isHubD(i) ? { i, x: p1x[i], y: p1y[i], R: Rl(i), c: cols[n.g % 5], lab: labelled.has(i), txt: labTxt.get(i),
        fs: Math.max(labMinRef, Math.min((C.jgLabelPx ?? 16) * Z, 10 * Rl(i) * LF / w10)) } : null).filter(Boolean).sort((a, b) => a.R - b.R),
      label, fontOf, labZ: Z, sR: (C.jgSrcR ?? 6) * sizeK, sc3: rgb(src), score: srcCore, lw: (C.jgLine ?? 0.6) * Z * 1.4, la: Math.min(1, (C.jgLineA ?? 0.45) * 2),
      S: SRCF.map(f => ({ x: f.x, y: f.y, tx: p1x[f.to], ty: p1y[f.to], tr: Rl(f.to), to: f.to })) };
    ov.bldCol = css(toW(C.jbCol ? hex(C.jbCol) : cols[0], coreK)); ov.ncore = N.map(n => css(toW(cols[n.g % 5], coreK))); ov.ng3 = N.map(n => rgb(cols[n.g % 5]));
    ov.lineCore = lineCore; ov.gcore = cols.map(c => css(toW(c, coreK))); ov.g3 = cols.map(c => rgb(c));
    yield; ov.bld = j4Build(rB, p1x, p1y, N, keep, dR0); yield;   // (10 Nov) J4 fits the graph's own outer bounds, so the building takes the space the graph had
    if (DEV){ const bx = (pts) => { let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9; for (const [x, y, r] of pts){ a0 = Math.min(a0, x - r); a1 = Math.max(a1, x + r); b0 = Math.min(b0, y - r); b1 = Math.max(b1, y + r); } return [a0, b0, a1, b1].map(Math.round); };
      window.__jgBox = { ks: +KS.toFixed(3), screen: rB.map(Math.round), area: [0, 0, Math.round(w), Math.round(h)], card: [Math.round(-ox), Math.round(-oy), Math.round(CW - ox), Math.round(CH - oy)], j1: bx(N.map((n, i) => [p0x[i], p0y[i], dR0])), j2: bx(N.map((n, i) => [p1x[i], p1y[i], n.hub ? R[i] : dR0])),
        src: bx(ov.S.map(q => [q.x, q.y, ov.sR])), j4: ov.bld ? bx(Array.from(ov.bld.vx, (x, v) => [x, ov.bld.vy[v], dR0])) : null, sizeK: +sizeK.toFixed(2), hubR: Math.round(Math.max(...R)) }; }
    ov.build = buildLayers; buildLayers(amt.G >= 0.5 ? 1 : 0); phys(true);
    compose();
  }
  function H0(){ return lay ? lay.N.findIndex(n => n.hub) : -1; }   // the gold centre hub (the first hub)
  // ---- motion (5 Nov). Three amounts, each 0 to 1, drawn on every frame:
  //  L, lines (on the card's arrival): the lines grow in clusters across the graph, each from its hub, as the text block fades in
  //  G, hubs (J1 to J2): hubs grow from dot size into rings, the larger first; labels fade in once a hub is full size
  //  P, sources (J2 to J3): hexagons appear in place one after another, then each line grows straight to its hub
  // Going back runs each one in reverse. jgTrS scales all three (2.2 = the timings below).
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2), cl = v => Math.max(0, Math.min(1, v));
  const DUR = { L: 2.4, G: 1.4, P: 1.84, B: 4.0 }, AP = 0.45, LN = 0.9, SG = 0.14;
  const amt = { L: 1, G: 1, P: 1, B: 0 }, to = { L: 1, G: 1, P: 1, B: 0 }; let raf = 0, last = 0, onLine = null;
  // ---- J4 (10 Nov, placeholder): the graph turns into the K building drawn as vector lines (kfSegs, the same geometry as K).
  // The building's lines are split wherever they meet another line, so every junction is a point. The building is projected at
  // K's overview turn (kYaw) and fitted to the graph area. Each graph node travels to the nearest free junction and stays there as
  // its small circle, in its own colour; nodes left over merge into a junction near them; junctions left over get a circle that
  // fades in. The graph's lines, rings, labels and sources fade on the way; then the building's lines draw in from one end,
  // bottom floors first, each in the colour of the junction it starts from (the graph's parent-colour rule).
  function j4Build(BB, P1X, P1Y, N, KEEP, DR0){ if (typeof kfSegs !== 'function') return null; const w = BB[2] - BB[0], h = BB[3] - BB[1];
    // (10 Nov) plus a section of K's landscape grid around the tower (kLandSegs: the same grid and heights as K). The tower alone sets
    // the fit; the landscape keeps inside the graph's bounds (BB) and fades with distance from the tower, as K's horizon does
    // (10 Nov) mobile: more of the landscape, further back, beside the tower (jbLand…M)
    const TW = (typeof kIsC === 'function' && kIsC()) ? ksSegs() : kfSegs(), nb0 = TW.length, segs = TW.concat(typeof kLandSegs === 'function' ? (mobile ? kLandSegs(C.jbLandXM ?? 26.4, C.jbLandZ0M ?? -34, C.jbLandZ1 ?? 9) : kLandSegs(C.jbLandX ?? 13.2, C.jbLandZ0 ?? -14, C.jbLandZ1 ?? 9)) : []), ts = segs.map(() => [0, 1]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // where two lines meet (end on a line, or cross): closest points of the two segments, within a hair of each other
    for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++){ const [p1, q1] = segs[i], [p2, q2] = segs[j], d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2);
      const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b; let s2, t2;
      if (den > 1e-12){ s2 = Math.max(0, Math.min(1, (b * f - c * e) / den)); } else s2 = 0;
      t2 = (b * s2 + f) / e; if (t2 < 0){ t2 = 0; s2 = Math.max(0, Math.min(1, -c / a)); } else if (t2 > 1){ t2 = 1; s2 = Math.max(0, Math.min(1, (b - c) / a)); }
      const P = [p1[0] + d1[0] * s2, p1[1] + d1[1] * s2, p1[2] + d1[2] * s2], Q = [p2[0] + d2[0] * t2, p2[1] + d2[1] * t2, p2[2] + d2[2] * t2], g = sub(P, Q);
      if (dot(g, g) < 1e-8){ ts[i].push(s2); ts[j].push(t2); } }
    const VK = new Map(), V3 = [], vid = p => { const k = p.map(v => Math.round(v * 1000)).join(','); if (!VK.has(k)){ VK.set(k, V3.length); V3.push(p); } return VK.get(k); }, E = [];
    segs.forEach(([a, c, wt], i) => { const T = [...new Set(ts[i].map(t => Math.round(t * 1e5) / 1e5))].sort((x, y) => x - y); let prev = null;
      for (const t of T){ const v = vid([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]); if (prev !== null && prev !== v) E.push([prev, v, wt, i]); prev = v; } });
    const LC = typeof kIsC === 'function' && kIsC(), yaw = (C.kYaw ?? 30) * Math.PI / 180, pit = (LC ? (C.kPitch ?? 0) : (C.jbPitch ?? 10)) * Math.PI / 180, eye = LC ? (C.kLookY ?? 10.6) : (C.jbEye ?? 1.6), dist = LC ? (C.kDist ?? 37.5) : (C.jbDist ?? 14);   // (12 Nov) look C: K's overview camera (kLookY, kDist, kPitch), so J4 shows the tower as K does
    const P3 = p => { const x = p[0] * Math.cos(yaw) - p[2] * Math.sin(yaw), z = p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw), y = p[1] - eye, zc = dist - z;
      const y2 = y * Math.cos(pit) - zc * Math.sin(pit), z2 = y * Math.sin(pit) + zc * Math.cos(pit); return [x / z2, -y2 / z2]; };
    const R2 = V3.map(P3), isB = new Uint8Array(V3.length); for (const [u, v, , si] of E) if (si < nb0){ isB[u] = 1; isB[v] = 1; }
    let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9; for (let v = 0; v < R2.length; v++){ if (!isB[v]) continue; const p = R2[v]; a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    const fill = C.jbFill ?? 0.92, k = Math.min(w * fill / (a1 - a0), h * fill / (b1 - b0)), cx = (BB[0] + BB[2]) / 2 + (C.jbX ?? 0) * w, cy = mobile && j4CYm != null ? j4CYm : (BB[1] + BB[3]) / 2, mx = (a0 + a1) / 2, my = (b0 + b1) / 2;
    const vx = new Float32Array(V3.length), vy = new Float32Array(V3.length); R2.forEach((p, v) => { vx[v] = cx + (p[0] - mx) * k; vy[v] = cy + (p[1] - my) * k; });
    // landscape: a line is kept only if both ends lie inside the graph's bounds and in front of the camera; each ground point fades
    // from full strength near the tower to nothing at jbLandFade units out; junctions no kept line uses are dropped
    const inB = v => vx[v] >= BB[0] && vx[v] <= BB[2] && vy[v] >= BB[1] && vy[v] <= BB[3], va = new Float32Array(V3.length).fill(1), fd = mobile ? (C.jbLandFadeM ?? 30) : (C.jbLandFade ?? 11);
    for (let v = 0; v < V3.length; v++) if (!isB[v]){ const dd = Math.hypot(V3[v][0], V3[v][2]); va[v] = Math.max(0, 1 - Math.max(0, dd - 2.5) / (fd - 2.5)); }
    for (let q = E.length - 1; q >= 0; q--){ const [u, v, , si] = E[q]; if (si >= nb0 && (!inB(u) || !inB(v) || va[u] < 0.05 || va[v] < 0.05)) E.splice(q, 1); }
    const live = new Uint8Array(V3.length); for (const [u, v] of E){ live[u] = 1; live[v] = 1; }
    // (24 Nov) J4 clean-up (Krispin, 24 Nov, from the 23 Nov call: dim the back, clear front and sides, podium not a mess of dots).
    // Each side of the shaft has its own colour (front: green, purple; back: teal, blue); corners in their front-most side's colour; podium blue and teal; crown and spire gold. Lines on the
    // sides facing away from the camera are drawn at jbBackA. Circles only at structural junctions on the visible sides: the shaft's
    // corners at each slab, the podium's and crown's corner points; none on the back, on mullion crossings or on the ground grid;
    // circles that would land on top of each other are merged. Surplus network dots fade out as they arrive
    const CL = (C.jbClean ?? 1) && TW.hw !== undefined, sY = Math.sin(yaw), cY = Math.cos(yaw), FCOL = { 'z1': 4, 'x1': 3, 'z-1': 1, 'x-1': 2 };   // (24 Nov) front sides green and purple, back sides teal and blue
    const ec = new Int8Array(E.length).fill(-1), eb = new Uint8Array(E.length), elig = new Uint8Array(V3.length), eligB = new Uint8Array(V3.length), vc = new Int8Array(V3.length).fill(-1);
    if (CL){ const hw = TW.hw, hd = TW.hd, nr = (a, b) => Math.abs(a - b) < 1e-4, sg = v => v < 0 ? -1 : 1, bkP = (ax, s) => (ax === 'x' ? s * sY : s * cY) < 0;
      const shaftPl = (x, z) => { const pl = []; if (nr(Math.abs(x), hw)) pl.push(['x', sg(x)]); if (nr(Math.abs(z), hd)) pl.push(['z', sg(z)]); return pl; };
      const fcF = (C.jbCornerCol ?? 0) === 1, vis = ([ax, s2]) => ax === 'x' ? s2 * sY : s2 * cY;   // (24 Nov) jbCornerCol 1: a shaft corner takes the colour of its side that faces the camera more (0: gold)
      const faceCol = pl => pl.length === 1 ? FCOL[pl[0][0] + pl[0][1]] : pl.length === 2 && fcF ? (p0 => FCOL[p0[0] + p0[1]])(vis(pl[0]) >= vis(pl[1]) ? pl[0] : pl[1]) : 0;
      // podium extents (above ground, so the forecourt edge does not count as a side)
      let px0 = 1e9, px1 = -1e9, pz0 = 1e9, pz1 = -1e9; for (const [a, c, , t] of TW) if (t === 'p') for (const q of [a, c]) if (q[1] > 1e-3){ px0 = Math.min(px0, q[0]); px1 = Math.max(px1, q[0]); pz0 = Math.min(pz0, q[2]); pz1 = Math.max(pz1, q[2]); }
      const podPl = (x, z) => { const pl = []; if (nr(x, px0)) pl.push(['x', -1]); if (nr(x, px1)) pl.push(['x', 1]); if (nr(z, pz0)) pl.push(['z', -1]); if (nr(z, pz1)) pl.push(['z', 1]); return pl; };
      const crPl = (a, c) => { const pl = []; if (nr(a[0], c[0]) && Math.abs(a[0]) > 1e-4) pl.push(['x', sg(a[0])]); if (nr(a[2], c[2]) && Math.abs(a[2]) > 1e-4) pl.push(['z', sg(a[2])]); return pl; };
      const back = pl => pl.length > 0 && pl.every(([ax, s]) => bkP(ax, s));
      // (24 Nov) podium: blue on the sides along the green side, teal on the sides along the purple side; corners as the shaft's
      const PAX = { z: 2, x: 1 }, podCol = pl => pl.length === 0 ? PAX.z : pl.length === 1 ? PAX[pl[0][0]] : fcF ? PAX[(vis(pl[0]) >= vis(pl[1]) ? pl[0] : pl[1])[0]] : 0;
      E.forEach(([u, v, , si], q) => { const A = V3[u], B = V3[v];
        if (si >= nb0){ const mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2; ec[q] = Math.abs(mx) / hw >= Math.abs(mz) / hd ? FCOL['x' + sg(mx)] : FCOL['z' + sg(mz)]; return; }   // ground: the colour of the side it runs out from
        const t = TW[si][3]; let pl;
        if (t === 's'){ const ax = shaftPl(A[0], A[2]), bx = shaftPl(B[0], B[2]); pl = ax.filter(p => bx.some(r => r[0] === p[0] && r[1] === p[1])); ec[q] = faceCol(pl); }
        else if (t === 'p'){ const ax = podPl(A[0], A[2]), bx = podPl(B[0], B[2]); pl = ax.filter(p => bx.some(r => r[0] === p[0] && r[1] === p[1])); ec[q] = podCol(pl); }
        else { pl = crPl(A, B); ec[q] = 0; }
        eb[q] = back(pl) ? 1 : 0; });
      // circle junctions, in order of priority: shaft corners, podium corner points, crown corner points
      const endP = new Map(); TW.forEach(([a, c, , t]) => { for (const p of [a, c]){ const k = p.map(x => Math.round(x * 1000)).join(','); if (VK.has(k) && !endP.has(VK.get(k))) endP.set(VK.get(k), t); } });
      const cand = [], candB = [], ymaxC = Math.max(...V3.map(p => p[1]));
      for (let v = 0; v < V3.length; v++){ if (!live[v] || !isB[v]) continue; const [x, y, z] = V3[v];
        const spl = shaftPl(x, z); if (spl.length === 2 && y > 1e-3){ (back(spl) ? candB : cand).push([0, v]); vc[v] = faceCol(spl); continue; }
        const t = endP.get(v); if (!t || t === 's') { if (spl.length === 1) vc[v] = faceCol(spl); continue; }
        if (t === 'p'){ const pp = podPl(x, z); vc[v] = podCol(pp); if (z > pz1 + 1e-3 || pp.filter(r => r[0] === 'x').length !== 1 || pp.filter(r => r[0] === 'z').length !== 1) continue; (back(pp) ? candB : cand).push([1, v]); }
        else { vc[v] = 0; if (Math.abs(x) < 0.4 && Math.abs(z) < 0.4 && y < ymaxC - 1e-3) continue; const pl = []; if (Math.abs(x) > 1e-4) pl.push(['x', sg(x)]); if (Math.abs(z) > 1e-4) pl.push(['z', sg(z)]); (back(pl) ? candB : cand).push([2, v]); } }
      const dmin = (C.jbCircMin ?? 3.4) * (DR0 || 3), acc = [];
      for (const [, v] of cand.sort((a, b) => a[0] - b[0])){ if (acc.some(u => (vx[u] - vx[v]) ** 2 + (vy[u] - vy[v]) ** 2 < dmin * dmin)) continue; acc.push(v); elig[v] = 1; }
      // (1 Dec, Krispin) the back sides get their circles too, at the same structural junctions, dimmed as the back lines (jbBackA)
      // and drawn smaller (jbBackR) for depth; they are decoration only (no network dot travels to them) and give way to front circles
      for (const [, v] of candB.sort((a, b) => a[0] - b[0])){ if (acc.some(u => (vx[u] - vx[v]) ** 2 + (vy[u] - vy[v]) ** 2 < dmin * dmin)) continue; acc.push(v); eligB[v] = 1; } }
    const okJ = v => CL ? elig[v] : live[v];
    // nodes to junctions: in a random order each node takes the nearest free junction (both sets compared in their own bounds,
    // so the graph's top goes to the building's top); once all are taken, the rest go to the nearest junction and merge
    const nN = N.length, nb = (X, Y, n) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++){ x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); y0 = Math.min(y0, Y[i]); y1 = Math.max(y1, Y[i]); } return [x0, Math.max(1e-6, x1 - x0), y0, Math.max(1e-6, y1 - y0)]; };
    const LX = [], LY = []; for (let v = 0; v < V3.length; v++) if (live[v]){ LX.push(vx[v]); LY.push(vy[v]); }
    const [gx0, gw, gy0, gh] = nb(P1X, P1Y, nN), [bx0, bw, by0, bh] = nb(LX, LY, LX.length);
    const r = rng(7919), order = [...Array(nN).keys()].sort(() => r() - 0.5), owner = new Int32Array(V3.length).fill(-1), tv = new Int32Array(nN), merge = new Uint8Array(nN);
    const near = (i, freeOnly) => { const ux = (P1X[i] - gx0) / gw, uy = (P1Y[i] - gy0) / gh; let best = 0, bd = 1e9;
      for (let v = 0; v < V3.length; v++){ if (!okJ(v) || (freeOnly && owner[v] >= 0)) continue; const d = (ux - (vx[v] - bx0) / bw) ** 2 + (uy - (vy[v] - by0) / bh) ** 2; if (d < bd){ bd = d; best = v; } } return best; };
    const hubsFirst = order.filter(i => N[i].hub).concat(order.filter(i => !N[i].hub && (!KEEP || KEEP[i])));   // hubs claim their junctions first, so every hub keeps a circle of its own
    let free = 0; for (let v = 0; v < V3.length; v++) if (okJ(v)) free++; for (const i of hubsFirst){ if (free > 0){ const v = near(i, true); owner[v] = i; tv[i] = v; free--; } else { tv[i] = near(i, false); merge[i] = 1; } }
    // junctions left without a node: the colour of the nearest owned junction
    const vg = new Int32Array(V3.length); for (let v = 0; v < V3.length; v++){ if (owner[v] >= 0){ vg[v] = N[owner[v]].g % 5; continue; } let bd = 1e9; for (let u = 0; u < V3.length; u++){ if (owner[u] < 0) continue; const d = (vx[u] - vx[v]) ** 2 + (vy[u] - vy[v]) ** 2; if (d < bd){ bd = d; vg[v] = N[owner[u]].g % 5; } } }
    if (CL) for (let v = 0; v < V3.length; v++) if (vc[v] >= 0) vg[v] = vc[v];   // (24 Nov) structural colours
    const tx = new Float32Array(nN), ty = new Float32Array(nN), dl = new Float32Array(nN); for (let i = 0; i < nN; i++){ tx[i] = vx[tv[i]]; ty[i] = vy[tv[i]]; dl[i] = r(); }
    const ymax = Math.max(...V3.map(p => p[1])) || 1, degOf = v => owner[v] >= 0 ? N[owner[v]].deg : -1;
    const edges = E.map(([u, v, wt, si], q) => { const from = degOf(u) >= degOf(v) ? u : v, to2 = from === u ? v : u; return { a: from, b: to2, w: wt, fa: si >= nb0 ? Math.min(va[u], va[v]) : 1, ord: si >= nb0 ? 0 : Math.min(V3[u][1], V3[v][1]) / ymax, c: CL ? ec[q] : -1, bk: CL ? eb[q] : 0, ca: CL ? elig[from] : 1, cb: CL ? elig[to2] : 1 }; });
    // (12 Nov) the K city (look C): building outlines projected the same way, kept inside the graph's bounds, dimmed (jbCityA) and
    // fading with distance from the tower (jbCityFade); no circles. Each takes the colour of the nearest junction
    const city = []; if (typeof kCityOnC === 'function' && kCityOnC()){ const ca = C.jbCityA ?? 0.2, cfd = Math.max(5, C.jbCityFade ?? 40), out = new Set(), tmp = [];
      // (12 Nov) a building is drawn whole or not at all: if any of its lines leaves the graph's bounds, it is left out (no roofless
      // or cut shapes); one strength per building, from its distance to the tower
      for (const [a, c, bi] of kCitySegs(C.jbCityBack ?? 6, C.jbCityMinB ?? 3)){ const p = P3(a), q = P3(c), x1 = cx + (p[0] - mx) * k, y1 = cy + (p[1] - my) * k, x2 = cx + (q[0] - mx) * k, y2 = cy + (q[1] - my) * k;
        if (x1 < BB[0] || x1 > BB[2] || x2 < BB[0] || x2 > BB[2] || y1 < BB[1] || y1 > BB[3] || y2 < BB[1] || y2 > BB[3]) out.add(bi); tmp.push([x1, y1, x2, y2, bi, a, c]); }
      const ctr = new Map(); for (const [, , , , bi, a, c] of tmp){ const t = ctr.get(bi) || [0, 0, 0]; t[0] += a[0] + c[0]; t[1] += a[2] + c[2]; t[2] += 2; ctr.set(bi, t); }
      for (const [x1, y1, x2, y2, bi] of tmp){ if (out.has(bi)) continue; const t = ctr.get(bi), dd = Math.hypot(t[0] / t[2], t[1] / t[2]), al = ca * Math.max(0, 1 - Math.max(0, dd - 4) / (cfd - 4)); if (al < 0.01) continue;
        let g = 0, bd = 1e9; for (let v = 0; v < V3.length; v++){ if (!live[v]) continue; const d2 = (vx[v] - (x1 + x2) / 2) ** 2 + (vy[v] - (y1 + y2) / 2) ** 2; if (d2 < bd){ bd = d2; g = vg[v]; } }
        city.push([x1, y1, x2, y2, al, g]); } }
    return { vx, vy, owner, vg, edges, tx, ty, dl, merge, va, live, tv, city, CL, elig, eligB }; }
  // (11 Nov) J3 to J4 in two parts so small circles never cross a large ring. First part: the J2 to J1 move as built (same
  // 1.4 s, same easing, larger rings first): the rings shrink to the small circle and the dots close the gap from the J2
  // arrangement to the J1 one; labels and glows fade. Second part: everything travels into the building (2.6 s as before)
  // (27 Nov, Krispin) J3 to J4 is one continuous move (jbDirect): the nodes go straight from the J3 arrangement to the building's
  // junctions and the rings shrink as they travel. Before, the first 35% (1.4 s) undid J2 (rings shrank, nodes went back to the J1
  // spread), which read as a step back. The build keeps its speed: 2.6 s in all (DUR.B)
  const jbDirect = () => (C.jbDirect ?? 1) >= 1, S0 = jbDirect() ? 0 : 1.4 / 4.0; if (jbDirect()) DUR.B = 2.6;
  function morph(o, m){ const bs = amt.B, Gv = S0 > 0 ? 1 - cl(bs / S0) : 1, gq = ease(Gv), sk = 1 - gq, b = cl((bs - S0) / (1 - S0)), Bd = o.bld, d = o.dpr, n = o.nx.length;
    const BX = new Float32Array(n), BY = new Float32Array(n); for (let i = 0; i < n; i++){ BX[i] = o.p0x[i] + (o.p1x[i] - o.p0x[i]) * gq; BY[i] = o.p0y[i] + (o.p1y[i] - o.p0y[i]) * gq; }
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, cv.width, cv.height);
    m.setTransform(d, 0, 0, d, o.ox * d, o.oy * d);
    const fadeG = 1 - cl(b / 0.3), AX = new Float32Array(n), AY = new Float32Array(n), MV = new Float32Array(n);
    for (let i = 0; i < n; i++){ const k = ease(cl((b - Bd.dl[i] * 0.15) / 0.5)); MV[i] = k; AX[i] = BX[i] + (Bd.tx[i] - BX[i]) * k; AY[i] = BY[i] + (Bd.ty[i] - BY[i]) * k; }
    // (11 Nov) the J3 picture fades as one: the line glow, ring glows, source lines and source glows fade with the lines
    // instead of cutting on the first frame of the move. The line glow is the cached J3 layer; it fades a little faster,
    // as it cannot follow the travelling nodes
    const fadeH = S0 > 0 ? 1 - sk : 1 - cl(b / 0.3);   // (27 Nov) direct: the J3 line glow fades with the graph's lines
    if (fadeH > 0 && o.cs === 1){ m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'screen'; m.globalAlpha = fadeH; m.drawImage(haloC, 0, 0); m.restore(); }
    // the graph's lines, stretched between the travelling nodes, fading
    if (fadeG > 0){ m.globalCompositeOperation = 'screen'; m.globalAlpha = o.laC * fadeG; for (const e of o.EL) o.paint(m, e, o.lwC, 1, AX, AY); }
    // hub radius as drawn on this frame (rings shrink to the small circle as they travel)
    const HR = new Map(), HG = new Map(), nh = o.hubs.length; o.hubs.forEach((hb, q) => { const rank = (nh - 1 - q) / Math.max(1, nh - 1), g = S0 > 0 ? ease(cl(Gv * 1.35 - rank * 0.35)) : 1 - MV[hb.i];   /* (27 Nov) direct: each ring shrinks as it travels */ HG.set(hb.i, g); HR.set(hb.i, o.dR0 + (hb.R - o.dR0) * g); });
    // sources fade where they are, with their glow and their line to the (travelling) hub
    if (fadeG > 0 && amt.P > 0){ const hexP = (x, y, r2) => { m.beginPath(); for (let q = 0; q < 6; q++){ const a3 = -Math.PI / 2 + q * Math.PI / 3; m[q ? 'lineTo' : 'moveTo'](x + Math.cos(a3) * r2, y + Math.sin(a3) * r2); } m.closePath(); };
      const fs = fadeG * amt.P;
      for (const p of o.S){ const tx2 = AX[p.to], ty2 = AY[p.to], dx = tx2 - p.x, dy = ty2 - p.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, tr2 = HR.has(p.to) ? HR.get(p.to) : p.tr;
        if (len > o.sR + tr2){ m.save(); m.globalCompositeOperation = 'screen'; m.globalAlpha = o.la * fs; m.strokeStyle = o.score; m.lineWidth = o.lw; m.lineCap = 'round'; m.shadowColor = `rgba(${o.sc3},0.8)`; m.shadowBlur = o.hg * 0.5;
          m.beginPath(); m.moveTo(p.x + ux * o.sR, p.y + uy * o.sR); m.lineTo(tx2 - ux * tr2, ty2 - uy * tr2); m.stroke(); m.restore(); }
        m.globalCompositeOperation = 'source-over'; m.globalAlpha = o.bgA * fs; m.fillStyle = o.bg; hexP(p.x, p.y, o.sR); m.fill();
        const gi = m.createRadialGradient(p.x, p.y, o.sR * 0.35, p.x, p.y, o.sR); gi.addColorStop(0, `rgba(${o.sc3},0)`); gi.addColorStop(1, `rgba(${o.sc3},${o.inner})`); m.globalAlpha = fs; m.fillStyle = gi; hexP(p.x, p.y, o.sR); m.fill();
        m.save(); m.globalCompositeOperation = 'screen'; m.globalAlpha = fs; m.shadowColor = `rgba(${o.sc3},0.9)`; m.shadowBlur = o.hg; m.strokeStyle = o.score; m.lineWidth = o.rw; m.lineJoin = 'round'; hexP(p.x, p.y, Math.max(0.1, o.sR - o.rw / 2)); m.stroke(); m.restore(); } }
    // the building: each line draws in from the junction it starts at, bottom floors first, in that junction's colour; it stops at
    // the rings, so the circles stay empty
    const bw = C.jbLine ?? 1, ba = C.jbA ?? 0.85, tr = o.dR0; m.globalCompositeOperation = 'screen'; m.lineCap = 'butt'; m.lineWidth = bw;
    for (const q of Bd.edges){ const p = ease(cl((b - 0.4 - 0.3 * q.ord) / 0.3)); if (p <= 0) continue;
      const x1 = Bd.vx[q.a], y1 = Bd.vy[q.a], x2 = Bd.vx[q.b], y2 = Bd.vy[q.b], L0 = Math.hypot(x2 - x1, y2 - y1); if (L0 <= 2 * tr) continue;
      const ux = (x2 - x1) / L0, uy = (y2 - y1) / L0, ta = tr * (q.ca ?? 1), sx = x1 + ux * ta, sy = y1 + uy * ta, len = (L0 - ta - tr * (q.cb ?? 1)) * p;   // (24 Nov) a gap only where a circle sits
      m.globalAlpha = ba * (0.35 + 0.65 * q.w) * q.fa * (q.bk ? (C.jbBackA ?? 0.35) : 1); m.strokeStyle = o.lineCore[q.c >= 0 ? q.c : Bd.vg[q.a]]; m.beginPath(); m.moveTo(sx, sy); m.lineTo(sx + ux * len, sy + uy * len); m.stroke(); }
    // (12 Nov) the city: dimmed outlines, drawing in with the ground (first part of the build)
    if (Bd.city && Bd.city.length){ const pc = ease(cl((b - 0.4) / 0.3)); if (pc > 0) for (const [x1, y1, x2, y2, al, g] of Bd.city){ m.globalAlpha = ba * al; m.strokeStyle = o.lineCore[g]; m.beginPath(); m.moveTo(x1, y1); m.lineTo(x1 + (x2 - x1) * pc, y1 + (y2 - y1) * pc); m.stroke(); } }
    // small circles travel to their junctions and stay; nodes that share a junction merge into it. (11 Nov) Drawn before the
    // rings, as in J2 to J1, so a ring's dark fill covers the small circles behind it while it shrinks
    // (11 Nov) drawn as in J2 to J1: into their own layer with the same painter and blending, then placed over the lines
    // normally; blending each circle straight onto the lines brightened them (the glow at the start of the move)
    { const t3 = o.T(tmpC); t3.globalCompositeOperation = 'screen';
      for (const d0 of o.DD){ const i = d0.i, fv = Bd.va[Bd.tv[i]], a0 = (Bd.merge[i] ? 1 - MV[i] : 1) * (1 + (fv - 1) * MV[i]), kc = Bd.CL && !Bd.merge[i] ? MV[i] : 0;   // (24 Nov) arriving dots take their junction's colour
        t3.globalAlpha = a0 * (1 - kc); if (t3.globalAlpha > 0.01) o.dotPaint(t3, d0, AX[i], AY[i]);
        if (kc > 0.01){ const g = Bd.vg[Bd.tv[i]]; t3.globalAlpha = a0 * kc; o.ringStamp(t3, o.gcore[g], o.g3[g], AX[i], AY[i]); } }
      t3.globalAlpha = 1; t3.globalCompositeOperation = 'source-over';
      m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; m.drawImage(tmpC, 0, 0); m.restore(); m.globalCompositeOperation = 'screen'; }
    // hubs shrink from their rings to the small circle as they travel; labels fade first
    for (const hb of o.hubs){ const i = hb.i, k = MV[i], x = AX[i], y = AY[i];
      const fh = 1 + (Bd.va[Bd.tv[i]] - 1) * k;
      if (HG.get(i) <= 0){ if (Bd.CL){ const g = Bd.vg[Bd.tv[i]]; m.globalAlpha = fh * (1 - k); o.ringStamp(m, o.ncore[i], o.ng3[i], x, y); m.globalAlpha = fh * k; o.ringStamp(m, o.gcore[g], o.g3[g], x, y); } else { m.globalAlpha = fh; o.ringStamp(m, o.ncore[i], o.ng3[i], x, y); } }
      else { const rr = HR.get(i), gk = HG.get(i), cc = rgb(hb.c);
        // the ring keeps its J3 dark fill, inner tint and glow, fading as it shrinks to the small circle
        if (gk > 0){ m.globalCompositeOperation = 'source-over'; m.globalAlpha = o.bgA * gk; m.fillStyle = o.bg; m.beginPath(); m.arc(x, y, rr, 0, 6.2832); m.fill();
          const gi = m.createRadialGradient(x, y, rr * 0.35, x, y, rr); gi.addColorStop(0, `rgba(${cc},0)`); gi.addColorStop(1, `rgba(${cc},${o.inner})`); m.globalAlpha = gk; m.fillStyle = gi; m.beginPath(); m.arc(x, y, rr, 0, 6.2832); m.fill(); m.globalCompositeOperation = 'screen'; }
        m.save(); m.globalCompositeOperation = 'screen'; m.globalAlpha = fh; m.strokeStyle = o.ncore[i]; m.lineWidth = o.rw + (o.ringDot - o.rw) * (1 - gk);
        if (gk > 0){ m.shadowColor = `rgba(${cc},${0.9 * gk})`; m.shadowBlur = o.hg; }
        m.beginPath(); m.arc(x, y, Math.max(0.1, rr - m.lineWidth / 2), 0, 6.2832); m.stroke(); m.restore(); }
      if (hb.lab && HG.get(i) > 0.75){ m.save(); m.globalAlpha = cl((HG.get(i) - 0.75) / 0.25); m.textAlign = 'center'; m.textBaseline = 'middle'; m.font = o.fontOf(hb.fs); m.shadowColor = css(hb.c); m.shadowBlur = 8 * o.labZ; m.fillStyle = css(hb.c.map(v => v + (1 - v) * 0.65)); m.fillText(hb.txt || o.label, x, y + hb.fs * 0.04); m.restore(); } }
    // junctions no node went to: their circle fades in with the lines
    const fa = cl((b - 0.45) / 0.35); if (fa > 0){ m.globalAlpha = fa; for (let v = 0; v < Bd.vx.length; v++) if (Bd.owner[v] < 0 && (Bd.CL ? Bd.elig[v] : Bd.live[v])){ m.globalAlpha = fa * Bd.va[v]; o.ringStamp(m, o.gcore[Bd.vg[v]], o.g3[Bd.vg[v]], Bd.vx[v], Bd.vy[v]); }
      if (Bd.eligB){ const bs2 = C.jbBackR ?? 0.8; for (let v = 0; v < Bd.vx.length; v++) if (Bd.eligB[v]){ m.globalAlpha = fa * Bd.va[v] * (C.jbBackA ?? 0.35); m.save(); m.translate(Bd.vx[v], Bd.vy[v]); m.scale(bs2, bs2); o.ringStamp(m, o.gcore[Bd.vg[v]], o.g3[Bd.vg[v]], 0, 0); m.restore(); } } }
    m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; frameOK = false; }
  function compose(){
    if (!ov) return; const o = ov, m = main, still = amt.L === to.L && amt.G === to.G && amt.P === to.P;
    if (amt.B > 0 && o.bld){ morph(o, m); return; }
    if ((amt.G === 0 || amt.G === 1) && o.cs !== amt.G){ o.build(amt.G); frameOK = false; }   // settled in the other arrangement: rebuild the cached layers
    // where each element is drawn: during J1 to J2 the dots move from the J1 arrangement to the J2 one with the hubs' growth
    const gmove = amt.G > 0 && amt.G < 1, gq = ease(amt.G), nN = o.nx.length, AX = new Float32Array(nN), AY = new Float32Array(nN);
    for (let i = 0; i < nN; i++){ const bx = gmove ? o.p0x[i] + (o.p1x[i] - o.p0x[i]) * gq : o.nx[i], by = gmove ? o.p0y[i] + (o.p1y[i] - o.p0y[i]) * gq : o.ny[i]; AX[i] = bx + (PX[i] || 0); AY[i] = by + (PY[i] || 0); }
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, cv.width, cv.height);
    // (5 Nov) while the pointer moves things: the last finished frame is reused everywhere except the small area around the moving
    // elements, which is redrawn in full; drawing the whole card every frame is too heavy for a smooth reaction
    let inner = null;
    if (live && frameOK && still){ inner = region(); const [a0, b0, a1, b1] = inner, d = o.dpr, rx = (a0 + o.ox) * d, ry = (b0 + o.oy) * d, rw2 = (a1 - a0) * d, rh = (b1 - b0) * d;
      m.save(); m.beginPath(); m.rect(0, 0, cv.width, cv.height); m.rect(rx, ry, rw2, rh); m.clip('evenodd'); m.drawImage(frameC, 0, 0); m.restore();
      m.save(); m.beginPath(); m.rect(rx, ry, rw2, rh); m.clip(); }
    // lines (J1): each line grows from its hub to the other end at its own moment, so the network lights up in clusters across the
    // graph rather than from the centre out; the halo fades in with them. Until the hubs grow (J2) the halo stays toned down.
    const L = amt.L, Gk = ease(amt.G), hk = o.j1Halo + (1 - o.j1Halo) * Gk;
    if (L > 0){ m.globalCompositeOperation = 'screen'; m.globalAlpha = hk * ease(L); m.drawImage(haloC, 0, 0); m.globalAlpha = 1;
      if (L >= 1 && !live && !gmove) m.drawImage(linesC, 0, 0);
      else if (L >= 1 && live && !gmove){ // only the area around the moving elements is redrawn live; the rest comes from the cached layer
        const g = region(), [a0, b0, a1, b1] = g, d = o.dpr;
        m.save(); m.beginPath(); m.rect(0, 0, cv.width, cv.height); m.rect((a0 + o.ox) * d, (b0 + o.oy) * d, (a1 - a0) * d, (b1 - b0) * d); m.clip('evenodd'); m.drawImage(linesC, 0, 0); m.restore();
        // the lines in the area, drawn into a buffer exactly as the cached layer was (blended together), then placed the same way
        const t4 = o.T(tmp2C); t4.globalCompositeOperation = 'screen'; t4.globalAlpha = o.laC;
        for (const e of o.EL){ const xa = o.nx[e.a], xb = o.nx[e.b], ya = o.ny[e.a], yb = o.ny[e.b]; if (Math.max(xa, xb) < a0 - 8 || Math.min(xa, xb) > a1 + 8 || Math.max(ya, yb) < b0 - 8 || Math.min(ya, yb) > b1 + 8) continue; o.paint(t4, e, o.lwC, 1, AX, AY); }
        t4.globalAlpha = 1; t4.globalCompositeOperation = 'source-over';
        m.save(); m.beginPath(); m.rect((a0 + o.ox) * d, (b0 + o.oy) * d, (a1 - a0) * d, (b1 - b0) * d); m.clip(); m.drawImage(tmp2C, 0, 0); m.restore(); }
      else { m.setTransform(o.dpr, 0, 0, o.dpr, o.ox * o.dpr, o.oy * o.dpr); m.globalAlpha = o.laC; m.lineCap = 'round';
        for (const e of o.EL){ const p = L >= 1 ? 1 : ease(cl((L - e.st) / 0.18)); if (p > 0) o.paint(m, e, o.lwC, p, AX, AY); }
        m.globalAlpha = 1; m.setTransform(1, 0, 0, 1, 0, 0); }
      m.globalCompositeOperation = 'source-over'; }
    let RG = null;
    if (gmove){ const t3 = o.T(tmpC), dp = o.dpr, snapX = v => Math.round((v + o.ox) * dp) / dp - o.ox, snapY = v => Math.round((v + o.oy) * dp) / dp - o.oy;
      /* (1 Dec, QA 16) each circle travels in a straight, even line from its resting pixel in 01 to its resting pixel in 02 (no rounding
         while it moves). Before: rounded every frame, so circles jumped a pixel each at its own moment; the first fix rounded near the
         ends, which flipped back and forth as circles settled */
      t3.globalCompositeOperation = 'screen';
      for (const d0 of o.DD){ const i = d0.i, ax0 = snapX(o.p0x[i]), ay0 = snapY(o.p0y[i]); o.dotPaint(t3, d0, ax0 + (snapX(o.p1x[i]) - ax0) * gq + (PX[i] || 0), ay0 + (snapY(o.p1y[i]) - ay0) * gq + (PY[i] || 0), 0); } t3.globalCompositeOperation = 'source-over'; m.drawImage(tmpC, 0, 0); }
    else if (!live) m.drawImage(dotsC, 0, 0);
    else { RG = region(); const [a0, b0, a1, b1] = RG, d = o.dpr; m.save(); m.beginPath(); m.rect(0, 0, cv.width, cv.height); m.rect((a0 + o.ox) * d, (b0 + o.oy) * d, (a1 - a0) * d, (b1 - b0) * d); m.clip('evenodd'); m.drawImage(dotsC, 0, 0); m.restore(); }
    m.setTransform(o.dpr, 0, 0, o.dpr, o.ox * o.dpr, o.oy * o.dpr);
    // live dots: drawn into a buffer with the same painter and blending as the cached dot layer, then placed the same way
    if (live && !gmove){ const [a0, b0, a1, b1] = RG, d = o.dpr, t3 = o.T(tmpC); t3.globalCompositeOperation = 'screen';
      for (const d0 of o.DD){ const x = o.nx[d0.i], y = o.ny[d0.i]; if (x < a0 - 12 || x > a1 + 12 || y < b0 - 12 || y > b1 + 12) continue; o.dotPaint(t3, d0, AX[d0.i], AY[d0.i]); }
      t3.globalCompositeOperation = 'source-over';
      m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.beginPath(); m.rect((a0 + o.ox) * d, (b0 + o.oy) * d, (a1 - a0) * d, (b1 - b0) * d); m.clip(); m.drawImage(tmpC, 0, 0); m.restore();
      m.setTransform(d, 0, 0, d, o.ox * d, o.oy * d); }
    // hubs: at G = 0 they are dots like the rest; they grow into rings, larger hubs first
    const n = o.hubs.length;
    o.hubs.forEach((hb, k) => { if (inner && (hb.x + hb.R < inner[0] - 10 || hb.x - hb.R > inner[2] + 10 || hb.y + hb.R < inner[1] - 10 || hb.y - hb.R > inner[3] + 10)) return; const rank = (n - 1 - k) / Math.max(1, n - 1), g = ease(cl((amt.G * 1.35 - rank * 0.35))), cc = rgb(hb.c), x = hb.x + PX[hb.i], y = hb.y + PY[hb.i];
      if (g < 1 && o.LB){ m.globalAlpha = 1 - g; m.globalCompositeOperation = 'screen'; o.ringStamp(m, css(hb.c.map(v => v + (1 - v) * o.coreK)), cc, x, y); m.globalCompositeOperation = 'source-over'; }
      else if (g < 1){ const rr = o.dotR; m.globalAlpha = 1 - g; m.globalCompositeOperation = 'screen';
        if (o.dg > 0){ const gr = m.createRadialGradient(x, y, 0, x, y, rr + o.dg); gr.addColorStop(0, `rgba(${cc},0.55)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = gr; m.beginPath(); m.arc(x, y, rr + o.dg, 0, 6.2832); m.fill(); }
        if (o.LB){ m.globalCompositeOperation = 'source-over'; m.globalAlpha = 0.6 * (1 - g); m.fillStyle = o.bg; m.beginPath(); m.arc(x, y, o.dR0, 0, 6.2832); m.fill(); m.globalAlpha = 1 - g;
          m.strokeStyle = css(hb.c.map(v => v + (1 - v) * o.coreK)); m.lineWidth = o.ringDot; m.beginPath(); m.arc(x, y, o.dR0, 0, 6.2832); m.stroke(); }
        else { m.fillStyle = css(hb.c.map(v => v + (1 - v) * o.coreK)); m.beginPath(); m.arc(x, y, rr, 0, 6.2832); m.fill(); } m.globalCompositeOperation = 'source-over'; }
      if (g > 0){ const rr = o.dR0 + (hb.R - o.dR0) * g; m.globalAlpha = g;
        m.globalAlpha = o.bgA * g; m.fillStyle = o.bg; m.beginPath(); m.arc(x, y, rr, 0, 6.2832); m.fill(); m.globalAlpha = g;
        const gi = m.createRadialGradient(x, y, rr * 0.35, x, y, rr); gi.addColorStop(0, `rgba(${cc},0)`); gi.addColorStop(1, `rgba(${cc},${o.inner})`); m.fillStyle = gi; m.beginPath(); m.arc(x, y, rr, 0, 6.2832); m.fill();
        m.save(); m.globalCompositeOperation = 'screen'; m.shadowColor = `rgba(${cc},0.9)`; m.shadowBlur = o.hg; m.strokeStyle = css(hb.c.map(v => v + (1 - v) * o.coreK)); m.lineWidth = o.rw;
        m.beginPath(); m.arc(x, y, Math.max(0.1, rr - o.rw / 2), 0, 6.2832); m.stroke(); m.restore();
        const la = cl((g - 0.75) / 0.25); if (hb.lab && la > 0){ m.save(); m.globalAlpha = la; m.textAlign = 'center'; m.textBaseline = 'middle'; m.font = o.fontOf(hb.fs);
          m.shadowColor = css(hb.c); m.shadowBlur = 8 * o.labZ; m.fillStyle = css(hb.c.map(v => v + (1 - v) * 0.65)); m.fillText(hb.txt || o.label, x, y + hb.fs * 0.04); m.restore(); } } });
    m.globalAlpha = 1;
    // sources
    if (amt.P > 0){ const ns = o.S.length, D = SG * Math.max(0, ns - 1) + AP * 0.7 + LN, TT = amt.P * D;
      const hexP = (x, y, r) => { m.beginPath(); for (let q = 0; q < 6; q++){ const a3 = -Math.PI / 2 + q * Math.PI / 3; m[q ? 'lineTo' : 'moveTo'](x + Math.cos(a3) * r, y + Math.sin(a3) * r); } m.closePath(); };
      o.S.forEach((p, k) => { const t0 = k * SG, a = cl((TT - t0) / AP), l = ease(cl((TT - t0 - AP * 0.7) / LN)); if (a <= 0) return;
        const qx = p.x + SX[k], qy = p.y + SY[k], tx2 = p.tx + PX[p.to], ty2 = p.ty + PY[p.to];
        if (l > 0){ const dx = tx2 - qx, dy = ty2 - qy, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, sx = qx + ux * o.sR, sy = qy + uy * o.sR, ex = tx2 - ux * p.tr, ey = ty2 - uy * p.tr;
          m.save(); m.globalCompositeOperation = 'screen'; m.globalAlpha = o.la; m.strokeStyle = o.score; m.lineWidth = o.lw; m.lineCap = 'round'; m.shadowColor = `rgba(${o.sc3},0.8)`; m.shadowBlur = o.hg * 0.5;
          m.beginPath(); m.moveTo(sx, sy); m.lineTo(sx + (ex - sx) * l, sy + (ey - sy) * l); m.stroke(); m.restore(); }   // straight line, hexagon to hub rim
        const r = o.sR * (0.4 + 0.6 * back(a)), x = qx, y = qy;
        m.globalAlpha = o.bgA * a; m.fillStyle = o.bg; hexP(x, y, r); m.fill();
        const gi = m.createRadialGradient(x, y, r * 0.35, x, y, Math.max(r, 0.1)); gi.addColorStop(0, `rgba(${o.sc3},0)`); gi.addColorStop(1, `rgba(${o.sc3},${o.inner})`); m.globalAlpha = a; m.fillStyle = gi; hexP(x, y, r); m.fill();
        m.save(); m.globalCompositeOperation = 'screen'; m.globalAlpha = a; m.shadowColor = `rgba(${o.sc3},0.9)`; m.shadowBlur = o.hg; m.strokeStyle = o.score; m.lineWidth = o.rw; m.lineJoin = 'round'; hexP(x, y, Math.max(0.1, r - o.rw / 2)); m.stroke(); m.restore(); });
      m.globalAlpha = 1; }
    if (inner) m.restore();
    if (!live && still){ const f = frameC.getContext('2d'); f.setTransform(1, 0, 0, 1, 0, 0); f.globalAlpha = 1; f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, frameC.width, frameC.height); f.drawImage(cv, 0, 0); frameOK = true; }
  }
  // ---- pointer (5 Nov): a light, springy reaction so the diagram feels alive. Within reach of the pointer (mouse or touch) dots
  // nudge away a little and hubs and sources bounce away a bit more, then spring back with a slight overshoot; lines stay
  // straight between the moved ends. Reach is relative to each element's size (jgReach); jgHover scales the push.
  let frameOK = false, PX = [], PY = [], VX = [], VY = [], SX = [], SY = [], SVX = [], SVY = [], live = false, ptr = null, prun = 0, plast = 0;
  function phys(reset){ if (!ov) return; const n = ov.nx.length, ns = ov.S.length;
    if (reset || PX.length !== n){ PX = new Float32Array(n); PY = new Float32Array(n); VX = new Float32Array(n); VY = new Float32Array(n); }
    if (reset || SX.length !== ns){ SX = new Float32Array(ns); SY = new Float32Array(ns); SVX = new Float32Array(ns); SVY = new Float32Array(ns); } }
  const region = () => { const o = ov, Z2 = o.Zs, rk = C.jgReach ?? 2.5; let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
    const add = (x, y, r) => { a0 = Math.min(a0, x - r); b0 = Math.min(b0, y - r); a1 = Math.max(a1, x + r); b1 = Math.max(b1, y + r); };
    if (ptr){ let rm = 26 * Z2; for (let i = 0; i < o.nx.length; i++) if (o.nHub[i]) rm = Math.max(rm, o.nR[i] * rk); add(ptr[0], ptr[1], rm + 30 * Z2); }
    // (1 Dec) QA item 17: a line from a moved circle to a point outside the area was drawn half live, half from the last frame,
    // so it broke at the area's edge. The area now takes in every line of a moved circle end to end, and the sources (hexagons)
    // with their lines
    if (!o.adj){ o.adj = Array.from({ length: o.nx.length }, () => []); for (const e of o.EL){ o.adj[e.a].push(e.b); o.adj[e.b].push(e.a); } }
    const mv = i => !!(PX[i] || PY[i]), pad = 30 * Z2;
    for (let i = 0; i < o.nx.length; i++) if (mv(i)){ add(o.nx[i], o.ny[i], (o.nHub[i] ? o.nR[i] : o.dotR) + pad); add(o.nx[i] + PX[i], o.ny[i] + PY[i], (o.nHub[i] ? o.nR[i] : o.dotR) + pad);
      for (const j of o.adj[i]){ add(o.nx[j], o.ny[j], o.dotR + pad); add(o.nx[j] + (PX[j] || 0), o.ny[j] + (PY[j] || 0), o.dotR + pad); } }
    if (o.S) o.S.forEach((p, k) => { if (!(SX[k] || SY[k] || mv(p.to))) return; add(p.x, p.y, o.sR + pad); add(p.x + (SX[k] || 0), p.y + (SY[k] || 0), o.sR + pad);
      add(p.tx, p.ty, pad); add(p.tx + (PX[p.to] || 0), p.ty + (PY[p.to] || 0), pad); });
    if (a0 > a1) add(-1e4, -1e4, 0); return [a0, b0, a1, b1]; };
  const pstep = dt => { const o = ov; if (!o) return false; const Z2 = o.Zs, str = C.jgHover ?? 1, rk = C.jgReach ?? 2.5, K = 160, D = 2 * 0.45 * Math.sqrt(K); let act = false;
    const one = (P, Q, V, W, i, x, y, R, push) => { let tx = 0, ty = 0;
      if (ptr){ const dx = x - ptr[0], dy = y - ptr[1], d = Math.hypot(dx, dy), reach = Math.max(R * rk, 26 * Z2);
        if (d < reach && d > 0.01){ const f = Math.pow(1 - d / reach, 2) * push * str; tx = dx / d * f; ty = dy / d * f; } }
      V[i] += (K * (tx - P[i]) - D * V[i]) * dt; W[i] += (K * (ty - Q[i]) - D * W[i]) * dt; P[i] += V[i] * dt; Q[i] += W[i] * dt;
      if (Math.abs(P[i]) + Math.abs(Q[i]) + Math.abs(V[i]) + Math.abs(W[i]) > 0.02) act = true; else { P[i] = Q[i] = V[i] = W[i] = 0; } };
    const G2 = ease(amt.G);
    for (let i = 0; i < o.nx.length; i++){ const hubNow = o.nHub[i] && G2 > 0.5, R = hubNow ? o.nR[i] : o.dotR; one(PX, PY, VX, VY, i, o.nx[i], o.ny[i], R, hubNow ? R * 0.22 : 3 * Z2); }
    if (amt.P > 0) o.S.forEach((p, k) => one(SX, SY, SVX, SVY, k, p.x, p.y, o.sR, o.sR * 0.45));
    return act; };
  const ptick = now => { const dt = Math.min(0.033, (now - plast) / 1000); plast = now; live = pstep(dt) || !!ptr; compose(); if (!live) compose(); prun = live ? requestAnimationFrame(ptick) : 0; };
  const pgo = () => { if (!prun){ plast = performance.now(); prun = requestAnimationFrame(ptick); } };
  const onPtr = ev => { if (!ov) return; const r = BR(cv), vis = getComputedStyle(cv.parentElement).visibility !== 'hidden';
    const ecx = PXV(ev.clientX), ecy = PXV(ev.clientY), x = (ecx - r.left) / ov.ks - ov.ox, y = (ecy - r.top) / ov.ks - ov.oy, inside = vis && ecx >= r.left && ecx <= r.right && ecy >= r.top && ecy <= r.bottom;
    ptr = inside && amt.L >= 1 && amt.B === 0 ? [x, y] : null; if (ptr || live) pgo(); };
  addEventListener('pointermove', onPtr, { passive: true }); addEventListener('pointerdown', onPtr, { passive: true });
  const offPtr = () => { ptr = null; if (live) pgo(); };
  addEventListener('pointerup', ev => { if (ev.pointerType !== 'mouse') offPtr(); }, { passive: true }); addEventListener('pointercancel', offPtr, { passive: true });
  document.addEventListener('pointerleave', offPtr, { passive: true }); addEventListener('blur', offPtr);
  const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; const k = 2.2 / Math.max(0.2, C.jgTrS ?? 2.2); let moving = false;
    for (const q of ['L', 'G', 'P', 'B']){ if (amt[q] === to[q]) continue; const st = dt * k / DUR[q]; amt[q] = to[q] > amt[q] ? Math.min(to[q], amt[q] + st) : Math.max(to[q], amt[q] - st); moving = moving || amt[q] !== to[q]; }
    frameOK = false; if (onLine) onLine(amt.L); { const c0 = performance.now(); compose(); if (window.__axTRframe) window.__axTRframe('J', now, performance.now() - c0, amt); } raf = moving ? requestAnimationFrame(tick) : 0; };
  const run = () => { if (!raf){ last = performance.now(); raf = requestAnimationFrame(tick); } };
  let ready = false, jT = 0; const go = () => { if (jJob || ready) return; jJob = octoSlices(drawG(), () => { jJob = null; ready = true; if (jAgain){ jAgain = false; key = ''; draw(); } }); };
  const need = () => { if (ready) return; if (jJob) jJob.finish(); else { ready = true; draw(); } };   // the card is about to show: finish now
  (window.requestIdleCallback || (f => setTimeout(f, 300)))(go, { timeout: 2000 });   // the layout (under a second) runs once the page has started
  if ('ResizeObserver' in window){ const ro = new ResizeObserver(() => { if (ready) draw(); else if (jJob) jAgain = true; }); ro.observe(cv.parentElement); const gd = ax('diff-area', cv.parentElement); if (gd) ro.observe(gd); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (ready){ key = ''; draw(); } else if (jJob) jAgain = true; else key = ''; });
  if (DEV) window.__axJB = v => { amt.L = to.L = 1; amt.G = to.G = 1; amt.P = to.P = 1; amt.B = to.B = v; frameOK = false; compose(); };
  return { need, update: () => { if (ready) draw(); },
    // state of a step: J1 lines only, J2 adds hubs, J3 adds sources; animate runs the motion, otherwise it jumps
    setStep: (n, animate) => { to.G = n >= 2 ? 1 : 0; to.P = n >= 3 ? 1 : 0; to.B = n >= 4 ? 1 : 0; frameOK = false; if (!animate){ amt.G = to.G; amt.P = to.P; amt.B = to.B; compose(); } else run(); },
    lines: (on, animate) => { to.L = on ? 1 : 0; frameOK = false; if (!animate){ amt.L = to.L; if (onLine) onLine(amt.L); compose(); } else run(); },
    onLine: f => { onLine = f; }, busy: () => !!raf,
    // (27 Nov) seconds the morph between two neighbouring steps takes (J2 hubs, J3 sources, J4 building)
    morphS: (a, b) => { const q = Math.max(a, b) >= 4 ? 'B' : Math.max(a, b) >= 3 ? 'P' : 'G'; return DUR[q] / (2.2 / Math.max(0.2, C.jgTrS ?? 2.2)); } };   // (27 Nov) the graph is still morphing
})();

// ---------- Differentiators steps (5 Nov): the counter and arrows switch the card between the built steps ----------
// Built: J1 (dots and lines), J2 (hubs and labels), J3 (outside sources), J4 (10 Nov, placeholder: the graph turns into the K building).
// The card arrives on J1 with dots only; once it has landed the lines spread out and the text block fades in with them. When the
// card leaves, everything resets for the next arrival. Each step's copy is a block in the page (data-ax-step); only the active one
// shows; between steps the copy switches at once and the graph animates.
const diffSteps = (() => {
  const card = ax('diff-card', root); if (!card) return null;
  const now = ax('diff-step', card), prev = ax('diff-prev', card), next = ax('diff-next', card), blocks = [...card.querySelectorAll('[data-ax-step]')];
  const built = [1, 2, 3, 4]; let cur = 1, landed = false;
  const textA = v => blocks.forEach(b => { b.style.opacity = String(v); });
  diffGraph.onLine(v => textA(v));
  // (11 Nov) between steps the copy fades out (0.25 s), switches, and fades in (0.4 s): 0.65 s in all, shorter than every graph
  // move (1.4 s or more). The switch happens while the copy is invisible, so the layout change is never seen
  let swapT = 0; const show = n => blocks.forEach(b => b.classList.toggle('is-active', +b.dataset.axStep === n));
  const set = (n, animate) => { const from = cur; cur = n; if (now) now.textContent = String(n).padStart(2, '0');
    clearTimeout(swapT);
    const kids = () => [...card.querySelectorAll('.ax-diff-block.is-active > *')], stopA = () => blocks.forEach(b => [...b.children].forEach(c => c.getAnimations().forEach(a => a.cancel())));
    if (animate && !reducedMQ.matches && 'animate' in card){
      stopA(); kids().forEach(c => c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-out', fill: 'forwards' }));
      // (27 Nov, Krispin, option A) the new copy waits until the graph's morph is visibly under way (jTextAt of the morph, 30%),
      // so the next block never sits beside the old state of the graph; never before the old copy is out (250 ms)
      const tIn = Math.max(250, (C.jTextAt ?? 0.3) * diffGraph.morphS(from, n) * 1000);
      swapT = setTimeout(() => { stopA(); show(cur); kids().forEach(c => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' }));
        swapT = setTimeout(stopA, 450); }, tIn); }   // end state guaranteed: full opacity once the fade time is up
    else { stopA(); show(n); }
    diffGraph.setStep(n, animate);
    const i = built.indexOf(n); [[prev, i <= 0], [next, i >= built.length - 1 && !kLen()]].forEach(([b, off]) => { if (b){ b.disabled = off; b.setAttribute('aria-disabled', String(off)); } }); };
  prev && prev.addEventListener('click', () => { const i = built.indexOf(cur); if (i > 0) set(built[i - 1], true); });
  next && next.addEventListener('click', () => { const i = built.indexOf(cur); if (i < built.length - 1) set(built[i + 1], true); else if (kLen() && !snap.anim) jExit(1); });   /* (8 Dec, Krispin) › at 04 / 04 goes on to K, as the next scroll does */
  set(1, false); diffGraph.lines(false, false);
  if (DEV) window.__axJStep = n => { set(n, false); diffGraph.lines(true, false); };   // (11 Nov) sandbox only: settle a step at once (screenshots)
  // called every frame with the card's slide (0 away, 1 in place)
  const cardAt = e => { if (e > 0.001) diffGraph.need(); if (!landed && e >= 0.985){ landed = true; diffGraph.lines(true, true); }
    else if (landed && e <= 0.02){ landed = false; set(1, false); diffGraph.lines(false, false); }
    if (window.__axJLock) window.__axJLock(landed); };
  // (6 Nov) scroll steps: one step on, or back; false at either end (then the scroll carries on to K, or back to I)
  /* (27 Dec, Octo, AS-239: the circles stopped half way between steps on phones) the four texts have different heights and the graph sits
     under the text, so each new text moved the graph's place a little and the whole graph was laid out again in the middle of its own
     animation, about 0.2 s without a frame. All steps now keep the tallest text's height */
  const txtH = () => { if (!mobile){ if (card.style.getPropertyValue('--jTxtH')) card.style.removeProperty('--jTxtH'); return; } card.style.setProperty('--jTxtH', '0px'); let h = 0; blocks.forEach(b => { h = Math.max(h, b.offsetHeight); }); card.style.setProperty('--jTxtH', Math.ceil(h) + 'px'); };
  txtH(); { let w0 = 0; addEventListener('resize', () => { if (innerWidth !== w0){ w0 = innerWidth; requestAnimationFrame(txtH); } }, { passive:true }); } if (document.fonts && document.fonts.ready) document.fonts.ready.then(txtH); setTimeout(txtH, 1500);
  const step = dir => { const i = built.indexOf(cur) + dir; if (i < 0 || i >= built.length || !landed) return false; set(built[i], true); return true; };
  return { set, get: () => cur, cardAt, step, isLanded: () => landed, busy: () => diffGraph.busy() };
})();

// ---------- Products & capabilities K object (6 Nov) ----------
// A stacked-block tower after reference 1500:2, drawn as a wireframe: every visible box edge is a strand of gold particles.
// It stands on a low-detail particle landscape (rolling lines and a fading ground grid, after Orano) so it does not float.
// Own particle layer with the hero's point look (same fragment shader; size, pulse and colour uniforms shared with the hero);
// the hero layer is hidden while K is on, so the drawn total stays within the hero's particle budget.
// Six markers sit on six faces (placeholders: no click yet). Camera: three-quarter view, follows the pointer.
// Blocks in reference units (1 = 100 px of the 736 px reference; ground at 0, tower about 6.4 tall): x0, x1, y0, y1, z0, z1
const K_BLOCKS = [
  // (6 Nov, v2) laid out as real blocks: none overlaps another; each rests on the one below or butts against its neighbour, so
  // every block keeps all 12 edges whole
  [-2.07, 0.78, 0.00, 0.50, -1.30, 1.30],   // 0 base slab
  [-1.78, -0.12, 0.50, 0.90, -0.90, 1.00],  // 1 base step (on 0)
  [2.08, 2.60, 0.00, 0.45, -1.10, 0.60],    // 2 low slab, right (against 5)
  [-0.90, -0.12, 0.90, 2.35, -0.60, 0.40],  // 3 left leg (on 1)
  [-0.12, 0.78, 0.50, 2.35, -0.50, 0.60],   // 4 centre leg (on 0)
  [0.78, 2.08, 0.00, 2.35, -0.90, 0.50],    // 5 right block
  [-1.12, 1.10, 2.35, 3.75, -0.80, 0.70],   // 6 middle block (on 3, 4, 5)
  [0.38, 1.43, 3.75, 4.35, -1.00, 0.30],    // 7 middle protrusion, right (on 6)
  [-0.60, 0.38, 3.75, 4.10, -0.50, 0.30],   // 8 neck (on 6)
  [-0.90, 0.38, 4.10, 6.40, -0.40, 0.70],   // 9 upper block, left, forward (on 8)
  [0.38, 1.23, 4.35, 5.90, -0.90, 0.20],    // 10 upper block, right, set back (on 7)
];
// markers: block, face (axis 0 x / 2 z, sign), placeholders on six visible faces
const K_MARKS = [[9, 2, 1], [10, 0, 1], [6, 2, 1], [7, 0, 1], [5, 2, 1], [1, 2, 1]];
const K_CX = 0.27;   // horizontal centre of the tower in reference units
// marker to capability card (top block down to the base step): markers 0, 1, 3, 2, 4, 5 by height
const K_TOPIC = [0, 1, 3, 2, 4, 5];
// (9 Nov) look B, "floors": one floor-stacked tower drawn see-through, after the Dark Knight sonar stills (Krispin's reference):
// every floor plate, the column grid, a central core with a stair flight per floor, faint façade lines and a roof, all visible at
// once. Six floors carry the six capabilities, top to bottom in card order. Reference units as the tower; centred on x = 0.
// (9 Nov, v2) larger, fewer and taller floors: 10 floors; capabilities on floors 9 to 4 in one run (plates 8 to 3)
const KF_W = 3.6, KF_D = 2.6, KF_H = 0.775, KF_N = 8, KF_CAP = [6, 5, 4, 3, 2, 1], KF_CORE = [0.5, 0.34];   // 8 floors: empty, 6 capabilities, empty; same overall height as 10 × 0.62
let K_TOP = K_TOPIC;   // marker to card for the current look

// (11 Nov) look C, "skyscraper" (Krispin, 11 Nov; references City Landscape 02 and 04): a glass tower with a stick curtain wall
// (vertical mullions, a floor band at every slab, glass panes as a dense scatter), all floors drawn inside, a set-back crown in two
// tiers and a central spire. Same footprint as look B, so the floor rooms and the zoom keep their framing. 24 floors in the shaft
// (about 4.2 times the width, as in reference 02); the six capability floors sit around mid height, every third floor (plates 20, 17, 14, 11, 8, 5).
const KS_W = 3.6, KS_D = 2.6, KS_H = 0.62, KS_N = 24, KS_CAP = [20, 17, 14, 11, 8, 5], KS_CORE = [0.5, 0.34];   // (11 Nov) capability floors every third floor, centred on mid height
const KS_TIERS = [[0.82, 3], [0.62, 2]], KS_SPIRE = 3.2;   // crown tiers: [share of the footprint, floors]; spire length above the plant room
// (11 Nov) K city (references City Landscape 01 to 04): buildings placed in screen terms for the overview camera (kYaw 30):
// r = to the right on screen, b = behind the main building (both in building units), then turned into world x, z. Main building
// in front; the camera's side kept clear; buildings on the right kept low (section title space), taller ones on the left.
// [r, b, w, d, h, type]; types: slab, cyl (cylinder, w = diameter), step (set-back top), slant (angled roof), garage, mall, shop
const K_CITY = [
  [-6.5, 6, 3.2, 2.4, 12.5, 'slab'], [-11, 10.5, 3.0, 3.0, 10.5, 'cyl'], [-4, 15, 3.4, 2.8, 14, 'step'], [-15, 5, 4.2, 3.0, 6.5, 'slab'],
  [6.5, 5, 3.0, 2.6, 9, 'slant'], [10.5, 9.5, 3.6, 2.6, 7.5, 'slab'], [14.5, 4.5, 2.6, 2.6, 6, 'cyl'], [5, 13, 3.0, 2.6, 11, 'step'], [19, 12, 4.0, 3.0, 4.0, 'slab'],
  [-7.5, 0.5, 5.0, 4.0, 2.2, 'garage'], [10, -0.5, 6.0, 4.0, 1.6, 'mall'], [9.5, -4.5, 1.6, 1.6, 0.6, 'shop'], [-12.5, -2, 3.0, 2.4, 1.2, 'shop']];
const kCityXZ = (r, b, yaw) => { const cy = Math.cos(yaw), sy = Math.sin(yaw); return [r * cy - b * sy, -r * sy - b * cy]; };   // screen right (cos, -sin), away (-sin, -cos)
const kMat = new THREE.ShaderMaterial({
  uniforms:{ uTime:U.uTime, uPR:U.uPR, uSize:U.uSize, uMinPx:U.uMinPx, uHk:U.uHk, uPulseAmt:U.uPulseAmt, uPulseSpeed:U.uPulseSpeed,
    uCoreCol:U.uCoreCol, uCore:U.uCore, uCoreK:U.uCoreK, uBright:{value:1},
    uMP:{value:0}, uMDis:{value:0}, uMKeep:{value:0}, uMUpAll:{value:0}, uMBr:{value:0.9}, uMLock:{value:0.1}, uMFall:{value:0}, uMPow:{value:1.8}, uMOut:{value:0.25}, uMK:{value:1}, uMUp:{value:0}, uMW:{value:0.05}, uMInv:{value:new THREE.Matrix4()},   // (24 Nov) the room's morph into trust and security
    uKVis:{value:0}, uLNon:{value:1}, uLRoomOff:{value:0}, uLLive:{value:0}, uLMp:{value:0}, uLRoomIn:{value:0}, uLCeil:{value:1}, uKCull:{value:0.0005}, uKBuild:{value:1}, uKCloudC:{value:new THREE.Vector3()}, uKCloudR:{value:6}, uKCloudB:{value:0.7}, uKCloudDrift:{value:0.02}, uKCloudKeep:{value:0.25}, uKCloudPx:{value:2.2}, uKWander:{value:0}, uKDimY:{value:0}, uKDimE:{value:0}, uKSurfB:{value:0.35}, uKBldB:{value:1}, uKCityB:{value:0.5}, uKCityFade:{value:0.6}, uKCityNear:{value:20}, uKCityFar:{value:45}, uKSurfPx:{value:0.6}, uKFrontClr:{value:1}, uKDimTo:{value:0.33}, uKDimH:{value:0.5}, uKBox:{value:new THREE.Vector2(0, 0)}, uKStill:{value:0}, uKLive:{value:0.35}, uKPxCap:{value:3.5}, uKFurn:{value:[0, 0, 0, 0, 0, 0]}, uKFurnB:{value:1}, uKFill:{value:[0, 0, 0, 0, 0, 0]}, uKFillPx:{value:0.6}, uKFillB:{value:0.7}, uKFillStag:{value:0.6}, uKEdgePx:{value:0.7}, uKLandPx:{value:0.55}, uKLandB:{value:0.55}, uKFar:{value:60}, uKEdgeB:{value:1.3}, uLZ:{value:[0, 0, 0, 0]}, uLIn:{value:0}, uLGlass:{value:0.8}, uLOcc:{value:0}, uLCap:{value:0}, uLGen:{value:0}, uLArch:{value:0}, uLPx:{value:0.55}, uLMin:{value:0.5}, uLStill:{value:1}, uLFy:{value:0}, uLCy:{value:0}, uLBox:{value:new THREE.Vector2(1, 1)} },
  transparent:true, depthWrite:false, depthTest:false, blending:THREE.AdditiveBlending,
  vertexShader:`
    attribute float aSize; attribute float aPhase; attribute float aFreq; attribute float aFlash; attribute float aKind; attribute vec4 aTo; attribute vec3 aMid; attribute vec4 aFrom;
    attribute vec3 aMT; attribute vec4 aMD; attribute float aLMc; attribute float aLMt; uniform float uMDis, uMP, uMBr, uMLock, uMFall, uMPow, uMOut, uMK, uMUp, uMW, uMKeep, uMUpAll; uniform mat4 uMInv;
    uniform float uLNon, uLRoomOff, uLCeil, uLLive, uLMp, uLRoomIn;
    uniform float uTime, uPR, uSize, uMinPx, uHk, uPulseAmt, uPulseSpeed, uKVis, uKCull, uKEdgePx, uKLandPx, uKLandB, uKFar, uKEdgeB;
    uniform float uKFill[6]; uniform float uKFurn[6]; uniform float uLZ[4]; uniform float uLIn, uLGlass, uLCap, uLGen, uLArch, uLPx, uLMin, uLStill, uLOcc, uLFy, uLCy; uniform vec2 uLBox; uniform float uKBldB; uniform float uKSurfB, uKSurfPx, uKFrontClr, uKCityB, uKCityFade, uKCityNear, uKCityFar; uniform float uKStill, uKFurnB, uKLive, uKPxCap; uniform float uKFillPx, uKFillB, uKFillStag, uKBuild, uKCloudR, uKCloudB, uKCloudDrift, uKCloudKeep, uKCloudPx, uKWander, uKDimY, uKDimE, uKDimTo, uKDimH; uniform vec2 uKBox; uniform vec3 uKCloudC;
    varying float vB; varying float vCoreScale; varying float vBlur;
    void main(){
      // fill (aKind 2): starts on the face's edge strand (position) and moves to its place on the face (aTo.xyz). aTo.w: when it
      // arrives (0 first, 1 last): a rounded front with a slow wobble, so the fill closes in towards the centre organically
      // furniture (aKind 10 to 15, floors look): fixed in place, shown only while its floor is selected (uKFurn)
      // skyscraper (aKind 20 to 23): 20 façade lines, 21 façade lines on the front face, 22 façade surface (panes, floor bands), 23 the
      // same on the front face. The front face of the selected floor clears when zoomed in, so the camera looks through the wall
      vec3 p0 = position; float gen = step(29.5, aKind), fillA = 1.0, surf = step(19.5, aKind) * (1.0 - gen), furn = step(9.5, aKind) * (1.0 - surf), fill = step(1.5, aKind) * (1.0 - furn) * (1.0 - surf);
      float city = step(23.5, aKind) * (1.0 - gen), sface = surf * (1.0 - city) * step(21.5, aKind) + city * step(25.5, aKind), front = surf * (1.0 - city) * step(0.25, fract(aKind * 0.5));
      if (fill > 0.5){
        int fi = int(floor(aKind - 2.0 + 0.5)); float fk = 0.0;
        for (int i = 0; i < 6; i++) if (i == fi) fk = uKFill[i];
        float k = clamp((fk * (1.0 + uKFillStag) - aTo.w * uKFillStag), 0.0, 1.0); k = 1.0 - pow(1.0 - k, 3.0);   // each particle slows as it lands
        p0 = mix(position, aTo.xyz, k) + aMid * sin(3.14159 * k); fillA = smoothstep(0.0, 0.08, k) * uKFillB * aFrom.x;   // a slight curve on the way in; aFrom.x: brightness (walls are a lighter haze)
      }
      // build (J to K): edge and landscape particles start in the J background cloud (same centre and size: uKCloudC, uKCloudR, a
      // cube of random places with a slow drift) and travel to their places, each from its own moment (aFrom.w)
      float kb = 1.0;
      if (fill < 0.5 && furn < 0.5 && uKBuild < 0.999){
        kb = clamp((uKBuild - aFrom.w * 0.55) / 0.45, 0.0, 1.0); kb = 1.0 - pow(1.0 - kb, 3.0);
        float fq = 0.2 + 0.4 * fract(aPhase * 1.37);
        vec3 from = uKCloudC + aFrom.xyz * uKCloudR + uKCloudR * uKCloudDrift * vec3(sin(uTime * fq + aPhase * 5.0), sin(uTime * fq * 1.17 + aPhase * 9.0), sin(uTime * fq * 0.83 + aPhase * 3.0));
        vec3 wan = vec3(sin(aPhase * 7.1), sin(aPhase * 3.7 + 1.0), sin(aPhase * 5.3 + 2.0)) * uKCloudR * 0.18 * sin(3.14159 * kb);
        p0 = mix(from, p0, kb) + wan;
      }
      // (6 Nov) organic movement, as in the solution ring (I): every particle drifts on its own slow path, and neighbouring
      // particles sway together a little, so edges, faces and ground never sit frozen (uKWander: I's amounts at kWander)
      // floors look: the building holds still (uKStill), so its lines stay straight; only the brightness twinkles
      { vec3 q = fill > 0.5 ? aTo.xyz : position; float fqw = 0.25 + 0.5 * fract(aPhase * 2.17);
        float still = uKStill * max(step(abs(q.x), uKBox.x) * step(abs(q.z), uKBox.y), city);
        // own drift always (in the floors look scaled by uKLive: alive, lines stay straight); the shared sway only outside the building
        float lRm = max(step(15.5, aKind) * step(aKind, 19.5), step(30.5, aKind));   // (17 Nov) L room furniture: finer points, held still, so the lines read precisely
        p0 += kb * uKWander * (1.0 - lRm * uLStill) * (0.008 * mix(1.0, uKLive, still) * vec3(sin(uTime * fqw + aPhase * 6.5), sin(uTime * fqw * 1.3 + aPhase * 11.6), sin(uTime * fqw * 0.8 + aPhase * 3.0))
          + (1.0 - still) * 0.015 * vec3(sin(uTime * 0.21 + q.x * 1.7 + q.y * 0.9), sin(uTime * 0.17 + q.y * 2.3 + q.z * 1.1), sin(uTime * 0.19 + q.z * 0.9 + q.x * 1.3))); }
      vec4 mv = modelViewMatrix * vec4(p0, 1.0);
      // (24 Nov) trust and security: the room's particles are drawn straight into the cards (Krispin and Sara, 23 Nov: "sucking
      // this pixie dust into new form", nothing falling apart). aMT: the particle's place on a card, in view space (fixed on screen);
      // aMD.x: when it arrives (its card's turn), aMD.y: how much its path curves. It leaves from wherever it is drawn now, speeds up
      // on the way in, arrives just above its place, then settles with the card (uMFall, over uMLock) while the card takes over
      /* (30 Nov, Krispin) scrolling up, the top slab and the room run ahead (uMK < 1) so the slab turns back into the room while the rows below
         are still dissolving: one flow, no moment of the top slab alone. The background wall keeps its own timing */
      vec3 pOcc = p0;   // where the particle stands before the morph moves it (the room's floor and ceiling test uses it)
      float mt = 0.0, mlk = 0.0, mq = aMD.w > 0.0 ? uMP : uMP * uMK;
      /* (30 Nov, Krispin: no freeze scrolling up) going down, a particle arrives at aMD.x and sits still over uMLock while the card takes
         over; going up that still stretch read as a freeze, so the particle leaves from the top of the lock (au) at once and fades in over
         uMW as the card's own particles fade out (uMUp: 1 going up) */
      /* (4 Dec, Krispin 12:46, option 2) to the sea both directions use the way-back rule (uMUpAll 1): a particle stays lit until its
         sea point takes over (fades over uMW before au) instead of fading out as soon as it arrives */
      float mUpR = max(uMUp, uMUpAll), au = aMD.x + uMLock * mUpR * (1.0 - step(0.5, aMD.w)), hv = 1.0;
      if (uMP > 0.0 && aMD.x > 0.0){ mt = clamp(mq / au, 0.0, 1.0); mlk = clamp((mq - aMD.x) / uMLock, 0.0, 1.0);
        hv = mix(1.0 - smoothstep(0.0, 1.0, mlk), smoothstep(0.0, 1.0, clamp((au - mq) / uMW, 0.0, 1.0)), mUpR * (1.0 - step(0.5, aMD.w)));
        float e = pow(mt, uMPow); vec3 a = mv.xyz, b = aMT + vec3(0.0, uMFall * aMD.z * (1.0 - smoothstep(0.0, 1.0, mlk)), 0.0);
        vec2 d = b.xy - a.xy; vec3 c = 0.5 * (a + b) + vec3(-d.y, d.x, 0.0) * 0.25 * aMD.y;
        mv = vec4(mix(mix(a, c, e), mix(c, b, e), e), 1.0); p0 = (uMInv * mv).xyz; }
      gl_Position = projectionMatrix * mv;
      float land = step(0.5, aKind) * (1.0 - fill) * (1.0 - furn) * (1.0 - surf);
      float px = aSize * uSize * uPR * uHk * (260.0 / -mv.z) * mix(uKCloudPx, mix(mix(mix(uKEdgePx, uKLandPx, land), uKFillPx, fill), uKSurfPx, sface), kb);
      float minPx = uMinPx * uPR * 3.0 * uHk * mix(1.0, mix(0.55, 0.45, land), kb);
      { float lRm2 = max(step(15.5, aKind) * step(aKind, 19.5), step(30.5, aKind)); px *= mix(1.0, uLPx, lRm2); minPx *= mix(1.0, uLMin, lRm2); }
      // floors look, zoomed in: building particles keep a small size cap, so close strands stay sharp instead of blurring into large dots
      float pxR = 1.0;   // light kept: a capped particle is drawn brighter, so the strand keeps its weight
      if (uKStill > 0.5 && abs(position.x) < uKBox.x && abs(position.z) < uKBox.y){ float px0 = px; px = min(px, mix(px, uKPxCap * uPR * uHk, max(uKDimE, uLCap))); pxR = min(pow(px0 / max(px, 1e-3), 1.5), 6.0); }
      vCoreScale = clamp(px / max(minPx, 1e-3), 1.0, 4.0); vBlur = 0.0;
      gl_PointSize = max(px, minPx);
      float s2 = 0.5 + 0.5 * sin(uTime * uPulseSpeed * aFreq + aPhase);
      float g = mix(s2, 0.12 + 0.88 * pow(s2, 7.0), aFlash);
      float br = 1.0 - uPulseAmt * 0.6 * (1.0 - g);
      // landscape: dimmer, fading out with distance so the horizon dissolves
      br *= mix(uKEdgeB, uKLandB * (1.0 - smoothstep(uKFar * 0.35, uKFar, -mv.z)), land);
      br *= mix(1.0, fillA / max(uKEdgeB, 1e-3), fill);
      br *= mix(1.0, uKSurfB, sface);
      if (aKind < 23.5 && abs(aKind - 1.0) > 0.5) br *= uKBldB;   // (19 Nov) the tower drawn small on screen (mobile arrival) packs its particles into fewer pixels and saturates; dimmed by its on-screen height (uKBldB)
      br *= mix(1.0, uKCityB * (1.0 - uKCityFade * smoothstep(uKCityNear, uKCityFar, -mv.z)), city);   // (11 Nov) city: dimmer than the main building, fading with distance
      // floors look: while a floor is selected, the rest of the building dims to uKDimTo (the selected plate, its haze and the fill stay)
      if (uKDimE > 0.001 && fill < 0.5 && furn < 0.5 && abs(position.x) < uKBox.x && abs(position.z) < uKBox.y){
        float rel = (position.y - uKDimY) / uKDimH;   // 0 at the selected floor's slab, 1 at the slab above: that band stays bright
        float inB = smoothstep(-0.08, 0.0, rel) * (1.0 - smoothstep(1.0, 1.08, rel)), off = 1.0 - inB; br *= 1.0 - uKDimE * (1.0 - uKDimTo) * off;
        br *= 1.0 - uKDimE * uKFrontClr * front * inB;
        br *= 1.0 - uLIn * uLGlass * sface * inB; }   // (17 Nov) L room: the glass of the room's floor thins out once the camera is inside
      if (furn > 0.5){ if (aKind > 30.5) br *= uLArch;   // (17 Nov) L room: window frames, columns, plants, credenza (kind 31)
        else if (aKind > 29.5) br *= uLGen;   // (17 Nov) L rise: furniture on the ordinary floors (kind 30), shown only on the way up
        else if (aKind > 15.5){ int zi = int(floor(aKind - 16.0 + 0.5)); float zv = 0.0;   // (17 Nov) L room zones (16 C-suite, 17 operations, 18 advisors, 19 the operations link)
          for (int i = 0; i < 4; i++) if (i == zi) zv = uLZ[i];
          br *= zv; }
        else { int ri = int(floor(aKind - 10.0 + 0.5)); float fv = 0.0;
        for (int i = 0; i < 6; i++) if (i == ri) fv = uKFurn[i];
        br *= fv * uKFurnB; } }
      br = mix(uKCloudB * step(fract(aPhase * 3.71), uKCloudKeep) * (1.0 - uPulseAmt * 0.6 * (1.0 - g)), br, kb);   // in the cloud: the J cloud's look (the same share shows, at its brightness); the rest appear as they travel
      // (17 Nov) L room: floor and ceiling hide what lies beyond them (a particle is hidden when the line from the camera to it
      // crosses the room's floor or ceiling inside the footprint), so only the windows look out
      if (uLOcc > 0.001){ vec3 cp = cameraPosition; vec3 po = (uMP > 0.0 && aMD.x > 0.0) ? pOcc : p0; float occ = 0.0, yP = po.y < uLFy - 0.01 && cp.y > uLFy ? uLFy : (po.y > uLCy + 0.01 && cp.y < uLCy ? uLCy : -1e9);
        if (yP > -1e8){ float t = (yP - cp.y) / (po.y - cp.y); vec2 h = cp.xz + t * (po.xz - cp.xz); occ = step(abs(h.x), uLBox.x) * step(abs(h.y), uLBox.y); }
        br *= 1.0 - uLOcc * occ; }
      /* (5 Dec, Krispin 20:44: landing back in the room, only the main strands formed, a pause, then loose particles and the lines above
         the ceiling jumped in) the L to M transition carries the room only (kinds 16 to 19, 31; Krispin 4 Dec: only the room turns into
         the waves). Everything else the room view showed came back at once when the transition handed over. Now: the lines above the
         ceiling (building edges 0, facade 20 and 22) are off in the room view (uLCeil); the other non-room particles fade with M (uLNon);
         while the transition draws the room, the room's own particles are off here (uLRoomOff) and the rest keep drawing */
      { float rmK = max(step(15.5, aKind) * step(aKind, 19.5), step(30.5, aKind)), clK = (aKind < 0.5 || (aKind > 19.5 && aKind < 22.5)) ? 1.0 : 0.0;
        float rmF = 1.0 - uLRoomOff;
        /* (6 Dec, Krispin: the way back lands in the centre as one movement) on the way back the transition draws a room particle only
           while it travels; from the moment it lands (M p at or below its own landing point aLMt) it is drawn here, live, through the moving
           camera. Room particles the transition does not carry (out of view when it was made) come in with the room (uLRoomIn) */
        if (uLRoomOff > 0.5 && uLLive > 0.5) rmF = aLMc > 0.5 ? step(uLMp, aLMt) : uLRoomIn;
        br *= mix(uLNon * mix(1.0, uLCeil, clK), rmF, rmK); }
      vB = br * uKVis * pxR;
      // (24 Nov) on the way in every particle comes up to one strength (hidden ones join), and hands over to the card as it settles;
      // particles on screen that were not given a place fade early
      /* (25 Nov) aMD.w > 0: bound for the background wall. Krispin: no glow, no fall in the background; these dissolve on the way and
         are gone as they arrive (the wall's own faint particles gather in their place), so the wall never shows brighter than it ends */
      if (uMP > 0.0){ if (aMD.x > 0.0 && aMD.w > 0.0) vB *= 1.0 - smoothstep(0.3, 1.0, mt); else if (aMD.x > 0.0) vB = mix(vB, uMBr, smoothstep(0.0, 0.35, mt) * (1.0 - uMKeep)) * hv * (1.0 - uMDis * smoothstep(0.0, 0.6, mt));   /* (4 Dec, Sara call item 5, A) to the sea the room dissolves as it leaves (uMDis 1: gone by 60% of its way); scrolling back it gathers as it nears home */ else if (aMD.x < 0.0) vB *= 1.0 - smoothstep(0.0, uMOut, mq); }
      // (1 Dec, K trembles: the GPU took 8 to 18 ms a frame in K at 2132 x 1232, over the 10 ms of a 100 Hz screen) a particle that adds
      // no light (hidden floors' furniture, the room before L, faded city) is not drawn at all: no pixels to fill. Blending is additive,
      // so the picture is the same
      if (vB < uKCull) gl_PointSize = 0.0;
    }`,
  fragmentShader:`
    uniform vec3 uCoreCol; uniform float uCore, uCoreK, uBright;
    varying float vB; varying float vCoreScale; varying float vBlur;
    void main(){
      vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0; if (r > 1.0) discard;
      float core = exp(-r * r * uCoreK * vCoreScale);
      gl_FragColor = vec4(uCoreCol * core * uCore * vB * uBright, 1.0);
    }`
});

// (10 Nov) look B structure as line segments [a, c, weight] in building units: floors, columns, core, stairs, façade, roof,
// plant room. The K particle build and the J4 vector drawing both use it, so they show the same building.
function kfSegs(){
  const x0 = -KF_W / 2, x1 = KF_W / 2, z0 = -KF_D / 2, z1 = KF_D / 2, top = KF_N * KF_H, [cx, cz] = KF_CORE, L = [], seg = (a, c, w) => L.push([a, c, w]);
  const rect = (y, a0, a1, b0, b1, w) => { seg([a0, y, b0], [a1, y, b0], w); seg([a0, y, b1], [a1, y, b1], w); seg([a0, y, b0], [a0, y, b1], w); seg([a1, y, b0], [a1, y, b1], w); };
  for (let i = 0; i <= KF_N; i++) rect(i * KF_H, x0, x1, z0, z1, 1);                                   // floor plates
  for (const x of [x0, -0.5, 0.5, x1]) for (const z of [z0, z1]) seg([x, 0, z], [x, top, z], 0.7);   // columns
  for (const x of [x0, x1]) seg([x, 0, 0], [x, top, 0], 0.7);
  for (const x of [-cx, cx]) for (const z of [-cz, cz]) seg([x, 0, z], [x, top, z], 0.6);           // core
  // (9 Nov) every line ends on another line: the core is outlined at every slab including the roof, and each stair flight
  // runs from one core wall to the opposite one
  for (let i = 0; i <= KF_N; i++) rect(i * KF_H, -cx, cx, -cz, cz, 0.4);
  for (let i = 0; i < KF_N; i++){ const y = i * KF_H, d = i % 2 ? -1 : 1; seg([-cx * d, y, -cz * 0.4], [cx * d, y + KF_H, -cz * 0.4], 0.6); }   // a stair flight per floor
  for (let k = 1; k < 8; k++){ const x = x0 + (KF_W * k) / 8; seg([x, 0, z1], [x, top, z1], 0.25); seg([x, 0, z0], [x, top, z0], 0.25); }   // façade lines
  for (let k = 1; k < 6; k++){ const z = z0 + (KF_D * k) / 6; seg([x0, 0, z], [x0, top, z], 0.25); seg([x1, 0, z], [x1, top, z], 0.25); }
  rect(top + 0.12, x0, x1, z0, z1, 0.6); for (const x of [x0, x1]) for (const z of [z0, z1]) seg([x, top, z], [x, top + 0.12, z], 0.6);   // roof parapet
  const m0 = -0.6, m1 = 0.6, n0 = -0.4, n1 = 0.4, mt = top + 0.45; rect(top, m0, m1, n0, n1, 0.6); rect(mt, m0, m1, n0, n1, 0.6);   // plant room on the roof (base and top)
  for (const x of [m0, m1]) for (const z of [n0, n1]) seg([x, top, z], [x, mt, z], 0.6);
  return L; }

// (10 Nov) K's landscape height (flat around the tower, rolling further out) and its grid: rows every 1.1 from z = 13 back,
// columns every 2.2 from x = -54. J4 draws a section of the same grid as lines between the grid points.
function kLandH(x, z){ const d = Math.hypot(x, z + 4), k = Math.min(1, Math.max(0, (d - 7) / 26));
  return k * k * (1.6 * Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.09 + 0.4) + 0.9 * Math.sin(x * 0.23 - z * 0.17) + 1.2 * k) - 0.02; }
// (12 Nov) look C (skyscraper, city on): K's city ground (flat under the city, hills behind it), shared by K and J4
function kCityH(x, z){ const d = Math.hypot(x + 2, z + 8), k = Math.min(1, Math.max(0, (d - 18) / 18)); return 1.7 * k * k * (1.6 * Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.09 + 0.4) + 0.9 * Math.sin(x * 0.23 - z * 0.17) + 1.2 * k) - 0.02; }
const kIsC = () => (C.kLook ?? 0) === 2, kCityOnC = () => kIsC() && !!(C.kCityOn ?? 1);
// (12 Nov) look C footprint in use: face B (kFaceB) swaps it, so face B is the wide face
const ksWD = () => (C.kFaceB ?? 0) ? [KS_D, KS_W] : [KS_W, KS_D];
// (12 Nov) J4 drawing of the look C skyscraper (Krispin, 12 Nov, option C: K's form at J4 scale): a slab every third floor (the
// trigger rhythm), corners, mullions every 0.9, the two crown tiers, the plant room and the spire. Same footprint and heights as K
function ksSegs(){ const [W, D] = ksWD(), H = KS_H, N = KS_N, top = N * H, L = [], seg = (a, c, w, t = 's') => L.push([a, c, w, t]);   // (24 Nov) t: s shaft, p podium, c crown
  const rect = (y, hw, hd, w, t) => { seg([-hw, y, -hd], [hw, y, -hd], w, t); seg([-hw, y, hd], [hw, y, hd], w, t); seg([-hw, y, -hd], [-hw, y, hd], w, t); seg([hw, y, -hd], [hw, y, hd], w, t); };
  const box = (y0, y1, hw, hd, w, t) => { rect(y0, hw, hd, w, t); rect(y1, hw, hd, w, t); for (const x of [-hw, hw]) for (const z of [-hd, hd]) seg([x, y0, z], [x, y1, z], w, t); };
  const hw = W / 2, hd = D / 2, mul = 0.9, podOn = (C.kLook ?? 0) === 2 && !!(C.kPodOn ?? 1), pd = podOn ? kPod({ W, D, H }, true) : null, y0 = pd ? pd.pH : 0;   // (19 Nov) the shaft stands on the Foundation podium, as in K
  for (let f = 0; f <= N; f += 3) if (f * H >= y0 - 1e-6) rect(f * H, hw, hd, 1);   // slabs every third floor (0, 3, ... 24)
  if (pd && Math.abs(y0 % (3 * H)) > 1e-6) rect(y0, hw, hd, 1);   // the shaft's foot on the podium roof
  for (const x of [-hw, hw]) for (const z of [-hd, hd]) seg([x, y0, z], [x, top, z], 0.8);   // corners
  { const nx = Math.max(2, Math.round(W / mul)), nz = Math.max(2, Math.round(D / mul));   // mullions
    for (let k = 1; k < nx; k++){ const x = -hw + (W * k) / nx; for (const z of [-hd, hd]) seg([x, y0, z], [x, top, z], 0.35); }
    for (let k = 1; k < nz; k++){ const z = -hd + (D * k) / nz; for (const x of [-hw, hw]) seg([x, y0, z], [x, top, z], 0.35); } }
  // (19 Nov) J4: the Foundation podium in the same line language (same footprint and details as K's podium, plate coordinates: x
  // across, z towards face (a)): outline, a slab line per floor, the entrance opening, sign band and the forecourt edge.
  // (19 Nov) J4 keeps the large forms only: doors, canopy, steps, planters and the service door would crowd it with junction circles
  if (pd){ const fb = !!(C.kFaceB ?? 0), w = q => fb ? [q[2], q[1], -q[0]] : q, sg = (a, c, wt) => seg(w(a), w(c), wt, 'p'), { pH, ax, zb, zf, gH } = pd, gx = 0.68, gR = 0.26, yT = 0.09, zF = zf + (C.kPodFc ?? 1.6);
    const bx = (x0, x1, ya, yb, z0, z1, wt) => { for (const yy of [ya, yb]) for (const zz of [z0, z1]) sg([x0, yy, zz], [x1, yy, zz], wt); for (const xx of [x0, x1]) for (const zz of [z0, z1]) sg([xx, ya, zz], [xx, yb, zz], wt); for (const xx of [x0, x1]) for (const yy of [ya, yb]) sg([xx, yy, z0], [xx, yy, z1], wt); };
    for (const yy of [0, pH]){ for (const zz of [zb, zf]) sg([-ax, yy, zz], [ax, yy, zz], 1); for (const xx of [-ax, ax]) sg([xx, yy, zb], [xx, yy, zf], 1); }
    for (const xx of [-ax, ax]) for (const zz of [zb, zf]) sg([xx, 0, zz], [xx, pH, zz], 0.8);
    for (let y = H; y < pH - 0.01; y += H){ const pt = y < gH + 0.2; if (pt){ sg([-ax, y, zf], [-gx - 0.08, y, zf], 0.5); sg([gx + 0.08, y, zf], [ax, y, zf], 0.5); } else sg([-ax, y, zf], [ax, y, zf], 0.5);
      sg([-ax, y, zb], [ax, y, zb], 0.5); for (const x of [-ax, ax]) sg([x, y, zb], [x, y, zf], 0.5); }
    sg([-gx, 0, zf], [-gx, gH, zf], 0.6); sg([gx, 0, zf], [gx, gH, zf], 0.6); sg([-gx, gH, zf], [gx, gH, zf], 0.6);
    for (const y of [gH + 0.07, gH + 0.2]) sg([-gx - 0.05, y, zf], [gx + 0.05, y, zf], 0.5); for (const x of [-gx - 0.05, gx + 0.05]) sg([x, gH + 0.07, zf], [x, gH + 0.2, zf], 0.5);   // sign band (flat on the face)
    sg([-ax, 0, zF], [ax, 0, zF], 0.5); for (const x of [-ax, ax]) sg([x, 0, zf], [x, 0, zF], 0.5);   // forecourt edge
    }
  let y = top; for (const [kk, n] of KS_TIERS){ box(y, y + n * H, hw * kk, hd * kk, 0.7, 'c'); y += n * H; }   // crown tiers
  const pw = 0.32, ph = 0.5; box(y, y + ph, pw, pw, 0.6, 'c'); seg([0, y + ph, 0], [0, y + ph + KS_SPIRE, 0], 0.6, 'c');   // plant room, spire
  L.hw = hw; L.hd = hd; return L; }
// (12 Nov) the K city as J4 outlines: each building's box (or cylinder) with a floor line every third floor; drawn dimmed, no circles
// (12 Nov) J4 options: back (extra distance behind the tower, building units), minB (buildings nearer than this are left out: the low
// blocks beside and in front of the tower). Each segment carries its building's index, so a building is kept or dropped whole
function kCitySegs(back = 0, minB = -1e9){ const yaw = (C.kYaw ?? 30) * Math.PI / 180, fh = 0.62, st = 3 * fh, L = []; let bi = -1; const seg = (a, c) => L.push([a, c, bi]);
  const box = (cx, cz, w, d, y0, y1, step0) => { const hw = w / 2, hd = d / 2, c4 = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
    for (const [x, z] of c4) seg([cx + x, y0, cz + z], [cx + x, y1, cz + z]);
    const ring = yy => { for (let q = 0; q < 4; q++){ const [x1, z1] = c4[q], [x2, z2] = c4[(q + 1) % 4]; seg([cx + x1, yy, cz + z1], [cx + x2, yy, cz + z2]); } };
    ring(y0); ring(y1); for (let yy = y0 + step0; yy < y1 - 0.3; yy += step0) ring(yy); };
  for (const [r, b0, w, d, h, ty] of K_CITY){ bi++; if (b0 < minB) continue; const b = b0 + back, [cx, cz] = kCityXZ(r, b, yaw);
    if (ty === 'cyl'){ const rr = w / 2, n = 16, at = a => [cx + Math.cos(a) * rr, cz + Math.sin(a) * rr];
      for (let k = 0; k < n; k += 2){ const [x, z] = at((6.283 * k) / n); seg([x, 0, z], [x, h, z]); }
      const ys = []; for (let yy = 0; yy < h - 0.3; yy += st) ys.push(yy); ys.push(h);   // rings every third floor and always at the roof
      for (const yy of ys) for (let k = 0; k < n; k++){ const [x1, z1] = at((6.283 * k) / n), [x2, z2] = at((6.283 * (k + 1)) / n); seg([x1, yy, z1], [x2, yy, z2]); } }
    else if (ty === 'garage' || ty === 'mall' || ty === 'shop') box(cx, cz, w, d, 0, h, ty === 'shop' ? h : h / 2);
    else { const hT = ty === 'step' ? h - 3 * fh : h; box(cx, cz, w, d, 0, hT, st);
      if (ty === 'step') box(cx, cz, w * 0.7, d * 0.7, hT, h, st);
      if (ty === 'slant'){ const hw = w / 2, hd = d / 2, rise = 1.6; seg([cx - hw, h + rise, cz - hd], [cx + hw, h + rise, cz - hd]); for (const x of [cx - hw, cx + hw]){ seg([x, h, cz + hd], [x, h + rise, cz - hd]); seg([x, h, cz - hd], [x, h + rise, cz - hd]); } } } }
  return L; }
function kLandSegs(xMax, zMin, zMax){ const lc = kCityOnC(), [cw, cd] = kIsC() ? ksWD() : [KF_W, KF_D], hf = lc ? kCityH : kLandH, L = [], xs = [], zs = [], fx = (cw / 2) + 0.3, fz = (cd / 2) + 0.3;
  const pdL = kIsC() && (C.kPodOn ?? 1) ? kPod({ W:cw, D:cd, H:KS_H }, true) : null, pFP = pdL ? (() => { const fb = !!(C.kFaceB ?? 0), zF = pdL.zf + (C.kPodFc ?? 1.6) + 0.15, a = [-pdL.ax - 0.15, pdL.zb - 0.15], b = [pdL.ax + 0.15, zF]; return fb ? [a[1], b[1], -b[0], -a[0]] : [a[0], b[0], a[1], b[1]]; })() : null;   // (19 Nov) podium and forecourt footprint
  // (12 Nov) look C: the city ground, and no ground lines under the city buildings either
  const FPc = lc ? K_CITY.map(([r, b, w, d]) => { const [cx, cz] = kCityXZ(r, b, (C.kYaw ?? 30) * Math.PI / 180); return [cx - w / 2 - 0.2, cx + w / 2 + 0.2, cz - d / 2 - 0.2, cz + d / 2 + 0.2]; }) : [];
  for (let x = -54; x <= 54.001; x += 2.2) if (Math.abs(x) <= xMax) xs.push(+x.toFixed(3));
  for (let z = 13; z >= -60; z -= 1.1) if (z >= zMin && z <= zMax) zs.push(+z.toFixed(3));
  const P = (x, z) => [x, hf(x, z), z], under = (x, z) => (Math.abs(x) < fx && Math.abs(z) < fz) || (pFP && x > pFP[0] && x < pFP[1] && z > pFP[2] && z < pFP[3]) || FPc.some(f => x > f[0] && x < f[1] && z > f[2] && z < f[3]);   // no ground lines under the tower (or the city)
  for (const z of zs) for (let i = 0; i + 1 < xs.length; i++){ const a = xs[i], b = xs[i + 1]; if (under((a + b) / 2, z)) continue; L.push([P(a, z), P(b, z), 0.4, 1]); }
  for (const x of xs) for (let j = 0; j + 1 < zs.length; j++){ const a = zs[j], b = zs[j + 1]; if (under(x, (a + b) / 2)) continue; L.push([P(x, a), P(x, b), 0.4, 1]); }
  return L; }

// (19 Nov) Foundation podium size, plate coordinates (x across, z towards face (a)): the same overhang o on all four sides (Krispin, 19 Nov)
function kPod(G, j){ const fb = !!(C.kFaceB ?? 0), pH = Math.max(1, Math.round(j ? (C.jPodF ?? C.kPodF ?? 2) : (C.kPodF ?? 2))) * G.H, pa0 = (fb ? G.D : G.W) / 2, pd0 = (fb ? G.W : G.D) / 2, o = j ? (C.jPodO ?? C.kPodO ?? 1.0) : (C.kPodO ?? 1.0);   /* j: J4's own size (jPodF floors, jPodO overhang) */
  return { pH, pa0, pd0, o, ax:pa0 + o, zb:-pd0 - o, zf:pd0 + o, gH:0.95 }; }
const kObj = (() => {
  let lTOut = 0, lRoomB = false, lwrap = null, ltr = [], lTitle = null, lHov = -1, lAct = -1, lAnch = [], lZp = [], lAp = [], lFd = { x:0, v:0 }, lDy = { x:0, v:0 }, lZs = [{ x:0, v:0 }, { x:0, v:0 }], lTnT = 0, lDyT = 0, lLast = 0, lPend = -1, lDeskCam = -1, lRet = 0, lRF = null, lRC = null, lRB = null, lY0 = 0, lMid = 0; const lDrag = { x:0, v:0 }, lZ = [0, 1, 2].map(() => ({ x:1, v:0 })), lTn = { x:0, v:0 }, lFw = { x:0, v:0 };   // (17 Nov) L, who we serve
  let G = { W:KF_W, D:KF_D, H:KF_H, N:KF_N, CAP:KF_CAP, CORE:KF_CORE }, FB = false;   // (11 Nov) the building in use: look B floors or look C skyscraper
  let lDragT = 0, lDragS = null, lDragMS = -1, lMS = 0, lMcta = null, lTo = 0, lMcard = null, lMcardN = -1, kMobCol = null, kMobColM = null, kctAc = null, kctHold = 0, labPend = true, labKey = '', labG = { ok:false, a:0, prev:null, still:0 }, mAOn = 0, cfD = null, mA = { x:0, v:0 }, podFP = [], shots = null, shotBox = null, shotLast = -1, shotSwapT = 0, kfOn = null, kfOpen = null, kfClose = null, onB = false, ptHold = 0, hovs = [], labs = [], hovI = -1, hovMax = 0, hovGone = 0, hovHold = 0, _hc = new THREE.Vector3(), hovFine = null, tEl = null, skEl = null, lSkEl = null, swapT = 0, cf = null, frame = null, fNow = null, fPrev = null, fNext = null, pts = null, key = '', marks = [], wrap = null, btns = [], active = -1, wired = false, hold = null, faces = [], fI = -1, cards = null, link = null, linkK = 0, linkCard = null; const fc = { x:0, v:0 }, fl = [0, 1, 2, 3, 4, 5].map(() => ({ x:0, v:0 }));
  // critically damped spring: starts smoothly, moves fast, eases into place at the very end (settles in about t seconds)
  const spring = (s2, tg, t, dt) => { const w = 4.6 / Math.max(0.1, t), n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n;
    for (let i = 0; i < n; i++){ s2.v += (w * w * (tg - s2.x) - 2 * w * s2.v) * h; s2.x += s2.v * h; } if (Math.abs(tg - s2.x) < 1e-4 && Math.abs(s2.v) < 1e-3){ s2.x = tg; s2.v = 0; } };
  /* (22 Dec, Octo, AS-216, AS-219.8) the camera moves (K's card focus, the room's zones) ran on the spring above: its long tail crept by
     fractions of a pixel for a second, then was cut off with a small jump. glideTo takes the same start and pace but lands exactly on the
     target after a fixed time; a new target midway carries on from the present speed */
  const glideTo = (s, tg, t, dt) => { if (s.lx !== s.x || s.tg === undefined || Math.abs(tg - s.tg) > 2e-4 * Math.abs(s.tg - s.x0) + 1e-9){
      const d = tg - s.x; s.x0 = s.x; s.v0 = s.v || 0; s.tg = tg; s.k = 0; s.D = Math.max(0.1, t) * (C.glideK ?? 1.15); if (s.v0 * d > 0) s.D = Math.max(0.15, Math.min(s.D, 3 * Math.abs(d) / Math.abs(s.v0))); }
    else s.tg = tg;
    s.k += dt; const u = Math.min(1, s.k / s.D), d = s.tg - s.x0;
    if (u >= 1){ s.x = s.tg; s.v = 0; } else { s.x = s.x0 + d * u * u * (3 - 2 * u) + s.v0 * s.D * u * (1 - u) * (1 - u); s.v = d * 6 * u * (1 - u) / s.D + s.v0 * (3 * u * u - 4 * u + 1); }
    s.lx = s.x; };
  const keyOf = () => [C.kCityOn, C.kCityGlassN, C.kCityLineN, C.kGlassN, C.kSpanN, C.kMullion, C.kSize, C.kEdgeN, C.kLandN, C.kLandHX, C.kLandZN, C.kStrandW, C.kSeed, C.kFillN, C.kLook, C.kFloorDens, C.kFloorHaze, C.kFloorWallB, C.kFloorWallN, C.kFurnDens, C.kFloorPlateN, C.kFurnSharp, C.kFloorSharp, C.kFaceB, C.lOn, C.lFurnN, C.lSharp, C.lOpsX, C.lAdvX, C.lGenN, C.lArchN, C.kMullion, C.lFgX, C.lFgZ, C.lFgS, C.lFgN, C.lFg2X, C.lFg2Z, C.lFg3X, C.lFg3Z, C.lTrigAX, C.kPodOn, C.kPodF, C.kPodO, C.kPodMarkX, C.kPodN, C.kPodFc, C.kPodS, C.kMobCap4, !!mobile, kCnt()].join('|');
  /* (23 Dec, Octo) built in slices by warm(); build() is the same in one go, or finishes the slices already done */
  let kJob = null; const build = () => { if (kJob){ kJob.finish(); if (key === keyOf()) return; } return octoSync(buildG()); };
  function* buildG(){
    key = keyOf();
    const L2 = (C.kLook ?? 0) === 2; podFP = [];
    // (12 Nov) face B (kFaceB): triggers on the right face (+x); the footprint swaps, so face B is the wide face (3.6) and the
    // room seen through it keeps the 11 Nov framing; face A (front, +z) becomes the narrow face (2.6)
    FB = L2 && !!(C.kFaceB ?? 0); lRoomB = L2 && !!(C.lOn ?? 1);
    const CAPm = mobile && (C.kMobCap4 ?? 1) ? [20, 16, 12, 8, 4, 5] : KS_CAP;   /* (19 Nov) mobile: capability floors every fourth floor (Krispin), so the triggers sit further apart on a phone; slot 5 is the Foundation */
    G = L2 ? (FB ? { W:KS_D, D:KS_W, H:KS_H, N:KS_N, CAP:CAPm, CORE:[KS_CORE[1], KS_CORE[0]] } : { W:KS_W, D:KS_D, H:KS_H, N:KS_N, CAP:CAPm, CORE:KS_CORE }) : { W:KF_W, D:KF_D, H:KF_H, N:KF_N, CAP:KF_CAP, CORE:KF_CORE };
    const rnd = mulberry((C.kSeed ?? 3) * 7717 + 5), gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
    const S = (C.kSize ?? 1) * 0.8, W = (C.kStrandW ?? 0.012) / 0.8, P = [], K = [];
    const inside = (x, y, z, self) => K_BLOCKS.some((b, i) => i !== self && x > b[0] + 0.004 && x < b[1] - 0.004 && y > b[2] + 0.004 && y < b[3] - 0.004 && z > b[4] + 0.004 && z < b[5] - 0.004);
    const LB = (C.kLook ?? 0) >= 1, CX = LB ? 0 : K_CX; K_TOP = LB ? ((L2 && (C.kPodOn ?? 1)) ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5]) : K_TOPIC;   /* (19 Nov) Foundation first: steps run from the podium up (marker 5 is step 1, the top capability floor is step 6) */
    let WB = LB ? W * (C.kFloorSharp ?? 0.5) : W; const loosP = LB ? 0.03 : 0.08;
    const strand = (a, c, w, self, kd) => { const len = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), n = Math.max(2, Math.round(len * dens * w));
      for (let i = 0; i < n; i++){
        const t = rnd(), x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t, z = a[2] + (c[2] - a[2]) * t;
        if (self >= 0 && inside(x, y, z, self)) continue;
        const loose = kd >= 16 && kd <= 19 ? 1 : rnd() < loosP ? 4 : 1;   // (17 Nov) the L room keeps its lines clean   // a few particles stray from the strand, so it reads as particles, not a line
        P.push((x - CX + gauss() * WB * loose) * S, (y + gauss() * WB * loose) * S, (z + gauss() * WB * loose) * S); K.push(kd || 0);
      } };
    const dens = (C.kEdgeN ?? 450) * kCnt();
    if (!LB){
    // edges: the 12 edges of each block; parts inside another block are left out, so the outline follows the solid
    K_BLOCKS.forEach((b, bi) => {
      const xs = [b[0], b[1]], ys = [b[2], b[3]], zs = [b[4], b[5]], E = [];
      for (const y of ys) for (const z of zs) E.push([[b[0], y, z], [b[1], y, z]]);
      for (const x of xs) for (const z of zs) E.push([[x, b[2], z], [x, b[3], z]]);
      for (const x of xs) for (const y of ys) E.push([[x, y, b[4]], [x, y, b[5]]]);
      for (const [a, c] of E){
        const len = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), n = Math.max(2, Math.round(len * dens));
        for (let i = 0; i < n; i++){
          const t = rnd(), x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t, z = a[2] + (c[2] - a[2]) * t;
          if (inside(x, y, z, bi)) continue;
          const loose = rnd() < 0.08 ? 4 : 1;   // a few particles stray from the strand, so it reads as particles, not a line
          P.push((x - K_CX + gauss() * W * loose) * S, (y + gauss() * W * loose) * S, (z + gauss() * W * loose) * S); K.push(0);
        }
      }
    });
    } else {
      // look B: floors, columns, core, stairs, façade lines, roof (weights thin the secondary lines so the floors lead)
      const fw = C.kFloorDens ?? 0.5, x0 = -G.W / 2, x1 = G.W / 2, z0 = -G.D / 2, z1 = G.D / 2, top = G.N * G.H, [cx, cz] = G.CORE;
      // (10 Nov) the structure lines come from kfSegs(), which J4 also draws as vector lines
      if (!L2) for (const sg of kfSegs()) strand(sg[0], sg[1], fw * sg[2], -1);
      else {
        // (11 Nov) look C: the skyscraper. Shaft, then the crown tiers; each part is a box of floors with a curtain wall on all four
        // faces: corners and slab edges as bright lines, mullions every kMullion, a dense band at each slab (spandrel) and a scatter
        // on the glass. Inside: every floor plate (outline and haze, below) and the core, seen faintly through the glass
        const mul = Math.max(0.15, C.kMullion ?? 0.3), gN = (C.kGlassN ?? 260) * kCnt(), sN = (C.kSpanN ?? 900) * kCnt(), band = 0.1;
        const podF = (C.kPodOn ?? 1) ? Math.max(0, Math.round(C.kPodF ?? 2)) : 0; const parts = []; { let y = 0, k = 1; parts.push([1, 0, G.N]); y = G.N; for (const [kk, n] of KS_TIERS){ parts.push([kk, y, y + n]); y += n; } }
        const surfP = (ax, f, sg, u0, u1, v0, v1, n, kd) => { const ua = ax === 0 ? 2 : 0; for (let i = 0; i < n; i++){ const q = [0, 0, 0]; q[ax] = f + sg * Math.abs(gauss()) * 0.006; q[ua] = u0 + rnd() * (u1 - u0); q[1] = v0 + rnd() * (v1 - v0); P.push(q[0] * S, q[1] * S, q[2] * S); K.push(kd); } };
        for (const [kk, f0p, f1] of parts){ const f0 = f0p === 0 ? podF : f0p, hw = G.W / 2 * kk, hd = G.D / 2 * kk, y0 = f0 * G.H, y1 = f1 * G.H;   /* (19 Nov) the shaft starts on the podium roof */
          // faces: [axis, side, half size across]; the front face is +z (the camera's side), drawn as kinds 21 and 23
          for (const [ax, sg] of [[2, 1], [2, -1], [0, 1], [0, -1]]){ const fr = FB ? (ax === 0 && sg > 0) : (ax === 2 && sg > 0), kl = fr ? 21 : 20, ks = fr ? 23 : 22, h = ax === 2 ? hw : hd, f = sg * (ax === 2 ? hd : hw);
            const P3 = (u, y) => ax === 2 ? [u, y, f] : [f, y, u];
            const nb = Math.max(2, Math.round((2 * h) / mul)); for (let b = 1; b < nb; b++){ const u = -h + (2 * h * b) / nb; strand(P3(u, y0), P3(u, y1), fw * 0.2, -1, kl); }   // mullions
            for (let fl2 = f0; fl2 <= f1; fl2++){ const y = fl2 * G.H; strand(P3(-h, y), P3(h, y), fw * 0.5, -1, kl);   // slab edge
              yield; if (fl2 < f1) surfP(ax, f, sg, -h, h, y, y + band, Math.round(sN * 2 * h * band), ks); }   // spandrel band
            yield; surfP(ax, f, sg, -h, h, y0, y1, Math.round(gN * 2 * h * (y1 - y0)), ks); }   // glass
          for (const x of [-hw, hw]) for (const z of [-hd, hd]) strand([x, y0, z], [x, y1, z], fw * 1.1, -1, (FB ? x > 0 : z > 0) ? 21 : 20);   // corners (the clearing face's two corners)
          if (f0 > 0) for (let fl2 = f0; fl2 <= f1; fl2++){ const y = fl2 * G.H; seg4(y, hw, hd, 0.5); } yield; }   // crown floor plates
        function seg4(y, hw, hd, w){ strand([-hw, y, -hd], [hw, y, -hd], fw * w, -1); strand([-hw, y, hd], [hw, y, hd], fw * w, -1); strand([-hw, y, -hd], [-hw, y, hd], fw * w, -1); strand([hw, y, -hd], [hw, y, hd], fw * w, -1); }
        const [cx, cz] = G.CORE, top0 = (lRoomB ? G.N - 1 : G.N) * G.H; for (const x of [-cx, cx]) for (const z of [-cz, cz]) strand([x, 0, z], [x, top0, z], fw * 0.4, -1);   // core ((17 Nov) L: it stops under the room, so the top floor is one open room)
        for (let i = 0; i <= (lRoomB ? G.N - 2 : G.N); i++) seg4(i * G.H, cx, cz, 0.25);
        // spire: a plant room on the top tier, then a mast that thins to a point
        const yT = parts[parts.length - 1][2] * G.H, pw = 0.32, ph = 0.5; seg4(yT + ph, pw, pw, 0.8); for (const x of [-pw, pw]) for (const z of [-pw, pw]) strand([x, yT, z], [x, yT + ph, z], fw * 0.8, -1);
        { const n = Math.round(KS_SPIRE * (C.kEdgeN ?? 450) * kCnt() * fw * 1.2); for (let i = 0; i < n; i++){ const t = Math.pow(rnd(), 1.4), r = 0.05 * (1 - t); P.push(gauss() * r * S, (yT + ph + t * KS_SPIRE) * S, gauss() * r * S); K.push(0); } }
      }
      // haze: a faint scatter on every plate (drawn as dim ground particles), so the floors read as surfaces, as in the stills
      const hz = (C.kFloorHaze ?? 60) * kCnt() * G.W * G.D;
      // furniture per capability floor (confirmed 9 Nov): simple wireframe boxes in plate coordinates (x across, z deep, y up)
      // (12 Nov) face B: the layout keeps its framing from the camera, so plate x (across) maps to world -z and plate z (towards the camera) to world +x
      const fp = q => FB ? [q[2], q[1], -q[0]] : q, fs = (a, c, w, kd) => strand(fp(a), fp(c), w, -1, kd);
      const box = (y0, ax0, ax1, az0, az1, h0, h1, kd) => { const w = fw * (C.kFurnDens ?? 0.35), a = [ax0, ax1], b = [az0, az1], c2 = [y0 + h0, y0 + h1];
        for (const yy of c2) for (const zz of b) fs([ax0, yy, zz], [ax1, yy, zz], w, kd);
        for (const xx of a) for (const zz of b) fs([xx, c2[0], zz], [xx, c2[1], zz], w, kd);
        for (const xx of a) for (const yy of c2) fs([xx, yy, az0], [xx, yy, az1], w, kd); };
      const WB0 = WB; WB = WB0 * (C.kFurnSharp ?? 0.3);   // furniture: thinner strands, so the pieces read as shapes

      // (17 Nov) L, who we serve: the top floor of the shaft is one open room in three zones (confirmed 16 Nov): advisors left,
      // C-suite in the centre against the window, operations right. Drawn finer and denser than the capability floors. Plate
      // coordinates in metres (1 building unit = 6 m): x across (left negative), z towards the camera, y up from the slab
      function* lRoom(){ const y0 = (G.N - 1) * G.H, M = 1 / 6, lw = fw * (C.lFurnN ?? 1.6); WB = WB0 * (C.lSharp ?? 0.25); lY0 = y0;
        // (23 Nov) order back to 17 Nov (Krispin): advisors left (lAdvX -5), C-suite centre (lCsX 0), operations right (lOpsX 5.2).
        // The 20 Nov order (C-suite, operations, advisors) is settings only: lCsX -6.2, lOpsX 0, lAdvX 5, lSideO 1, lSideOx -1
        const cX = C.lCsX ?? -5.4; let csHold = false;
        const Lq = q => fp([q[0] * M, y0 + q[1] * M, q[2] * M]), ln = (a, c, kd, w = 1) => { if (kd === 16 && !csHold){ a = [a[0] + cX, a[1], a[2]]; c = [c[0] + cX, c[1], c[2]]; } strand(Lq(a), Lq(c), lw * w, -1, kd); };
        const O = (cx, cz, th) => { const s2 = Math.sin(th), c2 = Math.cos(th); return (lx, ly, lz) => [cx + c2 * lx + s2 * lz, ly, cz - s2 * lx + c2 * lz]; };   // local x right, z forward (facing th)
        const I = (x, y, z) => [x, y, z];
        const obx = (o, x0, x1, ya, yb, z0, z1, kd, w = 1) => { const E = (a, b) => ln(o(...a), o(...b), kd, w);
          for (const yy of [ya, yb]) for (const zz of [z0, z1]) E([x0, yy, zz], [x1, yy, zz]);
          for (const xx of [x0, x1]) for (const zz of [z0, z1]) E([xx, ya, zz], [xx, yb, zz]);
          for (const xx of [x0, x1]) for (const yy of [ya, yb]) E([xx, yy, z0], [xx, yy, z1]); };
        const oln = (o, a, b, kd, w = 1) => ln(o(...a), o(...b), kd, w);
        const chair = (cx, cz, th, kd) => { const o = O(cx, cz, th);   // task chair: seat, back, arms, column, five-star base
          obx(o, -0.25, 0.25, 0.44, 0.5, -0.22, 0.24, kd, 0.8); obx(o, -0.24, 0.24, 0.58, 1.02, -0.3, -0.26, kd, 0.8);
          for (const sx of [-0.16, 0.16]) oln(o, [sx, 0.5, -0.22], [sx, 0.58, -0.28], kd, 0.6);
          oln(o, [0, 0.1, 0], [0, 0.44, 0], kd, 1);
          for (let k = 0; k < 5; k++){ const a = k * 1.2566 + 0.3; oln(o, [0, 0.1, 0], [Math.sin(a) * 0.3, 0.04, Math.cos(a) * 0.3], kd, 0.8); }
          for (const sx of [-0.27, 0.27]){ oln(o, [sx, 0.5, -0.05], [sx, 0.68, -0.05], kd, 0.6); oln(o, [sx, 0.68, -0.16], [sx, 0.68, 0.12], kd, 0.6); } };
        const lounge = (cx, cz, th, kd) => { const o = O(cx, cz, th);   // armchair: base, cushion, back, arms, short legs
          obx(o, -0.4, 0.4, 0.1, 0.42, -0.38, 0.38, kd); obx(o, -0.28, 0.28, 0.42, 0.48, -0.22, 0.36, kd, 0.7); obx(o, -0.4, 0.4, 0.42, 0.88, -0.38, -0.22, kd);
          for (const sx of [-1, 1]) obx(o, sx * 0.28, sx * 0.4, 0.42, 0.64, -0.22, 0.38, kd);
          for (const sx of [-0.36, 0.36]) for (const sz of [-0.34, 0.34]) oln(o, [sx, 0, sz], [sx, 0.1, sz], kd, 0.8); };
        const monitor = (mx, mz, th, kd) => { const o = O(mx, mz, th), w = 0.27, yb = 1.0, yt = 1.33, i = 0.022;   // screen: body, bezel, neck, foot
          obx(o, -w, w, yb, yt, -0.015, 0.015, kd, 0.9);
          const fz = 0.018; oln(o, [-w + i, yb + i, fz], [w - i, yb + i, fz], kd, 0.5); oln(o, [-w + i, yt - i, fz], [w - i, yt - i, fz], kd, 0.5); oln(o, [-w + i, yb + i, fz], [-w + i, yt - i, fz], kd, 0.5); oln(o, [w - i, yb + i, fz], [w - i, yt - i, fz], kd, 0.5);
          oln(o, [0, 0.765, -0.07], [0, yb + 0.08, -0.03], kd, 0.8); obx(o, -0.11, 0.11, 0.75, 0.765, -0.15, 0.03, kd, 0.6); };
        const box = (x0, x1, ya, yb, z0, z1, kd, w) => obx(I, x0, x1, ya, yb, z0, z1, kd, w);
        yield;
        // C-suite: long table facing the window, eight chairs, a scale model of the Astraeus building on the table
        const cZ = -5.2; box(-2.5, 2.5, 0.71, 0.76, cZ - 0.7, cZ + 0.7, 16); for (const x of [-1.8, 1.8]) box(x - 0.05, x + 0.05, 0, 0.71, cZ - 0.4, cZ + 0.4, 16);
        for (const x of [-1.9, -0.63, 0.63, 1.9]){ chair(x, cZ + 1.05, Math.PI, 16); chair(x, cZ - 1.05, 0, 16); }
        // (17 Nov) centrepiece (Krispin, option 3): a conference speakerphone in the centre, a water carafe on each half, a glass at
        // every place
        { const tY = 0.76, ring = (cx, cz, r, y, kd, w, n = 18) => { for (let k = 0; k < n; k++){ const a0 = 6.283 * k / n, a1 = 6.283 * (k + 1) / n; ln([cx + Math.cos(a0) * r, y, cz + Math.sin(a0) * r], [cx + Math.cos(a1) * r, y, cz + Math.sin(a1) * r], kd, w); } };
          // speakerphone: a low three-lobed shape (rounded triangle) with a raised centre and a display strip
          { const tri = (y, r) => { const P2 = []; for (let k = 0; k <= 48; k++){ const a = 6.283 * k / 48, rr = r * (1 + 0.16 * Math.cos(3 * a)); P2.push([Math.cos(a) * rr, y, cZ + Math.sin(a) * rr]); } for (let k = 0; k < 48; k++) ln(P2[k], P2[k + 1], 16, 0.7); };
            tri(tY + 0.005, 0.17); tri(tY + 0.035, 0.155); for (let k = 0; k < 3; k++){ const a = 6.283 * k / 3, rr = 0.17 * 1.16; ln([Math.cos(a) * rr, tY + 0.005, cZ + Math.sin(a) * rr], [Math.cos(a) * rr * 0.91, tY + 0.035, cZ + Math.sin(a) * rr * 0.91], 16, 0.6); }
            ring(0, cZ, 0.05, tY + 0.045, 16, 0.6, 14); ln([-0.035, tY + 0.046, cZ + 0.085], [0.035, tY + 0.046, cZ + 0.085], 16, 0.6); }
          // carafes: rings along a profile (base, body, shoulder, neck, lip) joined by profile lines
          const PR = [[0.055, 0], [0.072, 0.02], [0.075, 0.13], [0.06, 0.2], [0.032, 0.245], [0.03, 0.285], [0.034, 0.29]];
          for (const x of [-1.25, 1.25]){ for (const [r, h] of PR) ring(x, cZ, r, tY + h, 16, 0.55, 16);
            for (let k = 0; k < 6; k++){ const a = 6.283 * k / 6; for (let j = 0; j + 1 < PR.length; j++) ln([x + Math.cos(a) * PR[j][0], tY + PR[j][1], cZ + Math.sin(a) * PR[j][0]], [x + Math.cos(a) * PR[j + 1][0], tY + PR[j + 1][1], cZ + Math.sin(a) * PR[j + 1][0]], 16, 0.45); } }
          // glasses: one at each place, near the table edge
          for (const x of [-1.9, -0.63, 0.63, 1.9]) for (const sz of [-1, 1]){ const gx = x + 0.25, gz = cZ + sz * 0.5; ring(gx, gz, 0.032, tY, 16, 0.5, 12); ring(gx, gz, 0.038, tY + 0.11, 16, 0.5, 12); for (let k = 0; k < 4; k++){ const a = 6.283 * k / 4 + 0.4; ln([gx + Math.cos(a) * 0.032, tY, gz + Math.sin(a) * 0.032], [gx + Math.cos(a) * 0.038, tY + 0.11, gz + Math.sin(a) * 0.038], 16, 0.4); } } }
        yield;
        // operations: one long desk with four linked workstations (two screens each), the line joining them above the screens
        const oX = C.lOpsX ?? 5.2, oS = oX + 0.15; box(oX - 0.4, oX + 0.4, 0.71, 0.75, -6.4, -1.0, 17); for (const z of [-6.35, -3.7, -1.05]) box(oX - 0.38, oX + 0.38, 0, 0.71, z - 0.03, z + 0.03, 17, 0.8);
        ln([oX + 0.38, 0.3, -6.35], [oX + 0.38, 0.3, -1.05], 17, 0.7);
        const st = [-5.65, -4.35, -3.05, -1.75]; for (const z of st){ for (const dz of [-0.29, 0.29]) monitor(oS, z + dz, -Math.PI / 2, 17); chair(oX - 0.85, z, Math.PI / 2, 17); }
        ln([oS, 1.47, st[0]], [oS, 1.47, st[3]], 19, 1.6); for (const z of st){ ln([oS, 1.33, z], [oS, 1.47, z], 19, 1.6); ln([oS, 1.47, z - 0.05], [oS, 1.47, z + 0.05], 19, 6); }
        yield;
        // advisors: two armchairs facing each other across a low table with a tablet
        const aX = (C.lAdvX ?? 5.0), aZ = -3.8; box(aX - 0.45, aX + 0.45, 0.38, 0.42, aZ - 0.3, aZ + 0.3, 18); for (const x of [aX - 0.4, aX + 0.4]) for (const z of [aZ - 0.25, aZ + 0.25]) ln([x, 0, z], [x, 0.38, z], 18, 0.8);
        { const t = (x0, x1, z0, z1) => { const y = 0.425; ln([x0, y, z0], [x1, y, z0], 18, 0.6); ln([x0, y, z1], [x1, y, z1], 18, 0.6); ln([x0, y, z0], [x0, y, z1], 18, 0.6); ln([x1, y, z0], [x1, y, z1], 18, 0.6); };
          t(aX - 0.12, aX + 0.12, aZ - 0.1, aZ + 0.08); t(aX - 0.108, aX + 0.108, aZ - 0.088, aZ + 0.068); }
        lounge(aX - 1.2, aZ, Math.PI / 2, 18); lounge(aX + 1.2, aZ, -Math.PI / 2, 18);
        yield;
        // (17 Nov) realism (Krispin: 2, 3, 4, 6): window frames, columns, floor zones, plants and a credenza
        { const H2 = G.H / M, hx = (FB ? G.D : G.W) / 2 / M, hz = (FB ? G.W : G.D) / 2 / M, mul = Math.max(0.15, C.kMullion ?? 0.3) / M, wA = C.lArchN ?? 0.8, wA0 = wA;
          // window frames: mullions floor to ceiling, head and sill, on the far wall and both side walls, just inside the glass
          const fz = -hz + 0.04, nb = Math.max(2, Math.round(2 * hx / mul)); for (let k = 0; k <= nb; k++){ const x = -hx + (2 * hx * k) / nb; ln([x, 0, fz], [x, H2, fz], 31, wA); }
          for (const y of [0.02, H2 - 0.02]) ln([-hx, y, fz], [hx, y, fz], 31, wA);
          for (const sx of [-1, 1]){ const fx = sx * (hx - 0.04), ns = Math.max(2, Math.round(2 * hz / mul)); for (let k = 0; k <= ns; k++){ const z = -hz + (2 * hz * k) / ns; ln([fx, 0, z], [fx, H2, z], 31, wA); }
            for (const y of [0.02, H2 - 0.02]) ln([fx, y, -hz], [fx, y, hz], 31, wA); }
        yield;
          // columns along the window line, on the mullion grid, clear of the C-suite table
          for (const x of [-7.2, -3.6, 3.6, 7.2]) box(x - 0.25, x + 0.25, 0, H2, fz + 0.35, fz + 0.85, 31, wA);
          // credenza under the window behind the C-suite, between the two inner columns
          box(-2.9, 2.9, 0, 0.62, fz + 0.1, fz + 0.55, 31, wA); for (let x = -1.45; x <= 1.46; x += 1.45) ln([x, 0.06, fz + 0.55], [x, 0.58, fz + 0.55], 31, wA * 0.6);
          // floor zones: a rug with an inner border under each group (zone kinds, so they dim with their zone)
          const rug = (x0, x1, z0, z1, kd) => { for (const i of [0, 0.15]){ const y = 0.01; ln([x0 + i, y, z0 + i], [x1 - i, y, z0 + i], kd, 0.6); ln([x0 + i, y, z1 - i], [x1 - i, y, z1 - i], kd, 0.6); ln([x0 + i, y, z0 + i], [x0 + i, y, z1 - i], kd, 0.6); ln([x1 - i, y, z0 + i], [x1 - i, y, z1 - i], kd, 0.6); } };
          rug(-3.3, 3.3, cZ - 1.85, cZ + 1.85, 16); rug(oX - 1.45, oX + 0.85, -6.9, -0.5, 17); rug(aX - 1.85, aX + 1.85, aZ - 1.25, aZ + 1.25, 18);
          // plants: a round planter, stems, leaf clusters
          const plant = (px2, pz, sc = 1, dn = 1) => { const wA = wA0 * dn, r = 0.24 * sc, n = 18, at = (a, y) => [px2 + Math.cos(a) * r, y, pz + Math.sin(a) * r];
            const ph = 0.5 * sc; for (const y of [0, ph]) for (let k = 0; k < n; k++) ln(at(6.283 * k / n, y), at(6.283 * (k + 1) / n, y), 31, wA);
            for (let k = 0; k < 6; k++) ln(at(6.283 * k / 6, 0), at(6.283 * k / 6, ph), 31, wA * 0.6);
            // (17 Nov) stems, each with outlined leaves (a lens with a midrib) along its upper part
            const leaf = (c, d, n, L, w) => { const N2 = 6, pt2 = (t, sd) => { const hw = sd * w * Math.sin(Math.PI * t); return [c[0] + d[0] * L * t + n[0] * hw, c[1] + d[1] * L * t + n[1] * hw, c[2] + d[2] * L * t + n[2] * hw]; };
              for (const sd of [-1, 1]) for (let k = 0; k < N2; k++) ln(pt2(k / N2, sd), pt2((k + 1) / N2, sd), 31, wA * 0.55); ln(pt2(0, 0), pt2(0.9, 0), 31, wA * 0.35); };
            const nS = Math.round(8 * sc); for (let k = 0; k < nS; k++){ const a = (k / nS) * 6.283 + rnd() * 0.6, rr = (0.12 + rnd() * 0.3) * sc, top = (1.0 + rnd() * 0.5) * sc, b0 = [px2 + (rnd() - 0.5) * 0.08, ph, pz + (rnd() - 0.5) * 0.08], e2 = [px2 + Math.cos(a) * rr, top, pz + Math.sin(a) * rr];
              ln(b0, e2, 31, wA * 0.7);
              const nL = Math.round(5 + 3 * sc); for (let j = 0; j < nL; j++){ const t = 0.35 + 0.65 * (j / Math.max(1, nL - 1)), c = [b0[0] + (e2[0] - b0[0]) * t, b0[1] + (e2[1] - b0[1]) * t, b0[2] + (e2[2] - b0[2]) * t];
                const aa = a + (j % 2 ? 1 : -1) * (0.9 + rnd() * 0.6), up = 0.2 + rnd() * 0.5, dl = Math.hypot(1, up), d = [Math.cos(aa) / dl, up / dl, Math.sin(aa) / dl], n = [-Math.sin(aa), 0, Math.cos(aa)];
                leaf(c, d, n, (0.16 + rnd() * 0.08) * Math.min(1.4, sc), (0.035 + rnd() * 0.015) * Math.min(1.4, sc)); } } };
          for (const [x, z] of [[-9.8, -7.0], [9.8, -7.0], [-9.8, -0.8], [9.8, -0.8]]) plant(x, z);
        yield;
          // (17 Nov) foreground: a tall plant just inside the front glass, beside the camera's path, so the camera passes it on the
          // way in (behind the camera once it rests)
          plant(C.lFgX ?? -1.7, C.lFgZ ?? 7.2, C.lFgS ?? 1.3, C.lFgN ?? 4);   // denser: it is seen from close up
        yield;
          // (17 Nov) two more front-row plants (Krispin): right of the path, and further out on the left; slightly smaller, varied
          plant(C.lFg2X ?? 1.6, C.lFg2Z ?? 7.3, (C.lFgS ?? 1.3) * 0.85, C.lFgN ?? 4); plant(C.lFg3X ?? -4.3, C.lFg3Z ?? 7.0, (C.lFgS ?? 1.3) * 0.75, (C.lFgN ?? 4) * 0.8);
        yield;
          // (17 Nov) screen on the inner left column, turned slightly towards the C-suite table (C-suite zone)
          // (23 Nov) back on the 17 Nov side (C-suite in the centre): right of the inner left column, turned to the table. With the
          // C-suite on the left (lCsX below -3.6) it takes the column's left face, turned the other way
          csHold = true; { const sL = cX < -3.6 ? -1 : 1, o = O(-3.6 + sL * 0.12, fz + 0.85 + 0.06, sL * 0.26), w = 0.7, yb = 1.15, yt = 1.95, i = 0.03, z2 = 0.035;
            obx(o, -w, w, yb, yt, -0.03, 0.03, 16, 0.9);
            oln(o, [-w + i, yb + i, z2], [w - i, yb + i, z2], 16, 0.5); oln(o, [-w + i, yt - i, z2], [w - i, yt - i, z2], 16, 0.5); oln(o, [-w + i, yb + i, z2], [-w + i, yt - i, z2], 16, 0.5); oln(o, [w - i, yb + i, z2], [w - i, yt - i, z2], 16, 0.5); } csHold = false; }
        // trigger anchors (building units): above the model, above the operations line, above the advisors' table
        lAnch = [[cX, 1.4, cZ], [oX, 1.55, -3.7], [aX + (C.lTrigAX ?? 1.2), 1.3, aZ]].map(q => Lq(q)); /* (17 Nov) advisors' trigger over the right armchair, so its text has room on the left */ lZp = [[cX, cZ], [oX, -3.7], [aX, aZ]].map(q => [q[0] * M, q[1] * M]); { const xs = [cX, oX, aX].map(Math.abs); lMid = xs.indexOf(Math.min(...xs)); }   /* (23 Nov) the centre zone, from the order set */ lAp = [[cX, cZ, 1.4], [oX, -3.7, 1.55], [aX + (C.lTrigAX ?? 1.2), aZ, 1.3]].map(q => [q[0] * M, q[1] * M, q[2] * M]); }
      for (const [mi, pl] of G.CAP.entries()){ yield; const y0 = pl * G.H, kd = 10 + mi, B = (x, z, w, d, h, h0) => box(y0, x - w / 2, x + w / 2, z - d / 2, z + d / 2, h0 || 0, h, kd);
        const desk = (x, z) => B(x, z, 0.3, 0.15, 0.13), chair = (x, z) => { B(x, z, 0.09, 0.09, 0.08); B(x, z + 0.04, 0.09, 0.015, 0.17, 0.08); };
        const room = (x0, x1, z0, z1, h) => box(y0, x0, x1, z0, z1, 0, h, kd);
        if (mi === 0){   // client & account management: open-plan desk rows, a wall of record cabinets
          for (const x of [-1.45, -1.05, 1.05, 1.45]) for (const z of [0.95, 0.6]){ desk(x, z); chair(x, z + 0.13); }
          for (let x = -1.6; x <= 1.61; x += 0.4) B(x, -1.15, 0.36, 0.12, 0.3); }
        else if (mi === 1){   // performance reporting & client experience: review room (long table, screen wall), client lounge
          B(-1.0, 0.45, 0.9, 0.3, 0.13); for (const x of [-1.3, -1.0, -0.7]){ chair(x, 0.72); chair(x, 0.18); }
          B(-1.72, 0.45, 0.02, 0.7, 0.42, 0.1);
          B(1.15, 0.85, 0.32, 0.12, 0.07); B(1.15, 0.92, 0.32, 0.03, 0.14); B(1.15, 0.15, 0.32, 0.12, 0.07); B(1.15, 0.08, 0.32, 0.03, 0.14); B(1.15, 0.5, 0.2, 0.12, 0.05); }
        else if (mi === 2){   // advisor productivity: two glass meeting rooms, a few desks
          for (const [x0, x1] of [[-1.65, -0.7], [0.7, 1.65]]){ room(x0, x1, 0.2, 1.15, 0.45); const xc = (x0 + x1) / 2; B(xc, 0.68, 0.45, 0.25, 0.13);
            for (const dx of [-0.13, 0.13]){ chair(xc + dx, 0.95); chair(xc + dx, 0.42); } }
          for (const x of [-1.4, -1.0, 1.0, 1.4]){ desk(x, -0.85); chair(x, -0.72); } }
        else if (mi === 3){   // Lens: data room (central table with monitors, screen wall)
          B(0, 0.75, 1.0, 0.35, 0.13); for (const x of [-0.36, -0.12, 0.12, 0.36]){ B(x, 0.75, 0.12, 0.02, 0.22, 0.13); chair(x, 1.02); }
          B(0, -1.2, 2.4, 0.02, 0.45, 0.08); }
        else if (mi === 4){   // digital workers & workflows: bench rows of workstations, server racks
          for (const z of [0.95, 0.6]) for (const x0 of [-1.1, 1.1]){ B(x0, z, 1.0, 0.15, 0.13); for (let k = -0.36; k <= 0.37; k += 0.24) B(x0 + k, z - 0.04, 0.1, 0.02, 0.21, 0.13); }
          for (let z = -1.1; z <= 1.11; z += 0.3) B(-1.68, z, 0.14, 0.22, 0.42); }
        else if (!(L2 && (C.kPodOn ?? 1))){   // product marketplace: reception counter, sofas, display plinths
          B(0, 0.85, 0.8, 0.15, 0.18); B(-1.3, 0.75, 0.32, 0.12, 0.07); B(-1.3, 0.82, 0.32, 0.03, 0.14); B(-1.3, -0.35, 0.32, 0.12, 0.07); B(-1.3, -0.42, 0.32, 0.03, 0.14);
          for (const x of [1.0, 1.3, 1.6]) for (const z of [0.7, 0.2]){ B(x, z, 0.12, 0.12, 0.2); B(x, z, 0.06, 0.06, 0.26, 0.2); } }
      }
      // (17 Nov) L: furniture on the ordinary floors, so the floors passing on the way up to the room are lived in (three simple
      // layouts in turn: desk rows, meeting rooms with desks, benches); kind 30, shown only while L runs
      if (lRoomB){ const wG = fw * (C.kFurnDens ?? 0.35) * (C.lGenN ?? 0.7), core = (x, z) => Math.abs(x) < 0.62 && Math.abs(z) < 0.46;
        const bx = (y0, x, z, w, d, h, h0) => { const a0 = x - w / 2, a1 = x + w / 2, b0 = z - d / 2, b1 = z + d / 2, c0 = y0 + (h0 || 0), c1 = y0 + h;
          for (const yy of [c0, c1]) for (const zz of [b0, b1]) fs([a0, yy, zz], [a1, yy, zz], wG, 30);
          for (const xx of [a0, a1]) for (const zz of [b0, b1]) fs([xx, c0, zz], [xx, c1, zz], wG, 30);
          for (const xx of [a0, a1]) for (const yy of [c0, c1]) fs([xx, yy, b0], [xx, yy, b1], wG, 30); };
        const dk = (y0, x, z) => { if (core(x, z)) return; bx(y0, x, z, 0.3, 0.15, 0.13); bx(y0, x, z + 0.13, 0.09, 0.09, 0.08); bx(y0, x, z + 0.17, 0.09, 0.015, 0.17, 0.08); };
        for (let pl = 1; pl <= G.N - 2; pl++){ if (G.CAP.includes(pl)) continue; yield; const y0 = pl * G.H, t = pl % 3;
          if (t === 0){ for (let x = -1.45; x <= 1.46; x += 0.4) for (const z of [0.85, 0.45, -0.75]) dk(y0, x, z); }
          else if (t === 1){ for (const xc of [-1.15, 1.15]){ bx(y0, xc, 0.55, 0.7, 0.28, 0.13); for (const dx of [-0.22, 0, 0.22]){ bx(y0, xc + dx, 0.83, 0.09, 0.09, 0.08); bx(y0, xc + dx, 0.27, 0.09, 0.09, 0.08); } }
            for (let x = -1.45; x <= 1.46; x += 0.4) dk(y0, x, -0.8); }
          else { for (const z of [0.7, -0.75]) for (const x0 of [-1.1, 1.1]){ bx(y0, x0, z, 0.9, 0.15, 0.13); for (let k = -0.3; k <= 0.31; k += 0.3) bx(y0, x0 + k, z + 0.13, 0.09, 0.09, 0.08); } } } }
      // (19 Nov) Foundation, option A (Krispin, 17 to 19 Nov): a two-floor podium the tower stands on, set back, read as part of the
      // building. Face (a) (plate front, +z) carries the entrance: recessed double-height portal with glazed doors and a canopy, steps,
      // a plain sign band; a forecourt with paving joints, planters and bollards; a service door on the side. Plate coordinates
      if (L2 && (C.kPodOn ?? 1)){ const { pH, ax, zb, zf } = kPod(G), pw0 = fw * (C.kPodN ?? 1); let pw2 = pw0;
        const zF = zf + (C.kPodFc ?? 1.6), WBp = WB; WB = WB0 * (C.kPodSharp ?? 1);
        const L = (a, c, w, kd = 20) => fs(a, c, pw2 * w, kd), sp = (q, kd = 22) => { const r = fp(q); P.push(r[0] * S, r[1] * S, r[2] * S); K.push(kd); };
        const rx = (x0, x1, y0, y1, z0, z1, w) => { for (const yy of [y0, y1]) for (const zz of [z0, z1]) L([x0, yy, zz], [x1, yy, zz], w);
          for (const xx of [x0, x1]) for (const zz of [z0, z1]) L([xx, y0, zz], [xx, y1, zz], w); for (const xx of [x0, x1]) for (const yy of [y0, y1]) L([xx, yy, z0], [xx, yy, z1], w); };
        const scat = (n, f) => { for (let i = 0; i < n; i++) sp(f()); };
        const gx = 0.68, gH = 0.95, gR = 0.26, yT = 0.09;   /* portal half width, height, recess depth; ground-floor threshold */
        // 1 podium: outline, parapet, horizontal joints on all four faces (none across the portal), a faint solid scatter, no glass
        for (const yy of [0, pH]){ for (const zz of [zb, zf]) L([-ax, yy, zz], [ax, yy, zz], 0.5); for (const xx of [-ax, ax]) L([xx, yy, zb], [xx, yy, zf], 0.5); }   /* (19 Nov) same weights as the tower: slab edges 0.5, corners 1.1 */
        for (const xx of [-ax, ax]) for (const zz of [zb, zf]) L([xx, 0, zz], [xx, pH, zz], 1.1); L([-ax, pH + 0.05, zf], [ax, pH + 0.05, zf], 0.5); L([-ax, pH + 0.05, zb], [ax, pH + 0.05, zb], 0.5);
        for (const x of [-ax, ax]){ L([x, pH + 0.05, zb], [x, pH + 0.05, zf], 0.5); for (const z of [zb, zf]) L([x, pH, z], [x, pH + 0.05, z], 0.5); }
        const jt = G.H / 3; for (let y = G.H; y < pH - 0.01; y += G.H){ const port = y < gH + 0.2;
          if (port){ L([-ax, y, zf], [-gx - 0.08, y, zf], 0.5); L([gx + 0.08, y, zf], [ax, y, zf], 0.5); } else L([-ax, y, zf], [ax, y, zf], 0.5);
          L([-ax, y, zb], [ax, y, zb], 0.5); for (const x of [-ax, ax]) L([x, y, zb], [x, y, zf], 0.5); }
        const sN = (C.kPodS ?? 90) * kCnt();
        scat(Math.round(sN * 2 * ax * pH), () => { const x = -ax + rnd() * 2 * ax, y = rnd() * pH; return (Math.abs(x) < gx + 0.08 && y < gH + 0.2) ? [x, gH + 0.2 + rnd() * (pH - gH - 0.2), zf] : [x, y, zf]; });
        scat(Math.round(sN * 2 * ax * pH), () => [-ax + rnd() * 2 * ax, rnd() * pH, zb]);
        for (const x of [-ax, ax]) scat(Math.round(sN * (zf - zb) * pH), () => [x, rnd() * pH, zb + rnd() * (zf - zb)]);
        pw2 = pw0 * (C.kPodDN ?? 1);   /* the entrance and ground details: denser, so they read at this size */
        yield;
        // 2 entrance portal: opening, recess returns, back wall, glazed double doors, canopy
        L([-gx, 0, zf], [-gx, gH, zf], 0.5); L([gx, 0, zf], [gx, gH, zf], 0.5); L([-gx, gH, zf], [gx, gH, zf], 0.5);
        for (const x of [-gx, gx]){ L([x, 0, zf], [x, 0, zf - gR], 0.6); L([x, gH, zf], [x, gH, zf - gR], 0.6); L([x, 0, zf - gR], [x, gH, zf - gR], 0.6); }
        { const zg = zf - gR; L([-gx, gH, zg], [gx, gH, zg], 0.6); L([-gx, yT, zg], [gx, yT, zg], 0.6); L([-gx, yT + 0.52, zg], [gx, yT + 0.52, zg], 0.4);
          for (let k = -3; k <= 3; k++){ const x = k * gx / 3.5; if (Math.abs(x) < 0.2 && k !== 0) continue; L([x, yT, zg], [x, gH, zg], k === 0 ? 0.5 : 0.35); }
          for (const sx of [-1, 1]){ L([sx * 0.2, yT, zg], [sx * 0.2, yT + 0.52, zg], 0.5); L([sx * 0.04, yT + 0.2, zg + 0.01], [sx * 0.04, yT + 0.34, zg + 0.01], 0.4); }
          scat(Math.round(sN * 1.6 * 2 * gx * (gH - yT)), () => [-gx + rnd() * 2 * gx, yT + rnd() * (gH - yT), zg]); }
        rx(-gx - 0.12, gx + 0.12, 0.66, 0.69, zf - gR, zf + 0.42, 0.5);   /* canopy */
        yield;
        // 3 steps: three wide steps from the forecourt up to the threshold
        { const n = 3, tr = 0.11, hw = gx + 0.1; for (let i = 0; i <= n; i++){ const y = yT * (n - i) / n, z = zf + i * tr; L([-hw, y, z], [hw, y, z], 0.5); if (i < n){ L([-hw, y, z], [-hw, y - yT / n, z], 0.3); L([hw, y, z], [hw, y - yT / n, z], 0.3); L([-hw, y - yT / n, z], [hw, y - yT / n, z], 0.35); L([-hw, y - yT / n, z], [-hw, y - yT / n, z + tr], 0.3); L([hw, y - yT / n, z], [hw, y - yT / n, z + tr], 0.3); } }
          L([-gx, yT, zf - gR], [-gx, yT, zf], 0.3); L([gx, yT, zf - gR], [gx, yT, zf], 0.3); }
        yield;
        // 4 forecourt: paving joints, a row of low planters with a little planting, bollards along the edge
        { const g0 = 0.002, gp = 0.3, path = x => Math.abs(x) < gx + 0.12;
          for (let z = zf + gp; z < zF - 0.01; z += gp) L([-ax, g0, z], [ax, g0, z], 0.15);
          for (let x = -ax; x <= ax + 1e-6; x += gp) L([x, g0, zf + (path(x) ? 0.33 : 0)], [x, g0, zF], 0.15);
          L([-ax, g0, zF], [ax, g0, zF], 0.4); for (const x of [-ax, ax]) L([x, g0, zf], [x, g0, zF], 0.4);
          const pz = zF - 0.38, pl = [-2.15, -1.45, 1.45, 2.15].map(f => f * ax / 2.7);
          for (const x of pl){ rx(x - 0.28, x + 0.28, 0, 0.16, pz - 0.13, pz + 0.13, 0.55); scat(Math.round(sN * 0.35), () => [x + (rnd() - 0.5) * 0.48, 0.12 + Math.abs(gauss()) * 0.05, pz + (rnd() - 0.5) * 0.18]); }
          for (let x = -ax + 0.15; x <= ax - 0.14; x += 0.36){ if (Math.abs(x) < 0.35) continue; L([x, 0, zF - 0.06], [x, 0.16, zF - 0.06], 0.6); L([x - 0.02, 0.16, zF - 0.06], [x + 0.02, 0.16, zF - 0.06], 0.3); } }
        // 5 sign band above the entrance, plain, no text
        rx(-gx - 0.05, gx + 0.05, gH + 0.07, gH + 0.2, zf, zf + 0.025, 0.55);
        // 6 service door on the side face (plate -x): frame, a door leaf, a small hood
        { const x = -ax, zc = zb + 0.55, dw = 0.14, dh = 0.4; L([x, 0, zc - dw], [x, dh, zc - dw], 0.6); L([x, 0, zc + dw], [x, dh, zc + dw], 0.6); L([x, dh, zc - dw], [x, dh, zc + dw], 0.6);
          L([x - 0.006, 0.2, zc + dw - 0.04], [x - 0.006, 0.24, zc + dw - 0.04], 0.4); rx(x - 0.12, x, dh + 0.04, dh + 0.06, zc - dw - 0.04, zc + dw + 0.04, 0.4); }
        WB = WBp;
        { const c = [[-ax, zb - 0.2], [ax, zF + 0.15]].map(([x, z]) => fp([x, 0, z])); podFP.push([Math.min(c[0][0], c[1][0]), Math.max(c[0][0], c[1][0]), Math.min(c[0][2], c[1][2]), Math.max(c[0][2], c[1][2])]); } }
      if (lRoomB) yield* lRoom();
      WB = WB0;
      for (let i = 1; i <= G.N; i++, yield) for (let j = 0; j < hz; j++){ const x = x0 + rnd() * G.W, z = z0 + rnd() * G.D; if (Math.abs(x) < cx && Math.abs(z) < cz && !(lRoomB && i === G.N - 1)) continue; P.push(x * S, (i * G.H + gauss() * 0.01) * S, z * S); K.push(1); }
    }
    // (11 Nov) the city around the skyscraper (look C): same curtain wall as the main building with fewer particles; lines kind 24,
    // surfaces kind 26 (dimmer, fading with distance, never cleared). Each building stands on flat ground
    const fw0 = () => C.kFloorDens ?? 0.5, FP = podFP.slice();   // footprints [x0, x1, z0, z1] (no ground particles inside)
    if ((C.kLook ?? 0) === 2 && (C.kCityOn ?? 1)){ const yaw = (C.kYaw ?? 30) * Math.PI / 180, cl = (C.kCityLineN ?? 0.35) * fw0(), cg = (C.kCityGlassN ?? 70) * kCnt(), fh = 0.62, mulC = 0.6;
      const line = (a, c, w) => strand(a, c, cl * w, -1, 24), dot = (x, y, z) => { P.push(x * S, y * S, z * S); K.push(26); };
      const boxF = (cx, cz, w, d, y0, y1, step0, glassK, bandK) => { const hw = w / 2, hd = d / 2;   // one box of floors: four faces, corners, slab edges, mullions, glass, bands
        for (const [ax, sg] of [[2, 1], [2, -1], [0, 1], [0, -1]]){ const h = ax === 2 ? hw : hd, f = sg * (ax === 2 ? hd : hw), P3 = (u, y) => ax === 2 ? [cx + u, y, cz + f] : [cx + f, y, cz + u];
          const nb = Math.max(2, Math.round((2 * h) / mulC)); for (let k = 1; k < nb; k++){ const u = -h + (2 * h * k) / nb; line(P3(u, y0), P3(u, y1), 0.25); }
          for (let y = y0; y <= y1 + 1e-6; y += step0){ line(P3(-h, y), P3(h, y), 0.6); const nB = Math.round(cg * bandK * 2 * h * 0.1); for (let i = 0; i < nB; i++){ const q = P3(-h + rnd() * 2 * h, y + rnd() * 0.1); dot(q[0], q[1], q[2]); } }
          const nG = Math.round(cg * glassK * 2 * h * (y1 - y0)); for (let i = 0; i < nG; i++){ const q = P3(-h + rnd() * 2 * h, y0 + rnd() * (y1 - y0)); dot(q[0], q[1], q[2]); } }
        for (const x of [cx - hw, cx + hw]) for (const z of [cz - hd, cz + hd]) line([x, y0, z], [x, y1, z], 1); };
      for (const [r, b, w, d, h, ty] of K_CITY){ yield; const [cx, cz] = kCityXZ(r, b, yaw); FP.push([cx - w / 2 - 0.2, cx + w / 2 + 0.2, cz - d / 2 - 0.2, cz + d / 2 + 0.2]);
        if (ty === 'cyl'){ const rr = w / 2, segN = Math.max(12, Math.round((6.283 * rr) / mulC)), at = a => [cx + Math.cos(a) * rr, cz + Math.sin(a) * rr];
          for (let k = 0; k < segN; k++){ const [x, z] = at((6.283 * k) / segN); line([x, 0, z], [x, h, z], 0.3); }
          for (let y = 0; y <= h + 1e-6; y += fh) for (let k = 0; k < segN; k++){ const [x1, z1] = at((6.283 * k) / segN), [x2, z2] = at((6.283 * (k + 1)) / segN); line([x1, y, z1], [x2, y, z2], 0.6); }
          const nG = Math.round(cg * 6.283 * rr * h); for (let i = 0; i < nG; i++){ const [x, z] = at(rnd() * 6.283); dot(x, rnd() * h, z); } }
        else if (ty === 'garage'){ boxF(cx, cz, w, d, 0, h, 0.55, 1, 3); }   // (11 Nov) parking decks: a surface on every face like the other buildings, with heavier deck bands
        else if (ty === 'mall'){ boxF(cx, cz, w, d, 0, h, h / 2, 1.6, 2); }
        else if (ty === 'shop'){ boxF(cx, cz, w, d, 0, h, h, 1.2, 2); }
        else { const hT = ty === 'step' ? h - 3 * fh : h; boxF(cx, cz, w, d, 0, hT, fh, 1, 1);
          if (ty === 'step') boxF(cx, cz, w * 0.7, d * 0.7, hT, h, fh, 1, 1);
          if (ty === 'slant'){ const hw = w / 2, hd = d / 2, rise = 1.6;   // angled roof: rises from the front edge to the back edge
            line([cx - hw, h, cz + hd], [cx + hw, h, cz + hd], 1); line([cx - hw, h + rise, cz - hd], [cx + hw, h + rise, cz - hd], 1);
            for (const x of [cx - hw, cx + hw]){ line([x, h, cz + hd], [x, h + rise, cz - hd], 1); line([x, h, cz - hd], [x, h + rise, cz - hd], 1); }
            const nR = Math.round(cg * w * Math.hypot(d, rise)); for (let i = 0; i < nR; i++){ const t = rnd(); dot(cx - hw + rnd() * w, h + t * rise, cz + hd - t * d); } } } } }
    // landscape: rolling lines across the view and a fading grid towards the horizon; flat around the tower
    const ln = (C.kLandN ?? 1) * kCnt(), L2c = (C.kLook ?? 0) === 2 && (C.kCityOn ?? 1);
    const hgt = L2c ? kCityH : kLandH;   // (11 Nov) city: flat ground under the city only; the hills rise right behind it, higher, so they show behind the buildings
    const land = (x, z) => { if (FP.length && FP.some(f => x > f[0] && x < f[1] && z > f[2] && z < f[3])) return; P.push(x * S, hgt(x, z) * S, z * S); K.push(1); };
    /* (3 Dec, Krispin) the landscape always overflows the screen, however large: the floor runs wider (kLandHX, half width; was 55)
       and nearer (kLandZN, near edge; was 13), at the same density per area. The city buildings are unchanged */
    const lHX = C.kLandHX ?? 55, lZN = C.kLandZN ?? 13;
    for (let z = lZN; z >= -60; z -= 1.1){ const n = Math.round(lHX * 2 * 14 * ln * (1 - 0.5 * Math.min(1, -Math.min(0, z) / 60))); for (let i = 0; i < n; i++) land(-lHX + rnd() * lHX * 2 + gauss() * 0.02, z + gauss() * 0.03); yield; }
    for (let x = -lHX + 1; x <= lHX - 1; x += 2.2){ const n = Math.round(66 * 6 * ln * (lZN + 60) / 73); for (let i = 0; i < n; i++) land(x + gauss() * 0.03, lZN - rnd() * (lZN + 60)); yield; }
    // fill: per marker face, places spread over the visible part of the face; each starts on the nearest edge of the face
    const T = [], Mi = [], Fr = [], fd = (C.kFillN ?? 6000) * kCnt();
    for (let i = 0; i < K.length; i++){ if ((i & 4095) === 0) yield; T.push(0, 0, 0, 0); Mi.push(0, 0, 0); Fr.push(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, K[i] === 0 ? 0.08 + rnd() * 0.6 : 0.2 + rnd() * 0.75); }
    // face specs: plane axis ax at f (sg: outward side), in-plane axes ua and va with their ranges; bi: own block (tower) or -1
    // fill rects: each marker fills one or more rects (plane axis ax at f, sg the outward side, in-plane axes ua and va with their
    // ranges, own block bi, br brightness, dn density). Floors look: the plate, plus its four walls as a lighter haze
    const podT = (C.kLook ?? 0) === 2 && (C.kPodOn ?? 1);
    const fpW = q => FB ? [q[2], q[1], -q[0]] : q;   /* plate to world (as fp in the build) */
    const specs = LB ? G.CAP.map((pl, mi) => { if (podT && mi === 5){   /* (19 Nov) Foundation: the podium replaces product marketplace (17 Nov call) */
        const d = kPod(G), wb = C.kFloorWallB ?? 0.4, wd = (C.kFloorWallN ?? 0.5) * 0.5, hx = FB ? d.zf : d.ax, hz = FB ? d.ax : d.zf;
        return [{ ax:1, sg:1, f:0.09, ua:0, va:2, u0:-hx, u1:hx, v0:-hz, v1:hz, bi:-1, hole:false, br:0.6, dn:(C.kFloorPlateN ?? 0.4) * 0.5, pod:d },
          { ax:2, sg:1, f:hz, ua:0, va:1, u0:-hx, u1:hx, v0:0, v1:d.pH, bi:-1, br:wb, dn:wd }, { ax:2, sg:-1, f:-hz, ua:0, va:1, u0:-hx, u1:hx, v0:0, v1:d.pH, bi:-1, br:wb, dn:wd },
          { ax:0, sg:1, f:hx, ua:2, va:1, u0:-hz, u1:hz, v0:0, v1:d.pH, bi:-1, br:wb, dn:wd }, { ax:0, sg:-1, f:-hx, ua:2, va:1, u0:-hz, u1:hz, v0:0, v1:d.pH, bi:-1, br:wb, dn:wd }]; }
      const y0 = pl * G.H, y1 = y0 + G.H, hw = G.W / 2, hd = G.D / 2, wb = C.kFloorWallB ?? 0.4, wd = C.kFloorWallN ?? 0.5;
        return [{ ax:1, sg:1, f:y0, ua:0, va:2, u0:-hw, u1:hw, v0:-hd, v1:hd, bi:-1, hole:true, br:1, dn:C.kFloorPlateN ?? 0.4 },
          { ax:2, sg:1, f:hd, ua:0, va:1, u0:-hw, u1:hw, v0:y0, v1:y1, bi:-1, br:wb, dn:wd }, { ax:2, sg:-1, f:-hd, ua:0, va:1, u0:-hw, u1:hw, v0:y0, v1:y1, bi:-1, br:wb, dn:wd },
          { ax:0, sg:1, f:hw, ua:2, va:1, u0:-hd, u1:hd, v0:y0, v1:y1, bi:-1, br:wb, dn:wd }, { ax:0, sg:-1, f:-hw, ua:2, va:1, u0:-hd, u1:hd, v0:y0, v1:y1, bi:-1, br:wb, dn:wd }]; })
      : K_MARKS.map(([bi, ax, sg]) => { const b = K_BLOCKS[bi], ua = ax === 0 ? 2 : 0; return [{ ax, sg, f:sg > 0 ? b[ax * 2 + 1] : b[ax * 2], ua, va:1, u0:b[ua * 2], u1:b[ua * 2 + 1], v0:b[2], v1:b[3], bi, hole:false, br:1, dn:1 }]; });
    for (const [mi, rects] of specs.entries()) for (const { ax, sg, f, ua, va, u0, u1, v0, v1, bi, hole, br, dn } of rects){ yield;
      const hw = (u1 - u0) / 2, hh = (v1 - v0) / 2, area = (u1 - u0) * (v1 - v0);
      const n = Math.round(fd * dn * Math.min(1.6, area / 2.5));
      const uc = (u0 + u1) / 2, vc = (v0 + v1) / 2, ph = rnd() * 6.283;
      for (let i = 0; i < n; i++){
        const u = u0 + rnd() * (u1 - u0), v = v0 + rnd() * (v1 - v0), q = [0, 0, 0]; q[ax] = f + sg * 0.012; q[ua] = u; q[va] = v;
        if (bi >= 0 && inside(q[0], q[1], q[2], bi)) continue;
        if (hole && Math.abs(q[0]) < G.CORE[0] && Math.abs(q[2]) < G.CORE[1]) continue;   // floors: the core stays open
        // arrival order: a rounded square front (edges first, centre last) bent by a slow wave, plus a little scatter
        const nu = (u - uc) / hw, nv = (v - vc) / hh, rr = Math.pow(Math.pow(Math.abs(nu), 4) + Math.pow(Math.abs(nv), 4), 0.25);
        const wob = 0.16 * (Math.sin(nu * 2.9 + ph) + Math.sin(nv * 2.3 + ph * 1.7) + Math.sin((nu - nv) * 2.1 + ph * 0.6)) / 3;
        const when = Math.min(1, Math.max(0, 1 - Math.min(1, rr) + wob + 0.08 * (rnd() - 0.5)));
        // start: an edge picked with a preference for the near ones, at a point spread along it
        const dE = [(u - u0) / hw, (u1 - u) / hw, (v - v0) / hh, (v1 - v) / hh], wE = dE.map(d => Math.exp(-d * 2.2)), tot = wE[0] + wE[1] + wE[2] + wE[3];
        let pick = rnd() * tot, e = 0; while (e < 3 && pick > wE[e]){ pick -= wE[e]; e++; }
        const s0 = [...q]; s0[ax] = f;
        if (e < 2){ s0[ua] = e === 0 ? u0 : u1; s0[va] = Math.min(v1, Math.max(v0, v + gauss() * hh * 0.35)); }
        else { s0[va] = e === 2 ? v0 : v1; s0[ua] = Math.min(u1, Math.max(u0, u + gauss() * hw * 0.35)); }
        s0[ua] += gauss() * W; s0[va] += gauss() * W;
        // curve: sideways in the face plane, across the line of travel
        const du = q[ua] - s0[ua], dv = q[va] - s0[va], cv = gauss() * 0.22, mid = [0, 0, 0]; mid[ua] = -dv * cv; mid[va] = du * cv;
        P.push((s0[0] - CX) * S, s0[1] * S, s0[2] * S); K.push(2 + mi);
        T.push((q[0] - CX) * S, q[1] * S, q[2] * S, when); Mi.push(mid[0] * S, mid[1] * S, mid[2] * S); Fr.push(br, 0, 0, 0);
      } }
    yield; const N = K.length, pos = new Float32Array(P), kind = new Float32Array(K), size = new Float32Array(N), phase = new Float32Array(N), freq = new Float32Array(N), flash = new Float32Array(N);
    yield; for (let i = 0; i < N; i++){ if ((i & 8191) === 0) yield; const tr = rnd(), tier = (kind[i] > 15.5 && kind[i] < 19.5) || kind[i] > 30.5 ? 1 : tr < 0.8 ? 1 : tr < 0.96 ? 1.6 : 2.4; /* (17 Nov) room furniture: one size */ size[i] = tier * (0.8 + rnd() * 0.4) * 0.11; phase[i] = rnd() * 6.283; freq[i] = 0.35 + rnd() * 1.1; flash[i] = rnd() < 0.25 ? 1 : 0; }
    yield; const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aKind', new THREE.BufferAttribute(kind, 1)); geo.setAttribute('aTo', new THREE.BufferAttribute(new Float32Array(T), 4)); geo.setAttribute('aMid', new THREE.BufferAttribute(new Float32Array(Mi), 3)); geo.setAttribute('aFrom', new THREE.BufferAttribute(new Float32Array(Fr), 4));
    geo.setAttribute('aMT', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('aMD', new THREE.BufferAttribute(new Float32Array(N * 4), 4));   // (24 Nov) room morph (set when trust and security starts)
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    geo.setAttribute('aFreq', new THREE.BufferAttribute(freq, 1)); geo.setAttribute('aFlash', new THREE.BufferAttribute(flash, 1));
    if (pts){ pts.geometry.dispose(); scene.remove(pts); }
    pts = new THREE.Points(geo, kMat); pts.frustumCulled = false; pts.renderOrder = 2; pts.visible = false; scene.add(pts);
    // markers: centre of each chosen face, just off the surface
    // camera targets: face centre, yaw (and pitch for floors, seen from above), size to fit
    faces = specs.map(rs => { const sp = rs[0], c = [0, 0, 0]; c[sp.ax] = sp.f; c[sp.ua] = (sp.u0 + sp.u1) / 2; c[sp.va] = (sp.v0 + sp.v1) / 2;
      const w = (sp.u1 - sp.u0) * S, h = (sp.v1 - sp.v0) * S;
      // floors: the camera flies in to about head height in the middle of the floor, looking in through the front wall
      if (sp.ax === 1 && sp.pod){ const d = sp.pod; return { c:new THREE.Vector3(0, (sp.f + G.H * 0.45) * S, 0), yaw:((FB ? 90 : 0) + (C.kFloorYaw ?? 12)) * Math.PI / 180, pit:(C.kFloorPitch ?? 6) * Math.PI / 180, w:FB ? G.D * S : G.W * S, h:d.pH * S, floor:true, py:0, dz:d.zf * S, pod:true };   /* (19 Nov) same pose rules as the floors (yaw, pitch, framing width); the camera stands the floors' distance in front of the podium face, so step 1 to 2 is a rise with a short push in */ }
      if (sp.ax === 1) return { c:new THREE.Vector3(c[0] * S, (sp.f + G.H * 0.45) * S, c[2] * S), yaw:((FB ? 90 : 0) + (C.kFloorYaw ?? 12)) * Math.PI / 180, pit:(C.kFloorPitch ?? 6) * Math.PI / 180, w:FB ? G.D * S : w, h, floor:true, py:sp.f * S, dz:(FB ? G.W / 2 : G.D / 2) * S };   // (12 Nov) face B: square on to +x
      return { c:new THREE.Vector3((c[0] - CX) * S, c[1] * S, c[2] * S), yaw:Math.atan2(sp.ax === 0 ? sp.sg : 0, sp.ax === 2 ? sp.sg : 0), w, h }; });
    // markers: face centre just off the surface; floors: on the front wall, halfway up the floor
    marks = faces.map((F, i) => { const sp = specs[i][0];
      if (sp.ax === 1 && sp.pod){ const d = sp.pod, q = fpW([C.kPodMarkX ?? 0, d.gH + 0.135, d.zf + 0.06]);   /* (19 Nov) kPodMarkX: moved across the face so the trigger lines up on screen with the floor triggers */ return new THREE.Vector3(q[0] * S, q[1] * S, q[2] * S); }
      if (sp.ax === 1) return FB ? new THREE.Vector3((G.W / 2 + 0.03) * S, (sp.f + G.H * 0.5) * S, 0) : new THREE.Vector3(0, (sp.f + G.H * 0.5) * S, (G.D / 2 + 0.03) * S);
      const m = F.c.clone(), nx = Math.sin(F.yaw), nz = Math.cos(F.yaw); m.x += nx * 0.03 * S; m.z += nz * 0.03 * S; return m; });
    if (!wrap){ wrap = document.createElement('div'); wrap.className = 'ax-k-marks'; wrap.setAttribute('data-ax', 'k-marks'); (el.canvas.parentNode || document.body).appendChild(wrap);
      wrap.insertAdjacentHTML('afterbegin', '<svg class="ax-k-link" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="0"/></svg>'); link = wrap.querySelector('.ax-k-link line');
      // (12 Nov) the triggers sit over the canvas: moving onto one used to end the canvas pointer (the tilt eased back to centre);
      // pointer moves over the triggers now feed the same cursor
      wrap.addEventListener('pointermove', ev => { cur.tx = ev.clientX / innerWidth * 2 - 1; cur.ty = 1 - ev.clientY / innerHeight * 2; cur.ton = 1; }); }
    while (btns.length < marks.length){ const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'ax-k-mark'; { const cd = document.querySelector(`[data-ax-k="${K_TOP[btns.length]}"] h3`); bt.setAttribute('aria-label', cd ? cd.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : 'Capability ' + (btns.length + 1)); } bt.tabIndex = -1; const mi = btns.length;
      bt.addEventListener('click', e => { e.stopPropagation(); active = active === mi ? -1 : mi; if (api.onPick) api.onPick(active < 0 ? 0 : K_TOP[active] + 1); }); wrap.appendChild(bt); btns.push(bt); }
    btns.forEach((bt, i) => { const cd = document.querySelector(`[data-ax-k="${K_TOP[i]}"] h3`); if (cd) bt.setAttribute('aria-label', cd.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()); });
    // (12 Nov) hover preview (desktop, mouse only; Sara, 11 Nov call): the dot's outline expands, a diagonal then a flat line draws
    // out, then the capability title, its claim and a "Click to see more" note (the trigger is the click target). Sides alternate left and right down the tower (kHovFirst: side of
    // the top trigger). Scroll and click behave as before; the camera does not move
    if (hovFine === null) hovFine = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
    while (hovs.length < btns.length){ const i = hovs.length, h = document.createElement('div'); h.className = 'ax-k-hov'; h.setAttribute('aria-hidden', 'true');
      h.innerHTML = '<svg class="ax-k-hov-line" aria-hidden="true"><path d=""/></svg><div class="ax-k-hov-txt"><p class="ax-k-hov-t"></p><p class="ax-k-hov-c"></p><p class="ax-k-hov-cue">Click to see more</p></div>';
      wrap.appendChild(h); hovs.push({ el:h, path:h.querySelector('path'), txt:h.querySelector('.ax-k-hov-txt'), k:0, len:0, geo:'' });
      btns[i].addEventListener('mouseenter', () => { if (hovFine) hovI = i; }); btns[i].addEventListener('mouseleave', () => { if (hovI === i) hovI = -1; }); }
    hovs.forEach((hv, i) => { const cd = document.querySelector(`[data-ax-k="${K_TOP[i]}"]`), t = cd && cd.querySelector('h3'), c = cd && cd.querySelector('.ax-k-claim');
      hv.el.querySelector('.ax-k-hov-t').textContent = t ? t.textContent : ''; hv.el.querySelector('.ax-k-hov-c').textContent = c ? c.textContent : ''; hv.geo = ''; });
    // (19 Nov) persistent labels on the building (17 Nov call; Krispin 19 Nov: on the building, not the room; a card behind for
    // legibility; an arrow, no text cue). Each sits beside its trigger, on the façade; a click on it acts as the trigger
    while (labs.length < btns.length){ const i = labs.length, lb = document.createElement('div'); lb.className = 'ax-k-lab'; lb.setAttribute('aria-hidden', 'true');
      lb.innerHTML = '<p class="ax-k-lab-t"></p>'; wrap.appendChild(lb); labs.push({ el:lb, t:lb.querySelector('.ax-k-lab-t'), gy:{ x:0, v:0 } });
      lb.addEventListener('mouseenter', () => { if (hovFine) hovI = i; }); lb.addEventListener('mouseleave', () => { if (hovI === i) hovI = -1; });
      lb.addEventListener('click', e2 => { e2.stopPropagation(); btns[i].click(); }); }
    btns.forEach((bt, i) => bt.classList.toggle('is-found', K_TOP[i] === 0)); labs.forEach(lb => lb.el.classList.remove('is-found')); labs.forEach((lb, i) => lb.el.classList.toggle('is-found', K_TOP[i] === 0));   // (3 Dec, Krispin) Foundation trigger and label pulse gold
    labs.forEach((lb, i) => { const cd = document.querySelector(`[data-ax-k="${K_TOP[i]}"] h3`), wds = (cd ? cd.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : '').split(' '), last = wds.pop();   // (3 Dec) the card titles break with <br>: a space in the label
      lb.t.textContent = wds.length ? wds.join(' ') + ' ' : ''; lb.t.insertAdjacentHTML('afterbegin', '<span class="ax-k-num">' + String(K_TOP[i] + 1).padStart(2, '0') + '</span>');   // (1 Dec, QA 19) numbered: 01 Foundation, 02 Client & Account Management, …; the number bold and gold
      const nw = document.createElement('span'); nw.className = 'ax-k-lab-nw'; nw.textContent = last;
      nw.insertAdjacentHTML('beforeend', '<span class="ax-k-lab-arr" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span>'); lb.t.appendChild(nw); });
    if (!wired){ wired = true; el.canvas.addEventListener('click', () => { if (!pts || !pts.visible || active < 0) return; active = -1; if (api.onPick) api.onPick(0); }); }   // (10 Nov) a click or tap only: a swipe's touch no longer closes the surface   // a click outside the markers empties the surface
    return N;
  }
  const pt = { x:0, y:0 }, _m = new THREE.Vector3(), _lk = new THREE.Vector3(), _hl = new THREE.Vector3();
  // v: 0 to 1 visibility; called every frame after the hero camera is set
  // v: visibility (crossfade with the hero cloud); bk: build progress (cloud to object); called after the hero camera is set
  function update(v, bk, dt, W2, H2){
    if (v <= 0.001){ if (pts) pts.visible = false; if (wrap) wrap.style.visibility = 'hidden'; if (lMcta) lMcta.style.visibility = 'hidden'; if (lMcard) lMcard.style.visibility = 'hidden'; if (lTitle){ lTitle.style.opacity = '0'; lTitle.style.visibility = 'hidden'; } lTo = 0; return false; }   /* (9 Dec, Sara: 'Swipe to look around' stuck after a menu jump) the room's hint and card hide too */
    if (!shotsIn) openShots(true);
    if (!pts || kJob || key !== keyOf()) build();
    // (17 Nov) L progress (set by the page each frame): 0 at the end of K's steps, 1 with the camera in the room
    const lp = lRoomB ? Math.min(1, Math.max(0, api.lp || 0)) : 0, lIsOn = lp > 0.0005, lw = (a, b) => Math.min(1, Math.max(0, (lp - a) / Math.max(1e-3, b - a)));
    if (lp < 0.9 && lAct >= 0) lAct = -1;   // (17 Nov) a click holds until the scroll leaves the room
    pts.visible = true; kMat.uniforms.uKVis.value = v; kMat.uniforms.uBright.value = C.bright; kMat.uniforms.uKBuild.value = bk;
    kMat.uniforms.uKCloudC.value.copy(U.uSphC.value); kMat.uniforms.uKCloudR.value = (P.sphR || 2) * U.uSolSize.value * (C.jCloudR ?? 1.6);
    kMat.uniforms.uKCloudB.value = C.jCloudB ?? 0.7; kMat.uniforms.uKCloudKeep.value = C.jCloudKeep ?? 0.25; kMat.uniforms.uKCloudPx.value = C.kCloudPx ?? 1.7;
    kMat.uniforms.uKWander.value = 3.77 * (C.kSize ?? 1) * (C.kWander ?? 0.51);
    { const S0 = (C.kSize ?? 1) * 0.8, isB = (C.kLook ?? 0) >= 1 && fI >= 0 && faces[fI] && faces[fI].floor;
      kMat.uniforms.uKDimE.value = isB ? Math.min(1, Math.max(0, fc.x)) : 0; if (isB) kMat.uniforms.uKDimY.value = faces[fI].py;
      kMat.uniforms.uKStill.value = (C.kLook ?? 0) >= 1 ? 1 : 0; kMat.uniforms.uKLive.value = C.kFloorLive ?? 0.35; kMat.uniforms.uKPxCap.value = C.kFloorPxCap ?? 3.5; kMat.uniforms.uKFurnB.value = C.kFurnB ?? 1;
      for (let i = 0; i < 6; i++) kMat.uniforms.uKFurn.value[i] = (C.kLook ?? 0) >= 1 ? Math.min(1, Math.max(0, fl[i].x)) : 0;
      kMat.uniforms.uKDimTo.value = C.kFloorDim ?? 0.33; kMat.uniforms.uKSurfB.value = C.kSurfB ?? 0.35; kMat.uniforms.uKCityB.value = C.kCityB ?? 0.5; kMat.uniforms.uKCityFade.value = C.kCityFade ?? 0.6; kMat.uniforms.uKCityNear.value = (C.kCityNear ?? 25) * (C.kSize ?? 1) * 0.8; kMat.uniforms.uKCityFar.value = (C.kCityFar ?? 60) * (C.kSize ?? 1) * 0.8; kMat.uniforms.uKSurfPx.value = C.kSurfPx ?? 0.6; kMat.uniforms.uKFrontClr.value = C.kFrontClr ?? 1; kMat.uniforms.uKDimH.value = (fI >= 0 && faces[fI] && faces[fI].pod) ? (kPod(G).pH + 0.3) * S0 : G.H * S0;   /* (19 Nov) Foundation: the whole podium stays bright */ kMat.uniforms.uKBox.value.set((G.W / 2 + 0.15) * S0, (G.D / 2 + 0.15) * S0);
      if (fI >= 0 && faces[fI] && faces[fI].pod){ const d = kPod(G), ex = d.zf + (C.kPodFc ?? 1.6) + 0.2, ez = d.ax + 0.2; kMat.uniforms.uKBox.value.set((FB ? ex : ez) * S0, (FB ? ez : ex) * S0); kMat.uniforms.uKPxCap.value = (C.kFloorPxCap ?? 3.5) * (C.kPodPxK ?? 1.15); }   /* (19 Nov) Foundation: the podium and forecourt get the floors' particle size cap (slightly larger, as they are nearer) */ }   // 3.77: the solution ring's radius (I), so kWander matches iWander kMat.uniforms.uKCloudDrift.value = C.jCloudDrift ?? 0.02;
    // fill: the active face fills over kFillT seconds; the others empty at the same pace
    // focus and fill start together on the click: the camera turns and closes in on the surface (kFocusT) while it fills (kFillT);
    // switching surfaces, the camera goes back out first
    if (hold !== null){ fI = active; fc.x = 1; fc.v = 0; }
    else { if (active >= 0 && fI >= 0 && fI !== active && fc.x > 0.5 && frame && frame.classList.contains('is-open')){ fI = active; if (frame){ frame.classList.add('is-swap'); clearTimeout(swapT); swapT = setTimeout(() => frame.classList.remove('is-swap'), 700); } }   // (11 Nov) card to card: no zoom out
      if (active >= 0 && fI !== active && fc.x < 0.05) fI = active; glideTo(fc, active >= 0 && fI === active ? 1 : 0, (C.kLook ?? 0) >= 1 ? (C.kFloorFocusT ?? 1.4) : (C.kFocusT ?? 1.2), dt); if (fc.x <= 0 && active < 0) fI = -1; }   /* (22 Dec, Octo, AS-219.8) was < 0.002: the last 0.2% of the way out was dropped in one frame (about 2 px at the building's foot) */
    // (17 Nov) K to L: the last capability's focus (card, floor fill, furniture, dimmed building, cleared front) is released on the
    // L progress itself, over the camera's pull back (lLeaveB), not on its own timers, so the card, the particles and the camera
    // move as one; going back, the same values return as the camera arrives
    const lLast = K_TOP.indexOf(K_TOP.length - 1), lLeave = lIsOn && lRoomB && faces[lLast] && faces[lLast].floor && (fI === lLast || active === lLast);
    if (lLeave){ fI = lLast; const lo = sm(lw(0, C.lLeaveB ?? C.lOutB ?? 0.3)); fc.x = 1 - lo; fc.v = 0; }
    for (let i = 0; i < 6; i++){ spring(fl[i], i === active && i === fI && bk > 0.99 ? 1 : 0, C.kFillT ?? 1.4, dt); if (hold !== null){ fl[i].x = i === active ? hold : 0; fl[i].v = 0; }
      if (lLeave && i === lLast){ fl[i].x = fc.x; fl[i].v = 0; }
      kMat.uniforms.uKFill.value[i] = Math.min(1, Math.max(0, fl[i].x)); }
    btns.forEach((b, i) => b.classList.toggle('is-active', i === active));
    // card: fades in while the camera turns and closes in (from kCardAt of the camera move), so camera, fill, line and card run as
    // one flow; hides as soon as the surface starts to empty
    if (!cards) cards = [...document.querySelectorAll('[data-ax-k]')];
    cards.forEach(c => { const on = (active >= 0 && active === fI && +c.getAttribute('data-ax-k') === K_TOP[active] && fc.x >= (C.kCardAt ?? 0.3)) || (active < 0 && fI >= 0 && fc.x >= (C.kCardAt ?? 0.3) * 0.5 && +c.getAttribute('data-ax-k') === K_TOP[fI]);   // (11 Nov) closing: the copy stays while the card fades with the zoom out
      if (c.classList.contains('is-active') !== on){ c.classList.toggle('is-active', on); c.setAttribute('aria-hidden', on ? 'false' : 'true'); }
      if (on) linkCard = c; });
    // (12 Nov) product screenshots: the active card's screenshot shows, scaled to fit the shot area (contain, centred), with rounded
    // corners at kShotR px on screen
    if (!shots){ shots = [...document.querySelectorAll('[data-ax-k-shot]')]; shotBox = document.querySelector('[data-ax=k-shot]');
      // (19 Nov) mobile, collage 2/6 (kMobColShots): the large screenshot on the left, the small ones in one column on its right; as many
      // as fit the large one's height, the rest left out (Krispin). Desktop keeps the original layout (saved and restored)
      kMobCol = () => { for (const id of (C.kMobColShots ?? [1])){ const sh = shots.find(x => +x.getAttribute('data-ax-k-shot') === id), kc = sh && sh.querySelector('.ax-kc'); if (!kc) continue;
        const big = kc.querySelector('.ax-kc-b'), fs = [...kc.querySelectorAll('.ax-kc-f')]; if (!big || !fs.length) continue;
        if (!kc._orig) kc._orig = { kc:kc.getAttribute('style'), big:big.getAttribute('style'), fs:fs.map(f => f.getAttribute('style')), bl:kc.getAttribute('data-kbleed') };
        if (!mobile){ kc.setAttribute('style', kc._orig.kc); big.setAttribute('style', kc._orig.big); fs.forEach((f, i) => f.setAttribute('style', kc._orig.fs[i])); if (kc._orig.bl != null) kc.setAttribute('data-kbleed', kc._orig.bl); sh.style.transform = ''; continue; }
        const bw = big.offsetWidth, bh = big.offsetHeight, s0 = parseFloat(getComputedStyle(fs[0]).getPropertyValue('--s')) || 1, pw = fs[0].offsetWidth * s0, ph = fs[0].offsetHeight * s0, gp = C.kMobColGap ?? 24;
        if (!bw || !pw) continue; const n = Math.max(1, Math.floor((bh + gp) / (ph + gp))), y0 = (bh - (n * ph + (n - 1) * gp)) / 2;
        big.style.left = '0px'; big.style.top = '0px';
        fs.forEach((f, i) => { if (i < n){ f.style.left = (bw + gp).toFixed(1) + 'px'; f.style.top = (y0 + i * (ph + gp)).toFixed(1) + 'px'; f.style.display = ''; } else f.style.display = 'none'; });
        kc.style.width = (bw + gp + pw).toFixed(1) + 'px'; kc.style.height = bh.toFixed(1) + 'px'; kc.removeAttribute('data-kbleed'); sh.style.transform = ''; } };
      // (13 Nov) snippet focus: hovering a popout or worker card grows its uncropped version in place (kept inside the screenshot
      // area, never over the copy), as large as fits (capped), over a navy veil; moving off it (and off its place in the collage) returns it
      if (shotBox){ const lay = document.createElement('div'), ov = document.createElement('div'); lay.className = 'ax-kf'; ov.className = 'ax-kf-ov'; lay.append(ov); shotBox.append(lay);
        // the clone starts exactly where and as the collage shows it (same crop, same corners) and opens its crop while it
        // travels; on release it travels back and closes the crop, then hands over to the collage piece in the same frame
        let wrapF = null, clipF = null, srcR = null, t0 = null, start = '', clip0 = '';
        kfClose = (now) => { if (!kfOn) return; const el = kfOn, w = wrapF, c = clipF; kfOn = null; wrapF = null; clipF = null; shotBox.classList.remove('is-kf');
          let fin = false; const done = () => { if (fin) return; fin = true; w.remove(); (w._cov || []).forEach(v => v.remove()); if (kfOn === el) return; el.classList.add('is-nt'); el.classList.remove('is-f', 'is-fb'); void el.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('is-nt'))); };   // back in place at full opacity, no re-fade
          if (now){ done(); return; }
          /* (1 Dec, QA 22: a stop before settling back) the copy's shadow blends back to the collage's own (is-big off), pieces lying over it
             (the phone on 03) fade in on top, and the hand-over happens on the frame the travel ends (transitionend), so nothing changes there */
          w.classList.add('is-back'); w.classList.remove('is-big', 'is-pre'); el.classList.add('is-fb'); (w._cov || []).forEach(v => v.classList.add('is-in'));
          if (w._kf){ w._twEnd = done; kfTween(w, w._k == null ? 1 : w._k, 0, 350); }   /* (15 Dec, Octo, AS-218) the way back on the same clock; w._shRest is what the tween lands on */
          else { if (w._shRest) w._shRest(); w.style.transform = w._start; c.style.clipPath = w._clip0; w.addEventListener('transitionend', ev => { if (ev.target === w && ev.propertyName === 'transform') done(); }); }
          setTimeout(done, 450); };
        kfOpen = (el) => { if (kfOn === el) return; if (kfOn) kfClose(); const src = el.firstElementChild; if (!src) return;
          const sr = BR(src), br = BR(shotBox), vr = BR(el); srcR = vr;
          const w = document.createElement('div'), c = document.createElement('div'), x = document.createElement('div');
          w.className = 'ax-kf-c' + (el.classList.contains('ax-kc-ph') ? ' ax-kf-ph' : ''); c.className = 'ax-kf-clip'; x.className = 'ax-kc ax-kf-ctx' + (el.classList.contains('ax-kc-w') ? ' ax-kc-w' : '');
          x.append(src.cloneNode(true)); c.append(x); w.append(c); lay.append(w);
          const nw = x.offsetWidth, nh = x.offsetHeight; if (!nw || !nh){ w.remove(); return; }
          // (13 Nov) pieces marked data-kf-crop keep their collage crop when focused (no outer background); the rest open to their full size
          const s0 = sr.width / nw, cap = el.classList.contains('ax-kc-w') ? 2.4 : 1.35, kc = el.hasAttribute('data-kf-crop');
          const cL = kc ? Math.max(0, (vr.left - sr.left) / s0) : 0, cT = kc ? Math.max(0, (vr.top - sr.top) / s0) : 0, cR = kc ? Math.max(0, (sr.right - vr.right) / s0) : 0, cB = kc ? Math.max(0, (sr.bottom - vr.bottom) / s0) : 0;
          const vw = nw - cL - cR, vh = nh - cT - cB, s1 = Math.min(br.width * 0.94 / vw, br.height * 0.94 / vh, cap);
          const kr = parseFloat(getComputedStyle(el.closest('.ax-k-shotc')).getPropertyValue('--axkr')) || 8, ksc = sr.width / src.offsetWidth;   // collage corner radius in snippet px
          const f = v => Math.max(0, v / s0).toFixed(2) + 'px';
          clip0 = el.classList.contains('ax-kc-ph') ? 'inset(0px round 0px)' : `inset(${f(vr.top - sr.top)} ${f(sr.right - vr.right)} ${f(sr.bottom - vr.bottom)} ${f(vr.left - sr.left)} round ${(kr * ksc / s0 / ((parseFloat(getComputedStyle(el).getPropertyValue('--s')) || 1))).toFixed(2)}px)`;
          start = `translate(${(sr.left - br.left).toFixed(2)}px, ${(sr.top - br.top).toFixed(2)}px) scale(${s0.toFixed(5)})`;
          w._start = start; w._clip0 = clip0; c.style.clipPath = clip0;
          /* (1 Dec, QA 22, Krispin: twitch on hover, shadow twitch on landing) the shadow is one box-shadow on a plate behind the copy (stacked
             drop-shadow filters shadowed each other and drew darker than the collage's own); it matches the collage piece at rest and grows
             to the enlarged shadow. The copy is drawn once at its enlarged size (own layer, invisible for two frames) before it moves, so
             the browser has nothing to redraw when the motion stops */
          const ph = el.classList.contains('ax-kc-ph'), sc = s => (parseFloat(getComputedStyle(el).getPropertyValue('--s')) || 1), r0 = ph ? 0 : kr * ksc / s0 / sc();
          const i0 = [vr.top - sr.top, sr.right - vr.right, sr.bottom - vr.bottom, vr.left - sr.left].map(v => Math.max(0, v / s0));
          const sh = ph ? null : document.createElement('div'); if (sh){ sh.className = 'ax-kf-sh'; w.insertBefore(sh, c); }
          const shAt = (t, r, b2, l, rr) => { if (!sh) return; Object.assign(sh.style, { left:l.toFixed(2) + 'px', top:t.toFixed(2) + 'px', width:Math.max(0, nw - l - r).toFixed(2) + 'px', height:Math.max(0, nh - t - b2).toFixed(2) + 'px', borderRadius:rr.toFixed(2) + 'px' }); };
          w._shRest = () => shAt(i0[0], i0[1], i0[2], i0[3], r0); w._shAt = shAt;
          w.classList.toggle('ax-kf-ns', el.classList.contains('ax-kc-w'));   // (1 Dec) the worker cards have no shadow in the collage: their copy starts and ends without one
          /* (1 Dec, QA 22) pieces drawn over this one in the collage (the phone on 03): a copy of each sits on top at first and fades out as
             this piece comes forward; on release it fades back in, so the piece is under them again before the hand-over */
          /* (1 Dec, Krispin: the Client View ring shook on hover on/off) the cover is the collage itself, cloned in place with the pieces up to
             this one hidden, so what lies over this piece (the phone, the ring, line and tag) is drawn by the same layers at the same sub-pixel
             position as the real ones; the earlier per-piece copies were placed and rasterised separately and differed by half a pixel, so
             the ring jumped when they appeared and when they were removed */
          w._cov = []; { const kids = [...el.parentElement.children], ix = kids.indexOf(el);
            const over = kids.slice(ix + 1).some(sib => { const s2 = sib.classList.contains('ax-kc-p') && sib.firstElementChild, q = s2 && BR(s2); return q && q.width && q.left < vr.right && q.right > vr.left && q.top < vr.bottom && q.bottom > vr.top; });
            const shc = el.closest('.ax-k-shotc');
            if (over && shc){ const cw = document.createElement('div'), cl = shc.cloneNode(true); cw.className = 'ax-kf-cov ax-kf-covs is-in'; cl.setAttribute('aria-hidden', 'true');
              [...cl.firstElementChild.children].forEach((k, i) => { if (i <= ix) k.style.visibility = 'hidden'; });
              cw.append(cl); lay.append(cw); w._cov.push(cw);
              /* (1 Dec, Krispin: the shadows of the pieces shook on hover) the real collage stays visible underneath, so the cover is drawn
                 only where the copy is (clipped to the copy's visible area, frame by frame): nothing is ever drawn twice, so translucent parts
                 (shadows, the ring's fill and glow) never darken while it fades. Before the copy shows, that area is the piece itself */
              const clipTo = () => { if (!cw.isConnected) return; const L0 = BR(lay); let q = vr, rr = r0 * s0;
                if (!w.classList.contains('is-pre') && sh){ q = BR(sh); rr = (parseFloat(getComputedStyle(sh).borderTopLeftRadius) || 0) * (q.width / Math.max(1, sh.offsetWidth)); }
                cw.style.clipPath = `inset(${(q.top - L0.top).toFixed(2)}px ${(L0.right - q.right).toFixed(2)}px ${(L0.bottom - q.bottom).toFixed(2)}px ${(q.left - L0.left).toFixed(2)}px round ${rr.toFixed(2)}px)`; };
              cw._clipTo = clipTo;   /* (15 Dec, Octo, AS-218) clipped from the tween's frame, no longer from its own loop a frame behind */
              const tick = () => { if (!cw.isConnected) return; if (!w._tw) clipTo(); requestAnimationFrame(tick); }; clipTo(); tick(); } }
          const endN = (() => { const W = vw * s1, H = vh * s1, cl = (v, a, b) => Math.min(Math.max(v, a), b);   // (13 Nov) grows in place: the visible part centred on where it sits, kept inside the screenshot area
            const tx = cl((vr.left + vr.right) / 2 - br.left - W / 2, 0, br.width - W) - cL * s1, ty = cl((vr.top + vr.bottom) / 2 - br.top - H / 2, 0, br.height - H) - cT * s1;
            return [tx, ty, s1]; })(), endT = `translate(${endN[0].toFixed(2)}px, ${endN[1].toFixed(2)}px) scale(${s1.toFixed(5)})`;
          /* (15 Dec, Octo, AS-218: corners flicker while a piece grows or returns) the copy's transform ran as a CSS transition on the
             compositor, its clip and the shadow plate's box (left, top, width, height, radius) as transitions on the main thread, and the
             cover's clip was read from the plate one frame later: three clocks, a frame apart, so at the rounded corners a sliver of
             shadow plate or cover showed past the copy's edge. One JS tween now writes transform, clip and plate in the same frame */
          const startN = [sr.left - br.left, sr.top - br.top, s0], clipN0 = ph ? [0, 0, 0, 0, 0] : [i0[0], i0[1], i0[2], i0[3], r0], clipN1 = ph ? [0, 0, 0, 0, 0] : [cT, cR, cB, cL, 10 / s1];
          w._kf = { startN, endN, clipN0, clipN1, sh, ph, c, shAt: w._shAt };
          const endC = ph ? 'inset(0px round 0px)' : `inset(${cT.toFixed(2)}px ${cR.toFixed(2)}px ${cB.toFixed(2)}px ${cL.toFixed(2)}px round ${(10 / s1).toFixed(2)}px)`;
          w.classList.add('is-pre'); w.style.transform = endT; w._shRest();
          kfOn = el; wrapF = w; clipF = c;
          requestAnimationFrame(() => requestAnimationFrame(() => { if (kfOn !== el || wrapF !== w) return;
            w.style.transform = start; void w.offsetWidth; w.classList.remove('is-pre'); void w.offsetWidth;
            w._cov.forEach(v => v.classList.remove('is-in'));
            el.classList.add('is-f'); w.classList.add('is-on', 'is-big'); kfTween(w, 0, 1, 450); void endC; void endT;
            shotBox.classList.add('is-kf'); })); };
        /* (15 Dec, Octo, AS-218) the focus travel: one rAF loop, cubic-bezier(.45,0,.2,1) as the transitions had, from k0 to k1 of the way
           (0 = in the collage, 1 = enlarged). The shadow itself (box-shadow) still blends through its CSS transition */
        const kfBez = (() => { const ax = .45, ay = 0, bx = .2, by = 1, X = t => 3 * ax * t * (1 - t) * (1 - t) + 3 * bx * t * t * (1 - t) + t * t * t, Y = t => 3 * ay * t * (1 - t) * (1 - t) + 3 * by * t * t * (1 - t) + t * t * t;
          return x => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++){ t = (lo + hi) / 2; if (X(t) < x) lo = t; else hi = t; } return Y(t); }; })();
        const kfTween = (w, k0, k1, ms) => { const K = w._kf; if (!K) return; if (w._tw) cancelAnimationFrame(w._tw); const t0 = performance.now(), mix = (a, b, k) => a + (b - a) * k;
          w.style.transition = 'none'; K.c.style.transition = 'none'; if (K.sh) K.sh.style.transition = 'box-shadow ' + (k1 > k0 ? '.45s' : '.35s') + ' cubic-bezier(.45,0,.2,1)';
          const at = k => { const T = K.startN.map((v, i) => mix(v, K.endN[i], k)), C0 = K.clipN0.map((v, i) => mix(v, K.clipN1[i], k));
            w.style.transform = `translate(${T[0].toFixed(2)}px, ${T[1].toFixed(2)}px) scale(${T[2].toFixed(5)})`;
            K.c.style.clipPath = K.ph ? 'inset(0px round 0px)' : `inset(${C0[0].toFixed(2)}px ${C0[1].toFixed(2)}px ${C0[2].toFixed(2)}px ${C0[3].toFixed(2)}px round ${C0[4].toFixed(2)}px)`;
            if (K.sh) K.shAt(C0[0], C0[1], C0[2], C0[3], C0[4]); };
          const f = now => { const p = Math.min(1, (now - t0) / ms), k = mix(k0, k1, kfBez(p)); at(k); w._k = k; (w._cov || []).forEach(v => v._clipTo && v._clipTo());
            if (p < 1) w._tw = requestAnimationFrame(f); else { w._tw = 0; if (w._twEnd) w._twEnd(); } };
          w._tw = requestAnimationFrame(f); };
        // hover intent: a piece opens once the pointer rests on it for a moment, so passing over a piece on the way to another
        // does not open it; off every piece (and off the focused one) it closes at once
        const inR = (r, e) => r && PX(e.clientX) >= r.left && PX(e.clientX) <= r.right && PX(e.clientY) >= r.top && PX(e.clientY) <= r.bottom;
        let pend = null, pendT = 0; const cancel = () => { clearTimeout(pendT); pend = null; };
        document.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return;
          if (kfOn && wrapF && inR(BR(wrapF), e)){ cancel(); return; }   // over the focused snippet: stay
          const hit = shotBox.contains(e.target) || e.target === shotBox || kfOn ? document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest && n.closest('.ax-kc-f')).find(n => n && n.closest('.ax-k-shotc.is-active')) : null;
          if (hit && hit === kfOn){ cancel(); return; }
          if (!hit){ cancel(); if (kfOn) kfClose(); return; }
          if (pend !== hit){ cancel(); pend = hit; pendT = setTimeout(() => { if (pend === hit){ pend = null; kfOpen(hit); } }, 160); } }, { passive:true });
        document.addEventListener('pointerleave', () => kfClose && kfClose()); }
    }
    if (kfOn && !kfOn.closest('.ax-k-shotc.is-active')) kfClose(true);
    if (kMobCol && kMobColM !== !!mobile){ kMobColM = !!mobile; kMobCol(); }
    if (shots.length && shotBox){ const ac = cards.find(c => c.classList.contains('is-active')), n = ac ? +ac.getAttribute('data-ax-k') : -1;
      if (mobile && frame){ const h = ac ? ac.offsetHeight : 0, v2 = h ? (16 + h + 16) + 'px' : '';   /* (19 Nov) mobile card: the collage starts 16 px under the active card's text */
        // (19 Nov) on a change of capability the space keeps its old size until the outgoing collage has gone (0.3 s wait + 0.7 s fade),
        // so the outgoing screenshots do not jump when the new text is taller or shorter; the incoming collage arrives in the new space
        if (ac !== kctAc){ if (kctAc && ac){ kctHold = performance.now() + (C.kMobKctHold ?? 300); } kctAc = ac; }
        if (kctHold && performance.now() < kctHold + 1500 && shots.some(x => !x.classList.contains('is-active') && +getComputedStyle(x).opacity > 0.004)) kctHold = Math.max(kctHold, 1);   /* wait until the outgoing collage is fully gone (at most 1.5 s more) */
        else if (kctHold && performance.now() >= kctHold) kctHold = 0;
        if (h && !kctHold && frame.style.getPropertyValue('--kct') !== v2) frame.style.setProperty('--kct', v2); }
      if (mobile && frame) kScrollTick(frame, shotBox, shots, ac, n);
      else if (kScr.on && frame) kScrollOff(frame, shotBox, ac);
      // (4 Dec, Krispin) desktop: bullets stay on one line; the screenshots start kShotGap px after the widest text of cards 02 to 06
      // (one value for all five, so the collage does not move between capabilities), never before 43% of the card
      if (!mobile && frame && (C.kOneLine ?? 1)){ const key = innerWidth + 'x' + innerHeight + document.fonts.status; if (key !== kShotKey){ kShotKey = key; const fr = BR(frame); let tr = 0;
        cards.forEach(c => { if (+c.getAttribute('data-ax-k') > 0) tr = Math.max(tr, foundTextR(c)); });
        if (tr > 0) frame.style.setProperty('--kshotL', Math.max(fr.width * 0.43, tr - fr.left + (C.kShotGap ?? 40)).toFixed(1) + 'px'); } }
      const bw = shotBox.clientWidth, bh = shotBox.clientHeight;
      // (13 Nov) swap: moving straight from one capability to the next, the old collage leaves fully before the new one arrives
      if (n !== shotLast){ if (n >= 0 && shotLast >= 0){ shotBox.classList.add('is-swap'); clearTimeout(shotSwapT); shotSwapT = setTimeout(() => shotBox.classList.remove('is-swap'), 3000); } shotLast = n; }
      shots.forEach(sh => { const on = +sh.getAttribute('data-ax-k-shot') === n; if (sh.classList.contains('is-active') !== on) sh.classList.toggle('is-active', on);
        if (!on && !sh.style.transform) return; const el2 = sh.firstElementChild;
        /* (30 Nov, mobile audit) no room for the collage under the copy (Foundation: its copy fills the card): it stays hidden instead of showing at full size under the step bar */
        { const noRoom = on && (!bw || bh < (C.kShotMinH ?? 60)); if (sh.classList.contains('is-noroom') !== noRoom) sh.classList.toggle('is-noroom', noRoom); }
        if (!on) return;   /* (2 Dec, Krispin: Foundation's diagram slid left when stepping 01 to 02) a collage that is leaving keeps the place it was fitted to; refitting it as it left put the diagram through the plain collage fit */
        if (!el2 || !bw || !bh) return; const w = el2.offsetWidth, h = el2.offsetHeight; if (!w || !h) return;
        const bl = +el2.getAttribute('data-kbleed') || 0, xR = (() => { const xb = frame && frame.querySelector('.ax-k-close'), v = xb ? parseFloat(getComputedStyle(xb).right) : NaN; return isFinite(v) && !mobile ? v : 16; })(), padR = Math.max(0, (parseFloat(getComputedStyle(frame || shotBox).getPropertyValue('--dpad')) || 80) - xR);   /* (1 Dec, Krispin) the Client View tag ends on the X button's right edge */   // (13 Nov) a tag may bleed past the collage's right edge into the card's right inset
        // (24 Nov) Foundation diagram: split-card media column. Body band from the card's top inset (or the title, if higher)
        // to 16 px above Learn more (Internal Tools' bottom edge); right edge on the card's right inset (the line Learn more sits on);
        // scaled to fit, right-aligned, centred vertically in the band (so it centres against the copy)
        let k, t; const tt = on && n === 0 && frame && ac && !mobile ? ac.querySelector('h3') : null;   /* (30 Nov, mobile audit) mobile: the diagram fits the shot area under the copy, as the other collages do (the split column ran it under the step bar) */   // (25 Nov) Learn more moved under the copy: the diagram now runs down to the card's bottom inset
        if (tt && sh.offsetParent){ foundFitCopy(ac, frame, C.kFoundColMax ?? 0.55);   // (27 Nov) body copy at 100%: the copy column widens only as far as the copy needs to fit
          const fr = BR(frame), pr = BR(sh.offsetParent), dp = parseFloat(getComputedStyle(frame).getPropertyValue('--dpad')) || 80,
            dB = parseFloat(getComputedStyle(frame).getPropertyValue('--dpadB')) || dp,
            T = Math.min(BR(tt).top, fr.top + dp), B = fr.bottom - dB, R = fr.right - dp, L = Math.max(pr.left, (C.kFoundTextR ?? 1) ? foundTextR(ac) : BR(ac).right) + (C.kFoundGapAdd ?? 24) / (1 - (C.kFoundGapCut ?? 0.125)),   // (25 Nov) +24 px between the copy and the diagram (net of the 12.5% cut)
            hb = h;   // (24 Nov) fit height: down to the bottom row's boxes; the caption below them runs beside Learn more
          k = Math.min((R - L) / w, (B - T) / hb);
          const gx = (C.kFoundGapCut ?? 0.125) * Math.max(0, R - w * k - ((C.kFoundTextR ?? 1) ? foundTextR(ac) : BR(ac).right)),   // (24 Nov) text-to-diagram gap cut by 12.5%: the diagram moves left, off the X
          // (4 Dec, Krispin) kFoundCentre: the diagram is centred in the free space between the text and the card's right inset
            dx = ((C.kFoundCentre ?? 1) ? (L + R) / 2 : R - gx - w * k / 2) - (pr.left + pr.width / 2), dy = (T + B) / 2 - hb * k / 2 + h * k / 2 - (pr.top + pr.height / 2);
          t = `translate(-50%, -50%) translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${k.toFixed(4)})`; foundText(sh, k, C.kFoundLabelPx ?? 13); }
        else { k = Math.min(bw / w, bh / h, bl ? (bw / 2 + padR) / (w / 2 + bl) : Infinity); t = `translate(-50%, -50%) scale(${k.toFixed(4)})`; }
        if (sh.style.transform !== t){ sh.style.transform = t; sh.style.width = w + 'px'; sh.style.height = h + 'px'; sh.style.borderRadius = ((C.kShotR ?? 8) / k).toFixed(1) + 'px'; sh.style.setProperty('--axkr', sh.style.borderRadius); } }); }
    // (11 Nov) the K card (J style): open while a capability's copy shows; takes the J card's frame (position, size, radius, shadow,
    // inset), so both cards match on every screen; the counter shows the capability's number
    if (!frame){ frame = document.querySelector('[data-ax=k-frame]');
      if (frame){ const q = a => frame.querySelector(`[data-ax=${a}]`); fNow = q('k-step'); fPrev = q('k-prev'); fNext = q('k-next');
        const close = () => { if (active < 0) return; active = -1; if (api.onPick) api.onPick(0); };
        const cb = q('k-close'); if (cb) cb.addEventListener('click', e => { e.stopPropagation(); close(); });
        if (fPrev) fPrev.addEventListener('click', e => { e.stopPropagation(); if (api.onStep) api.onStep(-1); });
        if (fNext) fNext.addEventListener('click', e => { e.stopPropagation(); if (api.onStep) api.onStep(1); });
        addEventListener('keydown', e => { if (e.key === 'Escape' && frame.classList.contains('is-open')) close(); }); } }
    // (11 Nov) section title: in once the building stands, out while a card is open (the card covers it) and when K goes
    if (!tEl) tEl = document.querySelector('[data-ax=k-title]');   // (title, and the Skip button below)
    if (tEl){ const ca = C.kCardAt ?? 0.3, opC = fI >= 0 ? sm(Math.min(1, Math.max(0, (fc.x - ca) / Math.max(0.05, 1 - ca)))) : 0, to = v * sm((bk - 0.85) / 0.15) * (1 - opC) * (1 - sm(hovGone)) * (1 - sm(lw(0, 0.02))) * (mAOn ? 1 - sm(Math.min(1, Math.max(0, mA.x / 0.6))) : 1);   /* (19 Nov) mobile A: the title clears with the first scroll */   // (17 Nov) K's title stays out once L starts   // (12 Nov) the whole title block makes way for a hover preview; it returns only after kHovHold s without one, so moving between triggers does not blink it
      const t = tEl.style; t.opacity = to.toFixed(3); t.visibility = to > 0.001 ? 'visible' : 'hidden';
      // (25 Nov) Skip: through the whole of K (overview and open capabilities), gone as the move into who we serve starts
      if (!skEl){ skEl = document.querySelector('[data-ax=k-skip]'); if (skEl) skEl.addEventListener('click', e2 => { e2.stopPropagation(); if (api.onSkip) api.onSkip(); }); }
      if (skEl){ const so = lLen() ? v * sm((bk - 0.85) / 0.15) * (1 - sm(lw(0, 0.02))) : 0, s2 = skEl.style; s2.opacity = so.toFixed(3); s2.visibility = so > 0.001 ? 'visible' : 'hidden'; s2.pointerEvents = so > 0.5 ? 'auto' : 'none';
        const nv = frame && frame.classList.contains('is-open') ? frame.querySelector('[data-ax=k-nav]') : null, nb = nv ? BR(nv).bottom : 0; s2.bottom = nb > 0 ? (innerHeight - nb).toFixed(1) + 'px' : ''; }
      if (mAOn){ t.left = GXP(W2) + 'px'; t.right = GXP(W2) + 'px'; t.width = 'auto'; t.textAlign = 'left'; t.top = (C.heroHdrPx + (C.kMobTitleGap ?? 24)) + 'px'; }   /* (19 Nov) mobile A: full width, set left, under the header */
      else { t.left = ''; t.width = ''; t.textAlign = ''; t.right = GXP(W2) + 'px'; t.top = (mobile ? C.heroHdrPx + 40 : 180 * Math.min(W2 / 1440, innerHeight / 900)) + 'px'; } }   /* (3 Dec) Figma: title top 180 */   // 40 px under the header band (vertical centring tried 11 Nov, reverted)
    // (11 Nov) the card's opacity follows the camera's zoom (from kCardAt of the move to its end), so it fades in and out with the
    // move itself instead of on a timer
    if (frame){ const ca = C.kCardAt ?? 0.3, op = fI >= 0 ? sm(Math.min(1, Math.max(0, (fc.x - ca) / Math.max(0.05, 1 - ca)))) : 0;
      frame.style.opacity = op.toFixed(3); frame.style.visibility = op > 0.001 ? 'visible' : 'hidden'; frame.style.pointerEvents = op > 0.5 && active >= 0 ? 'auto' : 'none';
      const open = cards.some(c => c.classList.contains('is-active'));
      if (frame.classList.contains('is-open') !== open){ frame.classList.toggle('is-open', open); frame.setAttribute('aria-hidden', open ? 'false' : 'true'); }
      if (open || frame.style.width === ''){ const d = el.diff && el.diff.style, f = frame.style;
        if (d){ f.left = d.left; f.top = d.top; f.width = d.width; f.height = d.height; f.borderRadius = d.borderRadius; f.boxShadow = d.boxShadow; f.setProperty('--dpad', d.getPropertyValue('--dpad')); f.setProperty('--dpadB', d.getPropertyValue('--dpadB')); f.setProperty('--cs', d.getPropertyValue('--cs')); } }
      if (open && active >= 0){ const n = K_TOP[active] + 1, t = String(n).padStart(2, '0'); if (fNow && fNow.textContent !== t) fNow.textContent = t; if (fPrev) fPrev.disabled = n <= 1; } }
    // connector: draws out from the marker to the card's left edge as the card appears (kLinkT seconds), and back as it goes
    const lOn = !!(linkCard && linkCard.classList.contains('is-active')); linkK = Math.max(0, Math.min(1, linkK + (lOn ? 1 : -1.6) * dt / Math.max(0.05, C.kLinkT ?? 0.35)));
    if (!lOn && linkK <= 0) linkCard = null;
    kMat.uniforms.uKFillPx.value = C.kFillPx ?? 0.6; kMat.uniforms.uKFillB.value = C.kFillB ?? 0.7; kMat.uniforms.uKFillStag.value = C.kFillStag ?? 0.6;
    kMat.uniforms.uKEdgePx.value = C.kEdgePx ?? 0.7; kMat.uniforms.uKLandPx.value = C.kLandPx ?? 0.55; kMat.uniforms.uKLandB.value = C.kLandB ?? 0.55; kMat.uniforms.uKEdgeB.value = C.kEdgeB ?? 1.3;
    // camera: three-quarter view of the tower, eased towards the pointer
        const ke = Math.min(1, dt * (C.kPtrEase ?? 3)) * (1 - sm(ptHold)) * (kfOn ? 0 : 1);   // (13 Nov) the tilt holds still while a snippet is in focus
        pt.x += ((cur.on > 0.01 ? cur.x : 0) - pt.x) * ke; pt.y += ((cur.on > 0.01 ? cur.y : 0) - pt.y) * ke;   // (12 Nov) the pointer tilt holds still only while the cursor is over the tower (onB, which covers the triggers); off the tower it follows at once
    // pose: overview (three-quarter view of the tower) blended with the focus pose (square on to the surface, close in)
    const S = (C.kSize ?? 1) * 0.8, e = Math.min(1, Math.max(0, fc.x)), F = fI >= 0 ? faces[fI] : null, R = Math.PI / 180, tn = Math.tan(camera.fov * Math.PI / 360);
    /* (1 Dec, QA 25: K to L hesitated) during L the camera pose stays on capability 06 (ep 1); only the card, fill and furniture release with
       the scroll (e). Before, K's camera flew towards the overview while L's path blended in from close to the floor: out, back, then up */
    const ep = lLeave ? 1 : e, pk = 1 - 0.6 * ep;
    const ly = (C.kLookY ?? 3.0) * S, dO = (C.kDist ?? 17) * S;
    let yaw = (C.kYaw ?? 32) * R, pit = (C.kPitch ?? 6) * R, dist = dO, aim = C.kAimX ?? 0; _lk.set(0, ly, 0);
    { const ma = typeof kMA === 'function' && kMA(); spring(mA, ma && kStep.idx >= 1 ? 1 : 0, C.kMobAT ?? 0.9, dt); mAOn = ma;   /* (19 Nov) mobile A: arrival (title, smaller building) to the building view */
      if (ma){ const a = Math.min(1, Math.max(0, mA.x)), mx = (u, w) => u + (w - u) * a; yaw = (C.kMobYaw ?? 30) * R; pit = (C.kMobPit ?? 4) * R; dist = mx(C.kMobDist1 ?? 62, C.kMobDist2 ?? 44) * S; aim = 0; _lk.set(0, mx(C.kMobY1 ?? 18, C.kMobY2 ?? 10.6) * S, 0); } }
    if (F && ep > 0){
      const fill = Math.max(0.1, C.kFocusFill ?? 0.5), dF = F.floor ? F.dz + F.w / (2 * tn * Math.max(camera.aspect, 0.9) * Math.max(0.1, C.kFloorFocusFill ?? 0.7))   // floors: the front wall takes kFloorFocusFill of the screen width
        : Math.max(F.h / (2 * tn * fill), F.w / (2 * tn * camera.aspect * fill * 0.7));
      { const k = 1 - Math.exp(-dt * 4.5); if (cfD == null) cfD = dF; cfD += (dF - cfD) * (ep < 0.999 ? 1 : k); }   /* (19 Nov) the focus distance glides with the focus point, so a change of distance between two stops (Foundation to the first floor) is not a jump */
      yaw += (F.yaw - yaw) * ep; pit += ((F.pit ?? (C.kFocusPitch ?? 2) * R) - pit) * ep; dist += (cfD - dist) * ep; aim += ((F.floor ? (C.kFloorAimX ?? -0.06) : (C.kFocusAimX ?? -0.18)) - aim) * ep; if (!cf) cf = F.c.clone(); { const k = 1 - Math.exp(-dt * 4.5); cf.lerp(F.c, ep < 0.999 ? 1 : k); } _lk.lerp(cf, ep);   // (11 Nov) the focus point glides from floor to floor
    }
    if (DEV && window.__axKCam){ const o = window.__axKCam; yaw = o.yaw * R; pit = o.pit * R; dist = o.dist * S; aim = 0; _lk.set((o.x || 0) * S, o.y * S, (o.z || 0) * S); }   /* (19 Nov) dev only: a test camera for screenshots */
    yaw += pt.x * (C.kPtrYaw ?? 6) * R * pk; pit += pt.y * (C.kPtrPitch ?? 3) * R * pk;
    const kc = sm(bk);   // the camera moves from the J framing to the K framing with the build
    // horizontal placement on screen (kAimX overview, kFocusAimX focused; share of the screen width; negative = left): the camera pans
    // sideways, so the wordmark (drawn on the camera) stays in place
    const pan = -aim * 2 * tn * dist * camera.aspect, cy = Math.cos(yaw), sy = Math.sin(yaw);
    _lk.x += cy * pan; _lk.z -= sy * pan;
    // from the J framing: position and aim both travel (the aim from the point the J camera looks at), so the view never jumps
    camera.getWorldDirection(_hl); _hl.multiplyScalar(camera.position.distanceTo(U.uSphC.value)).add(camera.position);
    _m.set(_lk.x + sy * Math.cos(pit) * dist, _lk.y + Math.sin(pit) * dist, _lk.z + cy * Math.cos(pit) * dist);
    let lB = 0; if (lIsOn) lB = lCam(_m, _lk, lp, lw, S, dt);
    camera.position.lerp(_m, kc); camera.up.set(0, 1, 0);
    _lk.lerpVectors(_hl, _lk, kc); camera.lookAt(_lk);
    { camera.updateMatrixWorld(); const r0 = BR(el.canvas), Hp = r0.height || innerHeight; _hc.set(0, 0, 0).project(camera); const y0 = _hc.y; _hc.set(0, G.N * G.H * S, 0).project(camera);
      const hPx = Math.abs(_hc.y - y0) * Hp / 2, rf = Math.max(1, C.kBldRefPx ?? 500), k = Math.min(1, Math.max(C.kBldBMin ?? 0.4, Math.pow(hPx / rf, C.kBldBPow ?? 1.3)));   /* (19 Nov) shaft height on screen against the desktop overview's */
      kMat.uniforms.uKBldB.value = k; if (DEV) window.__axKBld = [Math.round(hPx), +k.toFixed(3)]; }
    if (DEV && window.__axRec) window.__axRec.push([+camera.position.x.toFixed(3), +camera.position.y.toFixed(3), +camera.position.z.toFixed(3)]);   /* (19 Nov) dev only: camera path recorder for tests */
    // (17 Nov) the wider room lens: the wordmark is a plane on the camera, placed (this frame) for the base lens, so it is scaled
    // and moved out by the same ratio, which keeps it in the header at its size
    if (lB > 0){ const f0 = Math.tan(camera.fov * Math.PI / 360); camera.fov += ((C.lFov ?? 46) - camera.fov) * lB; camera.updateProjectionMatrix();
      const fr = Math.tan(camera.fov * Math.PI / 360) / f0; for (const wm of [wmCol, wmDepth]){ wm.position.x *= fr; wm.position.y *= fr; wm.scale.x *= fr; wm.scale.y *= fr; } }
    camera.updateMatrixWorld();
    lFrame(v, lp, lw, lB, S, dt);
    // markers follow their faces on screen
    wrap.style.visibility = bk > 0.85 && lp < 0.1 ? 'visible' : 'hidden'; wrap.style.opacity = sm((bk - 0.85) / 0.15) * (1 - sm(lp / 0.1));
    const r = BR(el.canvas);
    marks.forEach((m, i) => { _m.copy(m).project(camera); const b = btns[i].style, mv = mAOn ? sm(Math.min(1, Math.max(0, (mA.x - 0.4) / 0.6))) : 1; b.opacity = (1 - e) * mv; b.pointerEvents = e > 0.5 || mv < 0.5 ? 'none' : '';   /* (19 Nov) mobile A: no triggers on arrival */   // (11 Nov) markers hide while zoomed in (the card's counter takes over)
      let sx = (_m.x * 0.5 + 0.5) * r.width; if (faces[i] && faces[i].pod && (C.kPodMarkAlign ?? 1)){ let ax2 = 0, an = 0; marks.forEach((m2, j) => { if (j !== i && !(faces[j] && faces[j].pod)){ _hc.copy(m2).project(camera); ax2 += (_hc.x * 0.5 + 0.5) * r.width; an++; } }); if (an) sx = ax2 / an; }   /* (19 Nov) the Foundation trigger takes the floor triggers' x on screen at every width (Krispin: aligned with the column) */
      b.transform = `translate(${sx.toFixed(1)}px, ${((0.5 - _m.y * 0.5) * r.height).toFixed(1)}px) translate(-50%, -50%)`;
      if (i === fI && link){ const mx = (_m.x * 0.5 + 0.5) * r.width, my = (0.5 - _m.y * 0.5) * r.height;
        if (false && linkCard && linkK > 0){   // (11 Nov) connector line off (J-style card) const cr = BR(linkCard), ex = cr.left - r.left, ey = cr.top - r.top + cr.height / 2;
          const dx = ex - mx, dy = ey - my, d = Math.hypot(dx, dy) || 1, rr = 20 / d, k = sm(linkK);   // starts at the ring's edge (20 px)
          const sx2 = mx + dx * rr, sy2 = my + dy * rr; link.setAttribute('x1', sx2.toFixed(1)); link.setAttribute('y1', sy2.toFixed(1));
          link.setAttribute('x2', (sx2 + (ex - sx2) * k).toFixed(1)); link.setAttribute('y2', (sy2 + (ey - sy2) * k).toFixed(1)); link.style.opacity = 1; }
        else link.style.opacity = 0; } });
    if (fI < 0 && link) link.style.opacity = 0;
    // (12 Nov) cursor over the trigger face: its outline on screen, measured with this frame's camera like the markers, plus the
    // trigger under the cursor. kPtrBldPad: extra margin in px (0)
    /* (2 Dec, Krispin: the room's camera froze while the cursor moved) only in K, with the tower in view: in L the camera is inside the
       tower, the trigger face projects from behind it and covered most of the screen, so the hold stopped the pointer tilt */
    onB = false; if ((C.kPtrBldHold ?? 1) && cur.on > 0.01 && !lIsOn){ const cx2 = (cur.tx + 1) / 2 * innerWidth, cy2 = (1 - cur.ty) / 2 * innerHeight, pd = C.kPtrBldPad ?? 0;
      const hull = P => { P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
        for (const q of P){ while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
        for (let i = P.length - 1; i >= 0; i--){ const q = P[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
        return lo.slice(0, -1).concat(up.slice(0, -1)); };
      const inside = (H, x, y) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i < H.length; i++){ const a = H[i], b = H[(i + 1) % H.length], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey) || 1, d = (ex * (y - a[1]) - ey * (x - a[0])) / L; lo = Math.min(lo, d); hi = Math.max(hi, d); }
        return hi <= pd || lo >= -pd; };   // inside a convex outline: on the same side of every edge (pd: margin in px)
      const boxH = (y0, y1, hw, hd) => { const P = []; for (const yy of [y0, y1]) for (const sx of [-1, 1]) for (const sz of [-1, 1]){ _hc.set(sx * hw * S, yy * S, sz * hd * S).project(camera); P.push([r.left + (_hc.x * 0.5 + 0.5) * r.width, r.top + (0.5 - _hc.y * 0.5) * r.height]); } return hull(P); };
      // (12 Nov) only the face that carries the triggers (face B, +x; face A, +z, when kFaceB is off), shaft height, no crown
      const fq = []; for (const yy of [0, G.N * G.H]) for (const t of [-1, 1]){ if (FB) _hc.set(G.W / 2 * S, yy * S, t * G.D / 2 * S); else _hc.set(t * G.W / 2 * S, yy * S, G.D / 2 * S); _hc.project(camera); fq.push([r.left + (_hc.x * 0.5 + 0.5) * r.width, r.top + (0.5 - _hc.y * 0.5) * r.height]); }
      onB = hovI >= 0 || inside(hull(fq), cx2, cy2); if (DEV) window.__axKB = [Math.round(cx2), Math.round(cy2), onB]; }
    // the hold eases in and out (kPtrHoldT seconds), so the view settles instead of stopping dead
    ptHold = Math.max(0, Math.min(1, ptHold + (onB ? 1 : -1) * dt / Math.max(0.02, C.kPtrHoldT ?? 0.25)));
    // (12 Nov) hover previews: each eases in and out over kHovT; the line draws first, the text follows
    { const on = (C.kHovOn ?? 1) && hovFine && bk > 0.85 && e < 0.05 && lp < 0.01, T = Math.max(0.05, C.kHovT ?? 0.3), rg = C.kHovRing ?? 0.55, dg = C.kHovDiag ?? 40, fl = C.kHovFlat ?? 80, gp = C.kHovGap ?? 12, first = (C.kHovFirst ?? 0) ? 1 : -1;
      hovMax = 0; const cnr = [[1, 1], [1, -1], [-1, 1], [-1, -1]], labOn = !!(C.kLabOn ?? 1);   /* (19 Nov) labels on every width; mobile shows them with the triggers (after the first swipe) */
      hovs.forEach((hv, i) => { hv.k = Math.max(0, Math.min(1, hv.k + (on && i === hovI ? 1 : -1) * dt / T)); hovMax = Math.max(hovMax, sm(hv.k));
        const b = btns[i]; b.style.setProperty('--hk', sm(hv.k).toFixed(3)); b.style.setProperty('--hkr', rg);
        if (labOn){ hv.el.style.visibility = 'hidden'; return; }   /* (19 Nov) persistent labels replace the hover preview; the ring still grows */
        const st = hv.el.style; if (hv.k <= 0.001){ if (st.visibility !== 'hidden') st.visibility = 'hidden'; return; } st.visibility = 'visible'; st.transform = b.style.transform.replace(' translate(-50%, -50%)', '');
        const sd = (i % 2 === 0) ? first : -first, r0 = 20 * (1 + rg), c45 = Math.SQRT1_2, ax = sd * r0 * c45, ay = -r0 * c45, ex = sd * (r0 + dg) * c45, ey = -(r0 + dg) * c45;
        // the text keeps the same distance from the building on both sides: the right-hand distance (trigger to text, less the
        // building's right edge) is measured at this trigger's height, and the left-hand flat line runs on until the text sits that
        // far from the building's left edge (the line is never shorter than kHovFlat)
        const mx = parseFloat(b.style.transform.slice(10)) || 0; let xl = Infinity, xr = -Infinity;
        for (const [cx, cz] of cnr){ _hc.set(cx * G.W / 2 * S, marks[i].y, cz * G.D / 2 * S).project(camera); const x = (_hc.x * 0.5 + 0.5) * r.width; xl = Math.min(xl, x); xr = Math.max(xr, x); }
        const sp = (mx + Math.SQRT1_2 * (r0 + dg) + fl + gp) - xr, fx = sd > 0 ? ex + fl : Math.min(ex - fl, xl - sp + gp - mx), g = [sd, rg, dg, fx.toFixed(0), gp].join();
        if (hv.geo !== g){ hv.geo = g; hv.path.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${fx.toFixed(1)} ${ey.toFixed(1)}`); hv.len = dg + Math.abs(fx - ex); hv.path.style.strokeDasharray = hv.len;
          hv.el.classList.toggle('is-l', sd < 0); { const mg = GXP(r.width), tx = mx + fx + sd * gp; hv.txt.style.maxWidth = Math.max(160, Math.min(380, sd < 0 ? tx - mg : r.width - mg - tx)).toFixed(0) + 'px'; }   // stays inside the page margins (logo and menu edges)
          hv.txt.style.transform = `translate(${(fx + sd * gp).toFixed(1)}px, ${ey.toFixed(1)}px) translate(${sd < 0 ? '-100%' : '0'}, -50%)`; }
        const lk = sm(Math.min(1, hv.k / 0.6)), tk = sm(Math.max(0, (hv.k - 0.45) / 0.55)); hv.path.style.strokeDashoffset = (hv.len * (1 - lk)).toFixed(1); hv.txt.style.opacity = tk.toFixed(3); });
      // title block: out with the hover, back in only after kHovHold s with no hover, then over kHovT
      if (labOn) hovMax = 0;   /* the title block stays while the labels are on */
      // (19 Nov) label size: one line each, the type scaled down (--labk) until the longest label fits between the page margin and its
      // trigger; worked out again when the width or the triggers' place on screen changes. Desktop keeps 1 where there is room
      if (labOn && labs.length){ const xs = btns.map(b => { const m = /translate\(([-\d.]+)px/.exec(b.style.transform); return m ? Math.round(+m[1] / 8) : 0; }), lk = [W2, H2, mAOn ? Math.round(mA.x * 4) : 0, marks.length].join('|');   /* (19 Nov) sized once per width or view, at rest: the pointer turn no longer re-sizes the labels mid-move */
        if (lk !== labKey) labPend = true;
        if (labPend && xs.every(v => v !== 0) && Math.abs(pt.x) < 0.04 && Math.abs(pt.y) < 0.04 && (!mAOn || mA.x > 0.98 || mA.x < 0.02)){ labKey = lk; labPend = false; wrap.style.setProperty('--labk', '1'); wrap.classList.remove('is-2l'); labs.forEach(lb => { lb.el.style.maxWidth = ''; });
          const mg = GXP(W2), gx0 = C.kLabGap ?? 40, av = labs.map((lb, i) => xs[i] * 8 - gx0 - mg), w = labs.map(lb => lb.el.offsetWidth); let k = 1;
          labs.forEach((lb, i) => { if (w[i] > 0 && av[i] > 0) k = Math.min(k, av[i] / w[i]); });
          // one line where it fits at a readable size (kLabKMin of the caption size); otherwise two lines: each label as wide as its room,
          // the type scaled so the longest wraps to no more than two lines (half its one-line width, plus a margin for the break)
          const two = k < (C.kLabKMin ?? 0.75); if (two){ k = 1; labs.forEach((lb, i) => { if (w[i] > 0 && av[i] > 0) k = Math.min(k, av[i] / (w[i] * (C.kLab2Share ?? 0.6))); }); wrap.classList.add('is-2l'); labs.forEach((lb, i) => { lb.el.style.maxWidth = Math.max(60, av[i]).toFixed(0) + 'px'; }); }
          wrap.style.setProperty('--labk', Math.max(0.5, Math.min(1, k)).toFixed(3)); } }
      // (1 Dec, QA 21; Krispin's log) the labels flew into place while fading in (the top one 90 px, Foundation up from below the screen)
      // and crept a pixel or so as the camera settled. Now they stay hidden while the building still moves them on arrival; once they
      // move less than kLabStillPx px a frame for kLabStillS s, they fade in where they are over kLabInS s. Shown, they behave as before
      { if (!labOn){ labG.ok = false; labG.a = 0; labG.prev = null; labG.still = 0; }
        else { const ys = btns.map(b => { const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(b.style.transform); return m ? [+m[1], +m[2]] : [0, 0]; });
          let mvx = 0; if (labG.prev) ys.forEach((q, j) => { mvx = Math.max(mvx, Math.abs(q[0] - labG.prev[j][0]), Math.abs(q[1] - labG.prev[j][1])); }); else mvx = 1e9; labG.prev = ys;
          if (!labG.ok){ labG.still = mvx < (C.kLabStillPx ?? 0.5) * Math.max(1, dt * 60) ? labG.still + dt : 0; if (labG.still >= (C.kLabStillS ?? 0.12)) labG.ok = true; }
          labG.a = labG.ok ? Math.min(1, labG.a + dt / Math.max(0.05, C.kLabInS ?? 0.35)) : 0; } }
      labs.forEach((lb, i) => { const b = btns[i], st = lb.el.style; if (!labOn){ st.visibility = 'hidden'; return; }
        spring(lb.gy, on && hovI >= 0 && i !== hovI ? 1 : 0, C.kLabGreyT ?? 0.3, dt);
        const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(b.style.transform), mx = m ? +m[1] : 0, my = m ? +m[2] : 0, gx = (C.kLabGap ?? 40);   /* (19 Nov) the hovered ring (20 px × 1.55 = 31 px) plus 9 px clear of the card */
        st.visibility = e < 0.98 ? '' : 'hidden'; st.transform = `translate3d(${(mx - gx).toFixed(2)}px, ${my.toFixed(2)}px, 0) translate(-100%, -50%)`;   /* (1 Dec, K trembles) on its own layer (CSS) and moved by a GPU transform at fractional positions: the text is drawn once and slides with the card, instead of being redrawn and snapped to whole pixels at each sub-pixel step */
        { const mv = mAOn ? sm(Math.min(1, Math.max(0, (mA.x - 0.4) / 0.6))) : 1; st.opacity = ((1 - e) * mv * sm(labG.a)).toFixed(3); if (mv < 0.5 || labG.a < 0.5) st.pointerEvents = 'none'; if (mv < 0.01 && i === 0){ labG.ok = false; labG.a = 0; labG.still = 0; } } lb.t.style.opacity = (1 - (1 - (C.kLabGreyTo ?? 0.4)) * Math.min(1, Math.max(0, lb.gy.x))).toFixed(3);   /* grey out: the text dims, the card stays, so the building never shows through */ if (!(mAOn && mA.x < 0.7)) st.pointerEvents = e > 0.5 ? 'none' : 'auto'; });
      if (wrap) wrap.classList.toggle('is-dimf', !!(labOn && on && hovI >= 0 && K_TOP[hovI] !== 0));   // (3 Dec, Krispin) another label hovered: the Foundation pulse stops
      // (1 Dec, QA 21) log only: the labels' place and strength each frame (first and last label y, their opacity, the type scale)
      if (window.__axTRframe && labOn && labs.length){ const ly = b => { const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(b.style.transform); return m ? +m[2] : 0; }, L1 = labs.length - 1;
        window.__axTRframe('Klab', performance.now(), 0, [ly(btns[0]), ly(btns[L1]), +(labs[0].el.style.opacity || 0), +(labs[L1].el.style.opacity || 0), +(wrap.style.getPropertyValue('--labk') || 1), camera.position.x * 1000, camera.position.y * 1000, camera.position.z * 1000, camera.rotation.x * 1e5, camera.rotation.y * 1e5, camera.rotation.z * 1e5, pt.x * 1000, pt.y * 1000, labG.a]); }
      if (hovMax > 0.001){ hovHold = Math.max(0, C.kHovHold ?? 0.8); hovGone = Math.max(hovGone, hovMax); }
      else if (hovHold > 0) hovHold -= dt; else hovGone = Math.max(0, hovGone - dt / T); }
    return true;
  }
  // (17 Nov) L camera: the overview eases out a little (lZoomOut), then the camera rises around the tower to the top floor, level
  // with the room and lMidDist out from the façade, then moves straight in through the glass to the room view. Returns the share
  // of the move in (fov, glass)
  const _lc = new THREE.Vector3(), _lt = new THREE.Vector3(), _ld = new THREE.Vector3(); const _sA = new THREE.Vector3(), _sB = new THREE.Vector3(), _sC = new THREE.Vector3(), _sD = new THREE.Vector3();
  const eio = (x, pw) => x < 0.5 ? 0.5 * Math.pow(2 * x, pw) : 1 - 0.5 * Math.pow(2 * (1 - x), pw);
  function lPose(S, out, tgt){ const R = Math.PI / 180, ch = C.lCamH ?? 0.38, zp = [lZs[0].x, lZs[1].x], cz0 = C.lCamZ ?? 2.0, cx = zp[0] * lFw.x, cz = cz0 + (zp[1] - cz0) * lFw.x, L = (C.lCamZ ?? 2.0) - (C.lLookZ ?? -0.6);
    const ph2 = 1 - Math.min(1, Math.max(0, lFd.x)), a = lTn.x * R + pt.x * (C.lPtrYaw ?? 2.5) * R * ph2 + lDrag.x * R, dy = (C.lLookH ?? 0.12) - ch + lDy.x + pt.y * Math.tan((C.lPtrPitch ?? 1.5) * R) * L * ph2 + (mobile ? (C.lMobLookUp ?? 0.2) * (1 - Math.min(1, lFw.x / 0.3)) : 0);   /* (7 Dec, Krispin) mobile: the camera looks a little higher, so the room sits lower (room under the copy, less empty floor); gone at a stepped zone (its own framing) */   /* (17 Nov) the pointer tilt holds while a zone is open (as K holds it on a focused snippet), so the text stays centred */
    const sc = q => q.map(v2 => v2 * S), fpw = q => FB ? [q[2], q[1], -q[0]] : q;
    out.fromArray(sc(fpw([cx, lY0 + ch, cz]))); tgt.fromArray(sc(fpw([cx + L * Math.sin(a), lY0 + ch + dy, cz - L * Math.cos(a)]))); }
  // (17 Nov, v2; Krispin: no rotation) the path starts from K's last capability view (square on to its floor): a slight pull back
  // out of that floor (lZoomOut), a straight rise up the façade to the top floor, then a straight move in through the glass. The
  // yaw never changes. Over the first few per cent of L the camera blends in from wherever K left it
  const _l0 = new THREE.Vector3(), _l1 = new THREE.Vector3();
  function lCam(m, lk, lp, lw, S, dt){
    // (17 Nov, v3) three overlapping, eased phases: a gentle pull back from capability 06's floor until the building takes lOutFill
    // of the screen width (both sides in view), the rise to the top floor at that distance, the move in through the glass. Same
    // direction throughout; K's own pose is not used once L starts, so nothing springs back to the overview
    const Z = eio(lw(0, C.lOutB ?? 0.3), C.lOutPow ?? 2), A = eio(lw(C.lAscA ?? 0.2, C.lAscB ?? 0.74), C.lAscPow ?? 2), B = eio(lw(C.lInA ?? 0.64, 1), C.lInPow ?? 2);
    lPose(S, _lc, _lt);
    const F = faces[K_TOP.indexOf(K_TOP.length - 1)]; if (!F || !F.floor) return B;   /* (19 Nov) the face of the last K step */
    const R = Math.PI / 180, tn = Math.tan(camera.fov * Math.PI / 360), ar = camera.aspect, d0 = F.dz + F.w / (2 * tn * Math.max(ar, 0.9) * Math.max(0.1, C.kFloorFocusFill ?? 0.7));
    const dOut = Math.max(d0, F.dz + F.w / (2 * tn * ar * Math.max(0.2, C.lOutFill ?? 0.8))), d = d0 + (dOut - d0) * Z;
    const pk = 0.4 * (1 - A), yw = F.yaw + pt.x * (C.kPtrYaw ?? 6) * R * pk, p2 = F.pit + pt.y * (C.kPtrPitch ?? 3) * R * pk, cy = Math.cos(yw), sy = Math.sin(yw);
    const pan = -(C.kFloorAimX ?? -0.06) * 2 * tn * d * ar * (1 - Z);
    _l1.copy(F.c); _l1.x += cy * pan; _l1.z -= sy * pan;
    _l0.set(_l1.x + sy * Math.cos(p2) * d, _l1.y + Math.sin(p2) * d, _l1.z + cy * Math.cos(p2) * d);
    _l0.y += (_lc.y - _l0.y) * A; _l1.y += (_lt.y - _l1.y) * A;
    _l0.lerp(_lc, B); _l1.lerp(_lt, B);
    // (25 Nov) after Skip the move starts from K's overview, not from capability 06: the blend from K's camera runs over the pull back
    if (kSkipW && (lp > 0.995 || lp < 0.001)) kSkipW = 0;
    { const w0 = sm(lw(0, kSkipW ? (C.kSkipBlend ?? 0.35) : (C.lBlendB ?? 0.06))); m.lerp(_l0, w0); lk.lerp(_l1, w0); }   // (17 Nov) blends in from wherever K's camera is (no jump if K was still settling)
    return B; }
  // (17 Nov) L room: zone brightness (hover or click lifts one zone, the others dim to lDim), glass, triggers and labels, title
  // (19 Nov) the room's furniture shows from the start of the climb, on the same curve as the passing floors (lGen), not late (0.5 to 0.9)
  // (19 Nov) mobile L, option B (Krispin): arrival shows the title over the room; each swipe pans to one zone, left to right (advisors,
  // C-suite, operations), and opens its text in a card at the bottom (the J and K mobile card); the desktop text, lines and labels are off
  const LMZ = [2, 0, 1], lMobOn = () => !!mobile && !!(C.lMobSteps ?? 1);
  function lMobCard(on, lo){ if (!lMcard){ lMcard = document.createElement('div'); lMcard.className = 'ax-l-mcard'; lMcard.setAttribute('aria-live', 'polite');
      lMcard.innerHTML = '<div class="ax-l-mc-zs">' + LMZ.map(z => { const src = document.querySelector(`[data-ax-l="${z}"]`), q = c2 => (src && src.querySelector(c2) ? src.querySelector(c2).textContent : '').replace(/[&<>]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' })[ch]); return `<div class="ax-l-mc-z"><h3>${q('h3')}</h3><p>${q('.ax-l-line')}</p><p>${q('.ax-l-body')}</p></div>`; }).join('') + '</div><nav class="ax-diff-step ax-l-mc-nav" aria-label="Who we serve"><button type="button" class="ax-k-close ax-l-mc-x" aria-label="Close"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button><div class="ax-step-count"><span class="ax-step-now">01</span><span class="ax-step-total">&nbsp;/ 03</span></div><div class="ax-step-arrows"><button type="button" class="ax-step-btn" data-d="-1" aria-label="Previous"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 7.5 6 4.5l3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="ax-step-btn" data-d="1" aria-label="Next"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 4.5 6 7.5l3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></nav>';
      (el.canvas.parentNode || document.body).appendChild(lMcard); lMcard.querySelectorAll('[data-d]').forEach(b => { b.addEventListener('touchstart', () => { if (window.__axTRmark) window.__axTRmark('L card button touch', b.getAttribute('data-d') + ' at ' + lMS + (b.disabled ? ' disabled' : '')); }, { passive:true }); b.addEventListener('click', e2 => { e2.stopPropagation(); const d = +b.getAttribute('data-d'); if (window.__axTRmark) window.__axTRmark('L card button click', d + ' at ' + lMS); if (!api.lMobStep(d) && d > 0 && api.lNextOut) api.lNextOut(); }); });   /* (8 Dec, Krispin) › at 03 / 03 goes on to trust and security */
      { const xb = lMcard.querySelector('.ax-l-mc-x'); if (xb) xb.addEventListener('click', e2 => { e2.stopPropagation(); lMS = 0; }); }   /* (7 Dec, Krispin) close: the card goes, the view stays */
      // (19 Nov) arrival call to action (Krispin): opens the first zone, as a swipe does
      lMcta = document.createElement('div'); lMcta.className = 'ax-cta-text ax-l-mcta';   /* (9 Dec, Krispin) a label, not a button */ lMcta.innerHTML = '<span class="ax-cta-label"></span><span class="ax-mouse" aria-hidden="true"></span>';   /* (19 Nov) the hero's call to action (label, underline on hover, mouse) */
      lMcta.firstChild.textContent = C.lMobHint || 'Swipe to look around'; lMcta.lastChild.remove(); lMcta.insertAdjacentHTML('beforeend', '<svg class="ax-l-swipe" width="40" height="12" viewBox="0 0 40 12" aria-hidden="true" focusable="false"><path d="M6 1 1 6l5 5M34 1l5 5-5 5M1 6h38" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'); lMcta.tabIndex = -1; lMcta.setAttribute('aria-hidden', 'true');   /* (7 Dec, Krispin) a swipe hint in place of the call to action */ (el.canvas.parentNode || document.body).appendChild(lMcta); }
    if (on && lMS > 0 && lMcardN !== lMS){ lMcardN = lMS; const src = document.querySelector(`[data-ax-l="${LMZ[lMS - 1]}"]`), q = c2 => (src && src.querySelector(c2) ? src.querySelector(c2).textContent : '');
      void src; void q; lMcard.querySelectorAll('.ax-l-mc-z').forEach((z, j) => z.classList.toggle('is-active', j === lMS - 1));   /* (19 Nov) all three zones' text sit in one grid cell, so the card keeps the tallest one's height */
      lMcard.querySelector('.ax-step-now').textContent = String(lMS).padStart(2, '0'); const bs = lMcard.querySelectorAll('[data-d]'); bs[1].disabled = lMS >= 3 && !api.lNextOut; }
    /* (30 Nov, mobile audit) the card and the arrival call to action leave as trust and security comes in, as the desktop zone text does */
    lo *= 1 - (window.__axMHook ? Math.min(1, window.__axMHook.roomOut || 0) : 0);
    { const kc = on && lMS === 0 ? Math.min(lTo, lo * (1 - Math.min(1, Math.max(0, lFd.x)))) : 0; lMcta.style.opacity = kc.toFixed(3); lMcta.style.visibility = kc > 0.01 ? 'visible' : 'hidden'; lMcta.style.pointerEvents = 'none'; }
    const k = on && lMS > 0 ? lo * Math.min(1, Math.max(0, lFd.x)) : 0; lMcard.style.opacity = k.toFixed(3); lMcard.style.visibility = k > 0.01 ? 'visible' : 'hidden'; lMcard.style.pointerEvents = k > 0.5 ? 'auto' : 'none'; }
  /* (8 Dec) a zone's camera targets (turn lTnT, pitch lDyT), moved out of lFrame so the mobile capture can work them out for Operations & Finance */
  function lZoneT(lAct){
    if (lAct >= 0 && lAp[lAct] && lZp[lAct] && ltr[lAct]){ const k = lAct === lMid ? (C.lFwdC ?? 0.47) : (C.lFwdS ?? 0.35)   /* (23 Nov) the centre zone steps in: C-suite (17 Nov order) or operations (20 Nov order) */, cz0 = C.lCamZ ?? 2.0, zp = lZp[lAct], ap = lAp[lAct];
      const cx = zp[0] * k, cz = cz0 + (zp[1] - cz0) * k, aA = Math.atan2(ap[0] - cx, -(ap[1] - cz));
      const sdT = ([C.lSideCx ?? C.lSideC ?? -1, C.lSideOx ?? C.lSideO ?? -1, C.lSideAx ?? -1][lAct]) >= 0 ? 1 : -1, rg2 = C.kHovRing ?? 0.55, dgI = (C.kHovDiag ?? 40) + (lAct === 1 ? (C.lOpsUp ?? 16) / Math.SQRT1_2 : 0);
      const tw = ltr[lAct].tx.offsetWidth || Math.min(380, parseFloat(ltr[lAct].tx.style.maxWidth) || 380), off = tw / 2 + (C.kHovGap ?? 12) + (C.kHovFlat ?? 80) + (20 * (1 + rg2) + dgI) * Math.SQRT1_2;
      const W3 = BR(el.canvas).width || innerWidth, nd = mobile ? 0 : -sdT * off / (W3 / 2), tH = Math.tan((C.lFov ?? 46) * Math.PI / 360) * camera.aspect;
      lTnT = (aA - Math.atan(nd * tH)) * 180 / Math.PI;
      // vertically: the text block is centred on its connector's flat line, so the trigger goes that far below the middle; the
      // pitch that puts it there, from the trigger's height and its depth along the turned view
      const H3 = BR(el.canvas).height || innerHeight, eyA = (20 * (1 + rg2) + dgI) * Math.SQRT1_2, q = mobile ? (1 - 2 * (C.lMobZoneY ?? 0.3)) * Math.tan((C.lFov ?? 46) * Math.PI / 360) : -(eyA / (H3 / 2)) * Math.tan((C.lFov ?? 46) * Math.PI / 360);   /* (19 Nov) mobile: the zone centred, lMobZoneY of the height from the top, above the card */
      const ch = C.lCamH ?? 0.38, dh = ap[2] - ch, Dh = Math.hypot(ap[0] - cx, ap[1] - cz) * Math.cos(Math.atan(nd * tH)), tp = (dh - q * Dh) / (Dh + q * dh), Ld = cz0 - (C.lLookZ ?? -0.6);
      lDyT = tp * Ld - ((C.lLookH ?? 0.12) - ch); }
  }
  function lFrame(v, lp, lw, lB, S, dt){
    if (!lRoomB){ if (lwrap) lwrap.style.visibility = 'hidden'; if (lMcard) lMcard.style.visibility = 'hidden'; if (lMcta) lMcta.style.visibility = 'hidden'; return; }
    if (lMobOn()){ if (lp < 0.98) lMS = 0; if (lp < 0.9) lMStay = null; lAct = lMS > 0 ? LMZ[lMS - 1] : -1; } else if (lMS){ lMS = 0; }
    // (19 Nov) mobile: a sideways thumb drag turns the view (lMobDragDeg across the screen width, up to lMobDragMax either way), so the
    // whole zone and its furniture can be seen; the turn holds until the zone changes, then eases back
    if (!lDragS && el.canvas){ lDragS = { x:0, y:0, a:0, on:false };
      lDragS.ts = e2 => { const t = e2.touches[0]; if (!t) return; lDragS.x = t.clientX; lDragS.y = t.clientY; lDragS.a = lDragT; lDragS.on = false; };
      el.canvas.addEventListener('touchstart', lDragS.ts, { passive:true });
      el.canvas.addEventListener('touchmove', lDragS.tm = e2 => { const t = e2.touches[0]; if (!t || !lMobOn() || !(api.lp > 0.98)) return; const dx = t.clientX - lDragS.x, dy = t.clientY - lDragS.y;
        if (!lDragS.on && window.__axTAx !== 'v' && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2){ lDragS.on = true; window.__axTAx = 'h'; } if (!lDragS.on) return;   /* (8 Dec, Krispin) one touch, one axis */
        const W4 = BR(el.canvas).width || innerWidth, mx2 = C.lMobDragMax ?? 30;   /* (7 Dec, Krispin) the whole room: each outer zone can be swiped a little past the centre (was 40) */ lDragT = Math.max(-mx2, Math.min(mx2, lDragS.a - dx / W4 * (C.lMobDragDeg ?? 70))); }, { passive:true }); }
    if (lDragMS !== lMS){ lDragMS = lMS; if (!lMStay) lDragT = 0; }   /* a tapped zone keeps the swiped view */
    spring(lDrag, lMobOn() ? lDragT : 0, C.lMobDragT ?? 0.35, dt);
    const show = sm(lw(C.lFurnA ?? 0.02, C.lFurnB ?? 0.22)), foc = lAct >= 0 ? lAct : lHov;
    for (let i = 0; i < 3; i++) spring(lZ[i], foc < 0 || foc === i ? 1 : (C.lDim ?? 0.3), C.lHovT ?? 0.5, dt);
    const u = kMat.uniforms; u.uLZ.value[0] = lZ[0].x * show; u.uLZ.value[1] = lZ[1].x * show; u.uLZ.value[2] = lZ[2].x * show; u.uLZ.value[3] = lZ[1].x * show * (C.lLinkB ?? 1.6); u.uLArch.value = show * (C.lArchB ?? 0.6);
    u.uLCap.value = sm(lw(0, 0.06)); u.uLGen.value = sm(lw(0.02, 0.22)) * (C.lGenB ?? 0.8);
    for (let i = 0; i < 6; i++) u.uKFurn.value[i] = Math.max(u.uKFurn.value[i], u.uLGen.value);   // the capability floors' own furniture shows on the way up too   // (17 Nov) close to the façade on the way up, the building keeps K's sharp (capped) particles
    u.uLPx.value = C.lPx2 ?? 0.55; u.uLMin.value = C.lMin ?? 0.5; u.uLStill.value = C.lStill ?? 1;
    u.uLIn.value = lB; u.uLGlass.value = C.lGlass ?? 0.8; u.uLOcc.value = lB * (C.lOcc ?? 0.95); u.uLFy.value = lY0 * S; u.uLCy.value = (lY0 + G.H) * S; u.uLBox.value.set(G.W / 2 * S, G.D / 2 * S);
    if (lB > u.uKDimE.value){ u.uKDimE.value = lB; u.uKDimY.value = lY0 * S; }
    // turn: a clicked zone turns the camera lTurn degrees towards it (the centre zone: a step in instead)
    // (17 Nov) click: the camera turns so the opened text block sits in the middle of the screen. The trigger then sits beside the
    // centre (text on its left: trigger right of centre, and the reverse); the turn is worked out from where the camera ends up
    // (its move towards the zone) and the room lens, so it holds on any screen width
    lZoneT(lAct);   /* (8 Dec) the zone's turn and pitch targets (lZoneT) */
    if (lPend >= 0 && (lAct >= 0 || lp < 0.9)) lPend = -1;   // (24 Nov) a click or leaving the room drops a pending zone
    if (lPend >= 0 && lAct < 0 && lFw.x < 0.02 && lFd.x < 0.05){ lAct = lPend; lPend = -1; }   // back at the overview: open the next zone
    lTg[0] = lMStay ? lMStay.tn : lAct >= 0 || lDeskCam >= 0 ? lTnT : 0; lTg[1] = lMStay ? lMStay.dy : lAct >= 0 || lDeskCam >= 0 ? lDyT : 0; glideTo(lTn, lTg[0], C.lTurnT ?? 1.4, dt); glideTo(lDy, lTg[1], C.lTurnT ?? 1.4, dt);   // (25 Nov) lDeskCam: camera at a desk, desk closed
    // (17 Nov) while a zone's text is open the room dims (lFadeTo), so the white text reads
    spring(lFd, lAct >= 0 ? 1 : 0, C.lFadeT ?? 0.6, dt); kMat.uniforms.uBright.value = C.bright * (1 - (1 - (mobile ? (C.lMobFadeTo ?? 0.6) : (C.lFadeTo ?? 0.3))) * Math.min(1, Math.max(0, lFd.x)));
    if (lAct >= 0) lLast = lAct;
    // (25 Nov) desk to desk: the point the camera moves towards glides from one zone to the next (same time as the turn), so
    // stepping between zones moves straight to the next desk without backing out; at the overview it takes the zone at once
    { const zt = lZp[lLast] || [0, 0]; if (lFw.x < 0.02){ lZs[0].x = zt[0]; lZs[1].x = zt[1]; lZs[0].v = lZs[1].v = 0; } else { glideTo(lZs[0], zt[0], C.lTurnT ?? 1.4, dt); glideTo(lZs[1], zt[1], C.lTurnT ?? 1.4, dt); } }
    // (17 Nov) click: the camera moves this share of the way towards the zone (C-suite lFwdC, sides lFwdS), 25% closer than the first draft
    { const fz = lAct >= 0 ? lAct : lDeskCam; lTg[2] = lMStay ? lMStay.fw : fz < 0 ? 0 : fz === lMid ? (C.lFwdC ?? 0.47) : (C.lFwdS ?? 0.35); glideTo(lFw, lTg[2], C.lTurnT ?? 1.4, dt); }
    if (lRC){ [lFw, lTn, lDy, lFd, lDrag].forEach((o, i) => { o.x = lRC.v[i] * (1 - lRC.c); o.v = 0; }); kMat.uniforms.uBright.value = C.bright * (1 - (1 - (mobile ? (C.lMobFadeTo ?? 0.6) : (C.lFadeTo ?? 0.3))) * Math.min(1, Math.max(0, lFd.x))); }   // (5 Dec) the camera home on the way-back glide (lHomeTo)
    /* (16 Dec, Octo, AS-216: text and room glitched as the slide came to a stop) the camera's springs have a long tail: for the last 2 s
       or so the view still creeps by hundredths of a pixel a frame, and the text layer and every particle are re-sampled at each of those
       offsets (a shimmer). The 15 Dec attempt (snapping the triggers to device pixels while slow) made it worse: it alternated between the
       snapped and the free position, and stepped at 120 Hz. Now the triggers stay fractional (as on 2 Dec), and the camera's tail ends:
       once the bound on the whole remaining move is under lSettlePx (0.9 of a screen pixel; the bound runs about three times the
       real move, so about 0.3), the springs take their targets, one move too small to see, and the view is at rest. lSettle 0 = off */
    if ((C.lSettle ?? 0) && !lRC && !lRF && !lRB && !lMStay && !lMobOn() && lPend < 0){ const zt = lFw.x < 0.02 ? [lZs[0].x, lZs[1].x] : (lZp[lLast] || [0, 0]), sp = [lFw, lTn, lDy, lZs[0], lZs[1]], tg = [lTg[2], lTg[0], lTg[1], zt[0], zt[1]];
      if (sp.some((o, i) => o.x !== tg[i])){ const sv = sp.map(o => o.x); lPose(S, _sA, _sB); sp.forEach((o, i) => { o.x = tg[i]; }); lPose(S, _sC, _sD); sp.forEach((o, i) => { o.x = sv[i]; });
        const f = BR(el.canvas).height / 2 / Math.tan(camera.fov * Math.PI / 360) * (typeof vpScale === 'function' ? vpScale() : 1), dp = _sA.distanceTo(_sC), ll = Math.max(1e-6, _sB.distanceTo(_sA));
        const ang = _sB.sub(_sA).angleTo(_sD.sub(_sC)), px = f * (ang + dp / (ll * 0.25));   // upper bound: the turn of the view plus the parallax of content a quarter of the look distance away
        if (px < (C.lSettlePx ?? 0.9)) sp.forEach((o, i) => { o.x = tg[i]; o.v = 0; }); } }
    if (!lwrap){ lwrap = document.createElement('div'); lwrap.className = 'ax-l-marks'; lwrap.setAttribute('data-ax', 'l-marks'); (el.canvas.parentNode || document.body).appendChild(lwrap);
      if (lDragS && lDragS.ts){ lwrap.addEventListener('touchstart', lDragS.ts, { passive:true }); lwrap.addEventListener('touchmove', lDragS.tm, { passive:true }); }   /* (7 Dec) a swipe that starts on a trigger turns the view too */
      lwrap.addEventListener('pointermove', ev => { cur.tx = ev.clientX / innerWidth * 2 - 1; cur.ty = 1 - ev.clientY / innerHeight * 2; cur.ton = 1; });
      for (let i = 0; i < 3; i++){ const src = document.querySelector(`[data-ax-l="${i}"]`), q = c2 => (src && src.querySelector(c2) ? src.querySelector(c2).textContent : '');
        const b = document.createElement('button'); b.type = 'button'; b.className = 'ax-k-mark ax-l-mark'; b.setAttribute('aria-label', q('h3')); b.tabIndex = -1;
        const h = document.createElement('div'); h.className = 'ax-k-hov ax-l-hov';
        h.innerHTML = '<svg class="ax-k-hov-line" aria-hidden="true"><path d=""/></svg><div class="ax-k-hov-txt"><p class="ax-k-hov-t"></p><div class="ax-l-more"><div><p class="ax-k-hov-c"></p><p class="ax-l-b"></p></div></div></div>';
        h.querySelector('.ax-k-hov-t').textContent = q('h3'); h.querySelector('.ax-k-hov-c').textContent = q('.ax-l-line'); h.querySelector('.ax-l-b').textContent = q('.ax-l-body');
        lwrap.append(h, b); const tx = h.querySelector('.ax-k-hov-txt'), go = () => { if (lMobOn()){ const m = LMZ.indexOf(i) + 1; if (lMS === m){ lMS = 0; return; } lMStay = null; lMS = m; return; }   /* (8 Dec, Krispin) a tap frames the zone as the arrows do, room above the card */ lAct = lAct === i ? -1 : i; };
        for (const n of [b, tx]){ n.addEventListener('mouseenter', () => { if (!lMobOn()) lHov = i; }); n.addEventListener('mouseleave', () => { if (lHov === i) lHov = -1; }); n.addEventListener('click', e2 => { e2.stopPropagation(); go(); }); }
        const lab = document.createElement('div'); lab.className = 'ax-k-lab ax-l-lab'; lab.setAttribute('aria-hidden', 'true'); lab.innerHTML = '<p class="ax-k-lab-t"></p>';   /* (19 Nov) persistent label, as on the K building */
        { const tt = lab.firstChild, wds = q('h3').split(' '), last = wds.pop(), nw = document.createElement('span'); tt.textContent = wds.length ? wds.join(' ') + ' ' : ''; nw.className = 'ax-k-lab-nw'; nw.textContent = last;
          if ((C.lLabBr ?? 1) && wds[wds.length - 1] === '/'){ tt.textContent = wds.join(' '); tt.appendChild(document.createElement('br')); }   /* (24 Nov) a long label breaks after its slash (Krispin: 25 px labels) */
          nw.insertAdjacentHTML('beforeend', '<span class="ax-k-lab-arr" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span>'); tt.appendChild(nw); }
        lab.addEventListener('mouseenter', () => { if (!lMobOn()) lHov = i; }); lab.addEventListener('mouseleave', () => { if (lHov === i) lHov = -1; }); lab.addEventListener('click', e2 => { e2.stopPropagation(); go(); }); lwrap.appendChild(lab);
        ltr.push({ b, h, tx, lab, gy:{ x:0, v:0 }, path:h.querySelector('path'), geo:'', len:0 }); }
      el.canvas.addEventListener('click', () => { lPend = -1; lDeskCam = -1; if (lAct >= 0){ lAct = -1; lMS = 0; } }); addEventListener('keydown', e2 => { if (e2.key === 'Escape'){ lAct = -1; lMS = 0; } }); }
    if (!lTitle) lTitle = document.querySelector('[data-ax=l-title]');
    lTOut = Math.max(0, Math.min(1, lTOut + (lAct >= 0 ? 1 : -1) * dt / 0.35));   // (17 Nov) hover keeps the title; only a click makes way   // the title makes way while a zone's text is open (as K's title does for a hover preview)
    // (30 Nov, Krispin, log) back from trust and security: the room's title waits while the camera is held at the last desk and
    // only fades in as the camera arrives back at the overview (it showed at the desk, left with the camera's turn, then came back)
    let lRh = 1; if (lDeskCam >= 0) lRh = 0; else if (lRet){ const k = 1 - Math.min(1, Math.max(Math.abs(lTn.x) / Math.max(0.05, Math.abs(lTnT)), lFw.x / 0.35)); lRh = sm(k); if (k > 0.995) lRet = 0; }
    const to = v * sm(lw(C.lTitleA ?? 0.86, 1)) * (1 - sm(lTOut)) * (1 - (window.__axMHook ? window.__axMHook.titleOut || 0 : 0)) * lRh;   // (24 Nov) the room's title leaves as trust and security's comes in
    lTo = to;   /* (9 Dec, Krispin: the hint behaves as the room's title) it never shows where the title does not */
    // (25 Nov) L Skip: on the room's overview only (hidden while a zone is open); gone as trust and security begins
    if (!lSkEl){ lSkEl = document.querySelector('[data-ax=l-skip]'); if (lSkEl) lSkEl.addEventListener('click', e2 => { e2.stopPropagation(); if (api.onLSkip) api.onLSkip(); }); }
    if (lSkEl){ const mo = window.__axMHook ? Math.min(1, (window.__axMHook.roomOut || 0)) : 0, so = v * sm(lw(C.lTitleA ?? 0.86, 1)) * (1 - mo) * (1 - sm(lTOut)) * (lDeskCam >= 0 ? 0 : 1), s2 = lSkEl.style;   // (25 Nov) Krispin: only while no zone is open (the whole room in view)
      s2.opacity = so.toFixed(3); s2.visibility = so > 0.001 ? 'visible' : 'hidden'; s2.pointerEvents = so > 0.5 ? 'auto' : 'none'; }
    if (lTitle){ const t = lTitle.style; t.opacity = to.toFixed(3); t.visibility = to > 0.001 ? 'visible' : 'hidden';
      // (17 Nov) centred, in the open space above the room: vertically centred between the header band and the top of the far wall
      const r2 = BR(el.canvas), hz2 = (FB ? G.W : G.D) / 2, q = FB ? [-hz2, lY0 + G.H, 0] : [0, lY0 + G.H, -hz2];
      _m.set(q[0] * S, q[1] * S, q[2] * S).project(camera); const wy = (0.5 - _m.y * 0.5) * r2.height, hd = C.heroHdrPx || 80, th = lTitle.offsetHeight || 0;
      t.left = '50%'; t.right = 'auto'; t.transform = 'translateX(-50%)'; t.top = (mobile ? Math.max(hd + 8, Math.min((hd + wy) / 2 - th / 2, wy - 32 - th)) : 190 * Math.min(r2.width / 1440, r2.height / 900)).toFixed(0) + 'px'; }   /* (3 Dec) Figma: title top 190 */   // and at least 32 px clear of the wall
    const lo = v * sm(lw(C.lTrigA ?? 0.9, 1)); lMobCard(lMobOn(), lo); lwrap.style.visibility = lo > 0.001 ? 'visible' : 'hidden';   /* (7 Dec, Krispin) mobile shows the triggers too (19 Nov: none) */ lwrap.style.opacity = (lo * (1 - (window.__axMHook ? window.__axMHook.roomOut || 0 : 0))).toFixed(3); lwrap.style.pointerEvents = 'none';   /* (24 Nov) fades out with the room into trust and security */
    if (lo <= 0.001) return;
    const r = BR(el.canvas), dg = C.kHovDiag ?? 40, fl2 = C.kHovFlat ?? 80, gp = C.kHovGap ?? 12, sides = [C.lSideC ?? -1, C.lSideO ?? -1, C.lSideA ?? 1], sidesX = [C.lSideCx ?? C.lSideC ?? -1, C.lSideOx ?? C.lSideO ?? -1, C.lSideAx ?? -1];   // (17 Nov) clicked: the side with room after the turn (advisors: left)
    // (17 Nov, v3) K's trigger behaviour, the same driver as K's hover previews: each trigger eases its own k over kHovT; the ring
    // grows with sm(k) (kHovRing); the line draws over the first 60% from the grown ring's edge (diagonal kHovDiag, flat kHovFlat);
    // the text fades in over the last 55%. Text keeps inside the page margins. Room additions: hover shows the title only, a click
    // opens the line and body below it; the clicked trigger keeps K's active fill
    const T = Math.max(0.05, C.kHovT ?? 0.3), rg = C.kHovRing ?? 0.55;
    ltr.forEach((t, i) => { _m.fromArray(lAnch[i]).multiplyScalar(S).project(camera); const bh = _m.z > 1; let x = (_m.x * 0.5 + 0.5) * r.width, y = (0.5 - _m.y * 0.5) * r.height;
      const tf = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`; t.b.style.transform = tf + ' translate(-50%, -50%)'; t.h.style.transform = tf;   /* (2 Dec, QA 26) fractional, on own layers (CSS): the trigger, line and text slide with the camera instead of being redrawn and snapped to whole pixels each frame */ t.b.style.visibility = bh ? 'hidden' : ''; t.h.style.visibility = bh || lMobOn() ? 'hidden' : '';
      const on = i === lHov || i === lAct; t.k = Math.max(0, Math.min(1, (t.k || 0) + (on ? 1 : -1) * dt / T)); const hk = sm(t.k);
      t.h.classList.toggle('is-x', i === lAct); t.b.classList.toggle('is-active', i === lAct);
      { const hide = lMobOn() || i !== (lAct >= 0 ? lAct : lLast) ? Math.min(1, Math.max(0, lFd.x)) : 0   /* (7 Dec, Krispin) mobile: all triggers hide while the card is open */, op = (1 - hide).toFixed(3); t.b.style.opacity = op; t.h.style.opacity = op; t.b.style.pointerEvents = hide > 0.5 ? 'none' : ''; }   /* (17 Nov) while one zone is open the other triggers fade out (with the room dim) */
      t.b.style.setProperty('--hk', hk.toFixed(3)); t.b.style.setProperty('--hkr', rg);
      // the line starts on the ring's current edge (it grows with the ring), runs to the elbow at the grown ring's diagonal and then
      // flat; rebuilt each frame while the ring is changing, so the line never leaves a gap to the ring
      const lMk = (C.lMarkK ?? 1.25) * lMb(), c45 = Math.SQRT1_2, dgI = dg + (i === 1 ? (C.lOpsUp ?? 16) / c45 : 0), sd = (i === lAct ? sidesX[i] : sides[i]) >= 0 ? 1 : -1, rF = 20 * lMk * (1 + rg), rN = 20 * lMk * (1 + rg * hk), ax = sd * rN * c45, ay = -rN * c45, ex = sd * (rF + dgI) * c45, ey = -(rF + dgI) * c45, fx = ex + sd * fl2;   /* (17 Nov) operations: title lOpsUp px higher (longer diagonal), clear of the C-suite trigger */
      const g = [sd, rg, dgI, fl2, gp, Math.round(x / 8), hk.toFixed(3)].join();
      if (t.geo !== g){ const side = t.sd !== sd || t.gx !== Math.round(x / 8); t.geo = g; t.sd = sd; t.gx = Math.round(x / 8);
        t.path.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${fx.toFixed(1)} ${ey.toFixed(1)}`); t.len = (rF + dgI - rN) + fl2; t.path.style.strokeDasharray = t.len.toFixed(1);
        if (side){ t.h.classList.toggle('is-l', sd < 0); const mg = GXP(r.width), tx2 = x + fx + sd * gp; const lw9 = mobile ? 380 : [484, 499, 484][i] * Math.min(r.width / 1440, r.height / 900); t.tx.style.maxWidth = (i === lAct ? lw9 : Math.max(160, Math.min(lw9, sd < 0 ? tx2 - mg : r.width - mg - tx2))).toFixed(0) + 'px';   /* (3 Dec) Figma persona widths: leadership 484, operations 499, advisors 484 */   /* (24 Nov) an opened zone keeps its final width while the camera turns: near the edge the width followed the trigger and the text re-wrapped as it rolled in (Advisors) */
          t.mh = null; } t.txX = fx + sd * (mobile ? gp : (sd < 0 ? 21 : 28.5) * Math.min(r.width / 1440, r.height / 900)); t.txY = ey; t.txL = sd < 0; }   /* (3 Dec) Figma: text 21 px clear of the line's end on the left side, 28.5 on the right */
      /* (2 Dec, QA 26: the text jumped up and down as it faded in) the body opened by a grid-row animation in whole pixels while the block
         stayed centred on the line, so the title stepped up by half of each new pixel. Now the body has its full height from the start and
         is revealed by a clip; the block's shift (half the opened height) is a sub-pixel transform on the same eased progress */
      { const xo = i === lAct; t.xk = Math.max(0, Math.min(1, (t.xk || 0) + (xo ? 1 : -1) * dt / (xo ? 0.45 : 0.35))); const xp = t.xk * t.xk * (3 - 2 * t.xk);
        if (!t.mh){ const mi = t.h.querySelector('.ax-l-more > div'), tt2 = t.h.querySelector('.ax-k-hov-t'); t.mi = mi; t.mh = { b: mi ? mi.offsetHeight : 0, t: tt2 ? tt2.offsetHeight + (parseFloat(getComputedStyle(tt2).marginBottom) || 0) : 0 }; }
        const full = t.mh.t + t.mh.b, o9 = 66 * Math.min(r.width / 1440, r.height / 900), oy = mobile ? -(t.mh.t + t.mh.b * xp) / 2 : -(t.mh.t / 2 + (o9 - t.mh.t / 2) * xp);   /* (3 Dec) Figma: an open persona's name sits 66 px above the line (the gold line level with it) */
        t.tx.style.transform = `translate3d(${t.txX.toFixed(2)}px, ${(t.txY + oy).toFixed(2)}px, 0) translate(${t.txL ? '-100%' : '0'}, 0)`;
        if (t.mi){ const cb = (t.mh.b * (1 - xp)).toFixed(2); if (t.mcb !== cb){ t.mcb = cb; t.mi.style.clipPath = `inset(0 -40px ${cb}px -40px)`; } }
        if (full !== t.mfull){ t.mfull = full; } }
      const labOn = !!(C.lLabOn ?? 1), ka = labOn && i !== lAct ? 0 : t.k;   /* (19 Nov) labels on: hover only grows the ring; the line and text open on click */
      { const ls = t.lab.style, lv = labOn ? 1 - Math.min(1, Math.max(0, lFd.x)) : 0; spring(t.gy, lAct < 0 && lHov >= 0 && i !== lHov ? 1 : 0, C.kLabGreyT ?? 0.3, dt);
        ls.visibility = lv > 0.01 && !bh && (!lMobOn() || (C.lMobLabOn ?? 1)) ? '' : 'hidden'; ls.opacity = lv.toFixed(3); ls.pointerEvents = lv > 0.5 && !lMobOn() ? 'auto' : 'none';
        /* (9 Dec, Sara call item 7, Krispin) mobile: the zone's name centred above its trigger (lMobLabGap px clear of the ring), no arrow */
        ls.transform = lMobOn() ? `translate3d(${x.toFixed(2)}px, ${(y - 25 * lMb() - (C.lMobLabGap ?? 8)).toFixed(2)}px, 0) translate(-50%, -100%)` : `translate3d(${(x - (C.kLabGap ?? 40) - 20 * ((C.lMarkK ?? 1.25) * lMb() - 1)).toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-100%, -50%)`; t.lab.firstChild.style.opacity = (1 - (1 - (C.kLabGreyTo ?? 0.4)) * Math.min(1, Math.max(0, t.gy.x))).toFixed(3); }
      const lk = sm(Math.min(1, ka / 0.6)), tk = sm(Math.max(0, (ka - 0.45) / 0.55)); t.path.style.strokeDashoffset = (t.len * (1 - lk)).toFixed(1); t.tx.style.opacity = tk.toFixed(3); t.tx.style.pointerEvents = tk > 0.5 ? 'auto' : 'none'; });
  }
  function off(){ if (lwrap) lwrap.style.visibility = 'hidden'; if (lMcta) lMcta.style.visibility = 'hidden'; if (lMcard) lMcard.style.visibility = 'hidden'; if (lTitle){ lTitle.style.opacity = '0'; lTitle.style.visibility = 'hidden'; } if (tEl){ tEl.style.opacity = '0'; tEl.style.visibility = 'hidden'; } active = -1; if (cards) cards.forEach(c => { c.classList.remove('is-active'); c.setAttribute('aria-hidden', 'true'); }); if (pts) pts.visible = false; if (wrap) wrap.style.visibility = 'hidden';
    /* (27 Dec, Octo, AS-241, AS-246) a link that jumps away from an open capability (the logo, Platform) stopped K half way: its card stayed
       on the page over the next section and could not be closed. Off now means off: the card, its focus and the building's fill all reset */
    if (hold === null && (fI >= 0 || fc.x > 0 || (frame && frame.style.visibility === 'visible'))){ if (kfOn && kfClose) kfClose(true); fI = -1; fc.x = 0; fc.v = 0; fl.forEach(q => { q.x = 0; q.v = 0; }); linkK = 0; linkCard = null; clearTimeout(swapT);
      if (shots) shots.forEach(n => n.classList.remove('is-active')); btns.forEach(b => b.classList.remove('is-active'));
      if (frame){ const f = frame.style; f.opacity = '0'; f.visibility = 'hidden'; f.pointerEvents = 'none'; frame.classList.remove('is-open', 'is-swap'); frame.setAttribute('aria-hidden', 'true'); } } }
  // dev only (sandbox tests): hold the fill of marker i at amount a (null releases)
  const devHold = (i, a) => { active = i; hold = a; };
  // scroll steps (6 Nov): step 0 is the overview, 1 to 6 the capabilities in card order (top block down to the base step)
  const step = i => { active = i <= 0 ? -1 : K_TOP.indexOf(i - 1); };
  // (24 Nov) trust and security: screen positions of a sample of the room's particles (its zones, furniture, windows), where the
  // room stands now, for tsec.js to start its dust from. Built positions (aTo), projected with the current camera; on screen only
  /* (4 Dec, Krispin 21:52, L to M fresh build, lm.js) the room as it is drawn now, read from the room's own drawing code: each particle
     writes its screen place, size and on-screen brightness into a data texture (two passes), read back. Nothing is recomputed outside
     the shader, so hidden particles come back dark and dimmed ones dimmed. Returns only particles that give light */
  window.__axLDbg = () => [lAct, lDeskCam, lMS, lFd.x, kMat && kMat.uniforms.uBright ? kMat.uniforms.uBright.value : -1, camera.position.x, camera.position.y, camera.position.z, pts && pts.visible ? 1 : 0];   /* (5 Dec, diagnostic) the room's view state per frame */
  if (DEV) window.__axLB = () => [api.lBusy(), +lTn.x.toFixed(2), +lTg[0].toFixed(2), +lDy.x.toFixed(3), +lTg[1].toFixed(3), +lFw.x.toFixed(3), +lTg[2].toFixed(3), lAct, lMS]; window.__axLHome = () => api.lHome(); window.__axLSig = () => api.lSig(); window.__axLBusy = () => !!api.lBusy() || Math.abs(lFd.x - (lAct >= 0 ? 1 : 0)) > 0.02;
  window.__axRoomData = as03 => as03 && lMobOn() ? lAs03(dataNow) : dataNow();   // (8 Dec) mobile: as the room rests at 03 (lAs03)
  const dataNow = () => { if (!pts) return null; const t0 = performance.now(), g = pts.geometry, N = g.attributes.position.count, TW = 1024, TH = Math.ceil(N / TW);
    const tail = `
#ifdef AX_DATA
      { vec4 cp = gl_Position; float ok = step(0.0001, cp.w) * step(uKCull, vB) * step(0.01, gl_PointSize);
#if AX_DATA == 1
        vD = vec4(cp.xy / max(cp.w, 1e-6), vB * ok, gl_PointSize);
#else
        vD = vec4(vCoreScale, cp.w, ok, aKind);
#endif
        float id = aIdx; gl_Position = vec4((mod(id, ${TW}.0) + 0.5) / ${TW}.0 * 2.0 - 1.0, (floor(id / ${TW}.0) + 0.5) / ${TH}.0 * 2.0 - 1.0, 0.0, 1.0); gl_PointSize = 1.0; }
#endif
    }`;
    const vs = '#ifdef AX_DATA\nvarying vec4 vD; attribute float aIdx;\n#endif\n' + kMat.vertexShader.replace(/\}\s*$/, tail), fs = 'varying vec4 vD; void main(){ gl_FragColor = vD; }';
    const rd = new THREE.WebGLRenderTarget(TW, TH, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }), out = [];
    const tmp = new THREE.Scene(), bufs = []; if (!g.attributes.aIdx || g.attributes.aIdx.count !== N){ const ix = new Float32Array(N); for (let i = 0; i < N; i++) ix[i] = i; g.setAttribute('aIdx', new THREE.BufferAttribute(ix, 1)); }
    const se = renderer.debug.onShaderError, cc0 = renderer.getClearColor(new THREE.Color()), ca0 = renderer.getClearAlpha(), rt0 = renderer.getRenderTarget(); let bad = false; renderer.debug.onShaderError = () => { bad = true; }; try {
    for (const k of [1, 2]){ const m = new THREE.ShaderMaterial({ uniforms: kMat.uniforms, defines: { AX_DATA: k }, vertexShader: vs, fragmentShader: fs, blending: THREE.NoBlending, depthTest: false, depthWrite: false });
      const p = new THREE.Points(g, m); p.frustumCulled = false; p.matrixAutoUpdate = false; p.matrix.copy(pts.matrixWorld); p.matrixWorld.copy(pts.matrixWorld); tmp.add(p);
      renderer.setRenderTarget(rd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(tmp, camera); tmp.remove(p); m.dispose();
      const b = new Float32Array(TW * TH * 4); renderer.readRenderTargetPixels(rd, 0, 0, TW, TH, b); bufs.push(b); }
    } catch (e) { bad = true; } finally { renderer.debug.onShaderError = se; renderer.setRenderTarget(rt0); renderer.setClearColor(cc0, ca0); rd.dispose(); }
    if (bad) return null;
    const [A, B] = bufs; let n = 0; for (let i = 0; i < N; i++) if (B[i * 4 + 2] > 0.5) n++;
    const D = new Float32Array(n * 6), KD = new Float32Array(n), IX = new Int32Array(n); let j = 0, jk = 0;   // x, y (NDC), brightness, size (device px), core scale, depth; KD: particle type; IX: its index in the room
    for (let i = 0; i < N; i++){ if (B[i * 4 + 2] <= 0.5) continue; D[j++] = A[i * 4]; D[j++] = A[i * 4 + 1]; D[j++] = A[i * 4 + 2]; D[j++] = A[i * 4 + 3]; D[j++] = B[i * 4]; D[j++] = B[i * 4 + 1]; IX[jk] = i; KD[jk++] = B[i * 4 + 3]; }
    const u = kMat.uniforms; return { data: D, kind: KD, src: IX, n, N, ms: Math.round(performance.now() - t0), col: [u.uCoreCol.value.r, u.uCoreCol.value.g, u.uCoreCol.value.b], core: u.uCore.value, coreK: u.uCoreK.value, bright: u.uBright.value, cap: (C.goldCap ?? 1) ? 1 : 0 }; };
  /* (5 Dec, Krispin 13:24, item 4) the same capture without stopping the page: both passes are drawn, then read from the graphics card in
     the background (WebGL2 pixel buffer and fence); poll() returns null until the data is there, then the same object as __axRoomData.
     null when WebGL2 or float targets are missing (lm.js then uses __axRoomData) */
  /* (8 Dec, Krispin) mobile: the room always leaves for Trust & Security from step 03 (Operations & Finance), so its transition is prepared
     as soon as the room is reached: the capture draws the room as it rests at 03 (camera, dim, zone highlight), off screen, then puts
     everything back before the next frame */
  window.__axLMobSig = () => lMobOn() ? LMZ[2] + ',-1,3' : null;
  function lAs03(fn){ const z = LMZ[2], u = kMat.uniforms, sp = [lTn, lDy, lFw, lFd, lDrag, lZs[0], lZs[1], lZ[0], lZ[1], lZ[2]], sv = sp.map(o => [o.x, o.v]),
      t0 = [lTnT, lDyT], br = u.uBright.value, lz = Array.from(u.uLZ.value), kb = u.uKBldB.value, cp = camera.position.clone(), cq = camera.quaternion.clone();
    try { lZoneT(z); lTn.x = lTnT; lDy.x = lDyT; lFw.x = z === lMid ? (C.lFwdC ?? 0.47) : (C.lFwdS ?? 0.35); lFd.x = 1; lDrag.x = 0; lZs[0].x = (lZp[z] || [0, 0])[0]; lZs[1].x = (lZp[z] || [0, 0])[1];
      for (let i = 0; i < 3; i++) lZ[i].x = i === z ? 1 : (C.lDim ?? 0.3);
      u.uBright.value = C.bright * (1 - (1 - (C.lMobFadeTo ?? 0.6))); u.uLZ.value[0] = lZ[0].x; u.uLZ.value[1] = lZ[1].x; u.uLZ.value[2] = lZ[2].x; u.uLZ.value[3] = lZ[1].x * (C.lLinkB ?? 1.6);
      const S0 = (C.kSize ?? 1) * 0.8; lPose(S0, _lc, _lt); camera.position.copy(_lc); camera.up.set(0, 1, 0); camera.lookAt(_lt); camera.updateMatrixWorld(true);
      { const Hp = BR(el.canvas).height || innerHeight, a0 = new THREE.Vector3(0, 0, 0).project(camera), a1 = new THREE.Vector3(0, G.N * G.H * S0, 0).project(camera), hPx = Math.abs(a1.y - a0.y) * Hp / 2;
        u.uKBldB.value = Math.min(1, Math.max(C.kBldBMin ?? 0.4, Math.pow(hPx / Math.max(1, C.kBldRefPx ?? 500), C.kBldBPow ?? 1.3))); }
      return fn(); }
    finally { sp.forEach((o, i) => { o.x = sv[i][0]; o.v = sv[i][1]; }); lTnT = t0[0]; lDyT = t0[1]; u.uBright.value = br; for (let i = 0; i < 4; i++) u.uLZ.value[i] = lz[i]; u.uKBldB.value = kb;
      camera.position.copy(cp); camera.quaternion.copy(cq); camera.updateMatrixWorld(true); } }
  /* (8 Dec, Krispin: on the way back into the room the far-left wall, column and plant faded in) the room as the centre view shows it
     (where the way back lands): camera home, no zone, no dim, all zones lit. Used only to see which room particles that view shows */
  function lAsHome(fn){ const u = kMat.uniforms, sp = [lTn, lDy, lFw, lFd, lDrag, lZ[0], lZ[1], lZ[2]], sv = sp.map(o => [o.x, o.v]),
      br = u.uBright.value, lz = Array.from(u.uLZ.value), kb = u.uKBldB.value, cp = camera.position.clone(), cq = camera.quaternion.clone();
    try { lTn.x = lDy.x = lFw.x = lFd.x = lDrag.x = 0; for (let i = 0; i < 3; i++) lZ[i].x = 1;
      u.uBright.value = C.bright; u.uLZ.value[0] = u.uLZ.value[1] = u.uLZ.value[2] = 1; u.uLZ.value[3] = C.lLinkB ?? 1.6;
      const S0 = (C.kSize ?? 1) * 0.8; lPose(S0, _lc, _lt); camera.position.copy(_lc); camera.up.set(0, 1, 0); camera.lookAt(_lt); camera.updateMatrixWorld(true);
      return fn(); }
    finally { sp.forEach((o, i) => { o.x = sv[i][0]; o.v = sv[i][1]; }); u.uBright.value = br; for (let i = 0; i < 4; i++) u.uLZ.value[i] = lz[i]; u.uKBldB.value = kb;
      camera.position.copy(cp); camera.quaternion.copy(cq); camera.updateMatrixWorld(true); } }
  window.__axRoomCapture = as03 => as03 === 'home' ? lAsHome(capNow) : as03 && lMobOn() ? lAs03(capNow) : capNow();
  const capNow = () => { if (!pts) return null; const gl = renderer.getContext(); if (!(typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext)) return null;
    const t0 = performance.now(), g = pts.geometry, N = g.attributes.position.count, TW = 1024, TH = Math.ceil(N / TW);
    const tail = `
#ifdef AX_DATA
      { vec4 cp = gl_Position; float ok = step(0.0001, cp.w) * step(uKCull, vB) * step(0.01, gl_PointSize);
#if AX_DATA == 1
        vD = vec4(cp.xy / max(cp.w, 1e-6), vB * ok, gl_PointSize);
#else
        vD = vec4(vCoreScale, cp.w, ok, aKind);
#endif
        float id = aIdx; gl_Position = vec4((mod(id, ${TW}.0) + 0.5) / ${TW}.0 * 2.0 - 1.0, (floor(id / ${TW}.0) + 0.5) / ${TH}.0 * 2.0 - 1.0, 0.0, 1.0); gl_PointSize = 1.0; }
#endif
    }`;
    const vs = '#ifdef AX_DATA\nvarying vec4 vD; attribute float aIdx;\n#endif\n' + kMat.vertexShader.replace(/\}\s*$/, tail), fs = 'varying vec4 vD; void main(){ gl_FragColor = vD; }';
    if (!g.attributes.aIdx || g.attributes.aIdx.count !== N){ const ix = new Float32Array(N); for (let i = 0; i < N; i++) ix[i] = i; g.setAttribute('aIdx', new THREE.BufferAttribute(ix, 1)); }
    const se = renderer.debug.onShaderError, cc0 = renderer.getClearColor(new THREE.Color()), ca0 = renderer.getClearAlpha(), rt0 = renderer.getRenderTarget(), u = kMat.uniforms;
    const rts = [], bufs = [], sz = TW * TH * 4; let bad = false, sync = null; renderer.debug.onShaderError = () => { bad = true; };
    try { const tmp = new THREE.Scene();
      for (const k of [1, 2]){ const rt = new THREE.WebGLRenderTarget(TW, TH, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); rts.push(rt);
        const m = new THREE.ShaderMaterial({ uniforms: kMat.uniforms, defines: { AX_DATA: k }, vertexShader: vs, fragmentShader: fs, blending: THREE.NoBlending, depthTest: false, depthWrite: false });
        const p = new THREE.Points(g, m); p.frustumCulled = false; p.matrixAutoUpdate = false; p.matrix.copy(pts.matrixWorld); p.matrixWorld.copy(pts.matrixWorld); tmp.add(p);
        renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(tmp, camera); tmp.remove(p); m.dispose();
        const b = gl.createBuffer(); bufs.push(b); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, sz * 4, gl.STREAM_READ); gl.readPixels(0, 0, TW, TH, gl.RGBA, gl.FLOAT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); }
      sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    } catch (e) { bad = true; } finally { renderer.debug.onShaderError = se; renderer.setRenderTarget(rt0); renderer.setClearColor(cc0, ca0); }
    const meta = { col: [u.uCoreCol.value.r, u.uCoreCol.value.g, u.uCoreCol.value.b], core: u.uCore.value, coreK: u.uCoreK.value, bright: u.uBright.value, cap: (C.goldCap ?? 1) ? 1 : 0 };
    const free = () => { bufs.forEach(b => gl.deleteBuffer(b)); rts.forEach(r => r.dispose()); if (sync) gl.deleteSync(sync); sync = null; };
    if (bad || !sync){ free(); return null; }
    let out = null, gone = false;
    return { issueMs: Math.round(performance.now() - t0), poll(){ if (out || gone) return out; const st = gl.clientWaitSync(sync, 0, 0);
        if (st === gl.WAIT_FAILED){ gone = true; free(); return null; } if (st === gl.TIMEOUT_EXPIRED) return null;
        const r0 = performance.now(), A = new Float32Array(sz), B = new Float32Array(sz);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, bufs[0]); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, A); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, bufs[1]); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, B); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); free();
        out = Object.assign({ raw: true, A, B, N, ms: Math.round(performance.now() - t0), readMs: Math.round(performance.now() - r0) }, meta); return out; },   // lm.js unpacks it in slices
      get failed(){ return gone && !out; }, cancel(){ if (!out && !gone){ gone = true; free(); } } }; };

  /* (6 Dec, Krispin: back from M the camera travels from Operations & Finance to the centre as one movement while the room forms) the room's
     particles the L to M transition carries, drawn here each frame through the live camera into a small float target and read back in the
     background (pixel buffer and fence, ready a frame later). lm.js aims the travelling particles at these live places, with their live
     size and light, so a particle lands exactly where this layer then draws it. on(src, ts): src, the room index of each carried particle
     (in the transition's order); ts, the M progress at which it lands. tick(): after each draw while on. off(): at the end of the way back */
  const RL = { on: false, ready: false, data: null, stamp: 0, TW: 512, TH: 1, n: 0, minPx: 1, bright: 1, key: '' };
  window.__axLLive = RL;
  let rlG = null;
  RL.free = () => { if (!rlG) return; const gl = renderer.getContext(); rlG.pb.forEach(b => { gl.deleteBuffer(b.buf); if (b.sync) gl.deleteSync(b.sync); }); rlG.rt.dispose(); rlG.m.dispose(); rlG.sg.dispose(); rlG = null; };
  RL.set = (src, ts, key) => { RL.off(); if (!pts || !src || !src.length) return false; const gl = renderer.getContext();
    if (!(typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext)) return false;
    const g = pts.geometry, N = g.attributes.position.count, n = src.length, TW = RL.TW, TH = Math.max(1, Math.ceil(n / TW));
    let F = g.attributes.aLMc, Tt = g.attributes.aLMt, Sl = g.attributes.aLSl;
    if (!F || F.count !== N){ F = new THREE.BufferAttribute(new Float32Array(N), 1); g.setAttribute('aLMc', F); }
    if (!Tt || Tt.count !== N){ Tt = new THREE.BufferAttribute(new Float32Array(N), 1); g.setAttribute('aLMt', Tt); }
    if (!Sl || Sl.count !== N){ Sl = new THREE.BufferAttribute(new Float32Array(N), 1); g.setAttribute('aLSl', Sl); }
    F.array.fill(0); Tt.array.fill(-1); Sl.array.fill(-1); const ix = new Uint32Array(n);
    for (let j = 0; j < n; j++){ const i = src[j]; if (i < 0 || i >= N) return false; F.array[i] = 1; Tt.array[i] = ts[j]; Sl.array[i] = j; ix[j] = i; }
    F.needsUpdate = Tt.needsUpdate = Sl.needsUpdate = true;
    // each carried particle's place in the world (the room's furniture is held still), so lm.js projects it through this frame's camera
    pts.updateMatrixWorld(true); const WP = new Float32Array(n * 3), wv = new THREE.Vector3(), P = g.attributes.position;
    for (let j = 0; j < n; j++){ wv.set(P.getX(ix[j]), P.getY(ix[j]), P.getZ(ix[j])).applyMatrix4(pts.matrixWorld); WP[j * 3] = wv.x; WP[j * 3 + 1] = wv.y; WP[j * 3 + 2] = wv.z; }
    const sg = new THREE.BufferGeometry(); for (const k in g.attributes) sg.setAttribute(k, g.attributes[k]); sg.setIndex(new THREE.BufferAttribute(ix, 1));
    const tail = `
      { vec4 cp = gl_Position; float ok = step(0.0001, cp.w) * step(uKCull, vB) * step(0.01, gl_PointSize);
        vL = vec4(cp.xy / max(cp.w, 1e-6), vB * ok, gl_PointSize);
        gl_Position = vec4((mod(aLSl, ${TW}.0) + 0.5) / ${TW}.0 * 2.0 - 1.0, (floor(aLSl / ${TW}.0) + 0.5) / ${TH}.0 * 2.0 - 1.0, 0.0, 1.0); gl_PointSize = 1.0; }
    }`;
    const vs = 'varying vec4 vL; attribute float aLSl;\n' + kMat.vertexShader.replace(/\}\s*$/, tail), fs = 'varying vec4 vL; void main(){ gl_FragColor = vL; }';
    const m = new THREE.ShaderMaterial({ uniforms: kMat.uniforms, vertexShader: vs, fragmentShader: fs, blending: THREE.NoBlending, depthTest: false, depthWrite: false });
    const p = new THREE.Points(sg, m); p.frustumCulled = false; p.matrixAutoUpdate = false; const sc = new THREE.Scene(); sc.add(p);
    const rt = new THREE.WebGLRenderTarget(TW, TH, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const sz = TW * TH * 4, pb = [0, 1, 2].map(() => { const buf = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.bufferData(gl.PIXEL_PACK_BUFFER, sz * 4, gl.STREAM_READ); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); return { buf, sync: null }; });
    rlG = { sg, m, p, sc, rt, pb, k: 0, sz }; RL.data = new Float32Array(sz); RL.TW = TW; RL.TH = TH; RL.n = n; RL.key = key || ''; RL.wpos = WP; RL.cam = camera; RL.seaHost = true; RL.ready = false; RL.stamp = 0; RL.on = true; return true; };
  RL.off = () => { RL.on = false; RL.ready = false; RL.free(); };
  RL.tick = () => { if (!RL.on || !rlG || !pts) return; const gl = renderer.getContext(), G = rlG, u = kMat.uniforms;
    // collect the newest finished read (oldest first, so the newest wins)
    for (let q = 1; q <= G.pb.length; q++){ const b = G.pb[(G.k + q) % G.pb.length]; if (!b.sync) continue; const st = gl.clientWaitSync(b.sync, 0, 0);
      if (st === gl.WAIT_FAILED){ gl.deleteSync(b.sync); b.sync = null; continue; } if (st === gl.TIMEOUT_EXPIRED) continue;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b.buf); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, RL.data); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteSync(b.sync); b.sync = null;
      RL.minPx = b.minPx; RL.bright = b.bright; RL.stamp++; RL.ready = true; }
    const b = G.pb[G.k]; if (b.sync){ gl.deleteSync(b.sync); b.sync = null; }   // still busy: this slot is reused (its read is dropped)
    const rt0 = renderer.getRenderTarget(), cc0 = renderer.getClearColor(new THREE.Color()), ca0 = renderer.getClearAlpha();
    G.p.matrixWorld.copy(pts.matrixWorld); renderer.setRenderTarget(G.rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(G.sc, camera);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b.buf); gl.readPixels(0, 0, RL.TW, RL.TH, gl.RGBA, gl.FLOAT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    b.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    // the room's smallest point size (its core scale is size / minPx, clamped 1 to 4) and the light, as they were for this read
    b.minPx = u.uMinPx.value * u.uPR.value * 3.0 * u.uHk.value * 0.55 * u.uLMin.value; b.bright = u.uBright.value;
    renderer.setRenderTarget(rt0); renderer.setClearColor(cc0, ca0); G.k = (G.k + 1) % G.pb.length; };
  window.__axRoomPts = (n = 8000) => { if (!pts) return []; const g = pts.geometry, K = g.attributes.aKind, T = g.attributes.aTo; if (!K || !T) return [];
    const r = BR(el.canvas), v = new THREE.Vector3(), out = [], idx = []; pts.updateMatrixWorld(true);
    for (let i = 0; i < K.count; i++){ const k = K.getX(i); if ((k > 15.5 && k < 19.5) || k > 30.5) idx.push(i); }
    for (let j = 0; j < idx.length && out.length < n; j += Math.max(1, Math.floor(idx.length / n))){ const i = idx[j]; v.set(T.getX(i), T.getY(i), T.getZ(i)).applyMatrix4(pts.matrixWorld).project(camera);
      if (v.z < -1 || v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) continue; out.push([r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]); }
    return out; };
  // (24 Nov) trust and security: give each particle on screen a place on a card. Targets come from tsec.js as screen points per
  // card (order: SOC 2, row 1 left to right, row 2 left to right). The room's own particles go first, then the rest on screen, up
  // to mPull; the top of the screen feeds the SOC 2 card, the middle row 1, the bottom row 2, left to right within each
  /* (4 Dec) the morph's setup as a generator: start() runs it at once; the idle preparation in L runs it a few milliseconds at a time */
  window.__axMorph = { start(T){ const g = this.gen(T); let r; do { r = g.next(); } while (!r.done); return r.value; }, *gen(T){ if (!pts || !T || !T.cards) return false; const g = pts.geometry, K = g.attributes.aKind, TO = g.attributes.aTo, P = g.attributes.position, MT = g.attributes.aMT, MD = g.attributes.aMD; if (!MT || !MD) return false;
      const r = BR(el.canvas), W = r.width, H = r.height, v = new THREE.Vector3(); pts.updateMatrixWorld(true); camera.updateMatrixWorld(true);
      const mvm = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, pts.matrixWorld), room = [], rest = [];
      // the room's centre view (where the way back lands): the camera lPose gives with no zone, no turn and no dim
      let ovw = null; if (lRoomB){ const sv = [lFw.x, lTn.x, lDy.x, lFd.x, lDrag.x]; lFw.x = lTn.x = lDy.x = lFd.x = lDrag.x = 0; const oc = camera.clone(), S0 = (C.kSize ?? 1) * 0.8; lPose(S0, _lc, _lt); lFw.x = sv[0]; lTn.x = sv[1]; lDy.x = sv[2]; lFd.x = sv[3]; lDrag.x = sv[4];   /* (2 Dec, mobile) the centre view on mobile too (the thumb turn left out) */
        oc.position.copy(_lc); oc.lookAt(_lt); oc.updateMatrixWorld(true); ovw = new THREE.Matrix4().multiplyMatrices(oc.matrixWorldInverse, pts.matrixWorld); ovw.pj = oc.projectionMatrix; }
      const v2 = new THREE.Vector3(), inOv = (i, f) => { v2.set(f ? TO.getX(i) : P.getX(i), f ? TO.getY(i) : P.getY(i), f ? TO.getZ(i) : P.getZ(i)).applyMatrix4(ovw); if (-v2.z <= 0.05) return false; v2.applyMatrix4(ovw.pj); return Math.abs(v2.x) <= 1.1 && Math.abs(v2.y) <= 1.1; };
      /* (4 Dec) to the sea, with the way down going home (lHomeFwd), the room is taken as the centre view shows it: the camera is on its way
         there, and the setup no longer depends on the zone or desk the visitor is at, so it can be made ahead of time in L (mPrepHome) */
      const useHome = !!(T.pts && ovw && (C.mHomeFwd ?? 1) && (C.mPrepHome ?? 1)), mvU = useHome ? ovw : mvm, pjU = useHome ? ovw.pj : camera.projectionMatrix;
      for (let i = 0; i < K.count; i++){ if ((i & 32767) === 32767) yield 0; const k = K.getX(i); MD.setXYZW(i, -1, 0, 0, 0); const f = k > 1.5 && k < 2.5; v.set(f ? TO.getX(i) : P.getX(i), f ? TO.getY(i) : P.getY(i), f ? TO.getZ(i) : P.getZ(i)).applyMatrix4(mvU); const dz = -v.z; if (dz <= 0.05) continue;
        v.applyMatrix4(pjU); const onS = !(Math.abs(v.x) > 1.3 || Math.abs(v.y) > 1.3);
        // (2 Dec, Krispin: the Advisors area faded in on the way back) the way back lands on the room's centre view (lHome), which shows parts
        // that were off screen from a desk: those take part too (they leave from and return to beyond the edge of this view)
        if (!onS && !(ovw && inOv(i, f))) continue; ((k > 15.5 && k < 19.5) || k > 29.5 ? room : rest).push([i, Math.min(W * 1.15, Math.max(-W * 0.15, (v.x + 1) / 2 * W)), Math.min(H * 1.15, Math.max(-H * 0.15, (1 - v.y) / 2 * H)), dz]); }   // in view, a little past the edges too (plants cut by the frame)
      // (2 Dec, QA 30, Krispin: the whole room turns into the slabs, both ways) before: only the top screen band of the room went to the
      // SOC 2 slab and the building to the wall up to its places; about three quarters of what was on screen faded. Now every particle on
      // screen gets a place, by where it stands: outside the slabs' footprint, to the wall blocks near it (as many as the wall holds);
      // everything else to the slab under its spot once the screen is mapped onto the slabs' area (top band SOC 2, then the two rows,
      // left, centre, right). Rows keep their drop: their particles land above the slab and fall in with it (aMD.z 1). Off screen fades
      /* (3 Dec, Krispin: the sea formed section by section, with a hard edge) the sea (msea.js) gives one list of points [x, y, arrival]:
         each room particle goes to a point near its own place on screen (both ordered by fine rows, then left to right) and leaves at
         that point's own arrival, a soft mix of height, a slow noise field and chance, so the room dissolves into the surface evenly */
      /* (4 Dec, Krispin 12:24, L to M fix A) to the sea every particle keeps its own brightness (mSeaKeepB 1): the slabs' rule lifted all
         of them to uMBr, so the city and tower hidden in L (95k of 144k on screen) lit up mid-flight as the central pillar and the fog */
      if (T.pts){ const all0 = room.concat(rest), tp = T.pts, nt = tp.length / 3; if (!nt || !all0.length) return false;
        /* (3 Dec, Krispin's log 15:41) each room particle now goes to a sea point in its own screen cell (40 px), or the nearest cell that has
           one, so every particle travels a short way and the room dissolves where it stands (the rank mapping pulled the room up the screen,
           and its sort took 360 ms) */
        const zs0 = all0.map(q => q[3]).sort((a, b) => a - b), D0 = zs0[Math.floor(zs0.length / 2)] || 5, th0 = Math.tan(camera.fov * Math.PI / 360), A0 = W / H;
        const CS = 40, NX = Math.ceil(W / CS) + 1, NY = Math.ceil(H / CS) + 1, cell = Array.from({ length: NX * NY }, () => []);
        for (let j = 0; j < nt; j++){ const cx = Math.min(NX - 1, Math.max(0, Math.floor(tp[j * 3] / CS))), cy = Math.min(NY - 1, Math.max(0, Math.floor(tp[j * 3 + 1] / CS))); cell[cy * NX + cx].push(j); }
        const pick = (x, y) => { const cx = Math.min(NX - 1, Math.max(0, Math.floor(x / CS))), cy = Math.min(NY - 1, Math.max(0, Math.floor(y / CS)));
          for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= NX || Y >= NY) continue; const c = cell[Y * NX + X]; if (c.length) return c[Math.floor(Math.random() * c.length)]; }
          return Math.floor(Math.random() * nt); };
        /* (4 Dec, Krispin 12:37) as the slabs did: the screen is mapped onto the sea's whole area. The sea's points are split into mSeaBands
           bands by height; the room's particles, ordered top to bottom, are split over the bands in proportion to each band's points; in a
           band, both ordered left to right, each particle takes the point at its share. The room spreads over the screen into the waves,
           so it leaves no outline (the 40 px cells kept every particle inside the room's outline). mSeaMap 0 brings the cells back */
        let tgt = null;
        if ((C.mSeaMap ?? 1) === 1){ const NB = Math.max(1, Math.round(C.mSeaBands ?? 24)), M = all0.length;
          /* (4 Dec, Krispin's log: setup 395 ms, a 431 ms frame) no full sorts: the room's particles are ordered top to bottom by a counting
             sort on whole pixels, the sea's points are dealt into bands; only each band is sorted left to right, on typed arrays */
          const bandOf = new Int32Array(nt), bCnt = new Int32Array(NB); for (let j = 0; j < nt; j++){ const b = Math.min(NB - 1, Math.max(0, Math.floor(tp[j * 3 + 1] / H * NB))); bandOf[j] = b; bCnt[b]++; }
          const bStart = new Int32Array(NB + 1); for (let b = 0; b < NB; b++) bStart[b + 1] = bStart[b] + bCnt[b];
          const bPts = new Int32Array(nt), fill = bStart.slice(0, NB); for (let j = 0; j < nt; j++) bPts[fill[bandOf[j]]++] = j;
          const Y0 = -0.15 * H, NYB = Math.ceil(1.3 * H) + 2, yCnt = new Int32Array(NYB + 1), yb = new Int32Array(M), xs = new Float32Array(M);
          for (let n = 0; n < M; n++){ const q = all0[n]; xs[n] = q[1]; const b = Math.min(NYB - 1, Math.max(0, Math.floor(q[2] - Y0))); yb[n] = b; yCnt[b + 1]++; }
          for (let b = 0; b < NYB; b++) yCnt[b + 1] += yCnt[b];
          const ord = new Int32Array(M); for (let n = 0; n < M; n++) ord[yCnt[yb[n]]++] = n;
          tgt = new Int32Array(M); let k = 0, acc = 0;
          for (let b = 0; b < NB; b++){ const c0 = bStart[b], c1 = bStart[b + 1], nb = c1 - c0; if (!nb) continue; acc += nb; const end = b === NB - 1 ? M : Math.round(M * acc / nt); if (end <= k) continue;
            const grp = ord.slice(k, end).sort((a1, b1) => xs[a1] - xs[b1]), bp = bPts.slice(c0, c1).sort((a1, b1) => tp[a1 * 3] - tp[b1 * 3]), ng = grp.length;
            for (let g = 0; g < ng; g++) tgt[grp[g]] = bp[Math.min(nb - 1, nb >= ng ? Math.floor((g + 0.5) * nb / ng) : Math.floor((g + Math.random()) * nb / ng))];   /* (4 Dec, 19:36) its own point where the band has enough */
            k = end; yield 0; } }
        yield 0;
        const asg = new Int32Array(all0.length);
        for (let n = 0; n < all0.length; n++){ if ((n & 32767) === 32767) yield 0; const [i, x, y] = all0[n], j0 = tgt ? tgt[n] : pick(x, y), q = j0 * 3, nx = tp[q] / W * 2 - 1, ny = 1 - tp[q + 1] / H * 2; asg[n] = j0;
          const Dz = (C.mSeaOwnZ ?? 0) ? Math.max(0.5, all0[n][3]) : D0; MT.setXYZ(i, nx * Dz * th0 * A0, ny * Dz * th0, -Dz); MD.setXYZW(i, tp[q + 2], (Math.random() * 2 - 1) * (C.mSeaCurve ?? 0), 0, 0); }   /* (4 Dec, Sara call item 5, A) straight paths to the sea (mSeaCurve 0): the sideways bend turned the outward paths into rings round the centre, the warp hole */
        if (T.assign) T.assign(asg); window.__axMorphN = [room.length, rest.length, all0.length, 0, 'sea']; kMat.uniforms.uMKeep.value = (C.mSeaKeepB ?? 1) ? 1 : 0; kMat.uniforms.uMDis.value = C.mSeaDis ?? 0;   /* (4 Dec, Krispin 19:06) no fade: every room particle stays lit and becomes the waves, as with the slabs (1 = the dissolve of option A) */ kMat.uniforms.uMUpAll.value = (C.mSeaUpRule ?? 1) ? 1 : 0; MT.needsUpdate = true; MD.needsUpdate = true; kMat.uniforms.uMFall.value = 0; kMat.uniforms.uMLock.value = T.lock ?? 0.1; return true; }
      kMat.uniforms.uMKeep.value = 0; kMat.uniforms.uMUpAll.value = 0; kMat.uniforms.uMDis.value = 0;
      const all = room.concat(rest), CB = T.cards.map(c => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; if (c) for (let j = 0; j < c.length; j += 2){ x0 = Math.min(x0, c[j]); x1 = Math.max(x1, c[j]); y0 = Math.min(y0, c[j + 1]); y1 = Math.max(y1, c[j + 1]); } return [x0, y0, x1, y1]; });
      const G0 = CB.reduce((g, b) => [Math.min(g[0], b[0]), Math.min(g[1], b[1]), Math.max(g[2], b[2]), Math.max(g[3], b[3])], [1e9, 1e9, -1e9, -1e9]), gpad = C.mAllPad ?? 24;
      const inG = q => q[1] >= G0[0] - gpad && q[1] <= G0[2] + gpad && q[2] >= G0[1] - gpad && q[2] <= G0[3] + gpad;
      const outs = [], ins = []; all.forEach(q => (inG(q) ? ins : outs).push(q));
      const WT = T.wall || [], nt = WT.length / 3, toWall = outs.slice(0, Math.min(nt, outs.length)), toCards = ins.concat(outs.slice(toWall.length)); window.__axMorphW = 0;
      if (toWall.length){ const D0 = (() => { const z = toWall.map(q => q[3]).sort((a, b) => a - b); return z[Math.floor(z.length / 2)] || 5; })(), th0 = Math.tan(camera.fov * Math.PI / 360), A0 = W / H;
        const m = toWall.length, sp = toWall.slice(), tg = []; const stp = nt / m; for (let j = 0; j < m; j++){ const q = Math.floor(j * stp) * 3; tg.push([WT[q], WT[q + 1], WT[q + 2]]); }
        const RB = 12, band = (y) => Math.min(RB - 1, Math.max(0, Math.floor(y / H * RB))), ord = (a, b) => (band(a[1]) - band(b[1])) || (a[0] - b[0]);
        sp.sort((a, b) => ord([a[1], a[2]], [b[1], b[2]])); tg.sort(ord);
        sp.forEach(([i], j) => { const [sx, sy, ar] = tg[j], nx = sx / W * 2 - 1, ny = 1 - sy / H * 2; MT.setXYZ(i, nx * D0 * th0 * A0, ny * D0 * th0, -D0); MD.setXYZW(i, ar, (Math.random() * 2 - 1) * (C.mCurve ?? 1), 0, 1); });
        window.__axMorphW = m; }
      // in proportion to the slabs' sizes, keeping the order on screen: top to bottom split into the slab rows (SOC 2, then the two rows),
      // each row's share left to right split into its slabs
      const per = T.cards.map(() => []), live = CB.map((b, c) => !!(T.cards[c] && T.cards[c].length)), nT = T.cards.map(c => c ? c.length / 2 : 0);
      const ordC = CB.map((b, c) => c).filter(c => live[c]).sort((a, b) => (CB[a][1] + CB[a][3]) - (CB[b][1] + CB[b][3])), rows = [];
      ordC.forEach(c => { const cy = (CB[c][1] + CB[c][3]) / 2, r = rows[rows.length - 1]; if (r && Math.abs(cy - r.cy) < (C.mAllRowTol ?? 40)) r.cs.push(c); else rows.push({ cy, cs: [c] }); });
      rows.forEach(r => r.cs.sort((a, b) => CB[a][0] - CB[b][0]));
      const totT = ordC.reduce((s2, c) => s2 + nT[c], 0) || 1, byY = toCards.slice().sort((a, b) => a[2] - b[2]); let o = 0;
      rows.forEach((r, ri) => { const rT = r.cs.reduce((s2, c) => s2 + nT[c], 0), n = ri === rows.length - 1 ? byY.length - o : Math.round(byY.length * rT / totT), grp = byY.slice(o, o + n).sort((a, b) => a[1] - b[1]); o += n; let o2 = 0;
        r.cs.forEach((c, ci) => { const m = ci === r.cs.length - 1 ? grp.length - o2 : Math.round(grp.length * nT[c] / (rT || 1)); per[c] = grp.slice(o2, o2 + m); o2 += m; }); });
      const zs = toCards.map(q => q[3]).sort((a, b) => a - b), D = zs[Math.floor(zs.length / 2)] || 5, th = Math.tan(camera.fov * Math.PI / 360), A = W / H;
      per.forEach((cs, k) => { const c = T.cards[k]; if (!c || !c.length || !cs.length) return; const tg = []; for (let j = 0; j < c.length; j += 2) tg.push([c[j], c[j + 1]]); tg.sort((a, b) => a[0] - b[0]); cs.sort((a, b) => a[1] - b[1]);
        cs.forEach(([i], ri) => { const [sx, sy] = tg[Math.min(tg.length - 1, Math.floor((ri + Math.random() * 0.999) / cs.length * tg.length))], nx = sx / W * 2 - 1, ny = 1 - sy / H * 2;
          MT.setXYZ(i, nx * D * th * A, ny * D * th, -D); MD.setXYZW(i, (T.a0 ?? 0.22) + k * (T.da ?? 0.06), (Math.random() * 2 - 1) * (C.mCurve ?? 1), k === 0 ? 0 : 1, 0); }); });
      window.__axMorphN = [room.length, rest.length, toCards.length, toWall.length, per.map(x => x.length).join('/')];
      MT.needsUpdate = true; MD.needsUpdate = true; kMat.uniforms.uMFall.value = (T.fallPx || 0) * 2 * D * th / H; kMat.uniforms.uMLock.value = T.lock ?? 0.1; return true; } };
  // warm-up (6 Nov): build the tower and compile its shader while the page is idle, so arriving in K never stalls the scroll
  /* (23 Dec, Octo) the six product collages (1,800 elements) stay out of the page's layout until K is near: one at a time once the page
     is idle, or all at once if K is reached first (CSS: .ax-k-shotc without .is-in) */
  let shotsIn = false; const openShots = all => { if (shotsIn) return; const L = [...document.querySelectorAll('.ax-k-shotc:not(.is-in)')]; if (all || !L.length){ L.forEach(n => n.classList.add('is-in')); shotsIn = true; return; }
    L[0].classList.add('is-in'); setTimeout(openShots, 150); };
  const warm = () => { if (kJob) return; if (!pts || key !== keyOf()){ kJob = octoSlices(buildG(), () => { kJob = null; warmGL(); setTimeout(openShots, 300); }); return; } warmGL(); };
  const warmGL = () => { if (renderer){ const v0 = pts.visible; pts.visible = true; try { renderer.compile(scene, camera); } catch (e) {} pts.visible = v0; } };
  const api = { build, update, off, devHold, step, warm, onPick:null, onStep:null, onSkip:null, onLSkip:null, lp:0, lZone(i){ lAct = i; }, get lMS(){ return lMS; }, lMobOn(){ return lMobOn(); },
    lMobStep(d){ const n = lMS + d; if (n < 0 || n > 3) return false; lMS = n; lMStay = null; return true; },
    // (24 Nov) desktop (Sara's list): in the room each scroll opens the next zone, left to right (advisors, C-suite, operations);
    // past the last one the page carries on, before the first it leaves the room. A click moves the position to the clicked zone
    // (25 Nov) back from trust and security, the scroll down in reverse: the camera holds the last desk's view (as the morph began)
    // with the desk closed (no trigger, no text, no dimming) while the slabs turn back into the room; once the room has formed
    // (lCamOff, called at the end of M) the camera carries on back to the overview
    lClose(){ if (lMobOn()) return; if (lAct >= 0){ lDeskCam = lAct; lRet = 1; } lAct = -1; lPend = -1; },
    lCamOff(){ if (lDeskCam >= 0) lDeskCam = -1; },
    lSig(){ return lAct + ',' + lDeskCam + ',' + lMS; },   // (4 Dec) the room's view state: a prepared morph is redone when it changes
    // (2 Dec, QA 29, option A) back from trust and security while the room is held in the cards (off screen): the camera goes to the
    // centre-back view at once, unseen, so the room forms straight around it (was: formed at the desk, then a 2.4 s turn)
    /* (5 Dec, Krispin 20:50 to 20:54: scrolling up is the way down in reverse, landing in the centre, the camera moving on from Operations
       & Finance without a stop) lSnap: the room's view as M starts down; lRestore: that view back as M starts up (the room is hidden
       under the transition), so the reverse lands on the transition's first frame; lHomeTo(c): the camera from that view to the centre
       on c 0 to 1, driven by the same glide as the reverse */
    lSnap(){ return { a: lAct, dc: lDeskCam, ms: lMS, last: lLast, v: [lFw.x, lTn.x, lDy.x, lFd.x, lDrag.x], z: [lZs[0].x, lZs[1].x] }; },
    lRestore(q){ if (!q) return; lAct = q.a; lPend = -1; lDeskCam = q.dc; lMS = q.ms; lLast = q.last; lRet = 0; lRF = null; lRB = null; lRC = null; lDragT = 0;
      [lFw, lTn, lDy, lFd, lDrag].forEach((o, i) => { o.x = q.v[i]; o.v = 0; }); lZs[0].x = q.z[0]; lZs[1].x = q.z[1]; lZs[0].v = lZs[1].v = 0; },
    lHomeTo(c){ if (!lRC){ lRC = { v: [lFw.x, lTn.x, lDy.x, lFd.x, lDrag.x], c: 0 }; lAct = -1; lPend = -1; lDeskCam = -1; lMS = 0; lRet = 0; lRF = null; lRB = null; }
      lRC.c = Math.min(1, Math.max(0, c)); if (lRC.c >= 1){ [lFw, lTn, lDy, lFd, lDrag].forEach(o => { o.x = 0; o.v = 0; }); lRC = null; } },
    lHome(){ lMS = 0; lMStay = null; lDragT = 0; lDrag.x = 0; lDrag.v = 0; lAct = -1; lPend = -1; lDeskCam = -1; lRet = 0; for (const o of [lFw, lTn, lDy, lFd]){ o.x = 0; o.v = 0; } },
    // (2 Dec, QA 29, Krispin: a turn-round before the cards had settled still went desk, then turn) the room is partly on screen, so
    // the camera cannot jump: it travels from the desk to the centre view as the room forms, on the remaining progress (p0 to 0)
    lHomeFrom(p0){ lMS = 0; lMStay = null; lDragT = 0; lRB = { p0: Math.max(0.05, p0), v: [lFw.x, lTn.x, lDy.x, lFd.x] }; lAct = -1; lPend = -1; lDeskCam = -1; lRet = 0; },
    /* (4 Dec, Krispin 13:10, option a) the way down starts as the way back does: the zone, the desk camera and the room's dimming are
       dropped, and the camera eases from where it is to the centre view over the first mHomeP of the glide, so both directions dissolve
       the same fully lit room from the same view */
    lHomeFwd(){ lMS = 0; lMStay = null; lDragT = 0; lRF = { v: [lFw.x, lTn.x, lDy.x, lFd.x, lDrag.x], pe: Math.max(0.02, C.mHomeP ?? 0.2) }; lRB = null; lAct = -1; lPend = -1; lDeskCam = -1; lRet = 0; },
    lHomeStep(p, dir){ if (lRF){ const w = Math.min(1, Math.max(0, p / lRF.pe)), e = w * w * (3 - 2 * w);
        [lFw, lTn, lDy, lFd, lDrag].forEach((o, i) => { o.x = lRF.v[i] * (1 - e); o.v = 0; }); if (w >= 0.999 || dir < 0) lRF = null; return; }
      if (!lRB) return; if (dir > 0){ lRB = null; return; } const w = Math.min(1, Math.max(0, 1 - p / lRB.p0)), e = w * w * (3 - 2 * w);
      [lFw, lTn, lDy, lFd].forEach((o, i) => { o.x = lRB.v[i] * (1 - e); o.v = 0; }); if (w >= 0.999) lRB = null; },
    lAtLast(){ return !lMobOn() && lAct >= 0 && lAct === LMZ[LMZ.length - 1]; },
    // (27 Nov, Krispin) K: a capability is still arriving while its card has not fully opened or its screenshots/snippets are still
    // fading in (the CSS transitions on the shot and its pieces, delays included). Infinite loops inside a snippet do not count
    kBusy(){ if (active < 0 || !cards || root.classList.contains('ax-mobile')) return false; const want = K_TOP[active], ac = cards.find(c => +c.getAttribute('data-ax-k') === want);
      if (!ac || !ac.classList.contains('is-active') || fc.x < 0.99) return true;
      const sh = shots && shots.find(x => +x.getAttribute('data-ax-k-shot') === want); if (!sh) return false; if (!sh.classList.contains('is-active')) return true;
      return sh.getAnimations({ subtree: true }).some(an => (typeof CSSTransition !== 'undefined' && an instanceof CSSTransition) && an.playState !== 'finished' && an.playState !== 'idle'); },
    lStep(d){ if (lMobOn()) return this.lMobStep(d); if (!(C.lScrollSteps ?? 1)) return false; const cur = lPend >= 0 ? lPend : lAct, n = (cur < 0 ? 0 : LMZ.indexOf(cur) + 1) + d; if (n < 0 || n > 3) return false;
      // (24 Nov) Krispin: the open zone closes first (the camera steps back out and turns back), then the next opens, as a click out and a click on the next would
      const nz = n ? LMZ[n - 1] : -1; lAct = nz; lPend = -1; lDeskCam = -1; return true; },   // (25 Nov) desk to desk directly (Krispin: no backing out into the office)
    lBusy(){ if (lMobOn()) return Math.abs(lTn.x - lTg[0]) > (C.lMobSettleDeg ?? 1.5) || Math.abs(lDy.x - lTg[1]) > 0.03 || Math.abs(lFw.x - lTg[2]) > 0.03;   /* (8 Dec, Krispin) mobile: no step until the camera has arrived */ const zt = lZp[lAct] || [0, 0]; return lPend >= 0 || (lAct >= 0 ? Math.abs(lFw.x - (lAct === lMid ? (C.lFwdC ?? 0.47) : (C.lFwdS ?? 0.35))) > 0.04 || Math.abs(lZs[0].x - zt[0]) + Math.abs(lZs[1].x - zt[1]) > 0.05 || Math.abs(lTn.x - lTnT) > 2 : lFw.x > 0.02); }, get lDbg(){ return { tn:lTn.x, tnT:lTnT, fw:lFw.x, act:lAct, tw:ltr[0] && ltr[0].tx.offsetWidth }; }, get pts(){ return pts; }, get count(){ return pts ? pts.geometry.attributes.position.count : 0; } };
  return api;
})();

if (DEV) window.__axK = () => ({ n: kObj.count, l: kObj.lDbg });
function setStatics(){
diffGraph.update();
scene.background.set(C.colBg); drawWordmark();
U.uCoreCol.value.set(C.colCore); U.uPulseAmt.value = C.pulseAmt; U.uPulseSpeed.value = C.pulseSpeed;
U.uSize.value = C.size; U.uMinPx.value = C.minPx; U.uCore.value = C.core; U.uCoreK.value = 70 / (C.coreSize * C.coreSize);
U.uBright.value = C.bright; U.uDepthFade.value = C.depthFade;
U.uFocusRange.value = C.focusRange; U.uBlurNear.value = C.blurNear; U.uBlurFar.value = C.blurFar;
U.uMaskY.value = C.maskY; U.uMaskR.value = C.maskR; U.uMaskFeather.value = C.maskFeather; U.uMaskAspect.value = C.maskAspect; U.uMaskAngle.value = C.maskAngle * Math.PI / 180;
U.uInsFreq.value = C.insFlowFreq; U.uInsRoll.value = C.insFlowRoll; U.uInsVar.value = C.insVar; U.uInsInd.value = C.insInd; U.uInsTurb.value = C.insTurb; U.uInsTurbS.value = C.insTurbS; U.uInsCalm.value = C.insCalm;
U.uPivX.value = C.pPivX; U.uPivY.value = C.pPivY; U.uPillarLen.value = C.pLen; U.uWaist.value = C.pWaist; U.uWaistAt.value = C.pWaistAt;
U.uSphStagger.value = C.sphStagger; U.uSphOrg.value.set(C.sphJit, C.sphStrandT, C.sphWander); U.uSphMass.value = C.sphMass;
U.uChains.value = Math.max(1, Math.round(C.insChains)); U.uGeoNode.value = C.geoNode; U.uGeoGap.value = C.geoGap;
U.uCurAmt.value = C.curAmt; U.uCurVar.value = C.curVar;
U.uBrkSeg.value = C.hBrkSeg ?? 8; U.uBrkDrift.value = C.hBrkDrift ?? 0.6; U.uBrkAlign.value = C.hBrkAlign ?? 0; U.uBrkFall.value = C.hBrkFall ?? 0.5; U.uBrkWarp.value = C.hBrkWarp ?? 0.35;
U.uBrkLobe.value = C.hBrkLobe ?? 0.25; U.uBrkScatter.value = C.hBrkScatter ?? 1;
U.uSolPer.value = C.iLoopsPer ?? 2; U.uSolTube.value = C.iTube ?? 1.1; U.uSolFlat.value = C.iFlat ?? 1; U.uSolTwist.value = (C.iTwist ?? 30) * Math.PI / 180;
U.uSolYaw.value = (C.iYaw ?? 28) * Math.PI / 180; U.uSolPitch.value = (C.iPitch ?? 6) * Math.PI / 180; U.uSolSize.value = C.iSize ?? 1.15; U.uSolThick.value = C.iThick ?? 0.03;
U.uSolFillB.value = C.iFill ?? 0.35; U.uSolDust.value = C.iDust ?? 0.6; U.uSolSwirl.value = (C.iSwirl ?? 180) * Math.PI / 180; U.uSolFlash.value = C.iFlash ?? 2; U.uSolStag.value = C.iStagger ?? 0.6; U.uSolDofFar.value = C.iDofFar ?? 0.6; U.uSolTimeVar.value = C.iTimeVar ?? 1; U.uSolPointR.value = C.iPointR ?? 0.035; U.uSolPointPx.value = C.iPointPx ?? 1; U.uSolKnotR.value = C.iKnotR ?? 0.3; U.uSolKnotW.value = C.iKnotW ?? 0.008; U.uSolLumpy.value = C.iLumpy ?? 1; U.uSolKnotRot.value = C.iKnotRot ?? 4; U.uSolKnotLoose.value = C.iKnotLoose ?? 0.6; U.uSolKnotKick.value = C.iKnotKick ?? 2; U.uSolSurge.value = Math.max(0.2, C.iSurge ?? 1.8); U.uSolWhip.value = C.iWhip ?? 0.12; U.uSolSettle.value = C.iSettle ?? 0.35; U.uSolSweep.value = C.iSweep ?? 1.2; U.uSolLeftKeep.value = C.iLeftKeep ?? 0.7; U.uSolCloudSize.value = C.iCloudSize ?? 0.85; U.uSolLeftPull.value = C.iLeftPull ?? 0.7; U.uSolCloud.value = C.iCloud ?? 0.8; U.uSolOrbit.value = C.iOrbit ?? 0.6; U.uSolLeftB.value = C.iLeftB ?? 0.6; U.uSolKnotWind.value = C.iKnotWind ?? 3; U.uSolKnotTwist.value = C.iKnotTwist ?? 1; U.uSolKnotSpin.value = C.iKnotSpin ?? 0.15; U.uSolDrawLag.value = Math.max(0.02, C.iDrawLag ?? 0.25); U.uSolTip.value = C.iTip ?? 1.5;
{ const gm = (C.iMode ?? 0) >= 0.5; U.uSolMode.value = gm ? 1 : 0;   // Growth version (2 Nov): its own settings (iG...); the Knot version's settings stay as locked
  U.uSolOrder.value = C.iGOrder ?? 0.5; U.uSolGrowDir.value = (C.iGDir ?? 1) >= 0 ? 1 : -1; U.uSolCoreLen.value = C.iGCoreLen ?? 0.1; U.uSolCorePx.value = C.iGCorePx ?? 0.8; U.uSolCoreB.value = C.iGCoreB ?? 0.6; U.uSolSuckR.value = C.iGReach ?? 2.5; U.uSolSuckK.value = C.iGSuck ?? 0.4; U.uSolCurl.value = (C.iGCurl ?? 40) * Math.PI / 180; U.uSolWob.value = C.iGWobble ?? 0.03; U.uSolStreak.value = C.iGStreak ?? 0.8; U.uSolCoreR.value = C.iGCoreR ?? 0.32; U.uSolCoreWind.value = C.iGCoreWind ?? 1.5; U.uSolCoreSoft.value = C.iGCoreSoft ?? 0.12; U.uSolLight.value = C.iGLight ?? 0.15; U.uSolLightR.value = C.iGLightR ?? 0.2; U.uSolLightB.value = C.iGLightB ?? 1.2; U.uSolSpiral.value = C.iGSpiral ?? 1.6; U.uSolReel.value = Math.min(0.5, C.iGReel ?? 0.15); U.uSolKTurn.value = C.iGKnotTurn ?? 2.5; U.uSolCoreKeep.value = C.iGCoreKeep ?? 1; U.uSolLeftIn.value = C.iGLeftIn ?? 1; U.uSolKOrb.value = C.iGKnotOrbit ?? 0.6; U.uSolKTilt.value = C.iGKnotTilt ?? 0.35; U.uSolKEcc.value = C.iGKnotUneven ?? 0; U.uSolKArc.value = Math.min(1, Math.max(0.1, C.iGKnotArc ?? 1)); U.uSolKTex.value = C.iGKnotTexture ?? 0; U.uSolKLoose.value = C.iGKnotLoosen ?? 0; U.uSolHeartGrow.value = C.iGHeartSpread ?? 0; U.uSolResuck.value = C.iGResuck ?? 0; U.uSolResuckLead.value = Math.max(0.03, C.iGResuckLead ?? 0.3); U.uSolJoin.value = (C.iMode ?? 0) >= 0.5 ? (C.iGJoin ?? 0) : 0; U.uSolUnify.value = C.iGUnify ?? 0;
  // (3 Dec, Krispin) organic sprouting (iGRand 1): loops keep their order round the ring (iGOrder), each start is placed in its own
  // slot with a random offset (iGStartJit, share of a slot), and each loop grows at its own speed (iGDurVar: up to that share slower)
  { const nL = Math.max(1, Math.round(C.insChains)) * Math.max(1, Math.round(C.iLoopsPer ?? 2)), on = (C.iGRand ?? 0) ? 1 : 0; U.uSolGRand.value = on; U.uSolGSet.value = Math.min(1, Math.max(0, C.iGSettle ?? 1)); U.uSolGSetP.value = Math.max(1, C.iGSettleP ?? 4);
    if (on){ let sd = (C.iGSeed ?? 7) * 2654435761 >>> 0; const rnd = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = sd; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      const o = C.iGOrder ?? 0.5, key = [], jit = Math.min(1.9, Math.max(0, C.iGStartJit ?? 0.8)), dv = Math.min(0.8, Math.max(0, C.iGDurVar ?? 0.45));
      for (let i = 0; i < nL; i++) key.push({ i, k: rnd() * (1 - o) + ((i + 0.5) / nL) * o });
      key.sort((a, b) => a.k - b.k).forEach((e, r) => { const st = Math.min(1, Math.max(0, (r + 0.5 + jit * (rnd() - 0.5)) / nL)); U.uSolGSt.value[e.i].set(st, 1 - dv * rnd()); }); } }
  if (gm){ U.uSolSwirl.value = (C.iGSwirl ?? 0) * Math.PI / 180; U.uSolKnotRot.value = 0; U.uSolWhip.value = 0; U.uSolSweep.value = C.iGSweep ?? 0.2; U.uSolOrbit.value = C.iGOrbit ?? 0.2; U.uSolLeftKeep.value = C.iGLeftKeep ?? 0.35; U.uSolStag.value = C.iGStagger ?? 1.2; } }
U.uSolMaskC.value.set(C.iMaskX ?? 0.4, C.iMaskY ?? 0.3); U.uSolMaskR.value = C.iMaskR ?? 0.5; U.uSolMaskF.value = Math.max(0.01, C.iMaskFeather ?? 0.8); U.uSolMaskA.value = Math.max(0.1, C.iMaskAspect ?? 1); U.uSolMaskAng.value = (C.iMaskAngle ?? 0) * Math.PI / 180;
U.uSolFlowVar.value = C.iFlowVar ?? 0.3; U.uSolLoose.value = C.iLoose ?? 0.3; U.uSolLooseR.value = C.iLooseR ?? 0.03; U.uSolLooseB.value = C.iLooseB ?? 0.6; U.uSolWander.value = C.iWander ?? 0.5;
U.uBrkKeep.value = C.hBrkKeep ?? 0.5; U.uBrkStyle.value = C.hBrkStyle ?? 0; U.uBrkDust.value = C.hBrkDust ?? 0.75; U.uBrkGap.value = C.hBrkGap ?? 0.35;
}
setStatics();

// ---------- Copy blocks and geodesic organisation ----------
const cbStartPx = i => C.cb1Px + i * (C.cbFadePx + C.cbHoldPx);
let copyPos = 0;   // 0 to 1 over the copy scroll past keyframe E
// (20 Nov) E steps: E1 at the start of the copy stretch, then E2, E3 and E4 every eStepPx; each item (and its projector) builds over
// the whole step, so a triggered step plays the change from start to end
const eStepPx = () => Math.max(100, C.eStepPx ?? 1000), eOn = () => (C.eStepsOn ?? 1) && !isStatic;
let eFitK = 0, eFitA = 0, eFz = null, eSz = null, eMob = null;   // eMob: (7 Dec) mobile E1 sphere on screen (px per unit, centre y)
   // eFz: (25 Nov) the fit frozen at the start of F   // (24 Nov) E fit: screen px per world unit along the camera right, and the screen x of sphX 0 (last frame)
const cbTarget = i => { if (eOn()) return smoother(clamp01((copyPos * C.copyPx - i * eStepPx()) / eStepPx()));
  const k = clamp01((copyPos * C.copyPx - cbStartPx(i)) / Math.max(1, C.cbFadePx)); return smoother(k); };
const cbE = [0, 0, 0], geoE = [0, 0, 0], geoV = [0, 0, 0];
let geoUnwind = 0;
const GEO_POLES = [[0.42, 0.80, 0.43], [-0.85, 0.05, 0.52], [0.40, -0.50, 0.77]].map(a => new THREE.Vector3(...a).normalize());
const _gS = new THREE.Matrix4(), _gT = new THREE.Matrix4(), _gR = new THREE.Matrix4(), _gQ = new THREE.Quaternion(), _gQk = new THREE.Quaternion(), _gI = new THREE.Quaternion();
const _gY = new THREE.Vector3(0, 1, 0), _gX = new THREE.Vector3(1, 0, 0), _n = new THREE.Vector3(), _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3(), _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _m = new THREE.Vector3(), _A = new THREE.Vector3();
// Per strand: the rotation that carries its yarn loop frame into its great circle frame, taken part way by the strand's progress.
// Strands 0-3 organise with block one, 4-7 with block two, 8-10 with block three; strands in a family start at different moments.
function geoFrames(){
  const N = U.uChains.value;
  for (let x = 0; x < 16; x++){
    const fi = x + 0.5, zz = 1 - 2 * fi / N, rr = Math.sqrt(Math.max(0, 1 - zz * zz)), ph = 2.39996 * x;
    _n.set(rr * Math.cos(ph), zz, rr * Math.sin(ph)); _e1.crossVectors(_n, Math.abs(_n.y) < 0.9 ? _gY : _gX).normalize(); _e2.crossVectors(_n, _e1);
    const gf = x < 3.5 ? 0 : (x < 7.5 ? 1 : 2), gn = gf < 1.5 ? 4 : 3, Pp = GEO_POLES[gf];
    _p1.crossVectors(Pp, Math.abs(Pp.y) < 0.9 ? _gY : _gX).normalize(); _p2.crossVectors(Pp, _p1);
    const ang = Math.PI * (x - gf * 4 + 0.5) / gn + gf * 0.7;
    _m.copy(_p1).multiplyScalar(Math.cos(ang)).addScaledVector(_p2, Math.sin(ang)); _A.crossVectors(Pp, _m);
    const rank = ((Math.sin(x * 12.9898 + 4.1) * 43758.5453) % 1 + 1) % 1;
    let k = clamp01(clamp01(geoE[gf]) * 1.5 - 0.5 * rank); k = k * k * (3 - 2 * k) * (1 - geoUnwind);   // H: the loops unwind
    U.uGeoK.value[x] = k;
    _gS.makeBasis(_e1, _e2, _n); _gT.makeBasis(Pp, _m, _A);
    _gR.copy(_gS).transpose().premultiply(_gT); _gQ.setFromRotationMatrix(_gR); _gQk.slerpQuaternions(_gI, _gQ, k);
    _gR.makeRotationFromQuaternion(_gQk).multiply(_gS); U.uGeoM.value[x].setFromMatrix4(_gR);
  }
}
function stepCb(dt){
  // blocks follow the scroll directly (scrub); the geodesic steps follow the same targets on a slower critically damped spring
  const T2 = Math.max(0.1, C.geoWeight), w2 = 4.6 / T2, k2 = w2 * w2, c2 = 2 * w2, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
  for (let i = 0; i < 3; i++){ const tg = cbTarget(i); cbE[i] = tg;
    for (let j = 0; j < n; j++){ geoV[i] += (k2 * (tg - geoE[i]) - c2 * geoV[i]) * h; geoE[i] += geoV[i] * h; } }
  geoFrames();
}

// ---------- Result claims and sphere turn ----------
const claimsPx = () => (sx() - 1) * C.scrollLen - C.copyPx - C.fPx;
const claimsPxT = () => (warp(seq.target) - 1) * C.scrollLen - C.copyPx - C.fPx;   // (5 Dec) the same from the page's own scroll (not the scene's smoothed scroll, which trails it)   // scroll px past the move into the sphere
const sphTurn = { th:0 };
const sphTurnTarget = () => { if (!(C.claimsOn ?? 1)){ const T = Math.max(1, C.fPx + (C.gPx || 0)); return clamp01((claimsPx() + C.fPx) / T) * (C.fgTurn ?? 360) * Math.PI / 180; }   // (20 Nov) one turn over the whole E4 to G move. (1 Dec) linear in the scroll: the glide's own ease shapes it (the extra smoothstep held it near still for the first 0.5 s)
  const W = Math.max(1, C.clFadePx + C.clHoldPx), px0 = claimsPx(); let a = 0;
  for (let i = 0; i < 3; i++) a += sm((px0 - i * clLen()) / W); return a * C.clTurn * Math.PI / 180; };
// G spin (28 Oct): the pull back drives a spin about the sphere's vertical axis. Scrolling through the pull back spins the sphere up
// (gTurn degrees of drive over the whole pull back, at the speed of the scroll); it then coasts and slows with friction (gSpinCoast:
// time constant in seconds), so it keeps turning after the scroll stops, like a real body with momentum. gSpinMax caps the speed.
const spin = { th:0, w:0, prev:null };
function stepSpin(dt){
  // (3 Nov) the spin carries on through the problem (H): hTurn degrees more drive, easing out over the stretch, same direction as G
  const hk = hLen() ? 1 - Math.pow(1 - hProg, 2) : 0;
  const drive = (gProg * (C.gTurn || 0) + hk * (C.hTurn ?? 0)) * Math.PI / 180;
  if (spin.prev === null) spin.prev = drive;
  const v = dt > 0 ? (drive - spin.prev) / dt : 0; spin.prev = drive;
  const mx = Math.max(0.1, C.gSpinMax ?? 6), vt = Math.max(-mx, Math.min(mx, v * (C.gSpinGain ?? 1)));
  // (1 Dec) QA: going back from G, the reverse drive dragged the still-coasting spin through zero (a stop of about 0.3 s, then the
  // turn back). A drive against the coasting spin now brakes it within about 0.1 s; the spin-up in the new direction follows
  if (v * spin.w < 0 && Math.abs(v) > 0.01) spin.w *= Math.exp(-dt / 0.04);
  else if (Math.abs(vt) > Math.abs(spin.w)) spin.w += (vt - spin.w) * (1 - Math.exp(-dt / 0.25));   // spin up with the scroll
  spin.w *= Math.exp(-dt / Math.max(0.1, C.gSpinCoast ?? 3));   // friction
  if (Math.abs(spin.w) < 1e-4) spin.w = 0;
  spin.th += spin.w * dt;
}

// ---------- Hero, logo slide and dock ----------
// Logo and statement: the logo moves up like a page scroll until its centre reaches the header band's centre line, then
// shrinks into the header. The statement fades out with a blur in place.
function heroGeo(scroll){
  const H = VH(), hh = heroGroupHeight();
  const D = Math.max(1, heroMY * H - hh / 2 - C.heroHdrPx), dockOff = Math.max(0, heroY * H - C.heroHdrPx / 2);
  /* (7 Dec, Krispin's phone: Safari, 393 x 611) on short screens the hero group is taller than its room, so D fell to its 1 px floor
     and the logo's dock point moved about 15 screens down: the logo never docked, the text never faded, the menu button never came.
     The dock point is capped at heroDockMax (0.161, just above 390 x 844's 0.160); 844 and desktop (0.118) are unchanged */
  const rate = Math.max(D / Math.max(1e-4, C.heroSlideTo), dockOff / Math.max(1e-4, C.heroDockMax ?? 0.161)), dockAt = dockOff / rate;
  // (3 Dec, Krispin) front-loaded: the hero runs on an ease-out curve of the scroll up to the end of its move to the header (rise,
  // then slide), quick at the start and settling into the header; past that end the scroll maps one to one (continuous there)
  const hE = dockAt + Math.max(1e-4, C.heroMorph), q = scroll < hE ? hE * (1 - Math.pow(1 - Math.max(0, scroll) / hE, C.heroEaseP ?? 2)) : scroll;
  return { H, off: q * rate, m: clamp01((q - dockAt) / Math.max(1e-4, C.heroMorph)) };
}
function placeWordmark(scroll){
  const dist = Math.max(0.2, Math.max(0.05, P.dist) - C.wmDepth);
  const hH = Math.tan(camera.fov * Math.PI / 360) * dist, hW = hH * camera.aspect;
  const asp = camera.aspect, ratio = WM_H / WM_W;
  const bw = wmHeroW, big = { left:(1 - bw) / 2, width:bw };
  const hdr = { left:GXP(VW()) / Math.max(1, VW()), width:mobile ? C.wmHdrH / ratio / asp : HDR_PX() / ratio / Math.max(1, innerWidth) };
  // (3 Dec, Krispin) the hero follows the page's own scroll position (not the scene's smoothed scroll, which trails it by about
  // 0.4 s in the A to E glide); the logo keeps its own smoothing (wmEase), so the motion stays soft
  const rawU = (st && !isStatic && typeof unitPx === 'function') ? Math.max(0, (scrollY - st.start) / Math.max(1, unitPx())) : scroll;
  const g = heroGeo(rawU), now = performance.now(), dt = wmSm.t ? Math.min(0.1, (now - wmSm.t) / 1000) : 1; wmSm.t = now;
  const a = ease(Math.min(1, Math.max(0.01, C.wmEase)), dt);
  wmSm.off = wmSm.off === null ? g.off : wmSm.off + (g.off - wmSm.off) * a; wmSm.m = wmSm.m === null ? g.m : wmSm.m + (g.m - wmSm.m) * a;
  const lo = Math.min(wmSm.off, Math.max(0, heroY * g.H - C.heroHdrPx / 2));
  const km = clamp01(wmSm.m), e2 = km * km * (3 - 2 * km), es2 = 1 - Math.pow(1 - km, 2.5);
  const cy = (heroY * g.H - lo) / g.H;
  const L2 = big.left + (hdr.left - big.left) * e2, W2 = big.width + (hdr.width - big.width) * es2, h2 = W2 * ratio * asp;
  const w = 2 * hW * W2, hh = w * ratio, wTex = w / (1 - 2 * WM_PAD), hTex = hh / (1 - 2 * WM_PADY);
  for (const m of [wmCol, wmDepth]){ m.scale.set(wTex, hTex, 1); m.position.set(-hW + 2 * hW * L2 + w / 2, -hH + 2 * hH * (1 - cy - h2 / 2) + hh / 2, -dist); }
  { const d2 = (C.wmSvgDock ?? 1) ? (wmDock ? wmSm.m > 0.999 : wmSm.m > 0.9995) : false; if (d2 !== wmDock){ wmDock = d2; wmApply(); } }   /* (16 Dec, Octo, AS-221) docked and at rest in the header: the SVG shows */
  // the logo link sits over the drawn wordmark (screen px), so it can be clicked and shows keyboard focus there
  const k = vpScale(), Wp = VW(), Hp = VH();
  logoRect.x = L2 * Wp * k; logoRect.w = W2 * Wp * k; logoRect.h = logoRect.w * ratio; logoRect.y = (cy * Hp) * k - logoRect.h / 2;
  { const cyd = (heroY * g.H - Math.max(0, heroY * g.H - C.heroHdrPx / 2)) / g.H; logoDock.h = hdr.width * Wp * k * ratio; logoDock.y = (cyd * Hp) * k - logoDock.h / 2; }
}

// ---------- E2 to E4 projectors (20 Nov) ----------
// One projector per item. The newest is large (pjW); earlier ones are small (pjSW), stacked top right in the column; hovering a
// small one makes it large and the newest small until the pointer leaves. Sizes are px at 1440 x 900 and scale with the screen.
// Each projector keeps its line to the sphere (placeholder for the particle strands)
const pj = { cur: null, hov: -1, sph: { x: 0, y: 0, r: 0 } };
// hover: a small projector under the pointer becomes large. It stays large while the pointer is over it or over the place it was
// hovered from (the layout moves under a still pointer, so the swap never flips back and forth); off all projectors, the step's own
// layout returns
window.__axPj = () => { const W = VW(), H = VH(), sc = v => { const q = v.clone().project(camera); return [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; };
  return JSON.stringify({ D: U.uPjD.value.map(d => [d.x, d.y, d.z].map(x => +x.toFixed(2))), bul: U.uPjBul.value, P: U.uPjP.value.map(sc), dir: U.uPjDir.value.map(d => d.toArray().map(x => +x.toFixed(2))), out: U.uPjOut.value.map(d => d.toArray().map(x => +x.toFixed(2))), use: U.uPjUse.value, cap: U.uPjCap.value }); };
const pjIn = (r, x, y, m = 0) => r && x >= r.x - m && x <= r.x + r.w + m && y >= r.y - m && y <= r.y + r.h + m;
addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !pj.cur || !pj.n){ pj.hov = -1; return; }
  const k = vpScale(), x = e.clientX / k, y = e.clientY / k, big = pj.hov >= 0 ? pj.hov : pj.n - 1;
  if (pj.hov >= 0 && (pjIn(pj.slot, x, y) || pjIn(pj.cur[pj.hov], x, y))) return;
  for (let j = 0; j < pj.n; j++){ if (j === big || !pjIn(pj.cur[j], x, y)) continue; pj.hov = j === pj.n - 1 ? -1 : j; pj.slot = { ...pj.cur[j] }; return; }
  if (!pjIn(pj.cur[big], x, y)) pj.hov = -1; }, { passive:true });
addEventListener('pointerleave', () => { pj.hov = -1; });
function pjLayout(W, H, n, act){
  // (20 Nov) one column in item order: the large one (newest, or hovered) at the column's left edge, small ones right aligned,
  // so a hovered projector enlarges in its own place in the order; the stack is centred in the space below the header
  const k = Math.min(W / 1440, H / 900), gap = ((C.pjGap ?? 24) + 2 * (C.pjPad ?? 8)) * k;
  // (20 Nov) the column starts pjColGap after the copy column and runs to pjSphGap before the sphere; the large projector takes
  // that width (between pjWMin and pjWMax), the small ones pjSW
  const cR = el.copy ? el.copy.offsetLeft + el.copy.offsetWidth : (C.pjX ?? 0.472) * W, x0 = cR + (C.pjColGap ?? 56) * k;
  const sL = pj.sph.r > 0 ? pj.sph.x - pj.sph.r : W * 0.8, pw = Math.min((C.pjWMax ?? 560) * k, Math.max((C.pjWMin ?? 320) * k, sL - (C.pjSphGap ?? 60) * k - x0)), sw = (C.pjSW ?? 200) * k;   // gap: clear space between the frames
  const top0 = C.heroHdrPx + 16, out = [], hs = [];
  for (let j = 0; j < n; j++){ const N = el.pjI[j], w = j === act ? pw : sw; hs[j] = { w, h: w * (+N.dataset.h) / (+N.dataset.w) }; }
  // a stack taller than the space below the header shrinks as one (projectors and gaps), so it never runs off the screen
  const T0 = hs.reduce((a, q) => a + q.h, 0) + gap * Math.max(0, n - 1), avail = H - top0 - safeB(), f = T0 > avail ? avail / T0 : 1, T = T0 * f;
  let y = Math.min(Math.max(top0, (H - T) / 2), Math.max(top0, H - safeB() - T));
  for (let j = 0; j < n; j++){ const w = hs[j].w * f, h = hs[j].h * f; out[j] = { x: x0 + pw - w, y, w, h }; y += h + gap * f; }   // all right aligned on the sphere side
  return out; }
// Strands: each projector is drawn by particle strands that leave the sphere, run to the frame and split round it. Build g (the
// item's step progress): the connector grows out of the sphere first, then the two halves trace the frame and meet on the far side,
// then the snippet fades in. The strands are bundles of fine particles with a loose haze, in the sphere's colour
const pjStr = (() => {
  const NP = 3, CON = C.pjConN ?? 1, CONP = C.pjConP ?? 700, FR = C.pjFrN ?? 1, FRP = C.pjFrP ?? 1100, DUST = C.pjDustN ?? 120;
  const per = CON * CONP + 2 * FR * FRP + DUST, N = NP * per;
  const pos = new Float32Array(N * 3), bri = new Float32Array(N), siz = new Float32Array(N), seed = new Float32Array(N), kind = new Uint8Array(N), lane = new Float32Array(N), sArr = new Float32Array(N);
  let i = 0;
  for (let p = 0; p < NP; p++){
    for (let l = 0; l < CON; l++) for (let q = 0; q < CONP; q++, i++){ kind[i] = 0; lane[i] = l - (CON - 1) / 2; sArr[i] = (q + Math.random()) / CONP; }
    for (let b = 0; b < 2; b++) for (let l = 0; l < FR; l++) for (let q = 0; q < FRP; q++, i++){ kind[i] = 1 + b; lane[i] = l - (FR - 1) / 2; sArr[i] = (q + Math.random()) / FRP; }
    for (let q = 0; q < DUST; q++, i++){ kind[i] = 3; lane[i] = (Math.random() * 2 - 1); sArr[i] = Math.random(); }
  }
  for (let k = 0; k < N; k++){ seed[k] = Math.random(); siz[k] = kind[k] === 3 ? 0.8 + Math.random() * 1.6 : 0.9 + Math.random() * 0.9; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aB', new THREE.BufferAttribute(bri, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aS', new THREE.BufferAttribute(siz, 1));
  const mat = new THREE.ShaderMaterial({ uniforms:{ uPR:U.uPR, uCoreCol:U.uCoreCol, uPx:{ value:1.6 }, uGain:{ value:1 } },
    transparent:true, depthTest:false, depthWrite:false, blending:THREE.AdditiveBlending,
    vertexShader:`attribute float aB; attribute float aS; uniform float uPR, uPx; varying float vB;
      void main(){ vB = aB; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = max(1.0, aS * uPx * uPR); if (aB < 0.002) gl_PointSize = 0.0; }`,
    fragmentShader:`uniform vec3 uCoreCol; uniform float uGain; varying float vB;
      void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0; if (r > 1.0) discard; float core = exp(-r * r * 3.0); gl_FragColor = vec4(uCoreCol * core * vB * uGain, 1.0); }` });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.visible = false; pjScene.add(pts);
  const st = [null, null, null];
  // polyline helpers: sample a path into points with cumulative length; point and normal at a fraction of the length
  const poly = () => ({ x: [], y: [], L: [0] });
  const push = (P, x, y) => { const n = P.x.length; if (n){ P.L.push(P.L[n - 1] + Math.hypot(x - P.x[n - 1], y - P.y[n - 1])); } P.x.push(x); P.y.push(y); };
  const at = (P, f, o) => { const tot = P.L[P.L.length - 1], d = clamp01(f) * tot; let lo = 0, hi = P.L.length - 1; while (hi - lo > 1){ const m = (lo + hi) >> 1; if (P.L[m] < d) lo = m; else hi = m; }
    const seg = Math.max(1e-6, P.L[hi] - P.L[lo]), t = (d - P.L[lo]) / seg, x = P.x[lo] + (P.x[hi] - P.x[lo]) * t, y = P.y[lo] + (P.y[hi] - P.y[lo]) * t;
    const tx = (P.x[hi] - P.x[lo]) / seg, ty = (P.y[hi] - P.y[lo]) / seg; o.x = x; o.y = y; o.nx = -ty; o.ny = tx; o.len = tot; return o; };
  const o = {};
  function paths(v){
    // (20 Nov) K and L look: straight runs and sharp corners. The connector leaves the frame's right edge level, turns once, and
    // runs straight to the sphere, meeting its surface square on (radial), so the sphere looks to have grown it
    const { r, pad, S } = v, x0 = r.x - pad, y0 = r.y - pad, w = r.w + 2 * pad, h = r.h + 2 * pad, rad = Math.min(C.pjRad ?? 3, h / 2, w / 2);
    // (20 Nov) the strand is one of the sphere's own: it runs along the sphere's rim (pjArc degrees, fading in from behind), reaches
    // its fixed point (pjAnch: degrees from the sphere's left, up negative; E2 upper, E3 centre, E4 lower), and leaves it in one
    // straight run to the middle of the frame's right edge, where it splits round the frame. Two sharp corners, no curves in the air
    const ex = x0 + w, ey = y0 + h / 2, rr = S.r;
    const an = [C.pjAnch1 ?? -32, C.pjAnch2 ?? 0, C.pjAnch3 ?? 32][v.j], sg = an <= 0 ? -1 : 1, arc = C.pjArc ?? 40;
    const rim = deg => { const t = deg * Math.PI / 180; return [S.x - Math.cos(t) * rr, S.y + Math.sin(t) * rr]; };
    const con = poly(); for (let k = 0; k <= 16; k++){ const [px, py] = rim(an + sg * arc * (1 - k / 16)); push(con, px, py); }
    const arcL = con.L[con.L.length - 1]; push(con, ex, ey); v.rootF = arcL * (C.pjArcFade ?? 0.6) / Math.max(1, con.L[con.L.length - 1]);
    // the two halves of the frame: from the right edge's middle, one over the top and one under the bottom, to the left edge's middle
    const half = dir => { const P = poly(), arc = (cx, cy, a0, a1) => { for (let k = 0; k <= 8; k++){ const t = a0 + (a1 - a0) * k / 8; push(P, cx + rad * Math.cos(t), cy + rad * Math.sin(t)); } };
      const yT = dir < 0 ? y0 : y0 + h, s1 = dir < 0 ? -1 : 1;
      push(P, ex, ey); push(P, ex, yT - s1 * rad); arc(ex - rad, yT - s1 * rad, 0, s1 * Math.PI / 2); push(P, x0 + rad, yT); arc(x0 + rad, yT - s1 * rad, s1 * Math.PI / 2, s1 * Math.PI); push(P, x0, ey); return P; };
    return { con, up: half(-1), dn: half(1) }; }
  return {
    pts,
    set(j, v){ st[j] = v; },
    draw(W, H){
      if (!(C.pjOverlay ?? 0)){ pts.visible = false; pjUniforms(st, W, H); return; }
      if (pjCam.right !== W || pjCam.bottom !== -H){ pjCam.right = W; pjCam.bottom = -H; pjCam.updateProjectionMatrix(); }
      const t = U.uTime.value, gain = C.pjB ?? 1, px = C.pjPx ?? 1.6, spread = C.pjSpread ?? 2.2, haze = C.pjHaze ?? 9; let any = false;
      mat.uniforms.uPx.value = px; mat.uniforms.uGain.value = gain;
      for (let p = 0; p < NP; p++){
        const v = st[p], base = p * per;
        if (!v){ for (let k = base; k < base + per; k++) bri[k] = 0; continue; }
        any = true; const P = paths(v), g = v.g;
        // build: connector out of the sphere, then the frame halves, each led by a brighter front
        const fc = sm(g / Math.max(0.05, C.pjConEnd ?? 0.4)), ff = sm((g - (C.pjFrFrom ?? 0.3)) / Math.max(0.05, (C.pjFrEnd ?? 0.85) - (C.pjFrFrom ?? 0.3)));
        for (let k = base; k < base + per; k++){
          const kd = kind[k], sd = seed[k]; let pth, f;
          if (kd === 0){ pth = P.con; f = sArr[k] * fc; }
          else if (kd === 3){ const r0 = sd * 3; if (r0 < 1){ pth = P.con; f = sArr[k] * fc; } else { pth = r0 < 2 ? P.up : P.dn; f = sArr[k] * ff; } }
          else { pth = kd === 1 ? P.up : P.dn; f = sArr[k] * ff; }
          at(pth, f, o);
          // tight lanes (pjSpread px apart), no sway; only the growing front is a little loose; a faint haze (pjDustB) hugs the line
          const front = kd === 0 ? fc : ff, near = (1 - clamp01((front - f) * 30)) * (1 - sm((front - 0.9) / 0.1)), jit = Math.sin(t * (0.9 + sd) + sd * 40);
          const off = kd === 3 ? lane[k] * haze : lane[k] * spread + jit * (C.pjJit ?? 0.25) + jit * 2.5 * near;
          pos[k * 3] = o.x + o.nx * off; pos[k * 3 + 1] = -(o.y + o.ny * off); pos[k * 3 + 2] = 0;
          const tw = 0.85 + 0.15 * Math.sin(t * (1.3 + 2 * sd) + sd * 60), grown = front > 0.001 ? 1 : 0;
          // the root at the sphere is a little brighter, so the line reads as coming out of the surface
          const rf = v.rootF || 0, root = kd === 0 && sArr[k] < rf ? sm(sArr[k] / Math.max(1e-4, rf)) : 1;   // inside the surface the strand fades in, so it emerges from the sphere
          bri[k] = grown * v.vis * tw * root * (kd === 3 ? (C.pjDustB ?? 0.12) : 0.9) * (1 + 1.2 * near);
        }
      }
      pts.visible = any; if (any){ geo.attributes.position.needsUpdate = true; geo.attributes.aB.needsUpdate = true; } }
  }; })();
// (20 Nov) projectors from the sphere's own particles: the frame and connector points (screen px) go to world space on the plane
// through the sphere centre facing the camera; the shader moves the selected strand particles onto them
const _pjV = new THREE.Vector3(), _pjS = new THREE.Vector3();
function pjUniforms(st, W, H){
  const P = U.uPjP.value, D = U.uPjD.value, zc = _pjV.copy(U.uSphC.value).project(camera).z, R = P_sphR();
  const wp = (i, x, y) => P[i].set(x / W * 2 - 1, 1 - y / H * 2, zc).unproject(camera);
  const only = C.pjOnly ?? -1; let any = false;
  for (let j = 0; j < 3; j++){ const v = st[j], b = j * 7;
    if (!v || (only >= 0 && j !== only)){ D[j].set(1, 1, -10); U.uPjBul.value[j] = 0; continue; } any = true;
    const { r, pad } = v, x0 = r.x - pad, y0 = r.y - pad, w = r.w + 2 * pad, h = r.h + 2 * pad, ey = y0 + h / 2;
    // anchor direction in the screen plane (up negative), the sprout grows out along it; its tip starts the connector
    const an = [C.pjAnch1 ?? -32, C.pjAnch2 ?? 0, C.pjAnch3 ?? 32][j] * Math.PI / 180, dir = U.uPjDir.value[j];
    dir.copy(_cr).multiplyScalar(-Math.cos(an)).addScaledVector(_cu, -Math.sin(an)).normalize();
    const g = v.g * v.vis, gb = sm(g / Math.max(0.05, C.pjBulEnd ?? 0.25)), hb = (C.pjBul ?? 0.12) * R * gb;
    U.uPjBul.value[j] = hb;
    wp(b + 1, x0 + w, ey);
    // the surface point, then the line's direction from it to the frame; the drawn-out surface ends at the tip on that line
    const surf = _pjS.copy(U.uSphC.value).addScaledVector(dir, R * (C.pjTipR ?? 1.0)), out = U.uPjOut.value[j].copy(P[b + 1]).sub(surf).normalize();
    P[b].copy(surf).addScaledVector(out, hb);
    // (20 Nov) connectors and bulges off (pjConOn 0): the frame builds from its own right edge
    if (!(C.pjConOn ?? 1)){ U.uPjBul.value[j] = 0; P[b].copy(P[b + 1]); }
    wp(b + 2, x0 + w, y0); wp(b + 3, x0, y0); wp(b + 4, x0, ey); wp(b + 5, x0 + w, y0 + h); wp(b + 6, x0, y0 + h);
    const pxW = P[b + 2].distanceTo(P[b + 3]) / Math.max(1, w), rad = Math.min(((C.pjSnipRad ?? 12) * r.w / (+el.pjI[j].dataset.w) + pad) * pxW, P[b + 2].distanceTo(P[b + 1]) * 0.9);
    U.uPjRad.value[j] = rad; U.uPjUse.value[j] = Math.min(Math.floor(pjSlots / 6), Math.round((C.pjDens ?? 0.55) * (w + h - (4 - Math.PI) * rad / pxW))); U.uPjV.value = (C.pjFlowPx ?? 14) * (C.pjPxW ?? 0.0052);   // use: half frame length in px x particles per px
    const Lc = P[b].distanceTo(P[b + 1]), Lh = P[b + 1].distanceTo(P[b + 2]) + P[b + 2].distanceTo(P[b + 3]) + P[b + 3].distanceTo(P[b + 4]) - 4 * rad + Math.PI * rad;
    const f0 = C.pjLineFrom ?? 0.2, f1 = C.pjBuildEnd ?? 0.85;
    D[j].set(Lc, Lh, sm((g - f0) / Math.max(0.05, f1 - f0)) * (Lc + Lh) * 1.07); }
  U.uPjT.value = U.uTime.value; U.uPjWob.value = C.pjWob ?? 1; U.uPjOn.value = any ? 1 : 0; U.uPjN.value = Math.max(2, Math.floor(pjSlots / 3));
  U.uPjSharp.value = C.pjSharp ?? 1; U.uPjPx.value = C.pjPtPx ?? 0.75; U.uPjB.value = C.pjPtB ?? 0.7;
  U.uPjCap.value = Math.cos((C.pjCapDeg ?? 14) * Math.PI / 180); U.uPjNarrow.value = C.pjNarrow ?? 0.8; U.uPjFlow.value = C.pjFlow ?? 1; U.uPjW.value = (C.pjW3 ?? 0.012) * R; U.uPjRootW.value = C.pjRootW ?? 6; U.uPjFrW.value = C.pjFrW ?? 0.3; U.uPjPx.value = C.pjFrPx ?? 0.6; }
const P_sphR = () => P.sphR;
function stepPj(W, H, vis){
  { const now = performance.now(); pj.dt = pj.tLast ? Math.min(0.1, (now - pj.tLast) / 1000) : 0.016; pj.tLast = now; }
  if (!el.pj || !el.pjI || !el.pjI.length) return;
  // (23 Nov) E concept C: an external hook (eexp.js) owns the product screens; the particle frames are off
  if (window.__axEHook && window.__axEHook.on && window.__axEHook.on()){ el.pj.style.visibility = eOn() && vis > 0.001 ? 'visible' : 'hidden'; if (pjStr.pts) pjStr.pts.visible = false; U.uPjOn.value = 0; return; }
  const on = eOn() && !mobile && vis > 0.001;
  el.pj.style.visibility = on ? 'visible' : 'hidden'; if (!on){ pj.cur = null; pj.n = 0; pj.hov = -1; if (pjStr.pts) pjStr.pts.visible = false; U.uPjOn.value = 0; return; }
  // step progress t: 0 at E1, 3 at E4; between steps the layouts of the two steps blend
  const t = cbE[0] + cbE[1] + cbE[2], n0 = Math.min(3, Math.floor(t + 1e-4)), f = clamp01(t - n0);
  const settled = f < 0.002 || f > 0.998, nn = f > 0.998 ? Math.min(3, n0 + 1) : n0, hov = settled && pj.hov >= 0 && pj.hov < nn ? pj.hov : -1;
  pj.n = settled ? nn : 0; if (!settled) pj.hov = -1;
  let tgt;
  if (settled){ tgt = pjLayout(W, H, nn, hov >= 0 ? hov : nn - 1); }
  else { const A = pjLayout(W, H, n0, n0 - 1), B = pjLayout(W, H, n0 + 1, n0); tgt = [];
    for (let j = 0; j <= n0; j++){ const a = A[j] || B[j], b = B[j]; tgt[j] = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, w: a.w + (b.w - a.w) * f, h: a.h + (b.h - a.h) * f }; } }
  // hover changes ease in; scroll changes follow the scroll directly
  if (!pj.cur) pj.cur = [];
  const kE = hov >= 0 || pj.wasHov ? 1 - Math.exp(-(pj.dt || 0.016) / Math.max(0.02, C.pjHoverT ?? 0.28)) : 1; pj.wasHov = hov >= 0 || (pj.wasHov && pj.cur.some((c, j) => tgt[j] && c && Math.abs(c.w - tgt[j].w) > 0.5));
  const lines = []; const S = pj.sph, pad = (C.pjPad ?? 8) * Math.min(W / 1440, H / 900);
  el.pjI.forEach((N, j) => {
    const g = tgt[j], op = clamp01(cbE[j]) * vis;
    if (!g || op < 0.002){ N.style.visibility = 'hidden'; N.style.opacity = 0; pj.cur[j] = g ? { ...g } : null; pjStr.set(j, null); return; }
    const c = pj.cur[j] ? pj.cur[j] : { ...g }; for (const q of ['x', 'y', 'w', 'h']) c[q] += (g[q] - c[q]) * kE; pj.cur[j] = c;
    const sOp = sm((clamp01(cbE[j]) - (C.pjSnipAt ?? 0.62)) / Math.max(0.05, 1 - (C.pjSnipAt ?? 0.62))) * vis; N.style.visibility = sOp > 0.002 ? 'visible' : 'hidden'; N.style.opacity = sOp.toFixed(3); 
    N.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`; N.style.width = c.w.toFixed(1) + 'px'; N.style.height = c.h.toFixed(1) + 'px';
    N.style.setProperty('--pjpad', pad.toFixed(1) + 'px');
    const sc = N.firstElementChild.nextElementSibling; sc.style.transform = `scale(${(c.w / (+N.dataset.w)).toFixed(4)})`;
    pjStr.set(j, { j, r: c, pad, g: clamp01(cbE[j]), vis, S }); });
  pjStr.draw(W, H); }

// ---------- Text per frame ----------
let eRest = 0, eRestK = '', jSkipN = 0;
/* (27 Dec, Octo, AS-240) phones: over the footer the header gets the subpages' solid navy band, so the footer's text never runs through the
   logo and the menu button */
const footB = { el: document.querySelector('[data-ax="footer"]'), hd: document.querySelector('.ax-header'), on: null, h: 0 };
function footBand(){ if (!footB.el || !footB.hd) return; const h = Math.round(logoRect.y * 2 + logoRect.h), on = scrollY > (st ? st.end - innerHeight * 0.02 : 0) && footB.el.getBoundingClientRect().top < h + 24;
  if (h !== footB.h){ footB.h = h; footB.hd.style.setProperty('--axhb', h + 'px'); } if (on !== footB.on){ footB.on = on; footB.hd.classList.toggle('is-foot', on); } }
function stepText(scroll, fProg){
  const W = VW(), H = VH();
  // question fades out over the first half of the text change; the copy title fades in over the second half
  const a = C.msg2At - C.msg2Len / 2, hl = Math.max(1e-4, C.msg2Len / 2);
  const fo = sm((scroll - a) / hl), f = sm((scroll - a - hl) / Math.max(1e-4, C.msg2InLen));
  const v = clamp01(P.msgAmt);
  const blur = k => k > 0.001 ? `blur(${(C.msg2Blur * k).toFixed(2)}px)` : 'none';
  // hero statement and CTA: fade out with a blur; the statement's top sits 109 px (Figma, 1440 frame) below the logo
  { const g = sm((scroll - C.heroOutFrom) / Math.max(1e-4, C.heroOutTo - C.heroOutFrom));
    setHeroFont(heroFontPx, heroCtaPx);
    const logoBottom = heroY * H + 0.5 * wmHeroW * W * (WM_H / WM_W);
    /* (3 Dec, Krispin) A scroll: title, subheader and button rise with the logo (its smoothed offset), keeping their gaps and size, as
       one scrolled block; once the logo starts its move to the header they keep rising and fade out over that move (no blur). Scroll
       back is the same motion reversed. "Scroll to explore" keeps its own early fade. */
    const hSh = wmSm.off ?? 0, hFo = clamp01(wmSm.m ?? 0);
    const top = (C.heroStack ? heroMY * H - el.statement.offsetHeight / 2 : logoBottom + 109 * (W / 1440) * (heroMsgSize / C.heroMsgSize)) - hSh;
    // (27 Nov) "Scroll to explore" back (Sara, 23 Nov; Krispin: bottom centre, docked): 26 Oct text CTA spec, 40/70 of the statement
    if (el.scue){ el.scue.style.fontSize = '16px'; { const ms = el.scue.querySelector('.ax-mouse'); if (ms) ms.style.fontSize = (heroCtaPx || 0.5714 * heroFontPx).toFixed(1) + 'px'; }   /* (27 Nov, Krispin) label 16 px; the mouse cue keeps the pre-20 Nov size (0.5714 x Display 2, shrinking with the hero) */ el.scue.style.top = (H - el.scue.offsetHeight - (C.scueBottom ?? 32)) + 'px'; }
    if (el.scue){ el.scue.style.opacity = 1 - g; el.scue.style.visibility = g > 0.98 ? 'hidden' : 'visible'; el.scue.style.filter = blur(g); }
    for (const e of [el.statement, el.sub, el.cta]){ if (!e) continue; e.style.opacity = 1 - hFo; e.style.visibility = hFo > 0.98 ? 'hidden' : 'visible'; e.style.filter = 'none'; }
    el.statement.style.top = top + 'px';
    // (20 Nov) A: subheader under the title, the button under it (Krispin: twice the mock-up gap, 64 px); a docked button (mobile) stays docked
    if (el.sub){ const sTop = top + el.statement.offsetHeight + (heroFig ? 20 * heroFig : (C.heroSubGap ?? 20)); el.sub.style.top = sTop + 'px';
      if (el.cta && !ctaDocked()) el.cta.style.top = (heroFig ? sTop + 85 * heroFig : sTop + el.sub.offsetHeight + (mobile ? (C.heroBtnGapM ?? 40) : (C.heroBtnGap ?? 64))) + 'px'; /* (3 Dec) Figma: subheader box 35, then 50 */ else if (el.cta) el.cta.style.top = (H - el.cta.offsetHeight - C.ctaBottom - hSh) + 'px'; }
    else if (el.cta) el.cta.style.top = (ctaDocked() ? H - el.cta.offsetHeight - C.ctaBottom - hSh : (C.heroStack ? (C.ctaY ?? 0.73) * H - hSh : top + el.statement.offsetHeight + ctaGap())) + 'px'; 
    /* (3 Dec, Krispin) the logo's lower edge is the screen's top edge for the hero block: each element is masked from the logo's
       bottom (live, as it rises, slides and shrinks) to 16 px below it, so the text scrolls out under the logo's line and is never
       seen behind or above it */
    { const k9 = vpScale() || 1, bT = (logoRect.y + logoRect.h) / k9, bB = bT + 16;
      for (const x of [el.statement, el.sub, el.cta]){ if (!x) continue; const t9 = parseFloat(x.style.top) || 0;
        const m9 = t9 < bB ? `linear-gradient(to bottom, transparent ${(bT - t9).toFixed(1)}px, #000 ${(bB - t9).toFixed(1)}px)` : 'none';
        x.style.maskImage = m9; x.style.webkitMaskImage = m9; } } }
  // question, centred in the area below the header band
  { const top0 = C.heroHdrPx + 16, avail = H - top0 - safeB();
    const hq = el.question.offsetHeight;   // (3 Nov) mobile: centred on the whole screen, inside the header and safe-area limits
    el.question.style.top = (mobile ? Math.min(Math.max(top0, H / 2 - hq / 2), Math.max(top0, H - safeB() - hq)) : top0 + Math.max(0, (avail - hq) / 2)) + 'px';
    el.question.style.opacity = v * (1 - fo); el.question.style.filter = blur(fo); }
  // what we do (G): fades in over the last gTextIn of the pull back, so it settles with the camera; centred below the header band
  if (el.wwd){ const top0 = C.heroHdrPx + 16, avail = H - top0 - safeB(), gi = Math.max(0.01, C.gTextIn ?? 0.35), k = gLen() ? sm((gProg - (1 - gi)) / gi) : 0;
    const hw = el.wwd.offsetHeight;
    if (sphereAtG){ el.wwd.style.top = Math.min(Math.max(top0, sphereAtG.y - hw / 2), Math.max(top0, H - safeB() - hw)) + 'px'; el.wwd.style.left = sphereAtG.x + 'px'; }
    else el.wwd.style.top = (top0 + Math.max(0, (avail - hw) / 2)) + 'px';
    const out = hLen() ? sm(hProg / Math.max(0.01, C.hStatementOut ?? 0.25)) : 0, v2 = k * (1 - out);   // H: fades out as the sphere starts to come apart
    el.wwd.style.opacity = v2; el.wwd.style.filter = blur(Math.max(1 - k, out)); el.wwd.style.visibility = v2 > 0.001 ? 'visible' : 'hidden'; }
  // problem (H): comes in once the sphere has mostly come apart (from hTextAt of the stretch), centred on the sphere
  if (el.problem){ const at = Math.min(0.95, C.hTextAt ?? 0.7), k = hLen() ? sm((hProg - at) / (1 - at)) : 0, top0 = C.heroHdrPx + 16, hp = el.problem.offsetHeight;
    const cy = H / 2;   // centred on the screen, like the blob
    el.problem.style.top = Math.min(Math.max(top0, cy - hp / 2), Math.max(top0, H - safeB() - hp)) + 'px'; el.problem.style.left = (VW() / 2) + 'px';
    const out = iLen() ? clamp01(iCg / Math.max(0.05, C.iTextOut ?? 0.85)) : 0, v2 = k * (1 - out);   // I: fades out as the strings collapse into the knot
    el.problem.style.opacity = v2; el.problem.style.filter = blur(Math.max(1 - k, out)); el.problem.style.visibility = v2 > 0.001 ? 'visible' : 'hidden'; }
  // solution (I): comes in once the new shape has formed (from iTextAt of the stretch), centred on the screen
  if (el.solution){ const at = Math.min(0.95, C.iTextAt ?? 0.75), k = iLen() ? sm((iProg - at) / ((1 - at) * (C.iTextDur ?? 0.875))) : 0, top0 = C.heroHdrPx + 16, hs = el.solution.offsetHeight;
    el.solution.style.top = Math.min(Math.max(top0, H / 2 - hs / 2 + (mobile ? 0 : 14 * Math.min(W / 1440, H / 900))), Math.max(top0, H - safeB() - hs)) + 'px';   /* (3 Dec) Figma: I block centred 14 below the middle */ el.solution.style.left = (VW() / 2) + 'px';
    const jo = jLen() ? sm(jProg / Math.max(0.05, C.jTextOut ?? 0.5)) : 0, ks = k * (1 - jo);   // (4 Nov) fades as the card arrives
    el.solution.style.opacity = ks; el.solution.style.filter = blur(Math.max(1 - k, jo)); el.solution.style.visibility = ks > 0.001 ? 'visible' : 'hidden'; }
  // differentiators card (J, 4 Nov): margin jCardM (mobile jCardMM) from the sides and bottom, the same gap below the header band
  // (heroHdrPx); laid out from the stage size every frame, so it follows any resize. It slides in from the right with the scroll.
  if (el.diff){ const m = mobile ? (C.jCardMM ?? 8) : (C.jCardM ?? 40), W2 = VW();
    /* (7 Dec, Krispin) mobile: the card starts just under the header (the docked logo's bottom + jCardTopM), not under the 120 px band */
    const top = mobile && logoDock.h > 0 ? Math.round(logoDock.y + logoDock.h + (C.jCardHdrGapM ?? 24))   /* (8 Dec, Krispin's log 13:58: 290 ms frames in the A to E glide) the docked logo, not the moving one: the hidden J card no longer resizes, and its graph is no longer rebuilt, every frame of A */   /* (11:26, Krispin) clear of the header: 24 px under the logo */ : C.heroHdrPx + (mobile ? (C.jCardTopM ?? m) : (C.jCardTop ?? m));
    const d = el.diff.style, on = jLen() && jProg > 0.0005;
    // (4 Nov) desktop: the sides line up with the header (left edge of the docked logo, right edge of the menu icon), so the card
    // keeps the header's proportions on wide screens; the bottom gap is its own value (jCardB). Mobile keeps the margin all round.
    const sx = (!mobile && (C.jCardAlign ?? 1)) ? GX(W2) : m, mb = mobile ? m : (C.jCardB ?? m);
    d.left = sx + 'px'; d.top = top + 'px'; d.width = Math.max(0, W2 - 2 * sx) + 'px'; d.height = Math.max(0, H - top - mb) + 'px';
    d.borderRadius = (C.jCardR ?? 24) + 'px';
    // (4 Nov) content inset: left inset of the text block and top inset of the title (desktop jPadX/jPadT, mobile jPadXM/jPadTM)
    { const sh = mobile ? 1 : Math.max(0.5, Math.min(1, H / (C.typeRefH || 900)));   // (13 Nov) short screens: vertical insets and the counter shrink with the height (floor 50%)
      d.setProperty('--dpad', (mobile ? (C.jPadXM ?? 8) : (C.jPadX ?? 80)) + 'px'); d.setProperty('--dpadT', (mobile ? (C.jPadTM ?? 8) : (C.jPadT ?? 80) * sh) + 'px');
      d.setProperty('--dpadB', (mobile ? (C.jPadXM ?? 8) : (C.jPadX ?? 80) * sh) + 'px'); d.setProperty('--cs', sh.toFixed(3)); }
    // title: desktop jTitlePx; mobile keeps the same relationship to Display 3 (jTitlePx x tD3M / tD3), both following the type scale
    d.setProperty('--dtitle', ((C.jTitlePx ?? 28) * (mobile ? (C.tD3M ?? 38) / Math.max(1, C.tD3 ?? 58) : 1)) * Math.min(1, levelPx('D3') / Math.max(1, mobile ? (C.tD3M ?? 38) : (C.tD3 ?? 58))) + 'px');
    d.setProperty('--vgap', (mobile ? (C.jVisGapM ?? 16) : (C.jVisGap ?? 80)) + 'px');   // (4 Nov) desktop card title size (px at the tuning size), scales with the type scale
    d.boxShadow = `0 ${C.jShY ?? 24}px ${C.jShBlur ?? 64}px rgba(0,0,0,${C.jShA ?? 0.35})`;
    const kOut = kLen() ? sm(kProg / Math.max(0.05, C.kCardOut ?? 0.4)) : 0;   // (6 Nov) K: the card rolls out to the left
    d.transform = `translateX(${((1 - jE) * (W2 - sx + (C.jShBlur ?? 64)) - kOut * (W2 + (C.jShBlur ?? 64))).toFixed(1)}px)`;
    if (diffSteps) diffSteps.cardAt(jE);   // (5 Nov) J1: lines and text arrive once the card has landed
    d.visibility = on && kOut < 0.999 ? 'visible' : 'hidden';
    }
  // E copy column: aligned with the header logo; grows slightly and fades as the camera moves into the sphere
  { const tk = Math.min(1, fProg / Math.max(0.01, C.fTextOut)), tf = tk * tk * (3 - 2 * tk), m2 = el.copy;
    m2.style.opacity = v * (1 - tf); m2.style.filter = blur(tf);
    m2.style.transformOrigin = '50% 50%'; m2.style.transform = tf > 0 ? `scale(${(1 + (C.fTextScale - 1) * tf).toFixed(4)})` : 'none';
    m2.style.left = (mobile ? Math.max(16, C.wmHdrX * W) : GXP(W)) + 'px';
    const top0 = C.heroHdrPx + 16, avail = H - top0 - safeB(), h2 = m2.offsetHeight;
    const y0 = sphereAtE !== null ? sphereAtE - h2 / 2 : top0 + Math.max(0, (avail - h2) / 2);
    { const tTop = Math.min(Math.max(top0, y0 + C.copyShift * H), Math.max(top0, H - safeB() - h2));
      // (20 Nov) from E2 the column keeps the top it had at E1, so the column switch never moves the title
      const hold = eOn() && !mobile && cbE[0] > 0.002 && pj.copyTop != null && pj.copyH === H; if (!hold){ pj.copyTop = tTop; pj.copyH = H; }
      m2.style.top = (hold ? pj.copyTop : tTop) + 'px'; }   // (3 Nov) shift applied inside the safe area
    if (el.title){ el.title.style.opacity = f; el.title.style.filter = f < 0.999 ? `blur(${(C.msg2Blur * (1 - f)).toFixed(2)}px)` : 'none'; }
    el.blocks.forEach((b, i) => { const e = clamp01(cbE[i]); b.style.opacity = e; b.style.transform = `translateY(${((1 - e) * C.cbRise).toFixed(1)}px)`;
      b.style.filter = e < 0.999 ? `blur(${(C.msg2Blur * 0.6 * (1 - e)).toFixed(2)}px)` : 'none'; });
    // (20 Nov) E2 onwards: the title shrinks (eTitleK) and the column narrows (eColK, in Display 3 units) as the first item comes in,
    // which gives the projectors more width
    // the title keeps its E1 line breaks and scales as one image (no reflow); the items move up by what the title gives back; the
    // narrower column switches in one go while the first item is still invisible
    { const e0 = eOn() && !mobile ? clamp01(cbE[0]) : 0, e1 = sm(e0), ts = 1 - (1 - (C.eTitleK ?? 0.72)) * e1;
      m2.style.setProperty('--ets', ts.toFixed(4)); m2.style.setProperty('--ecw', e0 > 0.002 ? String(C.eColK ?? 8.1) : '10');
      const th = el.title ? el.title.offsetHeight + parseFloat(getComputedStyle(el.title).marginBottom || 0) : 0; m2.style.setProperty('--etd', (-th * (1 - ts)).toFixed(2) + 'px'); }
    stepPj(W, H, v * (1 - tf));
    if (mobile && P.sphR > 0.01 && fProg <= 0.0005 && cbE[0] <= 0.0005){ const c = _pjV.copy(U.uSphC.value).project(camera), e = _pjS.copy(U.uSphC.value).addScaledVector(_cr, P.sphR).project(camera);
      const sx = (c.x * 0.5 + 0.5) * W, sy = (0.5 - c.y * 0.5) * H, k = Math.abs((e.x * 0.5 + 0.5) * W - sx) / P.sphR; if (isFinite(k) && k > 0) eMob = { k, sy, R: P.sphR, Y: P.sphY || 0, W, H }; }
    if (!mobile && P.sphR > 0.01){ const c = _pjV.copy(U.uSphC.value).project(camera), e = _pjS.copy(U.uSphC.value).addScaledVector(_cr, P.sphR).project(camera);
      const sx = (c.x * 0.5 + 0.5) * W, k = Math.abs((e.x * 0.5 + 0.5) * W - sx) / P.sphR; if (isFinite(k) && k > 0){ eFitK = k; eFitA = sx - k * P.sphX; } }
    if (window.__axEHook && window.__axEHook.on && window.__axEHook.on() && eOn()){ try {
      const c = _pjV.copy(U.uSphC.value).project(camera), e = _pjS.copy(U.uSphC.value).addScaledVector(_cr, P.sphR).project(camera);
      let sx = (c.x * 0.5 + 0.5) * W, sy = (0.5 - c.y * 0.5) * H, sr = Math.abs((e.x * 0.5 + 0.5) * W - sx);
      // (25 Nov) from the start of the move into the sphere the screens keep the sphere's place and size on screen as at E4, so
      // they fade out where they are (before: they followed the sphere's growing size on screen and swelled and shook as they faded)
      if (fProg > 0.0005 && eSz && eSz.W === W && eSz.H === H){ sx = eSz.x; sy = eSz.y; sr = eSz.r; } else if (fProg <= 0.0005) eSz = { x: sx, y: sy, r: sr, W, H };
      /* (23 Dec, Octo) while E is not on screen its hidden layout was worked out on every frame (three forced layouts a frame): after a
         second at rest it is refreshed only now and then */
      const eOff = !mobile && v * (1 - tf) <= 0 && !cbE[0] && !cbE[1] && !cbE[2]; eRest = eOff && eRestK === W + 'x' + H ? eRest + 1 : 0; eRestK = W + 'x' + H;
      if (eRest < 60 || eRest % 60 === 0) window.__axEHook.step({ t: cbE[0] + cbE[1] + cbE[2], cbE: [cbE[0], cbE[1], cbE[2]], W, H, vis: v * (1 - tf), nodes: el.pjI, blocks: el.blocks, copy: el.copy, title: el.title, sph: { x: sx, y: sy, r: sr } });
    } catch (err){ console.error('eexp', err); } } }
  // result claims: each fades in and stays, counting up from 0; the note comes in last as a fourth step (noteLast), or with claim one
  { const px0 = claimsPx(), Fd = Math.max(1, C.clFadePx), gOut = gLen() ? sm(gProg / Math.max(0.01, C.gTextOut ?? 0.5)) : 0;   // claims fade out with the pull back (G)
    el.claims.style.visibility = gOut > 0.999 || !(C.claimsOn ?? 1) ? 'hidden' : '';
    if (el.note) el.note.style.opacity = sm((px0 - (C.noteLast ? 3 * clLen() : 0)) / Fd) * (1 - gOut);
    el.claim.forEach((cl, i) => {
      const lp = px0 - i * clLen(), kin = clamp01(lp / Fd), on = lp > 0;
      cl.style.opacity = on ? 1 - gOut : 0; if (!on) return;
      const vv = sm(kin), fig = el.fig[i], line = el.line[i];
      if (fig) fig.style.opacity = vv; if (line) line.style.opacity = vv;
      if (fig && fig.dataset.axCount){ const t = Math.round(+fig.dataset.axCount * vv) + (fig.dataset.axSuffix || ''); if (fig.textContent !== t) fig.textContent = t; }
    }); }
}

// ---------- Scroll (GSAP ScrollTrigger: pin and progress) ----------
try { history.scrollRestoration = 'manual'; } catch (e) {}
// (12 Nov) the page always opens at the top (keyframe A): a reload, a restored tab or a back/forward visit used to land wherever the
// browser left the scroll (often in J or K). A link to an anchor (#...) still goes to its anchor
{ const top0 = () => { if (!location.hash || location.hash === '#home') window.scrollTo(0, 0); }; top0(); addEventListener('pageshow', e => { if (!(e.persisted && (C.backRestore ?? 1))) top0(); }); addEventListener('load', top0); }   // (17 Dec, Octo, AS-225) a page restored whole from the back/forward cache keeps its place
st = window.ScrollTrigger.create({
  trigger:root, start:'top top', end:() => '+=' + Math.round(seqMax() * unitPx()),
  pin:true, pinSpacing:true, invalidateOnRefresh:true,
  onUpdate:self => { seq.target = self.progress * seqMax(); }
});
// (25 Nov) B, C and D: their place in the A to E pass (panel Go to)
const targetAt = id => { const xs = kfPos(), h = kfHolds(), i = id === 'E' ? xs.length - 1 : (xs.length === 5 && 'ABCD'.includes(id) ? 'ABCD'.indexOf(id) : KF.indexOf(id)); return unwarp(xs[i]) + (h[i] || 0) / 2; };
if (el.scue) el.scue.addEventListener('click', () => { if (isStatic || !st) return; if (C.aTrigOn ?? 1){ snapStop(); kGlide(Math.round(st.start + aStop() * unitPx()), aTrigS() * 1000); } else scrollTo({ top: st.start + targetAt('E') * unitPx(), behavior:'smooth' }); });   // (27 Nov) plays the wave into the sphere, as a swipe does
if (el.cta) el.cta.addEventListener('click', () => {
  // scrolls to the middle of the hold at the target keyframe (data-ax-target)
  if (isStatic){ el.question.scrollIntoView({ behavior:'smooth' }); return; }
  const id = el.cta.getAttribute('data-ax-target') || 'C';
  if (!'ABCDE'.includes(id) && window.axHero){ window.axHero.goTo(id); return; }   /* (2 Dec, Krispin) "Explore the Foundation": goes to the differentiators (J), as the footer links go to their sections */
  if (id === 'E' && (C.aTrigOn ?? 1)){ snapStop(); kGlide(Math.round(st.start + aStop() * unitPx()), aTrigS() * 1000); return; }   /* (20 Nov) the button plays the wave-to-sphere transition */
  scrollTo({ top: st.start + targetAt(id) * unitPx(), behavior:'smooth' });
});

// ---------- Snap (G and H, 28 Oct) ----------
// When the scroll comes to rest inside the pull back (G) or the problem (H), the page glides on to the nearest settled state:
// claims shown (start of G), statement settled (end of G) or problem text in (end of H). The glide runs at snapPxPerSec, kept
// between snapMinS and snapMaxS seconds, and still passes through the scrub smoothing, so the change never jumps. It goes the way the
// user was scrolling once they are snapBias into the stretch. Any wheel, touch or key input stops it.
const bf = { on:false, y:0 };   // (27 Dec, Octo, AS-248) the page is being put away or brought back
const snap = { timer:0, dir:1, last:0, anim:0, own:false, trig:0, touch:false, ty:0, tdec:false };
// (12 Nov) keep the place in the sequence across a resize (full page in the sandbox, full screen, a window or tab resize): scroll
// distances scale with the screen height, so the same pixel offset meant another keyframe after a resize. The place is kept in
// sequence units (scroll offset / unit size at the last layout) and restored once ScrollTrigger has re-measured
{ let posU = 0, unitAt = unitPx(), frozen = false;
  const save = () => { if (!frozen && !bf.on && st) posU = (scrollY - st.start) / Math.max(1, unitAt); };
  addEventListener('scroll', save, { passive:true });
  addEventListener('resize', () => { if (Math.abs(unitPx() - unitAt) > 0.5) frozen = true; }, { passive:true });   // (17 Dec, AS-228) a browser-bar resize leaves the scale alone: no freeze (it never got a refresh, so the place stopped being saved)
  window.ScrollTrigger.addEventListener('refresh', () => { unitAt = unitPx();
    if (frozen && st){ const y = Math.round(st.start + posU * unitAt); if (Math.abs(scrollY - y) >= 1){ snapStop(); snap.own = true; window.scrollTo(0, y); setTimeout(() => { snap.own = false; snap.last = scrollY; }, 80); } }
    frozen = false; }); }
function snapPoints(){ const L = Math.max(1, C.scrollLen), b = 1 + holdH() + (C.copyPx + C.fPx + clSteps() * clLen()) / L;
  const h1 = b + (gLen() + hLen()) / L; return [b, b + gLen() / L, h1, h1 + iLen() / L, h1 + (iLen() + jLen()) / L, h1 + (iLen() + jLen() + kLen()) / L]; }
// (6 Nov) K steps: scroll moves one capability at a time, the same as a marker click. A wheel, swipe or key press in the steps
// glides to the next stop (kStepS seconds). One gesture moves one step: input counts again after the scroll has been quiet for
// kStepQuiet ms, or as soon as a new swipe starts inside the last one's momentum (its speed rises again; momentum only fades).
// Fast wheel spins at an even speed stay one step. Up from the overview plays the J to K transition back
// (kTrigS); down from the last capability leaves the sequence.
const kStep = { idx:0, ty:0, tdir:0, lastIn:0, hist:[], hdir:0, t:0 };
const kStopY = i => st.start + (seqMax() - (kStepsLen() + lLen() + mLen() + nLen() + oLen() - i * Math.max(50, C.kStepPx ?? 600)) / Math.max(1, C.scrollLen)) * unitPx();   // (24 Nov) + M after L
function kStepAt(){ if (!st || !kStepsLen()) return -1; const d = kStopY(1) - kStopY(0), y = scrollY;
  if (y < kStopY(0) - 2 || y > kStopY(kN()) + (lLen() ? Math.min(d * 0.5, 40) : d * 0.5)) return -1; return Math.max(0, Math.min(kN(), Math.round((y - kStopY(0)) / d))); }
// (10 Nov) touch: while a glide runs the page's own scrolling is switched off, which also ends any momentum still running
let mLockOn = false, jLock = false;
const drag = { on:false, bar:false, inT:0, idle:0, quiet:600, boot:performance.now() + 4000 };
const dragX = { cov:false, i0:0, wake:null, cross:() => {}, idx:() => 0 };   // (3 Dec, QA 8 B) drag cover (set up with axHero)   // (3 Dec, QA 8) scrollbar drag state (see dragSeen)
/* (3 Dec, QA 8) the J lock keeps the page scrollbar on desktop: wheel, keys and touch are already held by their own listeners;
   hiding the overflow only stays for coarse pointers (phones, tablets) */
const coarseMQ = matchMedia('(pointer: coarse)');
/* (3 Dec, Krispin 14:53) the page scrollbar is hidden, as on Lusion; wheel, touch and keys scroll as before. The QA 8 drag handling
   (glide on release, cover and reveal on long drags) stays in the build: set scrollbarHide 0 to bring the scrollbar back */
if (C.scrollbarHide ?? 1) document.documentElement.classList.add('ax-nobar');
const ovfApply = () => { const h = document.documentElement.style, on = (jLock && coarseMQ.matches) || mLockOn; h.overflow = on ? 'hidden' : ''; h.overscrollBehavior = (jLock || mLockOn) ? 'none' : ''; };
const mLock = on => { mLockOn = on && ('ontouchstart' in window); ovfApply(); };
// (10 Nov) J lock: while the card rests on J the page does not scroll at all (wheel, touch, keys, momentum); every gesture is one
// step. Past the last step the card glides out to K, before the first it glides out to I. Nothing else moves the page meanwhile.
const jLockSet = on => { if (jLock === on) return; jLock = on; ovfApply(); };
// (11 Nov) without K (handoff build, sequence ends after J): past the last step the lock lets go and the page scrolls on (jFree);
// it holds again once the scroll has left J and comes back to it
let jFree = false, jFreeDir = 1;
window.__axJLock = landed => { if (drag.on){ if (jLock) jLockSet(false); return; } if (jFree && !jAt()) jFree = false; if (landed && !snap.anim && jAt() && !jFree){ if (!jLock){ jPin(); jLockSet(true); } } else if (jLock && !snap.anim) jLockSet(false); };
function jExit(dir){ const pts = snapPoints(), u = unitPx(); jLockSet(false); if ((dir > 0 && !kLen()) || (FREE() && (dir > 0 || (C.freeI ?? 0)))){ jFree = true; jFreeDir = dir; return; }   /* (22 Dec) free scroll: past the last or before the first card the wheel carries on */
  if (dir > 0) kGlide(st.start + pts[5] * unitPx(), Math.max(0.3, C.kTrigS ?? 3) * 1000);
  else kGlide(st.start + pts[3] * u, Math.max(0.3, C.jTrigS ?? 1.1) * (FREE() ? pace() : 1) * 1000, () => { if (FREE()) eHoldSet(-1, C.freeRestMs ?? 1000, true); });   // (23 Dec, Veljko) the title to the connected card, and back: fully guided again (freeI 1 = free as the others)
  snap.hold = true; }   // (27 Nov, log) the swipe's momentum is held for the whole glide
function kGlide(y1, dur, onEnd){ snapStop(); mLock(true); gateT.j = gateT.k = 0;
  const y0 = scrollY, d = Math.round(y1) - y0, t0 = performance.now(); snap.own = true; snap.trig = Math.sign(d) || 1;
  const f = now => { const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; snap.fy = y0 + d * e; window.scrollTo(0, snap.fy);
    if (k < 1) snap.anim = requestAnimationFrame(f); else { snap.anim = 0; snap.fy = null; seq.target = yToU(y1); snap.trig = 0; mLock(false); if (onEnd) onEnd(); setTimeout(() => { snap.own = false; snap.last = scrollY; }, 50); } };
  snap.anim = requestAnimationFrame(f); }
if (DEV) window.__axGate = () => ({ k: kStep.idx, kb: !!(kObj.kBusy && kObj.kBusy()), j: diffSteps ? diffSteps.get() : 0, jb: !!(diffSteps && diffSteps.busy()) });   // (27 Nov) dev: J/K gate state
// (27 Nov) J/K gate: held while the step's animation runs, timed from when it was first seen running (any way in: a step, the arrival
// from J, the return from L). The cap (jkGateMaxMs) only guards against an animation that never reports done
const gateT = { j: 0, k: 0 };
function gateHeld(w, busy){ const n = performance.now(); if (!busy){ gateT[w] = 0; return false; } if (!gateT[w]) gateT[w] = n; return n - gateT[w] < (C.jkGateMaxMs ?? 5000); }
function kScrollOff(frame, box, ac){ kScr.on = false; kScr.s = 0; frame.classList.remove('is-kscr'); frame.style.removeProperty('--ksh');
  for (const e of [box, kScr.ac, ac]) if (e){ e.style.translate = ''; e.style.maskImage = ''; e.style.webkitMaskImage = ''; } kScr.ac = null; }
function kScrollMask(e, top, s, vis, fT, fB){   // e's own box: visible from (s - top) to (vis - top + s), faded fT at the top and fB at the bottom
  const a = s - top, b = vis - top + s, g = `linear-gradient(to bottom, transparent ${a.toFixed(1)}px, #000 ${(a + fT).toFixed(1)}px, #000 ${(b - fB).toFixed(1)}px, transparent ${b.toFixed(1)}px)`;
  if (e.style.maskImage !== g){ e.style.maskImage = g; e.style.webkitMaskImage = g; } e.style.translate = '0 ' + (-s).toFixed(1) + 'px'; }
function kScrollTick(frame, box, shots, ac, n){
  const ids = C.kMobScrollCards ?? [0, 1, 2, 3, 4, 5], want = ac && ids.includes(n);
  if (!want){ if (kScr.on) kScrollOff(frame, box, ac); return; }
  if (kScr.ac !== ac){ if (kScr.ac){ kScr.ac.style.translate = ''; kScr.ac.style.maskImage = ''; kScr.ac.style.webkitMaskImage = ''; } kScr.ac = ac; kScr.s = 0; }
  const sh = shots.find(x => +x.getAttribute('data-ax-k-shot') === n), el = sh && sh.firstElementChild; if (!el || !el.offsetWidth) return;
  const fw = frame.clientWidth, fh = frame.clientHeight, side = 16, bw = fw - 2 * side, bl = +el.getAttribute('data-kbleed') || 0,
    padR = Math.max(0, (parseFloat(getComputedStyle(frame).getPropertyValue('--dpad')) || 80) - side),
    kf = Math.min(bw / el.offsetWidth, bl ? (bw / 2 + padR) / (el.offsetWidth / 2 + bl) : Infinity), ksh = Math.round(el.offsetHeight * kf);   /* the collage at the card's width (as the fit does, bleed included) */
  if (frame.style.getPropertyValue('--ksh') !== ksh + 'px') frame.style.setProperty('--ksh', ksh + 'px');
  if (n === 0) foundText(sh, bw / el.offsetWidth, C.kFoundLabelPx ?? 13);   /* the diagram's own layout fixes (structure row spacing, dividers), as on desktop */
  if (!kScr.on){ kScr.on = true; frame.classList.add('is-kscr'); }
  const kct = parseFloat(frame.style.getPropertyValue('--kct')) || (16 + ac.offsetHeight + 16), vis = fh - (C.kMobScrollBot ?? 88), fB0 = C.kMobScrollFade ?? 48, fT0 = 16;
  kScr.max = Math.max(0, kct + ksh - vis); kScr.s = Math.max(0, Math.min(kScr.max, kScr.s));
  /* (9 Dec, Krispin, option B) the cue that more follows: when the bottom of the window shows little or none of the screenshot below (the
     text ends in the gap above it, or only its last link is cut), the fade starts higher, over the last lines of the text */
  let fB1 = fB0; { const acEnd = 16 + ac.offsetHeight - kScr.s, shotIn = vis - (kct - kScr.s);
    if (shotIn < (C.kMobCueShot ?? 40)) fB1 = Math.max(fB0, vis - (Math.min(acEnd, vis) - (C.kMobCueText ?? 72))); }
  const fB = Math.min(fB1, kScr.max - kScr.s), fT = Math.min(fT0, kScr.s);
  kScrollMask(ac, 16, kScr.s, vis, fT, fB); kScrollMask(box, kct, kScr.s, vis, fT, fB);
  if (!kScr.wired){ kScr.wired = true;
    const can = d => kScr.on && ((d > 0 && kScr.s < kScr.max - 0.5) || (d < 0 && kScr.s > 0.5));
    frame.addEventListener('wheel', e => { if (!can(e.deltaY)) return; e.preventDefault(); e.stopPropagation(); kScr.s = Math.max(0, Math.min(kScr.max, kScr.s + e.deltaY)); }, { passive:false, capture:true });
    let ty = null, own = null;
    frame.addEventListener('touchstart', e => { ty = e.touches[0].clientY; own = null; }, { passive:true, capture:true });
    frame.addEventListener('touchmove', e => { if (ty === null) return; const y = e.touches[0].clientY, d = ty - y;
      if (own === null){ if (Math.abs(d) < 4) return; own = can(d); }
      if (!own) return; e.preventDefault(); e.stopPropagation(); kScr.s = Math.max(0, Math.min(kScr.max, kScr.s + d)); ty = y; }, { passive:false, capture:true });
    frame.addEventListener('touchend', e => { if (own) e.stopPropagation(); ty = null; own = null; }, { capture:true }); } }
function kGo(i){ kStep.idx = i; kStep.t = performance.now(); kObj.step(kSel(i)); kGlide(kStopY(i), Math.max(0.1, C.kStepS ?? 0.6) * 1000, () => { snap.kG = false; }); snap.kG = true; }   // snap.kG: a K step glide is running
// back from the overview: the J to K transition plays in reverse, as its trigger does
function kBack(){ const pts = snapPoints(), y1 = st.start + pts[4] * unitPx(); kGlide(y1, Math.max(0.3, C.kTrigS ?? 3) * 1000); snap.hold = true; }
// returns true when the input belongs to the steps (the caller then blocks the native scroll). gap: ms since the previous input
function kInput(dir, gap, fresh){ if (isStatic || menu.open || !(C.kStepsOn ?? 1)) return false; const i = kStepAt(); if (i < 0) return false;
  if (FREE() && performance.now() < kFreeT) return true;
  if (snap.anim || (gap < (C.kStepQuiet ?? 200) && !fresh)) return true;   // a glide is running (a stopped glide never leaves a lock behind)
  if (gateHeld('k', kObj.kBusy && kObj.kBusy())) return true;   // (27 Nov, Krispin) no step until the card is open and its screenshots have faded in; a swipe meanwhile is ignored
  const tg = i + dir; if (tg > kN()){ if (lLen()){ lGo(1); return true; } return false; } if (tg < 0){ if (FREE()) return false; kBack(); return true; } kGo(tg); return true; }
// (17 Nov) K to L, one triggered move: past K's last capability one gesture glides the whole L stretch (lGlideS seconds) and ends in
// the room at rest (title and triggers in); one gesture up from the room glides back to K's last capability. Inside L the scroll
// never stops part-way, and the momentum of the gesture that started a glide is held (lHoldMs) so it cannot carry on past the room
let lHoldT = 0;
if (DEV) window.__axL = () => ({ y: scrollY, a: kStopY(kN()), e: lEndY(), ks: kStepAt(), hold: lHoldT - performance.now(), busy: kObj.lBusy && kObj.lBusy(), snap: !!snap.anim, max: document.documentElement.scrollHeight - innerHeight, mLen: mLen(), seq: seqMax(), mp: mW.p });
const lEndY = () => st.start + (seqMax() - (mLen() + nLen() + oLen()) / Math.max(1, C.scrollLen)) * unitPx();   // (24 Nov) the end of who we serve (M follows)
// the K card's leaving and return follow the L progress (see kObj), so the trigger only sets the step
// (17 Nov) cinematic pace: the glide's speed follows the camera's phases. Time per unit of L progress is weighted: the pull back
// (lWOut) and the move in (lWIn) take longer, the rise (lWAsc) goes faster, with soft blends between them and a gentle start and
// stop at the ends. The weights are integrated into a time-to-progress curve; the scroll follows it (the hold at the end of L is
// reached at the last frame). Back from the room plays the same curve in reverse
function lPace(){ const N = 240, wO = C.lWOut ?? 1.3, wA = C.lWAsc ?? 0.8, wI = C.lWIn ?? 1.35, ss = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const T = [0]; for (let i = 1; i <= N; i++){ const u = (i - 0.5) / N; let w = wO + (wA - wO) * ss((u - 0.24) / 0.1); w += (wI - wA) * ss((u - 0.6) / 0.1);
    w *= 1 + (C.lWEnds ?? 1) * (1 - ss(u / 0.08)) + (C.lWEnds ?? 1) * ss((u - 0.92) / 0.08); T.push(T[i - 1] + w / N); }
  const tot = T[N]; return k => { const t = Math.min(1, Math.max(0, k)) * tot; let lo = 0, hi = N; while (hi - lo > 1){ const m = (lo + hi) >> 1; if (T[m] < t) lo = m; else hi = m; } const f = (t - T[lo]) / Math.max(1e-9, T[hi] - T[lo]); return (lo + f) / N; }; }
function lGlide(dir, onEnd){ snapStop(); mLock(true); gateT.j = gateT.k = 0; const a = kStopY(kN()), e = lEndY(), dl0 = (e - a) * Math.max(0.05, 1 - Math.max(0, C.lHoldPx ?? 300) / Math.max(1, C.lPx ?? 1800)), P = lPace();
  // (30 Nov, log) back from the room's end: the curve stops short of the end by the hold (lHoldPx), so the way back jumped that far
  // (411 px) on its first frame; it now starts where the page is
  const dl = dir < 0 ? Math.max(dl0, scrollY - a) : dl0;
  // (27 Nov, full-page log) the glide starts where the page is: it used to start from K's stop (forward) or play the curve forward from
  // K's stop (back), so a glide that restarted mid-way or went back jumped 2000 px and ran the wrong way (the K to L bounce)
  const q0 = Math.min(1, Math.max(0, (scrollY - a) / Math.max(1, dl))), inv = q => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++){ const m = (lo + hi) / 2; if (P(m) < q) lo = m; else hi = m; } return (lo + hi) / 2; };
  const ks = dir > 0 ? inv(q0) : 1 - inv(q0), dur = Math.max(0.3, C.lGlideS ?? 3) * 1000, t0 = performance.now() - ks * dur;
  snap.own = true; snap.trig = dir;
  const f = now => { const k = Math.min(1, (now - t0) / dur), q = dir > 0 ? P(k) : P(1 - k); window.scrollTo(0, k >= 1 ? (dir > 0 ? e : a) : a + q * dl);
    if (k < 1) snap.anim = requestAnimationFrame(f); else { snap.anim = 0; snap.trig = 0; mLock(false); if (onEnd) onEnd(); setTimeout(() => { snap.own = false; snap.last = scrollY; }, 50); } };
  snap.anim = requestAnimationFrame(f); }
// (25 Nov) Skip (Krispin): from anywhere in K straight into who we serve, no capability opened on the way: the open one closes and
// the move into the room plays from K's overview
let kSkipW = 0;
function kSkip(){ if (!lLen() || snap.anim) return; kStep.idx = kN(); kObj.step(0); kSkipW = 1; lGo(1); }
kObj.onSkip = kSkip;
// (25 Nov) L Skip (Krispin): from the room straight into trust and security, without stepping through the three zones. An open zone's
// text closes and the camera keeps that zone's view (so the scroll back returns to it, desk closed); from the overview, the whole room
// goes into the cards
function lSkip(){ if (!mLen() || snap.anim) return; if (kObj.lClose) kObj.lClose(); mGlide(1); }
kObj.onLSkip = lSkip;
function lGo(dir){ if (dir > 0){ lGlide(1, () => { lHoldT = performance.now() + (C.lHoldMs ?? 900); }); }
  else { kStep.idx = kN(); kObj.step(kSel(kN())); lGlide(-1, () => { lHoldT = performance.now() + (C.lHoldMs ?? 900); }); } }   // back: the capability is set at once; its card and focus return with the camera (L progress)
// (24 Nov) trust and security (M) plays as one timed move, as K to L does (Krispin: the morph read as instant on a free scroll):
// past the room's last zone one gesture glides the whole of M over mGlideS seconds; one gesture up from M glides back into the room.
// Input is held while it plays, so it always runs in full
const mEndY = () => st.start + (seqMax() - (nLen() + oLen()) / Math.max(1, C.scrollLen)) * unitPx();   // (26 Nov) N follows
// (25 Nov) Sara: back into the room, not the back office desk (Krispin: the next scroll up leaves the room)
/* (5 Dec, Krispin 13:24, item 5) the glide waits until the transition for the room as it is now is ready (lm.js builds it in the background
   while the page rests); meanwhile the room holds exactly as it is. One wait at a time; it gives up if the page has moved off L or M */
/* (5 Dec, Krispin 20:54: one continuous smooth movement, no stop at Operations & Finance) the way back as one glide: one curve (power pw)
   over the reverse and the camera's way home. Its first part scrolls the page to the room (M p 1 to 0: the way-down transition in reverse),
   the rest moves the camera from the zone view to the centre (lHomeTo). Both parts share the curve, so the move carries straight on */
let mLeft = null; window.__axMLeftOK = () => !!mLeft;
/* (6 Dec, Krispin 13:48 prototype log: scrolling up the moment M lands, the room jumped) the way back started 8 ms after the way down
   landed; the way down's tidy-up 50 ms later then ran inside the way back: it switched the live hand-over off and gave M's progress back
   to the scroll smoothing. Each M glide has a number; a glide's tidy-up runs only if no newer M glide has started */
let mGlideId = 0, mNavWait = 0;
/* (5 Dec, Krispin 21:06: it still stopped at Operations & Finance, then jumped to the centre) the curve was the glide's ease-out, so the
   reverse slowed almost to rest at the hand-over (30% of its start speed) and the camera's part then ran in a short burst. Now one ease in
   and out (power mBackPow) over the whole way back, with the hand-over at mBackQ of it, where the curve runs at its fastest: the reverse
   arrives at speed and the camera carries on at the same pace, slowing only as it lands in the centre */
function mBackRun(y0, to, scrollMs, camMs, pw, onEnd){ const T = scrollMs + camMs, q = Math.min(0.9, Math.max(0.1, C.mBackQ ?? 0.55)), pe = Math.max(1, C.mBackPow ?? 2), t0 = performance.now();
  const f = now => { const k = Math.min(1, (now - t0) / T), E = k < 0.5 ? 0.5 * Math.pow(2 * k, pe) : 1 - 0.5 * Math.pow(2 * (1 - k), pe);
    window.scrollTo(0, E >= q ? to : y0 + (to - y0) * (E / q));
    if (E >= q && kObj.lHomeTo) kObj.lHomeTo((E - q) / Math.max(1e-6, 1 - q));
    if (k < 1) snap.anim = requestAnimationFrame(f); else { snap.anim = 0; snap.zAdapt = null; if (kObj.lHomeTo) kObj.lHomeTo(1); onEnd(); } };
  snap.tEnd = t0 + T; snap.anim = requestAnimationFrame(f); }
/* (6 Dec, Krispin: back from M the room forms and the camera travels on from Operations & Finance to the centre as one seamless movement,
   no stop, no jump) the way back as one glide over mBackS seconds on one ease in and out (power mBackPow). The page scrolls back through M
   on it (the way-down transition in reverse) and, from mBackCam0 of the curve, the camera travels to the centre on the same curve, while the
   room is still forming: the travelling particles aim at the room as the moving camera sees it (__axLLive), so the picture never comes to rest
   until both arrive together. The camera's share starts at zero speed (x^2 (2 - x)) and ends with the glide's own ease out */
function mOvRun(y0, to, T, onEnd){ const e0 = Math.min(0.9, Math.max(0, C.mBackCam0 ?? 0.4)), pe = Math.max(1, C.mBackPow ?? 2), t0 = performance.now();
  const f = now => { const k = Math.min(1, (now - t0) / T), E = k < 0.5 ? 0.5 * Math.pow(2 * k, pe) : 1 - 0.5 * Math.pow(2 * (1 - k), pe);
    window.scrollTo(0, y0 + (to - y0) * E);
    const x = Math.min(1, Math.max(0, (E - e0) / Math.max(1e-6, 1 - e0))); if (x > 0 && kObj.lHomeTo) kObj.lHomeTo(x * x * (2 - x));
    if (k < 1) snap.anim = requestAnimationFrame(f); else { snap.anim = 0; snap.zAdapt = null; if (kObj.lHomeTo) kObj.lHomeTo(1); onEnd(); } };
  snap.tEnd = t0 + T; snap.anim = requestAnimationFrame(f); }
function mGlide(dir, force){ if (mobile && !force){ force = true; if (TR) TR.mark('M glide on mobile: no wait', dir); }   /* (8 Dec, Krispin: back from T&S to the room took several swipes) mobile: every M glide goes at once, as the room card's button; never waits for, or is dropped by, the page sitting off a stop */
  if (force && TR) TR.mark('M glide from the button: no wait', window.__axLMGate && window.__axLMGate(dir, mW.p ?? 0) ? 'transition not ready, fade' : 'transition ready'); if (!force && window.__axLMGate && window.__axLMGate(dir, mW.p ?? 0)){   /* (8 Dec, Krispin option C) the button never waits */ if (!mGate){ mGate = dir; mGateF = !!force; if (TR) TR.mark('M glide waits for the transition', dir); const t0 = performance.now();
      const w = () => { if (!mGate) return; const at = window.__axAt(); if (!mGateF && ((mGate > 0 && !at.L) || (mGate < 0 && !at.M))){ if (TR) TR.mark('M glide wait dropped (left the stop)', 'y ' + Math.round(scrollY)); mGate = 0; return; }
        if (window.__axLMGate(mGate, mW.p ?? 0)){ requestAnimationFrame(w); return; } const d = mGate, f = mGateF; mGate = 0; mGateF = false; if (TR) TR.mark('M glide wait done', Math.round(performance.now() - t0) + ' ms'); mGlide(d, f); };
      requestAnimationFrame(w); } return; }
  /* (6 Dec, Krispin 13:56 log: a link into M, then up at once: the way back started at M p 0.92, while the link's scroll was still
     arriving, so it took the old turn-round route and the room jumped) a glide asked for while a link's jump is still arriving waits
     until the jump has landed, as a reverse swipe waits for a glide to land (locked rule 2); it then runs from M at rest */
  if (snap.goDone){ if (!mNavWait){ mNavWait = dir; const t0 = performance.now(); const w = () => { if (snap.goDone && performance.now() - t0 < 4500){ requestAnimationFrame(w); return; } const d = mNavWait; mNavWait = 0; if (snap.goDone) snap.goDone(); if (TR) TR.mark('M glide waited for the link to land', Math.round(performance.now() - t0) + ' ms'); mGlide(d); }; requestAnimationFrame(w); } return; }
  mGlideId++;
  if (TR) TR.mark('M glide start', dir); snapStop(); zIn.acc = dir; mLock(true); const mRev = dir < 0 && (C.mRevOn ?? 1) && mLeft && (mW.p ?? 0) > 0.97 && window.__axLMRevOK && window.__axLMRevOK(); let mOv = false; if (window.__axLLive) window.__axLLive.off();
  if (dir < 0){ if (mRev) kObj.lRestore(mLeft); else if ((mW.p ?? 0) > 0.97 && kObj.lHome) kObj.lHome(); else if (kObj.lHomeFrom) kObj.lHomeFrom(mW.p ?? 0);
    /* (6 Dec, Krispin 12:06: arriving in M from the nav bar or the footer, with no way down before it, the way back still jumped) every way
       back from M at rest runs the same way: the transition it plays (the way down in reverse, or the way-back one made for the room's
       centre view while M rests) aims its particles at the room as drawn live, each particle handed to the room's layer as it lands */
    if ((C.mBackOv ?? 1) && (mW.p ?? 0) > 0.97 && window.__axLMSrc && window.__axLLive){ const S = window.__axLMSrc(!!mRev); mOv = !!(S && window.__axLLive.set(S.src, S.ts, S.key)); }
    if (TR && dir < 0) TR.mark('M way back', (mRev ? 'reverse' : 'no reverse') + ', ' + (mOv ? 'live' : 'not live') + ', view kept ' + (mLeft ? 1 : 0) + ', revOK ' + (window.__axLMRevOK && window.__axLMRevOK() ? 1 : 0) + ', key ' + ((window.__axLM && window.__axLM.LM.downKey) || '-')); } else if ((mW.p ?? 0) < 0.03){ mLeft = kObj.lSnap ? kObj.lSnap() : null; window.__axLSigPre = kObj.lSig ? kObj.lSig() : '';   /* (5 Dec, Krispin: L to M starts from the zone in view) the room's view before it is sent home, for lm.js */ if ((C.mHomeFwd ?? 1) && kObj.lHomeFwd) kObj.lHomeFwd();
    /* (4 Dec) the morph is set up here, before the glide's clock starts, so its long frame (about 400 ms on Krispin's screen) falls while
       nothing moves instead of making the first move jump */
    if (!mMorph && mGen && (((C.mHomeFwd ?? 1) && (C.mPrepHome ?? 1)) || mGenSig === (kObj.lSig ? kObj.lSig() : ''))){ let r; do { r = mGen.next(); } while (!r.done); mGen = null; mMorph = !!r.value; mPrep = mMorph; }
    if (!mMorph && window.__axMHook && window.__axMorph){ mGen = null; const T = window.__axMHook.targets && window.__axMHook.targets(); mMorph = !!(T && window.__axMorph.start(T)); mPrep = mMorph; mPrepSig = kObj.lSig ? kObj.lSig() : ''; } }   /* (2 Dec, QA 29) from the cards: straight to the centre view (lHome); a turn-round mid-glide: the camera travels to it as the room forms (lHomeFrom) */ const a = lEndY(), e = mEndY(), dur = Math.max(0.3, C.mGlideS ?? 4.5) * (dir < 0 ? (C.mBackK ?? 0.75) : 1) * 1000, t0 = performance.now(), y0 = scrollY;
  // (25 Nov) Krispin: closer to the earlier sections and responsive: 4.5 s (was 6), moving from the first frame and landing softly (was ease in-out);
  // the way back about 25% quicker (mBackK 0.75, so 3.4 s)
  snap.own = true; snap.trig = dir; { const pw = C.mGlidePow ?? 2.2, to = dir > 0 ? e : a, dd = zDur(to - y0, dur, pw, C.mMinS ?? 2.2); if (TR) TR.mark('M glide length', Math.round(dd) + ' ms, hand ' + Math.round(Math.abs(zIn.v || 0)) + ' px/s');
    (mOv ? (fn => mOvRun(y0, to, Math.max(0.5, C.mBackS ?? 3.2) * 1000, fn)) : mRev ? (fn => mBackRun(y0, to, dd, Math.max(0.2, C.mBackCamS ?? 2.0) * 1000, pw, fn)) : (fn => zRun(y0, to, dd, pw, fn)))(() => { snap.trig = 0; mLock(false); lHoldT = dir < 0 ? 0 : performance.now() + (C.lHoldMs ?? 900); if (TR) TR.mark('M glide end');   /* (26 Nov, log 2) back in the room: no hold, the next swipe goes on at once */ const gid = mGlideId; setTimeout(() => { if (gid !== mGlideId) return; if (window.__axLLive) window.__axLLive.off(); snap.own = false; snap.last = scrollY; zDone(); }, 50); }); } }
// (26 Nov, option A; Krispin, from the Magic Mouse log) M, N and O move in timed steps, the same both ways: one swipe glides to the
// next resting point (end of L, end of M, end of N, end of O) and plays that section in full, as M does. Every wheel event in this
// zone is taken from the first one, so the browser never starts a free scroll there (once it has, Chrome lets its momentum run on and
// it cannot be stopped). A swipe's momentum (about 2 s on the Magic Mouse) is not a new step; a new swipe late in a glide (last
// zQueueMs) is kept and plays when the glide lands; a swipe the other way turns the glide round at once
const nEndY = () => st.start + (seqMax() - oLen() / Math.max(1, C.scrollLen)) * unitPx();
const zEndY = () => st.start + seqMax() * unitPx();
// (26 Nov) P: the footer after the pinned page; its rest is the bottom of the page (one swipe from the end of O, and back)
const footEl = document.querySelector('[data-ax="footer"]');
const pEndY = () => Math.max(zEndY(), document.documentElement.scrollHeight - innerHeight);
const zRests = () => [lEndY(), mEndY()].concat(nLen() ? [nEndY()] : [], oLen() ? [zEndY()] : [], oLen() && footEl && pEndY() > zEndY() + 4 ? [pEndY()] : []);
const zQ = { dir: 0 }, zIn = { armed: true, peak: 0, prevA: 0, prevDir: 0, ign: 0, a: 0, gap: 0, acc: 0 };
/* (4 Dec, Krispin 14:16, option A) M, N, O and the footer glide as E to G does: from the hand's speed. The curve keeps its shape (moves
   from the first frame, lands softly; power pw, start speed pw x the average); its length is set so it starts at the hand's speed,
   between zMinS (mMinS for M) and the set length. A swipe that speeds up in the first zAdaptMs re-times the rest from where it is.
   zSpeedOn 0 brings back the fixed lengths */
function zDur(dist, durMax, pw, minS){ if (!(C.zSpeedOn ?? 1)) return durMax; const v = performance.now() - (zIn.vT || 0) < 150 ? Math.abs(zIn.v || 0) : 0;
  if (v < 1) return durMax; return Math.min(durMax, Math.max(minS * 1000, pw * Math.abs(dist) / v * 1000)); }
function zRun(y0, to, dur, pw, onEnd){ const t0 = performance.now(); let g = { y0, to, dur, t0, pw };
  snap.zAdapt = (dir) => { const now = performance.now(); if (now - g.t0 > (C.zAdaptMs ?? 350) || !(C.zSpeedOn ?? 1)) return; const v = Math.abs(zIn.v || 0), k = Math.min(1, (now - g.t0) / g.dur),
      cur = g.pw * Math.pow(1 - k, g.pw - 1) * (g.to - g.y0) / g.dur * 1000, rem = g.to - scrollY;
    if (v > Math.abs(cur) * 1.15 && Math.abs(rem) > 20){ const nd = Math.max((C.zMinS ?? 1.2) * 1000 * Math.abs(rem / (g.to - g.y0)), g.pw * Math.abs(rem) / v * 1000);
      if (nd < g.dur - (now - g.t0)){ g = { y0: scrollY, to: g.to, dur: nd, t0: now, pw: g.pw }; snap.tEnd = now + nd; } } };
  const f = now => { const k = Math.min(1, (now - g.t0) / g.dur); window.scrollTo(0, k >= 1 ? g.to : g.y0 + (g.to - g.y0) * (1 - Math.pow(1 - k, g.pw)));
    if (k < 1) snap.anim = requestAnimationFrame(f); else { snap.anim = 0; snap.zAdapt = null; onEnd(); } };
  snap.tEnd = t0 + dur; snap.anim = requestAnimationFrame(f); }
function zGlide(to, durS, dir, name){ if (TR) TR.mark(name + ' glide start', dir); snapStop(); const y0 = scrollY, pw = 2.2, dur = zDur(to - y0, Math.max(0.3, durS) * 1000, pw, C.zMinS ?? 1.2);
  if (TR) TR.mark(name + ' glide length', Math.round(dur) + ' ms, hand ' + Math.round(Math.abs(zIn.v || 0)) + ' px/s');
  snap.own = true; snap.trig = dir;
  zRun(y0, to, dur, pw, () => { snap.trig = 0; if (TR) TR.mark(name + ' glide end'); setTimeout(() => { snap.own = false; snap.last = scrollY; zDone(); }, 50); }); }
// one step from where the page is: to the next resting point that way (from between two, the one ahead)
function zStep(dir){ const y = scrollY, Rr = zRests(); let k = -1; zIn.acc = dir;
  /* (8 Dec, Krispin: back from T&S to the room took several swipes) mobile: a page resting a few px off a stop counts as at that stop (zRestTol), so a swipe goes on to the next section instead of only settling onto the stop it is already at */
  const tl = mobile ? (C.zRestTol ?? 24) : 2;
  if (dir > 0){ for (let i = 0; i < Rr.length; i++) if (Rr[i] > y + tl){ k = i; break; } } else { for (let i = Rr.length - 1; i >= 0; i--) if (Rr[i] < y - tl){ k = i; break; } }
  if (k < 0) return T('zone: end', true);
  const seg = dir > 0 ? k - 1 : k;   // 0: M, 1: N, 2: O, 3: P (footer)
  if (seg === 0){ mGlide(dir); return T(dir > 0 ? 'M: glide on' : 'M: glide back', true); }
  const nm = ['M', 'N', 'O', 'P'][seg], fw = seg === 1 ? (C.nGlideS ?? 3.5) : seg === 2 ? (C.oGlideS ?? 4.5) : (C.pGlideS ?? 1.4), back = seg === 1 ? (C.nBackK ?? 1) : seg === 2 ? (C.oBackK ?? 1) : (C.pBackK ?? 1);
  zGlide(Rr[k], fw * (dir < 0 ? back : 1), dir, nm); return T(nm + (dir > 0 ? ': glide on' : ': glide back'), true); }
function zDone(){ const d = zQ.dir; zQ.dir = 0; if (d && !snap.anim){ if (TR) TR.mark('queued step', d); if (d < 0 && scrollY <= lEndY() + 2) lInput(-1, 1e9, true); else zStep(d); } }
// (26 Nov) dev only: scroll log for M to O (Krispin: decide the scroll model from real data). Every wheel event: its size and timing,
// whether it was held, and the rule that decided; plus the glides, the stop at the end of N and the state ten times a second
const TR = DEV && (/[?&]ax-log/.test(location.search) || (() => { try { return !!(window.parent !== window && window.parent.axSandbox); } catch (e) { return false; } })()) ? {   // (26 Nov) the sandbox panel only (or ?ax-log): never in the prototype viewer
   r: '', on: false, t0: 0, ev: [], st: [], mark(k, x){ if (this.on) this.ev.push(['*', Math.round(performance.now() - this.t0), k, Math.round(scrollY), x ?? '']); } } : null;
const T = (r, v) => { if (TR) TR.r = r; return v; };
window.__axTRmark = (k, x) => { if (TR) TR.mark(k, x); };
/* (5 Dec, Krispin 13:24, items 1, 3, 5) where the page rests, for lm.js: in L, in M (not N), and whether a glide is playing or waiting */
/* (8 Dec, Krispin 14:47: desktop M had the bowl again) the wider rest windows (Lr, Mr, L at 8 px) are mobile only; desktop keeps the locked exact stops (2 px), so its transitions are built only with the page exactly at L or M */
window.__axAt = () => ({ Mr: Math.abs(scrollY - mEndY()) < (mobile ? (C.lRestTol ?? 60) : 2), Lr: Math.abs(scrollY - lEndY()) < (mobile ? (C.lRestTol ?? 60) : 2), L: Math.abs(scrollY - lEndY()) < (mobile ? (C.lAtTol ?? 8) : 2),   /* (8 Dec, Krispin's phone log: the room rests at 23309 for a stop of 23314; at 2 px the › glide's wait cancelled itself every tap) */ M: Math.abs(scrollY - mEndY()) < 2, anim: !!snap.anim, wait: mGate });
let mGate = 0, mGateF = false; window.__axTRon = () => !!(TR && TR.on);
// (1 Dec) J1 to J2 "steps like frames": the log records each J diagram frame (time, gap since the last, draw ms, progress) and
// the page's frame gaps, so dropped frames show apart from the motion
window.__axTRframe = (k, now, ms, a) => { if (!TR || !TR.on) return; const t = Math.round(now - TR.t0); if (Array.isArray(a)){ TR.fr.push([k, t, Math.round(now - (TR.lf[k] || now))].concat(a.map(v => +(+v).toFixed(2)))); TR.lf[k] = now; return; } TR.fr.push([k, t, Math.round(now - (TR.lf[k] || now)), +ms.toFixed(1), +(a.L ?? 0).toFixed(3), +(a.G ?? 0).toFixed(3), +(a.P ?? 0).toFixed(3), +(a.B ?? 0).toFixed(3)]); TR.lf[k] = now; };   /* (30 Nov) timings for the M entry hitch, from tsec.js too (log only) */
function lInput(dir, gap, fresh){ if (isStatic || menu.open || !st || !lLen()) return false; const y = scrollY, a = kStopY(kN()), e = lEndY();
  if (mLen() && y > e + 2){   // (26 Nov) M, N and O: timed steps (option A)
    // (26 Nov, log 2) a new swipe: after a pause, or a rise after the last one had died down (a bump inside one swipe is not a new one).
    // A change of direction straight out of a running swipe (under zFlipMs, the last event still above zFlipA) is not the user: the
    // Magic Mouse sent such streams by itself after down swipes; that stream is ignored until it pauses
    const quiet = gap >= (C.zQuiet ?? 250), flip = zIn.prevDir && dir !== zIn.prevDir;
    if (zIn.ign && (dir !== zIn.ign || quiet)) zIn.ign = 0;
    if (zIn.ign) return T('ignored: stray reverse stream', true);
    const acc = snap.anim ? snap.trig : zIn.acc;   // (27 Nov, full-page log) the way the page is going: a stream that way is never stray (it was, and the footer could not be reached)
    if (flip && dir !== acc && !quiet && gap < (C.zFlipMs ?? 80) && zIn.prevA > (C.zFlipA ?? 8)){ zIn.ign = dir; return T('ignored: stray reverse stream', true); }
    if (quiet) zIn.armed = true;
    let isNew = quiet || flip || (fresh && zIn.armed);
    if (isNew){ zIn.armed = false; zIn.peak = 0; }   // one swipe, one step: the next one needs its own start
    zIn.peak = Math.max(zIn.peak, zIn.a);
    if (!zIn.armed && zIn.a <= 2 && zIn.peak >= 6 && (gap >= 18 || zIn.prevA <= 2)) zIn.armed = true;   // the swipe has died down (a tail, not a dip inside it)
    if (snap.anim && dir === snap.trig && snap.zAdapt) snap.zAdapt(dir);   // (4 Dec) the swipe speeds up: the glide follows
    if (snap.anim){ if (!isNew) return T('glide playing', true);
      if (dir !== snap.trig){ if (C.zRevWait ?? 1) return T('glide playing: reverse waits', true); zQ.dir = 0; snapStop(); return zStep(dir); }   // (5 Dec, Krispin 20:03: a transition finishes before anything else; a reverse swipe waits too) zRevWait 0: turn round at once
      if (snap.tEnd && snap.tEnd - performance.now() < (C.zQueueMs ?? 100000)){ zQ.dir = dir; return T('glide playing: next step queued', true); }   // (log 2) kept from any point of the step
      return T('glide playing', true); }
    if (!isNew) return T('same gesture', true);
    return zStep(dir); }
  if (y <= a + 2 || y > e + 2) return false;   // only inside L (after K's last stop, up to the room)
  if (snap.anim || performance.now() < lHoldT || (gap < (C.kStepQuiet ?? 200) && !fresh)) return true;
  if (y >= e - 2 && kObj.lBusy && kObj.lBusy() && !(dir > 0 && mLen() && kObj.lAtLast && kObj.lAtLast())) return true;   // (24 Nov) desktop: no step while the camera is still moving; (25 Nov) except on from the last desk into trust and security
  if (y >= e - 2 && kObj.lStep && kObj.lStep(dir)){ lHoldT = performance.now() + (kObj.lMobOn && kObj.lMobOn() ? (C.lMobStepMs ?? 700) : (C.lDeskStepMs ?? 1200)); return true; }   /* (19 Nov) mobile: the room's zone steps first */
  if (dir > 0){ if (y >= e - 2){ if (mLen()){ mGlide(1); return true; } return false; } lGo(1); return true; }   // in the room, down carries on with the page (24 Nov: into M, as one move)
  lGo(-1); return true; }
// (6 Nov) J steps: once the J card has landed (the scroll rests at the end of J), scroll moves the card through its built steps one
// at a time, with the same one-gesture-one-step rule; only after the last step does the scroll go on to K, and only from the first
// does it go back to I. The scroll position does not move while stepping.
const jStopY = () => st.start + snapPoints()[4] * unitPx();
// (10 Nov) J is reached within jTol of its stop (half the K trigger point), so a scroll that overshoots the stop by a few pixels
// at the end of the card's glide still lands on the steps instead of running on into K
const jTol = () => { const pts = snapPoints(); return Math.max(3, 0.5 * (C.kTrigBias ?? 0.05) * (pts[5] - pts[4]) * unitPx()); };
const jAt = () => { if (!st || !jLen() || !diffSteps) return false; return Math.abs(scrollY - jStopY()) < jTol(); };
const jPin = () => { const y = Math.round(jStopY()); if (Math.abs(scrollY - y) >= 1){ snap.own = true; window.scrollTo(0, y); setTimeout(() => { snap.own = false; snap.last = scrollY; }, 50); } };
// isNew: the input is a new gesture (not the momentum of the last one). Returns true when it belongs to the J steps
function jInput(dir, isNew){ if (isStatic || menu.open || !(C.jStepsOn ?? 1) || !jAt()) return false; if (jFree){ if (dir === jFreeDir) return false; jFree = false; jFreeDir = 1; jLockSet(true); }
  if (!snap.anim) jPin();
  if (snap.anim || !isNew || !diffSteps.isLanded() || performance.now() < jHold) return true;   // a glide, the last gesture's momentum, a card still landing or a step still playing: held
  if (gateHeld('j', diffSteps.busy())) return true;   // (27 Nov, Krispin) no step until the graph has finished morphing; a swipe meanwhile is ignored
  if (!diffSteps.step(dir)){ jExit(dir); jHold = performance.now() + (C.jStepHold ?? 700); return !jFree; } jHold = performance.now() + (C.jStepHold ?? 700); jStepT = performance.now(); gateT.j = 0; return true; }
let jHold = 0, jStepT = 0;
addEventListener('wheel', e => { const was = jLock, pd = () => { if (e.cancelable) e.preventDefault(); }; if (Math.abs(e.deltaY) < 1){ if (jLock) pd(); return; } const now = performance.now(), gap = now - kStep.lastIn; kStep.lastIn = now;
  // speed history of this direction: a new swipe shows as the last 3 events clearly faster than the 5 before them
  const a = Math.abs(e.deltaY), dir = Math.sign(e.deltaY), H = kStep.hist;
  // momentum never turns round, so a change of direction is always a new swipe
  const flip = dir !== kStep.hdir && H.length > 0;
  if (dir !== kStep.hdir || gap > 300){ H.length = 0; kStep.hdir = dir; } H.push(a); if (H.length > 8) H.shift();
  const avg = (s, n) => s.reduce((x, y) => x + y, 0) / n, fresh = flip || (H.length === 8 && avg(H.slice(5), 3) > avg(H.slice(0, 5), 5) * (C.kStepRise ?? 1.6) && a > 3);
  // (10 Nov) while the card glides onto J, more scroll the same way is held, so the glide ends exactly on the J stop
  if (snap.anim && snap.trig && dir !== snap.trig && (C.zRevWait ?? 1)){ pd(); if (TR && TR.on) TR.ev.push([Math.round(now - TR.t0), Math.round(e.deltaY * 10) / 10, e.deltaMode, 1, 'reverse waits for the landing', Math.round(scrollY), Math.round(gap), fresh ? 1 : 0]); return; }   // (5 Dec, Krispin 20:03) every triggered transition lands before a swipe the other way counts
  if (snap.anim && snap.toJ && dir === snap.trig){ e.preventDefault(); return; }
  // (27 Nov, log) J to K and K to J: the glide crosses ground no rule owns; unheld, Chrome let the rest of the gesture scroll natively
  // (it cannot be stopped once one event of a gesture goes through), so the momentum ran on past K's first card. Held now
  if (snap.anim && snap.hold && dir === snap.trig){ e.preventDefault(); if (TR && TR.on) TR.ev.push([Math.round(now - TR.t0), Math.round(e.deltaY * 10) / 10, e.deltaMode, 1, 'J/K glide: held', Math.round(scrollY), Math.round(gap), fresh ? 1 : 0]); return; }
  zIn.prevA = kStep.za || 0; zIn.prevDir = kStep.zd || 0; zIn.a = a; zIn.gap = gap; kStep.za = a; kStep.zd = dir;
  { const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1), v = gap > 0 && gap < 120 ? px / gap * 1000 : 0; zIn.v = gap < 120 ? (zIn.v || 0) * 0.5 + v * 0.5 : v; zIn.vT = now; }   // (4 Dec) the hand's speed (px/s, signed) for the M to O glides   // (26 Nov, log 2) for M to O: the event before this one
  /* (22 Dec, free scroll) a mouse rolled without a pause never counted as a new gesture, so J's and K's cards waited for a stop of the hand:
     a wheel notch (large, 60 ms or more after the last: never a trackpad's momentum) now steps on once a card has rested */
  const notch = FREE() && gap >= 60 && a * (e.deltaMode === 1 ? 16 : 1) >= 40, nRest = 600 + (C.freeRestMs ?? 1000);
  if (TR) TR.r = ''; const used = jInput(dir, fresh || gap >= (C.kStepQuiet ?? 200) || (notch && now > jStepT + nRest)) || kInput(dir, gap, fresh || (notch && now > (kStep.t || 0) + nRest)) || lInput(dir, gap, fresh); if (used || jLock) pd();
  // (27 Nov, full-page log 2) free scroll: a reverse burst straight out of a forward swipe (the Magic Mouse sends these by itself) scrolled
  // the page back about 70 px; it is held until it pauses or the direction turns back
  if (!used && !jLock && !snap.anim && (C.freeFlipOn ?? 1)){ if (kStep.fIgn && (dir !== kStep.fIgn || gap >= (C.zQuiet ?? 250))) kStep.fIgn = 0;
    if (!kStep.fIgn && zIn.prevDir && dir !== zIn.prevDir && gap < (C.zFlipMs ?? 80) && zIn.prevA > (C.snapFlipA ?? 3)) kStep.fIgn = dir;
    if (kStep.fIgn){ pd(); if (TR) TR.r = 'ignored: stray reverse (free scroll)'; } }
  if (TR && TR.on) TR.ev.push([Math.round(now - TR.t0), Math.round(e.deltaY * 10) / 10, e.deltaMode, e.defaultPrevented ? 1 : 0, TR.r || (used ? 'other rule' : 'free'), Math.round(scrollY), Math.round(gap), fresh ? 1 : 0]); else if (was && jFree && !FREE()) window.scrollBy(0, e.deltaY); }, { passive:false });   // (11 Nov) the wheel that releases J (no K) scrolls on
addEventListener('touchstart', e => { kStep.ty = e.touches[0] ? e.touches[0].clientY : 0; kStep.tx = e.touches[0] ? e.touches[0].clientX : 0; kStep.tdir = 0; window.__axTAx = null; kStep.tb = !!(e.target && e.target.closest && e.target.closest('button, a')); }, { passive:true });   /* (8 Dec) a touch that starts on a button or a link */
addEventListener('touchmove', e => { if (!e.touches[0]) return; const dy = kStep.ty - e.touches[0].clientY; if (Math.abs(dy) < 8) return;
  const dir = Math.sign(dy), i = kStepAt(); if (i < 0) return;
  if (snap.anim || i + dir <= kN() || lLen()){ if (e.cancelable) e.preventDefault(); if (!kStep.tdir) kStep.tdir = kInput(dir, 1e9) ? 2 : dir; } }, { passive:false });   // (10 Nov) a swipe that started a glide is used up: it cannot run on into J
// (10 Nov) touch in J: from the start of the card's glide in to just past its stop, the page does not scroll natively (no momentum
// that could carry past the steps). A swipe there glides the card in (or back out to I), or, once it rests on J, steps; past the
// last step (or before the first) the swipe scrolls on as normal.
// (26 Nov) dev only: the scroll log's recorder (button at the bottom left of the page). Start, scroll through M, N and O as usual,
// Stop: the log downloads as a file, is copied when the browser allows, and shows in a box to copy by hand
if (TR){
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99;font:12px/1.3 system-ui,sans-serif;color:#fff;display:flex;gap:6px;align-items:center';
  const btn = document.createElement('button'), info = document.createElement('span'); btn.type = 'button'; btn.textContent = 'Start scroll log';
  btn.style.cssText = 'font:600 12px system-ui,sans-serif;padding:6px 10px;background:#0a2149;color:#fff;border:1px solid rgba(255,255,255,.4);cursor:pointer';
  box.append(btn, info); document.body.appendChild(box);
  const secAt = y => !st ? '-' : y <= lEndY() + 2 ? 'L or before' : y <= mEndY() + 2 ? 'M' : y <= nEndY() + 2 ? 'N' : y <= zEndY() + 2 ? 'O' : 'P';
  let iv = 0;
  const show = txt => { const w = document.createElement('div'); w.style.cssText = 'position:fixed;left:12px;bottom:52px;z-index:99;width:420px;background:#0a2149;border:1px solid rgba(255,255,255,.4);padding:8px';
    const ta = document.createElement('textarea'); ta.value = txt; ta.readOnly = true; ta.style.cssText = 'width:100%;height:160px;font:11px monospace;background:#001334;color:#fff;border:0';
    const x = document.createElement('button'); x.type = 'button'; x.textContent = 'Close'; x.style.cssText = btn.style.cssText + ';margin-top:6px';
    x.onclick = () => w.remove();
    /* (8 Dec, Krispin) from the phone to the computer: Copy all (clipboard, else selection copy), Share (the phone's share sheet with the
       log as a file, e.g. AirDrop or Messages; else as text; else the download) */
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;margin-top:6px';
    const mk = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = btn.style.cssText; b.onclick = fn; return b; };
    const flash = (b, t) => { const o = b.textContent; b.textContent = t; setTimeout(() => { b.textContent = o; }, 1500); };
    const name = 'astraeus-scroll-log-' + Date.now() + '.json';
    const cp = mk('Copy all', async () => { try { await navigator.clipboard.writeText(txt); flash(cp, 'Copied'); return; } catch (e) {}
      try { ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length); flash(cp, document.execCommand('copy') ? 'Copied' : 'Select and copy'); } catch (e) { flash(cp, 'Select and copy'); } });
    const sh = mk('Share / export', async () => { try { const f = new File([txt], name, { type: 'application/json' });
        if (navigator.canShare && navigator.canShare({ files: [f] })){ await navigator.share({ files: [f], title: name }); return; }
        if (navigator.share){ await navigator.share({ title: name, text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); flash(sh, 'Downloaded'); } catch (e) { flash(sh, 'Not available'); } });
    w.style.width = 'min(420px, calc(100vw - 24px))'; w.style.boxSizing = 'border-box';
    row.append(cp, sh, x); x.style.marginTop = '0'; w.append(ta, row); document.body.appendChild(w); ta.focus(); ta.select(); };
  btn.onclick = () => {
    if (!TR.on){ TR.on = true; TR.t0 = performance.now(); TR.ev = []; TR.st = []; TR.fr = []; TR.lf = {}; TR.rg = []; { let lr = 0; const rf = t => { if (!TR.on) return; if (lr) TR.rg.push(Math.round(t - lr)); lr = t; requestAnimationFrame(rf); }; requestAnimationFrame(rf); } btn.textContent = 'Stop and save log';
      iv = setInterval(() => { TR.st.push([Math.round(performance.now() - TR.t0), Math.round(scrollY), secAt(scrollY), +(mW.p ?? 0).toFixed(3), +(nW.p ?? 0).toFixed(3), +(oW.p ?? 0).toFixed(3), snap.anim ? 1 : 0, Math.max(0, Math.round(lHoldT - performance.now())), zQ.dir, window.__axNHook && window.__axNHook.done ? 1 : 0]);
        info.textContent = '● ' + TR.ev.length + ' events, ' + Math.round((performance.now() - TR.t0) / 1000) + ' s'; }, 100);
      return; }
    TR.on = false; clearInterval(iv); btn.textContent = 'Start scroll log';
    const cnt = {}; for (const e of TR.ev) if (e[0] !== '*'){ const k = e[4] + (e[3] ? ' (held)' : ''); cnt[k] = (cnt[k] || 0) + 1; }
    const log = { when: new Date().toISOString(), ua: navigator.userAgent, vp: [innerWidth, innerHeight, devicePixelRatio],
      cfg: { mGlideS: C.mGlideS, mBackK: C.mBackK, lHoldMs: C.lHoldMs ?? 900, kStepQuiet: C.kStepQuiet ?? 200, kStepRise: C.kStepRise ?? 1.6, nGlideS: C.nGlideS ?? 3.5, oGlideS: C.oGlideS ?? 4.5, zQuiet: C.zQuiet ?? 250, zQueueMs: C.zQueueMs ?? 100000, zFlipMs: C.zFlipMs ?? 80, zFlipA: C.zFlipA ?? 8, nPx: C.nPx, oPx: C.oPx, fSmooth: C.fSmooth },
      at: { lEnd: Math.round(lEndY()), mEnd: Math.round(mEndY()), nEnd: Math.round(nEndY()), max: Math.round(document.documentElement.scrollHeight - innerHeight) },
      counts: cnt, evCols: 't ms, deltaY, deltaMode, held, rule, scrollY, gap ms, fresh  |  marks: *, t, what, scrollY, extra', ev: TR.ev,
      stCols: 't ms, scrollY, section, M p, N p, O p, glide playing, hold ms left, queued step, cards done', st: TR.st,
      frCols: 'LMd frames (L to M diagnostic, every frame): what, t ms, gap ms, M p, zone, desk, step, dim, room brightness, camera x, y, z, room drawn, transition drawn, room hidden by it, waves drawn, waves shown, transition dir (1 down, -1 up), signature matches, build job running | J frames: what, t ms, gap ms, draw ms, lines L, hubs G, sources P, building B | Sea frames (M, N, O sea, msea.js): what, t ms, gap ms, draw ms, wave clock s, M p, N camera, O camera, O p, shown, covered, rAF calls since last draw, sea GPU ms (a frame or two behind; -1 not available) | Main frames: what, t ms, gap ms, script ms before K, K update ms, draw submit ms, K visible, pixel ratio, points (thousands), draw calls | GPU frames: what, t ms, gap ms, GPU draw ms | Klab frames: what, t ms, gap ms, first label y, last label y, first opacity, last opacity, type scale, camera x y z (x1000), camera rotation x y z (x1e5), pointer tilt x y (x1000), label gate', fr: TR.fr, pageFrameGaps: TR.rg };
    const txt = JSON.stringify(log);
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = 'astraeus-scroll-log-' + Date.now() + '.json'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
    try { navigator.clipboard && navigator.clipboard.writeText(txt).catch(() => {}); } catch (e) {}
    info.textContent = TR.ev.length + ' events saved'; show(txt); };
}
if (DEV) window.__axJ = () => ({ i: Math.round(st.start + snapPoints()[3] * unitPx()), j: Math.round(jStopY()), tol: Math.round(jTol()), k: Math.round(st.start + snapPoints()[5] * unitPx()) });
const jZone = () => { if (!st || !jLen() || !diffSteps) return false; const y = scrollY, a = st.start + snapPoints()[3] * unitPx(); return y > a + 2 && y < jStopY() + jTol(); };
addEventListener('touchmove', e => { if (!e.touches[0] || isStatic || menu.open || !(C.jStepsOn ?? 1)) return; const dy = kStep.ty - e.touches[0].clientY; if (Math.abs(dy) < 8) return;
  if (kStep.tdir === 1 || kStep.tdir === -1) return;   // this swipe already passed through (ends of the steps)
  // a touch scroll can only be held at its first move, so the swipe that leaves I's resting point downwards is taken over too
  const dir0 = Math.sign(dy), atI = st && jLen() && Math.abs(scrollY - (st.start + snapPoints()[3] * unitPx())) <= 2 && dir0 > 0;
  if (!(jZone() || atI || (snap.anim && snap.toJ))) return;
  if (!snap.anim && jAt()) return;   // resting on J: the step handler below decides
  if (e.cancelable) e.preventDefault(); if (kStep.tdir === 2) return; const dir = dir0;
  if (snap.anim){ kStep.tdir = 2; return; }
  const y1 = dir > 0 ? jStopY() : st.start + snapPoints()[3] * unitPx(); kStep.tdir = 2; kGlide(y1, Math.max(0.3, C.jTrigS ?? 1.1) * 1000); snap.toJ = dir > 0; snap.trig = dir; }, { passive:false });
addEventListener('touchmove', e => { if (!jLock) return; if (e.cancelable) e.preventDefault(); if (!e.touches[0] || kStep.tdir) return;
  const dy = kStep.ty - e.touches[0].clientY; if (Math.abs(dy) < 12) return; kStep.tdir = 2; jInput(Math.sign(dy), true); }, { passive:false });
addEventListener('keydown', e => { const tg = e.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  if (jLock && (e.key === 'Home' || e.key === 'End')){ e.preventDefault(); return; }   // (3 Dec, QA 8) the overflow no longer blocks them
  let dir = ({ ArrowDown:1, PageDown:1, ' ':1, ArrowUp:-1, PageUp:-1 })[e.key]; if (!dir) return; if (e.shiftKey && e.key === ' ') dir = -1;
  if (jInput(dir, true) || kInput(dir, 1e9) || lInput(dir, 1e9, true)) e.preventDefault(); });
// (17 Nov) touch in L: a swipe glides to the room or back to K's last capability, as the wheel does
/* (8 Dec, Krispin, step 1 of the mobile room-onwards plan; log 08:27) from the room to the end of O, a swipe no longer scrolls the page
   natively (its momentum played M, N and O at the finger's speed, with no glide, no lock and no L to M transition). It goes to the same
   rules as the wheel: the room's zone steps, then one fixed-length glide per swipe into M, N and O and back, locked until it lands.
   Past the end of O, down, the page scrolls natively into the footer. Before: from zone 3 the swipe scrolled on natively (17 Nov) */
addEventListener('touchmove', e => { if (!e.touches[0] || !st || !lLen() || kStepAt() >= 0) return; const dy = kStep.ty - e.touches[0].clientY, dx = (kStep.tx ?? e.touches[0].clientX) - e.touches[0].clientX;
  /* (8 Dec, Krispin) the room on mobile: the page never scrolls natively there; one touch is either a sideways look (the room's drag) or a
     vertical swipe, decided at its start; a swipe counts once it has travelled lMobSwipePx (60) mostly vertically, one step per swipe */
  { const y0 = scrollY; if (kObj.lMobOn && kObj.lMobOn() && y0 >= lEndY() - 2 && y0 <= lEndY() + 2){ if (kStep.tb && !window.__axTAx && Math.abs(dy) < 10 && Math.abs(dx) < 10) return;   /* (8 Dec, Krispin: › on the room card often did nothing) a finger that shifts a few px during a tap is still a tap: iOS drops the click when touchmove is cancelled */ if (e.cancelable) e.preventDefault(); if (kStep.tdir) return;
      if (window.__axTAx === 'h') return; if (!window.__axTAx && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 1.2) window.__axTAx = 'v';
      if (window.__axTAx !== 'v' || Math.abs(dy) < (C.lMobSwipePx ?? 60)) return; kStep.tdir = 2; lInput(Math.sign(dy), 1e9, true); return; } }
  if (Math.abs(dy) < 8) return;
  const y = scrollY, zE = mLen() ? zEndY() : lEndY(); if (y <= kStopY(kN()) + 2 || y > zE + 2) return; const dir = Math.sign(dy);
  if (!mLen() && dir > 0 && y >= lEndY() - 2 && !snap.anim && !(kObj.lMobOn && kObj.lMobOn() && kObj.lMS < 3)) return;
  if (dir > 0 && mLen() && y >= zE - 2 && !snap.anim && kStep.tdir !== 2) return;   // the end of O: down into the footer, natively
  if (e.cancelable) e.preventDefault(); if (kStep.tdir) return; kStep.tdir = 2; lInput(dir, 1e9, true); }, { passive:false });
// a marker click (or a click outside) moves the scroll to that step at once, so the next scroll carries on from there
kObj.onPick = i => { if (!st || !kStepsLen()) return; snapStop();
  if (kIL()) i = i > 0 ? 2 * i - 1 : kStep.idx + (kStep.idx % 2);   // a marker: its floor step; closing: the overview step after it
  else if (kMA()) i = i > 0 ? i + 1 : 1;   /* (19 Nov) mobile A: a marker's step is one later; closing returns to the building view (step 1) */
  kStep.idx = i; snap.own = true; window.scrollTo(0, Math.round(kStopY(i)));
  setTimeout(() => { snap.own = false; snap.last = scrollY; }, 80); };
// (11 Nov) the K card's arrows: one capability back or on; before 01 nothing; past 06 the scroll leaves K, as the next scroll does
kObj.onStep = dir => { if (!st || !kStepsLen() || (snap.anim && !snap.kG)) return;   /* (9 Dec, Krispin) a click during a K step glide goes one card on from the glide's target, from where the page is: fast clicks move forward one card each */
   const i = kStep.idx + dir; if (i < 1) return;
  if (i > kN()){ if (lLen()){ lGo(1); return; } kGlide(st.start + seqMax() * unitPx() + 2, 600); return; } kGo(i); };
kObj.lNextOut = () => { if (TR) TR.mark('L card next out', 'st ' + !!st + ', glide ' + !!snap.anim + ', M ' + !!mLen() + ', y ' + Math.round(scrollY) + ', L end ' + Math.round(lEndY()) + ', wait ' + mGate); if (!st || snap.anim || !mLen()) return;
  /* (8 Dec, Krispin's phone log 10:49: the page rested 5 px above the room's stop (23309 for 23314), so the glide's wait saw "left the stop" and dropped at once, every tap) pin the page to the stop first */
  { const yE = Math.round(lEndY()); if (Math.abs(scrollY - yE) >= 1 && Math.abs(scrollY - yE) < (C.lPinPx ?? 60)){ snap.own = true; window.scrollTo(0, yE); setTimeout(() => { snap.own = false; snap.last = scrollY; }, 50); if (TR) TR.mark('L card next out: pinned to the room stop', Math.round(scrollY)); } }
  mGlide(1, true); };   /* (8 Dec, Krispin) the button is the user's own request: its glide never drops for the page sitting off the room's stop */   // (8 Dec, Krispin) the mobile room card's › at 03 / 03: on into M
// (6 Nov) K warm-up a few seconds after load, when the browser is idle
if (kLen()) setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 0)))(() => kObj.warm(), { timeout:4000 }), 2500);
// scrollbar drags and jumps: the step follows the scroll position when no glide is running
function kStepSync(){ if (snap.anim) return; const i = kStepAt(), n = i < 0 ? 0 : i; if (n !== kStep.idx){ kStep.idx = n; kObj.step(kSel(n)); } }

// (4 Nov) trigger stretches: G to H (hTrig…) and the J card slide (jTrig…). Returns the stretch the scroll is in past its trigger
// point in the scroll direction, or null
// (20 Nov) A to E trigger: the wave goes straight into the sphere (B, C, D are passing states); one gesture plays it through
const aStop = () => 1 + holdH();
// (8 Dec, Krispin) mobile: the A to E glide about 15% quicker (aTrigKM 0.87 of aTrigS): on the phone the copy travels little, so it felt slow
function aTrigS(){ return (C.aTrigS ?? 3.2) * (mobile ? (C.aTrigKM ?? 0.58) : 1); }   // (8 Dec, 14:15, Krispin) another 50% quicker: 0.87 / 1.5, about 1.9 s
const eStops = () => [0, 1, 2, 3].map(j => aStop() + j * eStepPx() / Math.max(1, C.scrollLen));
if (DEV) window.__axEStops = () => eStops().map(v => Math.round(st.start + v * unitPx()));   // (9 Dec) dev: E stops in px
const eSegs = () => { if (!eOn()) return [];   // (7 Dec, Krispin) mobile too: one swipe, one E step
 const s = eStops(), out = [[s[0], s[1]], [s[1], s[2]], [s[2], s[3]]];
  if (!(C.claimsOn ?? 1) && (C.fgTrigOn ?? 1) && gLen()) out.push([s[3], snapPoints()[1]]);   // (20 Nov) E4 to G: one triggered move (short dive, one turn, pull back)
  return out; };
/* (22 Dec, Octo, Veljko: "remove guided scroll for the beginning and the middle of the animation, still a guided scroll by the end") mouse and
   trackpad: from A to K the wheel drives each transition itself through its beginning and middle (both ways, and it stays where the hand
   leaves it). Only the last part (from freeAt on) is finished by a glide that carries on at the hand's speed and lands exactly on the
   text or picture, which then rests for freeRestMs. J's and K's own cards still step, and from K's last card on (room, waves, insights,
   ocean: short stretches made for timed moves) everything is guided as before. The scroll lengths stay as they are; two things make them
   feel even: a gain (a very long stretch takes at most freeMaxPx of wheel, a short one at least freeMinPx) and a speed limit (no stretch
   plays faster than freeMinS of its guided time, so a hard swipe does not fly past it). Phones keep the guided scroll. freeScroll 0 = as before */
const FREE = () => (C.freeScroll ?? 1) > 0 && !mobile && !coarseMQ.matches;
const freeAt = id => (C['freeAt' + id] ?? C.freeAt ?? 0.62);
function freeSegs(){ if (!st) return []; const p = snapPoints(), e = eSegs(), out = (C.freeA ?? 0) ? [['A', 0, aStop(), aTrigS()]] : [];   // (23 Dec, Veljko) hero to the second section: fully guided again, one scroll plays it through (freeA 1 = free as the others)
  e.forEach(([a, b], i) => out.push(i < 3 ? ['E', a, b, (C.eStepS ?? 1.2) * pace()] : ['F', a, b, (C.fgTrigS ?? 3.4) * pace()]));
  if (hLen()) out.push(['G', p[1], p[2], (C.hTrigS ?? 1.5) * pace()]); if (iLen()) out.push(['H', p[2], p[3], C.iTrigS ?? 4.5]);
  if (jLen() && (C.freeI ?? 0)) out.push(['I', p[3], p[4], (C.jTrigS ?? 1.1) * pace()]); if (kLen()) out.push(['J', p[4], p[5], C.kTrigS ?? 3]); return out; }
const fB = { v: 0, t: 0, y: -9 };   // the speed limit's allowance (px)
let kFreeT = 0;   // rest after landing on K's overview
function freeMove(y0, px){ const y = Math.abs(fB.y - y0) <= 1 ? fB.y : y0;   // whole-pixel pages: the rest of a pixel is kept for the next event
  const u1 = unitPx(), u = (y - st.start) / u1, d = Math.sign(px), e = 1.5 / u1, S = freeSegs().find(([, a, b]) => d > 0 ? (u > a - e && u < b - e) : (u > a + e && u < b + e)); if (!S) return null;
  const [id, a, b, T] = S, L = (b - a) * u1, eff = Math.max(C.freeMinPx ?? 1100, Math.min(C.freeMaxPx ?? 3000, L)), now = performance.now(), R = L / Math.max(0.3, T * (C.freeMinS ?? 0.45)) / 1000, cap = Math.max(170 * L / eff, R * 120);
  fB.v = Math.min(cap, fB.v + R * (now - fB.t)); fB.t = now; const m = Math.min(Math.abs(px) * L / eff, fB.v); fB.v -= m;
  const ya = st.start + a * u1, yb = st.start + b * u1, at = freeAt(id), lim = d > 0 ? ya + at * L + 3 : yb - at * L - 3;   // one event goes no further than the point where the glide takes over
  return fB.y = d > 0 ? (y >= lim ? y + m : Math.min(y + m, lim)) : (y <= lim ? y - m : Math.max(y - m, lim)); }   // already past it (a turn round): move on, the glide starts
const jBias = () => FREE() ? (C.jTrigBiasFree ?? 0.04) : (C.jTrigBias ?? 0.05);   // (23 Dec) mouse and trackpad: one wheel notch (about 9% of this stretch) starts it; the config's 12% needed two, one sprang back
function trigHit(y){ if (!st || !(C.snapOn ?? 1)) return null; const pts = snapPoints(), u = (y - st.start) / unitPx();
  for (const [on, a, b, tb] of [...eSegs().map(([a, b]) => [1, a, b, C.eTrigBias ?? 0.02]), [(C.aTrigOn ?? 1), 0, aStop(), C.aTrigBias ?? 0.02], [(C.hTrigOn ?? 1) && hLen(), pts[1], pts[2], C.hTrigBias ?? 0.05], [(C.iTrigOn ?? 1) && iLen(), pts[2], pts[3], C.iTrigBias ?? 0.05], [(C.jTrigOn ?? 1) && jLen(), pts[3], pts[4], jBias()], [(C.kTrigOn ?? 1) && kLen(), pts[4], pts[5], C.kTrigBias ?? 0.05]]){
    if (!on) continue; const f = (u - a) / Math.max(1e-6, b - a), fs = FREE() ? freeSegs().find(q => Math.abs(q[1] - a) < 1e-6) : null, t2 = fs ? freeAt(fs[0]) : tb;
    if (f > 0 && f < 1 && ((snap.dir > 0 && f > t2) || (snap.dir < 0 && f < 1 - t2))) return true; }
  return null; }
// (20 Nov) after an A or E step lands, the rest of that gesture (trackpad momentum) is held, so one gesture moves one step.
// The hold ends once the wheel is quiet for eQuietMs, or after eHoldMs
const eHold = { until:0, dir:0, last:0 };
// (3 Dec, Krispin's log) while the A to E glide runs forward, the rest of the same downward gesture does not scroll the page itself:
// each native step was overwritten by the glide's next frame, so the page jumped back and forth (63, 55, 83, 68 px) and stalled
addEventListener('wheel', e => { if (snap.anim && snap.aFwd && Math.sign(e.deltaY) === snap.aFwd && e.cancelable) e.preventDefault(); }, { passive:false });
// (9 Dec, Krispin's log 09:59) after an A or E step lands, the rest of that gesture (its momentum: a decaying stream ~10 ms apart) is held,
// but a new swipe (the stream died down or paused, then rises again) is let through once eRestMs has passed since the landing.
// The 0.18 s quiet rule never saw a new trackpad swipe (only 20 to 40 ms gaps between swipes), so every step waited the full 1.5 s
const eHoldSet = (d, rest, sw) => { const now = performance.now(); eHold.until = now + (C.eHoldMs ?? 1500); eHold.dir = d; eHold.last = now; eHold.min = rest ? now + rest : 0; eHold.y = Math.round(scrollY); eHold.sw = !!sw; eHold.arm = false; eHold.pa = 0; };
addEventListener('wheel', e => { const now = performance.now(); if (now > eHold.until) return;
  const a = Math.abs(e.deltaY), gap = now - eHold.last;
  if (Math.sign(e.deltaY) !== eHold.dir){ eHold.until = 0; return; }
  if (eHold.sw){
    if (gap >= 18 || a <= 3) eHold.arm = true;   // the stream paused or died down
    if (now >= eHold.min && ((eHold.arm && a >= 6 && a > eHold.pa) || gap > (C.eQuietMs ?? 180))){ eHold.until = 0; if (TR) TR.mark('E hold: new swipe let through', Math.round(now - eHold.min)); return; }
    eHold.pa = a;
  } else if (gap > (C.eQuietMs ?? 180)){ eHold.until = 0; return; }
  eHold.last = now; if (e.cancelable) e.preventDefault(); }, { passive:false });
const yToU = y => Math.max(0, Math.min(seqMax(), (y - st.start) / Math.max(1, unitPx())));   // (22 Dec, Octo, AS-219.5) our own glides give the scene their exact place; the page itself scrolls in whole pixels, which showed as small steps at the end of a move
function snapStop(){ if (snap.goRaf){ cancelAnimationFrame(snap.goRaf); snap.goRaf = 0; clearTimeout(snap.goT); snap.goDone = null; } snap.fy = null; snap.kG = false; if (snap.anim){ cancelAnimationFrame(snap.anim); snap.anim = 0; } snap.aFwd = 0; snap.own = false; snap.trig = 0; snap.toJ = false; snap.hold = false; snap.ign = 0; mLock(false); }
const pace = () => mobile ? 1 : (C.trigPace ?? 1.4);   // (22 Dec, Octo, AS-219.4: E, G, H, I, J too fast) the triggered moves take 40% longer on desktop; phones unchanged
function snapCheck(nearest){
  if (isStatic || menu.open || !(C.snapOn ?? 1) || !st || !gLen() || snap.touch || drag.on) return;
  const unit = unitPx(), u = (scrollY - st.start) / unit, pts = snapPoints(), e = 2 / unit;
  let a = -1, b = -1;
  const eSeg = eSegs().find(([p, q]) => u > p + e && u < q - e);
  if (eSeg){ a = eSeg[0]; b = eSeg[1]; }
  else if ((C.aTrigOn ?? 1) && u > e && u < aStop() - e){ a = 0; b = aStop(); }
  else if (u > pts[0] + e && u < pts[1] - e){ a = pts[0]; b = pts[1]; } else if (hLen() && u > pts[1] + e && u < pts[2] - e){ a = pts[1]; b = pts[2]; } else if (iLen() && u > pts[2] + e && u < pts[3] - e){ a = pts[2]; b = pts[3]; } else if (jLen() && u > pts[3] + e && u < pts[4] - e){ a = pts[3]; b = pts[4]; } else if (kLen() && u > pts[4] + e && u < pts[5] - e){ a = pts[4]; b = pts[5]; }
  if (a < 0) return;
  // (3 Nov) G to H is a trigger: a short scroll into it (hTrigBias of the stretch) plays the whole transition through at a
  // steady pace (hTrigS seconds), both ways; momentum in the same direction does not stop it (see the wheel listener)
  // (6 Nov) J to K is a trigger too: kTrigS seconds for the whole stretch, eased in and out
  // (1 Dec) Krispin: H to I is a trigger too (iTrig…): one short scroll plays the whole collapse, sprout and text in one go (iTrigS
  // seconds, eased in and out, both ways); the momentum left after it lands is held, as after the E steps
  const isE = !!eSeg, isA = !isE && a === 0 && b === aStop(), isJ = a === pts[3] && jLen() && (C.jTrigOn ?? 1), isK = a === pts[4] && kLen() && (C.kTrigOn ?? 1), isI = a === pts[2] && iLen() && (C.iTrigOn ?? 1), isH = (a === pts[1] && (C.hTrigOn ?? 1)) || isI || isJ || isK || isA || isE;
  const fSeg = FREE() ? freeSegs().find(q => Math.abs(q[1] - a) < 1e-6) : null;
  const f = (u - a) / (b - a), bias = fSeg ? freeAt(fSeg[0]) : isE ? (C.eTrigBias ?? 0.02) : isA ? (C.aTrigBias ?? 0.02) : isK ? (C.kTrigBias ?? 0.05) : isI ? (C.iTrigBias ?? 0.05) : isJ ? (jBias()) : isH ? (C.hTrigBias ?? 0.05) : (C.snapBias ?? 0.2);
  const fwd = nearest === true ? f > 0.5 : snap.dir > 0 ? f > bias : f > 1 - bias;   // (3 Dec, QA 8) drag released: the nearest rest
  if (fSeg && nearest !== true && (snap.dir > 0 ? !fwd : fwd)) return;   // free part: the scene stays where the hand left it
  let y0 = scrollY; const y1 = Math.round(st.start + (fwd ? b : a) * unit); let d = y1 - y0;
  if (Math.abs(d) < 2) return;
  const dur = Math.max(fSeg ? (C.freeEndMinS ?? 0.8) : 0, isH ? (isE ? (eSeg[1] - eSeg[0] > 1.5 * eStepPx() / Math.max(1, C.scrollLen) ? (C.fgTrigS ?? 3.4) : (C.eStepS ?? 1.2)) * pace() : isA ? aTrigS() : isK ? (C.kTrigS ?? 3) : isI ? (C.iTrigS ?? 4.5) : (isJ ? (C.jTrigS ?? 1.1) : (C.hTrigS ?? 1.5)) * pace()) * Math.abs(d) / Math.max(1, (b - a) * unit) : Math.min(C.snapMaxS ?? 2.4, Math.max(C.snapMinS ?? 0.6, Math.abs(d) / Math.max(1, (C.snapPxPerSec ?? 900) * vpScale())))) * 1000, t0 = performance.now();
  snap.own = true; snap.trig = isH ? Math.sign(d) : 0; snap.toJ = isJ && fwd; if (isJ || isK) mLock(true);
  // (1 Dec) QA "stop at both ends" of E4 to G: the glide started from rest after the user's scroll had already moved the scene, so
  // the sphere hung for about 0.5 s. This glide now starts at the user's scroll speed (Hermite curve: start slope m0, eased landing)
  const isFG = isE && eSeg[1] - eSeg[0] > 1.5 * eStepPx() / Math.max(1, C.scrollLen);
  // (3 Dec, Krispin's log) the A to E glide also starts at the user's scroll speed: it fires early (aTrigBias) while the finger is
  // still moving fast, and starting from rest stalled the hero for about 0.3 s
  const v0 = (fSeg || isFG || (isA && fwd) || isI) && performance.now() - (snap.vT || 0) < 150 ? Math.max(0, (snap.v || 0) * Math.sign(d)) : 0, m0 = Math.min(2.5, v0 * dur / 1000 / Math.max(1, Math.abs(d)));
  // (3 Dec, Krispin's log 13:07) the H to I glide stalled at its start too (both ways: about 0.1 s down, 0.2 s up): same carry
  let first = (isA && fwd) || isI || !!fSeg; snap.aFwd = first ? Math.sign(d) : 0;
  const step = now => { if (first){ first = false; if (Math.sign(scrollY - y0) === Math.sign(d) && Math.abs(scrollY - y0) < Math.abs(d)){ y0 = scrollY; d = y1 - y0; } }   // (3 Dec) the momentum already scrolled past y0 before this frame: carry on from there, never back
    const k = Math.min(1, (now - t0) / dur), e2 = fSeg ? (k * k * k - 2 * k * k + k) * m0 + (3 * k * k - 2 * k * k * k) : isJ ? k : (isE && !isFG && (C.eStepOut ?? 1)) ? 1 - Math.pow(1 - k, 3) : m0 > 0.02 ? (k * k * k - 2 * k * k + k) * m0 + (3 * k * k - 2 * k * k * k) : k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    snap.fy = y0 + d * e2; window.scrollTo(0, snap.fy); if (k < 1) snap.anim = requestAnimationFrame(step); else { snap.anim = 0; snap.fy = null; seq.target = yToU(y1); snap.aFwd = 0; mLock(false); if (fSeg){ const rest = C.freeRestMs ?? 1000; if (isJ || isK){ if (Math.abs(y1 - jStopY()) < 3) jHold = performance.now() + rest; else if (isK) kFreeT = performance.now() + rest; else eHoldSet(Math.sign(d), rest, true); } else eHoldSet(Math.sign(d), rest, true); } else { if (isJ && FREE()){ if (d > 0) jHold = performance.now() + (C.freeRestMs ?? 1000); else eHoldSet(-1, C.freeRestMs ?? 1000, true); } const isHs = isH && !isJ && !isK && !mobile; if (isE || isA || isI || isHs) eHoldSet(Math.sign(d), isA && FREE() ? (C.freeRestMs ?? 1000) : isHs && !isA ? (C.restMs ?? 700) : isE ? (C.eRestMs ?? 500) : 0, isE || isA || isHs); }   /* (22 Dec, Octo, AS-219.4) G, H and I rest after a landing as E does: the same gesture cannot run on into the next section */ snap.last = Math.round(y1);   /* (23 Dec, Octo) the glide's own scrolls are not read, so the last known place stayed where the hand had been before it: the first scroll the other way after a landing was taken for the old direction and sprang back */
      setTimeout(() => { snap.own = false; snap.last = scrollY; }, 50); } };
  snap.anim = requestAnimationFrame(step);
}
/* (3 Dec, QA 8; Krispin: glide on release) scrollbar drag: only wheel, touch and keys start the triggered moves. A drag moves the
   page and the scene follows it; J does not pull back; on release a short glide goes to the nearest rest.
   Detected two ways: a press on the classic scrollbar (pointer x past the page's client width), or scrolling with no wheel, touch
   or key input in the last drag.quiet ms and no glide of ours running (overlay scrollbars send no pointer events) */
const dragIn = () => { drag.inT = performance.now(); };
addEventListener('wheel', dragIn, { passive:true }); addEventListener('keydown', dragIn, { passive:true });
addEventListener('touchstart', () => { drag.inT = performance.now() + 2500; }, { passive:true }); addEventListener('touchend', () => { drag.inT = performance.now() + 2500; }, { passive:true });   // touch momentum runs on after the lift
const dragEnd = () => { if (!drag.on) return; drag.on = false; drag.bar = false; clearTimeout(drag.idle); snap.last = scrollY; if (window.ScrollTrigger) window.ScrollTrigger.update();
  if (dragX.cov){ if (dragX.wake) dragX.wake(); return; }   // under the cover: settle at the nearest section, then the reveal
  if (!snap.anim) snapCheck(true); };
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.clientX >= document.documentElement.clientWidth && e.clientX < innerWidth){ drag.on = true; drag.bar = true; dragX.i0 = dragX.idx(scrollY); dragX.wake = null; snapStop(); clearTimeout(snap.timer); } }, { passive:true });
addEventListener('pointerup', () => { if (drag.bar) dragEnd(); }, { passive:true }); addEventListener('pointercancel', () => { if (drag.bar) dragEnd(); }, { passive:true });
const dragSeen = prev => { if (isStatic || menu.open) return false; const now = performance.now();
  if (!drag.on){ if (snap.anim || snap.own || revealBusy || now - drag.inT <= drag.quiet || now <= drag.boot) return false; drag.on = true; dragX.i0 = dragX.idx(prev); dragX.wake = null; }
  if (!drag.bar){ clearTimeout(drag.idle); drag.idle = setTimeout(dragEnd, C.dragIdleMs ?? 250); }
  dragX.cross(); return true; };
// (10 Nov) J gate: the page cannot run past J without its steps. Scrolling (or momentum) that carries on down past J's stop before
// the last step, or up past it before the first, glides back to J's stop.
const jGate = (y, prev) => { if (!st || !jLen() || !diffSteps || isStatic || !(C.jStepsOn ?? 1) || snap.anim) return false; const js = jStopY(), tl = jTol(), pts = snapPoints(), cur = diffSteps.get(), last = 4;
  const iS = st.start + pts[3] * unitPx(), kS = st.start + pts[5] * unitPx();
  // within the stretch past J, or crossed J in one jump (a fast frame of momentum)
  if (snap.dir > 0 && y > js + tl && (y < kS - 2 || prev <= js + tl) && cur < last){ kGlide(js, 500); return true; }
  if (snap.dir < 0 && y < js - tl && (y > iS + 2 || prev >= js - tl) && cur > 1){ kGlide(js, 500); return true; }
  return false; };
addEventListener('scroll', () => { if (snap.own || bf.on) return;
  /* (9 Dec, Krispin's log 10:23: the step to screenshot 02 rested 0.1 s on 01) a swipe begun during the glide into an E stop carried
     straight on after the landing. For eRestMs after an E landing the page is pinned to that stop in the step's direction */
  if (eHold.min && performance.now() < eHold.min && Math.round(scrollY) !== eHold.y && Math.sign(scrollY - eHold.y) === eHold.dir){ snap.own = true; window.scrollTo(0, eHold.y); snap.last = eHold.y; setTimeout(() => { snap.own = false; }, 0); if (TR) TR.mark('E rest: pinned', eHold.y); return; }
  const y = scrollY, prev = snap.last; if (y !== snap.last) snap.dir = y > snap.last ? 1 : -1; snap.last = y;
  // (1 Dec) the user's scroll speed (px/s), so the E4 to G glide can carry on at it instead of starting from rest
  { const now = performance.now(), gap = now - (snap.vT || 0); const v = gap > 0 && gap < 120 ? (y - prev) / gap * 1000 : 0; snap.v = gap < 120 ? (snap.v || 0) * 0.5 + v * 0.5 : v; snap.vT = now; }
  if (dragSeen(prev)){ clearTimeout(snap.timer); if (typeof kStepSync === 'function') kStepSync(); return; }   // (3 Dec, QA 8) drag: no trigger, no J pull-back
  if (jGate(y, prev)) return;
  clearTimeout(snap.timer);
  // G to H trigger: fires as soon as the scroll passes the trigger point, without waiting for the scroll to rest
  if (!snap.anim && trigHit(y)){ snapCheck(); return; }
  snap.timer = setTimeout(snapCheck, C.snapIdleMs ?? 200); }, { passive:true });
addEventListener('wheel', e => { if (!snap.anim) return; const d = Math.sign(e.deltaY); if (snap.trig && d === snap.trig) return;
  if (snap.trig && (C.zRevWait ?? 1)) return;   // (5 Dec, Krispin 20:03) a triggered transition runs to its keyframe; a reverse swipe does not stop it
  // (27 Nov, full-page log) M, N, O and the footer decide a turn round in their own rules (lInput); stopping here cancelled the O glide
  // and lost its queued step to the footer
  if (st && mLen() && scrollY > lEndY() + 2) return;
  // a reverse stream straight out of the running swipe (the Magic Mouse sends these by itself) does not stop a glide; ignored until it pauses
  if (snap.trig){ if (snap.ign && (d !== snap.ign || zIn.gap >= (C.zQuiet ?? 250))) snap.ign = 0; if (snap.ign) return;
    if (zIn.prevDir && d !== zIn.prevDir && zIn.gap < (C.zFlipMs ?? 80) && zIn.prevA > (C.snapFlipA ?? 3)){ snap.ign = d; return; } }   // (log: E/G glides turned on a reverse out of a tail of 5)
  snapStop(); }, { passive:true });
/* (16 Dec, Octo, AS-219: with a mouse the page ran through I, J and into K's fourth card; E steps "barely reached" and skipped on the way
   back) every hold in this file (the J lock, the E and A holds, the K steps, a triggered glide's landing) stops the page by cancelling
   the wheel event. Chrome only allows that while the gesture's first event was cancelled; once one event of a gesture has scrolled the
   page natively (the free scroll that starts every stretch), the rest of that gesture (a long roll of a mouse wheel, a swipe's momentum)
   cannot be cancelled any more and runs straight through the stops (27 Nov note above the J/K hold). This listener runs after all the
   rules: a wheel event no rule has taken is cancelled too and the page is moved by the same amount from here, so the browser never owns
   the gesture and every later event can still be held. While a glide runs the event is only dropped (the glide owns the page; the
   native scroll used to fight it between frames). The footer, inner scrollers and pinch zoom stay native. wheelOwn 0 = as before.
   A wheel is also never a scrollbar drag: the drag mode (no triggers, no J pull-back) ends at once if it was on */
addEventListener('wheel', e => { if (drag.on && !drag.bar){ drag.on = false; clearTimeout(drag.idle); }
  if (!(C.wheelOwn ?? 1) || isStatic || menu.open || !st || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.metaKey) return;
  const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
  const y = scrollY, y1 = Math.round(st.start + seqMax() * unitPx()); if (y < st.start - 1 || y > y1 + 1 || (y >= y1 - 1 && px > 0)) return;
  /* (17 Dec, Octo, AS-219) a sideways or empty event inside a vertical swipe (a trackpad sends them) used to pass uncancelled, and from
     then on Chrome let the rest of that gesture scroll natively through the stops. It is cancelled too (the page does not scroll
     sideways), unless an inner scroller under the pointer can take it */
  if (!px || Math.abs(e.deltaX) > Math.abs(e.deltaY)){ for (let n = e.target; n && n.nodeType === 1 && n !== document.documentElement && n !== document.body; n = n.parentElement){ if (n.scrollWidth > n.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return; } e.preventDefault(); return; }   // above the sequence, in the footer, or leaving O down into it
  for (let n = e.target; n && n.nodeType === 1 && n !== document.documentElement && n !== document.body; n = n.parentElement){ if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY) && ((px > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) || (px < 0 && n.scrollTop > 0))) return; }   // an inner scroller with room: its own
  e.preventDefault(); if (snap.anim) return;
  if (FREE()){ const fm = freeMove(y, px); if (fm != null){ window.scrollTo({ top: Math.max(st.start, fm), behavior: 'instant' }); return; } }
  let to = Math.max(st.start, Math.min(y1, y + px));
  { const u1 = unitPx(); for (const v of [...eStops(), ...snapPoints().slice(1)]){ const sy = Math.round(st.start + v * u1); if (px > 0 ? (y < sy - 1 && to > sy) : (y > sy + 1 && to < sy)) to = sy; } }   // one event never crosses a stop: it lands on it (a fast mouse sends several hundred px in one event)
  window.scrollTo({ top: to, behavior: 'instant' }); }, { passive:false });
for (const ev of ['keydown', 'pointerdown']) addEventListener(ev, e => { if (e.pointerType === 'touch') return;
  if (ev === 'pointerdown' && e.target && e.target.closest && e.target.closest('button, a, [role=button]')) return;   /* (9 Dec, Krispin's log 13:30: fast clicks on K's › stopped each glide on the press, so the step fell back to the scroll's card, then the click went forward again) a press on a button or link leaves the glide running; its click decides */
  if (snap.anim) snapStop(); }, { passive:true });
// (3 Nov) Touch: snaps and the G to H trigger wait until the finger lifts, so the glide never fights the finger. A new swipe in the
// trigger's direction lets the glide carry on (like the wheel); a swipe the other way, or any touch on a plain snap, stops it.
addEventListener('touchstart', e => { snap.touch = true; snap.ty = e.touches[0] ? e.touches[0].clientY : 0; snap.tdec = false;
  if (snap.anim && !snap.trig) snapStop(); }, { passive:true });
/* (8 Dec, Krispin: A to E on the phone glitchy, not smooth) mobile A: the browser's own scroll and its momentum never start in A; one swipe
   down plays the A to E glide (the same glide as the scroll cue, aTrigS), one swipe up from E's first stop plays it back. The glide runs
   to its end; touches meanwhile are held */
let eTouchTook = false;   // (9 Dec) this touch already played an E step (below): the A glide does not take its tail
{ const A = { ax: 0, on: false };
  addEventListener('touchstart', () => { A.ax = 0; eTouchTook = false; }, { passive: true });
  addEventListener('touchmove', e => { if (!mobile || !e.touches[0] || !st || isStatic || menu.open || !(C.aTrigOn ?? 1)) return;
    if (A.on && !snap.anim) A.on = false;
    if (eTouchTook && !A.on){ if (e.cancelable) e.preventDefault(); return; }
    if (A.on){ if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); return; }
    const y = scrollY, yA = Math.round(st.start), yE = Math.round(st.start + aStop() * unitPx()), tl = C.zRestTol ?? 24, dy = kStep.ty - e.touches[0].clientY;
    const inA = y < yE - tl, atE = Math.abs(y - yE) <= tl;
    if (!inA && !atE) return;
    if (!A.ax){ if (inA) A.ax = 1; else if (dy < 0) A.ax = -1; else { A.ax = 2; return; } }   // at E's first stop a swipe down is left to E
    if (A.ax === 2) return;
    if (e.cancelable) e.preventDefault();
    if (snap.anim || Math.abs(dy) < 6) return;
    const dir = Math.sign(dy); if (A.ax === -1 && dir > 0) return; if (inA && dir < 0 && y <= yA + 2) return;
    A.on = true; if (TR) TR.mark('A glide (touch)', dir);
    kGlide(dir > 0 ? yE : yA, aTrigS() * 1000, () => { A.on = false; eHoldSet(dir); }); }, { passive: false }); }
/* (9 Dec, Sara's recording and Anita: E screenshot 01 will not hold, 02 and 03 shudder) mobile E steps: the browser's own scroll and
   its momentum never run inside E. On iOS the momentum of a swipe kept scrolling after the step glide landed (eHold only holds the
   wheel), so it crossed into the next step's trigger and the page slid on to 02 by itself, or fought the glide (shudder).
   Now one swipe plays one E step (the same glide length, eStepS); touches meanwhile are held. E4 down to G is left as before */
{ const E = { ax: 0, on: false };
  addEventListener('touchstart', () => { E.ax = 0; }, { passive: true });
  addEventListener('touchmove', e => { if (!mobile || !e.touches[0] || !st || isStatic || menu.open || !eOn() || !(C.eTouchOn ?? 1)) return;
    if (E.on && !snap.anim) E.on = false;
    if (E.on || E.ax === 3){ if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); return; }   // one swipe, one step: the rest of this touch is held
    const u = unitPx(), Y = eStops().map(v => Math.round(st.start + v * u)), y = scrollY, tl = C.zRestTol ?? 24, dy = kStep.ty - e.touches[0].clientY;
    if (y < Y[0] - tl || y > Y[3] + tl) return;
    let k = Y.findIndex(v => Math.abs(y - v) <= tl);
    if (!E.ax){ const dir0 = Math.sign(dy) || 0; if (!dir0) return;
      if ((k === 0 && dir0 < 0) || (k === 3 && dir0 > 0)){ E.ax = 2; return; }   // E's first stop up (the A glide) and E4 down (to G): as before
      E.ax = 1; }
    if (E.ax !== 1) return;
    if (e.cancelable) e.preventDefault();
    if (snap.anim || Math.abs(dy) < 6) return;
    const dir = Math.sign(dy);
    if (k < 0){ k = Y.findIndex((v, i) => i < 3 && y > v && y < Y[i + 1]); if (k < 0) return; if (dir < 0) k += 1; }   // between stops: the stop behind
    const to = k + dir; if (to < 0 || to > 3) return;
    E.on = true; E.ax = 3; eTouchTook = true; if (TR) TR.mark('E step (touch)', to);
    kGlide(Y[to], (C.eStepS ?? 1.2) * 1000 * Math.min(1, Math.abs(Y[to] - y) / Math.max(1, Y[1] - Y[0]) + 0.15), () => { E.on = false; eHoldSet(dir); }); }, { passive: false }); }
/* (16 Dec, Octo, AS-202 re-test: "ok until you go past Keyframe G, then it is the same") mobile, E4 to G, G to H and H to I: these
   stretches were still scrolled by the finger (the browser's own scroll and momentum), and their triggered glide only started on the
   lift. They now behave as A and E do on the phone (8 and 9 Dec): one swipe plays the stretch's glide (the same lengths: fgTrigS,
   hTrigS, iTrigS), the page never follows the finger, and touches during the glide are held. I to J, the J steps, J to K, the K steps,
   the room and M already worked this way. gkTouchOn 0 = as before */
{ const Q = { ax: 0, on: false };
  addEventListener('touchstart', () => { Q.ax = 0; }, { passive: true });
  addEventListener('touchmove', e => { if (!mobile || !e.touches[0] || !st || isStatic || menu.open || !(C.gkTouchOn ?? 1) || !(C.snapOn ?? 1) || !gLen()) return;
    if (Q.on && !snap.anim) Q.on = false;
    if (Q.on || Q.ax === 3){ if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); return; }   // one swipe, one stretch: the rest of this touch is held
    if (Q.ax === 2 || snap.anim || jLock) return;
    const dy = kStep.ty - e.touches[0].clientY, dir = Math.sign(dy); if (!dir) return;
    const u = unitPx(), pts = snapPoints(), Y = i => Math.round(st.start + (i ? pts[i] : eStops()[3]) * u), y = scrollY, tl = C.zRestTol ?? 24;   // 0: E's last stop (E4 to G is one move, as eSegs has it)
    const segs = [[0, 1, !(C.claimsOn ?? 1) && (C.fgTrigOn ?? 1) && gLen(), C.fgTrigS ?? 3.4], [1, 2, (C.hTrigOn ?? 1) && hLen(), C.hTrigS ?? 1.5], [2, 3, (C.iTrigOn ?? 1) && iLen(), C.iTrigS ?? 4.5]];
    let to = -1, T = 0;
    for (const [a, b, on, sec] of segs){ if (!on) continue; const ya = Y(a), yb = Y(b);
      if (y > ya + tl && y < yb - tl){ to = dir > 0 ? yb : ya; T = sec * Math.abs(to - y) / Math.max(1, yb - ya); break; }   // resting inside a stretch: on to its end, or back to its start
      if (Math.abs(y - ya) <= tl && dir > 0){ to = yb; T = sec; break; }
      if (Math.abs(y - yb) <= tl && dir < 0){ to = ya; T = sec; break; } }
    if (to < 0){ Q.ax = 2; return; }
    if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation();
    if (Math.abs(dy) < 6) return;
    Q.on = true; Q.ax = 3; kStep.tdir = 2; if (TR) TR.mark('E4 to I stretch (touch)', dir + ' to ' + to);
    kGlide(to, Math.max(0.3, T) * 1000, () => { Q.on = false; eHoldSet(dir); }); }, { passive: false }); }
addEventListener('touchmove', e => { if (!snap.anim || !snap.trig || snap.tdec || !e.touches[0]) return; const dy = snap.ty - e.touches[0].clientY;
  if (Math.abs(dy) < 6) return; snap.tdec = true; if (Math.sign(dy) !== snap.trig) snapStop(); }, { passive:true });
// On lift: the G to H trigger fires at once if the swipe passed the trigger point (otherwise on the first momentum scroll past it);
// every other snap waits for the momentum to come to rest (snapIdleMs), so a short swipe into a stretch is never pulled back early.
const touchEnd = e => { if (e.touches && e.touches.length) return; snap.touch = false; if (snap.anim) return; clearTimeout(snap.timer);
  if (trigHit(scrollY)){ snapCheck(); return; }
  snap.timer = setTimeout(snapCheck, C.snapIdleMs ?? 200); };
addEventListener('touchend', touchEnd, { passive:true }); addEventListener('touchcancel', touchEnd, { passive:true });

// ---------- Screen ----------
let lastVP = '';
function updateVP(){
  const k = vpScale(), w = VW(), h = VH(), key = [k, w, h, innerWidth].join('|');
  if (key === lastVP) return; lastVP = key;
  const mob = innerWidth <= 767; if (mob !== mobile){ setProfile(mob); setStatics(); fitKey = ''; if (points && buildKey() !== builtKey) build(); }
  // mobile layout unit (logo and spacing)
  typeK = typeFactor(w);
  stage.style.setProperty('--tvw', (w / 100 * typeK) + 'px');
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  /* (15 Dec, Octo, AS-224: on a 1x monitor Safari showed every word of the scaled stage blurred) WebKit rasterises the text of a
     transform-scaled layer at 1x and stretches the bitmap; Chrome re-rasterises at the scale. Safari 18+ (standard CSS zoom, the same
     getBoundingClientRect and pointer maths as the transform) gets the large-screen scale as zoom, which lays the type out at its real size.
     Config bigZoom: 'safari' (default), 1 (all browsers), 0 (transform everywhere); ?ax-bigzoom=1|0 overrides for a test */
  { const z = window.__axBigZoom(); stage.style.zoom = z && k > 1 ? String(k) : ''; stage.style.transform = !z && k !== 1 ? `scale(${k})` : 'none'; if (z && k < 1) stage.style.transform = `scale(${k})`; }
  stage.style.setProperty('--vw', (w / 100) + 'px');
  renderer.setPixelRatio(Math.min(devicePixelRatio, prCap) * Math.max(1, k)); renderer.setSize(w, h, false);   // (4 Dec) scaled-up stage renders at full screen resolution
  const pr = renderer.getPixelRatio(); rt.setSize(Math.round(w * pr), Math.round(h * pr));
  camera.aspect = w / h; camera.updateProjectionMatrix();
  U.uPR.value = pr; U.uAspect.value = w / Math.max(1, h);
  // particle size follows the screen height; blur cap at a share of the screen height
  U.uHk.value = Math.min(C.ptMax, Math.max(C.ptMin, h / Math.max(100, C.vhRef)));
  U.uMaxPt.value = Math.max(4, C.blurCap * h * pr); heroCapPx = h * pr;
}
// Wide-screen guard: past wideAspect the view stops widening; the vertical angle narrows instead
function baseFov(){ const a = VW() / Math.max(1, VH()), A = Math.max(1, C.wideAspect);
  return a <= A ? 35 : 2 * Math.atan(Math.tan(35 * Math.PI / 360) * A / a) * 180 / Math.PI; }

// ---------- Pointer ----------
const cur = { x:0, y:0, tx:0, ty:0, on:0, ton:0 };
el.canvas.addEventListener('pointermove', e => { cur.tx = e.clientX / innerWidth * 2 - 1; cur.ty = 1 - e.clientY / innerHeight * 2; if (!cur.ton){ cur.x = cur.tx; cur.y = cur.ty; } cur.ton = 1; });
el.canvas.addEventListener('pointerleave', () => { cur.ton = 0; });
// (2 Dec, QA 5) cursor.curMode 2, the trail (Krispin chose it over a sideways wake): the particles are carried along the way the
// pointer moved, and drift back as it fades. curMode 0 keeps the earlier push (a ring around the pointer).
// The movement is drawn into a small screen image (x, y in screen-height units) that fades every frame (curFlowTau s); each move
// is stamped along the whole segment since the last frame, so a fast move leaves no gaps
const FLOW = (() => {
  const mk = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const T = [mk(), mk()]; let i = 0, w = 0, h = 0, px = null, py = null, fresh = true;
  const U2 = { tPrev: { value: null }, uFade: { value: 1 }, uK: { value: 1 }, uA: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() }, uV: { value: new THREE.Vector2() },
    uR: { value: 0.1 }, uAsp: { value: 1.6 }, uCap: { value: 0.035 }, uS: { value: 0 }, uClr: { value: 0 } };
  const sc = new THREE.Scene(), cm = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U2, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tPrev; uniform float uFade, uK, uR, uAsp, uCap, uS, uClr; uniform vec2 uA, uB, uV;
      void main(){
        vec2 prev = uClr > 0.5 ? vec2(0.0) : texture2D(tPrev, vUv).xy * uFade;
        vec2 p = (vUv * 2.0 - 1.0) * vec2(uAsp, 1.0), ab = uB - uA;
        float t = clamp(dot(p - uA, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0); vec2 c = uA + ab * t, dv = p - c;
        float sp = min(length(uV), uCap);
        float g = exp(-dot(dv, dv) / (uR * uR)) * uK * uS * smoothstep(0.0, 0.002, sp);   // a resting pointer stamps nothing: the field just fades
        vec2 st = length(uV) > 1e-5 ? uV / length(uV) * sp : vec2(0.0);
        vec2 o = mix(prev, st, clamp(g, 0.0, 1.0)); if (dot(st, st) > 1e-10 && dot(prev, prev) > dot(st, st) && g > 0.0) o = mix(prev, st, clamp(g, 0.0, 1.0) * 0.2);
        float l = length(o); if (l > uCap) o *= uCap / l;
        gl_FragColor = vec4(o, 0.0, 1.0);
      }` })));
  return { step(dt){
      const asp = innerWidth / Math.max(1, innerHeight), nw = 192, nh = Math.max(64, Math.round(192 / asp));
      if (nw !== w || nh !== h){ w = nw; h = nh; T[0].setSize(w, h); T[1].setSize(w, h); fresh = true; }
      const bx = cur.x * asp, by = cur.y; if (px === null){ px = bx; py = by; }
      const dt1 = Math.max(1e-3, dt), gain = C.curFlowGain ?? 0.02;
      U2.tPrev.value = T[i].texture; U2.uClr.value = fresh ? 1 : 0; fresh = false;
      U2.uFade.value = Math.exp(-dt1 / Math.max(0.05, C.curFlowTau ?? 0.173)); U2.uK.value = 1 - Math.exp(-dt1 / 0.03);
      U2.uA.value.set(px, py); U2.uB.value.set(bx, by); U2.uV.value.set((bx - px) / dt1 * gain, (by - py) / dt1 * gain);
      U2.uR.value = C.curFlowR ?? 0.1; U2.uAsp.value = asp; U2.uCap.value = C.curFlowCap ?? 0.036; U2.uS.value = cur.ton && cur.on > 0.01 ? 1 : 0;
      px = bx; py = by; i ^= 1;
      const prevT = renderer.getRenderTarget(); renderer.setRenderTarget(T[i]); renderer.render(sc, cm); renderer.setRenderTarget(prevT);
      return T[i].texture; },
    reset(){ px = null; py = null; fresh = true; } };
})();

// ---------- Loop ----------
const de = { p:null }, fW = { p:null }, fAim = { v:null };
let kProg = 0, kVis = 0, kBuild = 0, lProg = 0; const kW = { p:null }, lW = { p:null }, mW = { p:null }, nW = { p:null }, oW = { p:null }; let mFull = false, mMorph = false, mPrep = false, mPrepSig = '', mIdleBusy = false, mGen = null, mGenSig = ''; const mUp = { up: 0, last: 0, k: 1, u: 0 }; const pts0 = () => kObj.pts;
let iCg = 0, fProg = 0, gProg = 0, hProg = 0, iProg = 0, jProg = 0, jE = 0, jD = 0, fCam = 0, t = 0, last = performance.now();
const gW = { p:null }, hW = { p:null }, iW = { p:null }, jW = { p:null }, solMom = { b:0, v:0 }; let heroCapPx = 900;
const _bg0 = new THREE.Color(), _bg1 = new THREE.Color(), _pc0 = new THREE.Color(), _pc1 = new THREE.Color();
// fCam: how far the camera is into the sphere. It rises with the move in (F) and falls again as the camera pulls back to G
// (1 Dec) QA E to G "speed change": the old curve (an ease-in over the first 20% times a fast-start curve) made the approach lunge
// at about 13% of the move (size growth rate 1.1, 3.1, then 2.5 per second) and bump again at the end of the way out. One smooth
// curve: size grows and shrinks at a single peak each way; about the same depth at mid-move (0.62 against 0.70)
const fPush = (f = fCam) => { const k = Math.min(1, Math.max(0, f)); return Math.pow(k * k * (3 - 2 * k), 0.7); };
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _cr = new THREE.Vector3(), _cu = new THREE.Vector3();
// (1 Dec) GPU timer for the scroll log: one query per frame, results read when ready (a frame or two later)
let gpuQS = null;
function gpuQ(){ if (gpuQS === false) return null; if (!gpuQS){ const gl = renderer.getContext(), ext = gl.getExtension && gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext || !gl.createQuery){ gpuQS = false; return null; }
    gpuQS = { gl, ext, pend:[], cur:null, begin(){ const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); this.cur = q; }, end(){ gl.endQuery(ext.TIME_ELAPSED_EXT); this.pend.push([this.cur, performance.now()]); this.cur = null; } }; }
  const g = gpuQS, gl = g.gl; while (g.pend.length){ const [q, t] = g.pend[0]; if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; g.pend.shift();
    const ok = !gl.getParameter(g.ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); if (ok && window.__axTRframe) window.__axTRframe('GPU', t, 0, [ns / 1e6]); }
  if (g.pend.length > 8) return null; return g; }
function loop(now){
  if (isStatic) return;
  requestAnimationFrame(loop);
  if (TR && last && now - last > 60) TR.mark('perf: long frame', Math.round(now - last) + ' ms');   /* (30 Nov) log only */
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (menu.open){ perf.t0 = 0; return; }   // scene paused while the menu is open
  updateVP(); stepFits();
  // scroll: light ease towards the target; D to E and the move into the sphere scrub with their own smoothing
  if (snap.anim && snap.fy != null && st) seq.target = yToU(snap.fy);
  { const k = ease(C.scrollEase, dt); seq.cur += (seq.target - seq.cur) * k; if (Math.abs(seq.target - seq.cur) < 1e-5) seq.cur = seq.target; }
  { const x = Math.min(1, sx()); if (de.p === null) de.p = x; de.p += (x - de.p) * ease(C.fSmooth, dt); if (Math.abs(x - de.p) < 1e-5) de.p = x; }
  copyPos = clamp01((sx() - 1) * C.scrollLen / Math.max(1, C.copyPx));
  { const raw = clamp01((sx() - 1 - C.copyPx / Math.max(1, C.scrollLen)) * C.scrollLen / Math.max(1, C.fPx));
    if (fW.p === null) fW.p = raw; fW.p += (raw - fW.p) * ease(C.fSmooth, dt); if (Math.abs(raw - fW.p) < 1e-5) fW.p = raw;
    fProg = clamp01(fW.p); }
  // G: after the claims fade out (gOutPx), the camera pulls back out of the sphere over the rest of gPx (same scrub smoothing)
  { const gpx = claimsPx() - clSteps() * clLen(), raw = gLen() ? clamp01((gpx - C.gOutPx) / Math.max(1, C.gPx - C.gOutPx)) : 0;
    if (gW.p === null) gW.p = raw; gW.p += (raw - gW.p) * ease(C.fSmooth, dt); if (Math.abs(raw - gW.p) < 1e-5) gW.p = raw;
    gProg = clamp01(gW.p); }
  // H: after G, the problem stretch (hPx), same scrub smoothing
  { const hpx = claimsPx() - clSteps() * clLen() - gLen(), raw = hLen() ? clamp01(hpx / Math.max(1, C.hPx)) : 0;
    if (hW.p === null) hW.p = raw; hW.p += (raw - hW.p) * ease(C.fSmooth, dt); if (Math.abs(raw - hW.p) < 1e-5) hW.p = raw;
    hProg = clamp01(hW.p); }
  // I: after H, the solution stretch (iPx), same scrub smoothing
  { const ipx = claimsPx() - clSteps() * clLen() - gLen() - hLen(), raw = iLen() ? clamp01(ipx / Math.max(1, iPxEff())) : 0;
    if (iW.p === null) iW.p = raw; iW.p += (raw - iW.p) * ease(C.fSmooth, dt); if (Math.abs(raw - iW.p) < 1e-5) iW.p = raw;
    iProg = iBal(iWarp(clamp01(iW.p))); }
  // J: after I, the differentiators card stretch (jPx), same scrub smoothing; jE is the eased progress of the card's slide
  { const jpx = claimsPx() - clSteps() * clLen() - gLen() - hLen() - iLen(), raw = jLen() ? clamp01(jpx / Math.max(1, C.jPx)) : 0;
    if (jW.p === null) jW.p = raw; jW.p += (raw - jW.p) * ease(C.fSmooth, dt); if (Math.abs(raw - jW.p) < 1e-5) jW.p = raw;
    jProg = clamp01(jW.p); jE = 1 - Math.pow(1 - jProg, C.jEaseOut ?? 3);
    // the ring disperses on its own slower clock, following the card (jDisT seconds to catch up), so it never feels abrupt
    jD += (jProg - jD) * (1 - Math.exp(-dt / Math.max(0.05, C.jDisT ?? 1.2))); if (Math.abs(jProg - jD) < 1e-4) jD = jProg; }
  // K: after J, the products stretch (kPx), same scrub smoothing. Placeholder transition (6 Nov): the card rolls out to the left
  // over the first kCardOut of the stretch; the hero particles fade and the K object fades in from kIn
  { const kpx = claimsPx() - clSteps() * clLen() - gLen() - hLen() - iLen() - jLen(), raw = kLen() ? clamp01(kpx / Math.max(1, C.kPx)) : 0;
    if (kW.p === null) kW.p = raw; kW.p += (raw - kW.p) * ease(C.fSmooth, dt); if (Math.abs(raw - kW.p) < 1e-5) kW.p = raw;
    kProg = clamp01(kW.p); const ki = Math.min(0.9, C.kIn ?? 0.3); kBuild = clamp01((kProg - ki) / (1 - ki));
    // (6 Nov) the K layer takes over from the hero cloud over the first kSwap of the build, while both are still the same cloud
    kVis = kLen() && kProg > ki ? sm(kBuild / Math.max(0.01, C.kSwap ?? 0.1)) : 0; }
  // (17 Nov) L: after K's steps, the who we serve stretch (lPx), same scrub smoothing
  { const lpx = ((C.mnoRaw ?? 1) && mLen() && scrollY > lEndY() - 2 ? claimsPxT() : claimsPx()) - clSteps() * clLen() - gLen() - hLen() - iLen() - jLen() - kLen() - kStepsLen(), raw = lLen() ? clamp01(lpx / Math.max(1, C.lPx - Math.max(0, C.lHoldPx ?? 300))) : 0;   // (17 Nov) the room is fully reached lHoldPx before the end of L, so it rests (and takes clicks) wherever the scroll stops near the end
    if (lW.p === null) lW.p = raw; lW.p += (raw - lW.p) * ease(C.fSmooth, dt); if (Math.abs(raw - lW.p) < 1e-5) lW.p = raw;
    lProg = clamp01(lW.p); kObj.lp = lProg;
    { const ss = (a0, a1, x) => { const t = clamp01((x - a0) / (a1 - a0)); return t * t * (3 - 2 * t); }, U0 = kMat.uniforms;   // (5 Dec, Krispin 20:44) see uLNon, uLCeil in the room shader
      U0.uLNon.value = mLen() ? 1 - ss(0, C.lNonFade ?? 0.25, mW.p ?? 0) : 1; U0.uLCeil.value = 1 - (C.lCeilOff ?? 1) * ss(0.9, 1, lProg); }
    // (24 Nov) trust and security (M): its progress, smoothed as L's, handed to tsec.js
    { let mRaw = mLen() ? clamp01((lpx - lLen()) / Math.max(1, mLen())) : 0;
      /* (6 Dec, Room Issues video: after the way back the transition stayed on screen until the glide ended) at the end of L (within the 2 px
         the page treats as the end of L everywhere) M has not begun: its progress is exactly 0, whatever the window size does to the rounding */
      const mAtL = !!(mLen() && Math.abs(scrollY - lEndY()) < 2); if (mAtL) mRaw = 0; if (mW.p === null) mW.p = mRaw; mW.p += (mRaw - mW.p) * (snap.own ? 1 : ease(C.fSmooth, dt));   /* (5 Dec, Krispin 20:03, log: M p trailed the landed glide by about 2 s, so the way back held the half-built room, then jumped) a glide is smooth already: no lag behind it, as N and O */ if (Math.abs(mRaw - mW.p) < 1e-5) mW.p = mRaw;
      if (mAtL) mW.p = 0;   /* (6 Dec) at the end of L, M progress is 0 at once: not eased down after a glide that ended between two frames */
      { const dp = mW.p - mUp.last; if (dp < -1e-4) mUp.up = 1; else if (dp > 1e-4) mUp.up = 0; mUp.last = mW.p; { const ke = 1 - Math.exp(-dt / 0.15); mUp.k += ((mUp.up ? (C.mUpK ?? 0.94) : 1) - mUp.k) * ke; mUp.u += (mUp.up - mUp.u) * ke; } }   /* (30 Nov) scrolling up the top slab leads (see uMK) */
      if (window.__axMHook) window.__axMHook.step({ p: mW.p, k: mUp.k, up: mUp.u, w: C.mUpW ?? 0.05, t: now });   // t: this frame's time, for the sea's camera speed (msea.js camRec)
      { const RL = window.__axLLive, U0 = kMat.uniforms, x = clamp01((mW.p ?? 0) / Math.max(0.01, C.mBackInP ?? 0.5));   // (6 Dec) see uLLive in the room shader
        U0.uLLive.value = RL && RL.on && RL.used ? 1 : 0; U0.uLMp.value = mW.p ?? 0; U0.uLRoomIn.value = 1 - x * x * (3 - 2 * x); }
      // (26 Nov) insights (N): its progress to ins.js and to the trust and security layer
      { const nRaw = nLen() ? clamp01((lpx - lLen() - mLen()) / Math.max(1, nLen())) : 0; if (nW.p === null) nW.p = nRaw; nW.p += (nRaw - nW.p) * (snap.own ? 1 : ease(C.fSmooth, dt));   /* (26 Nov) a glide is smooth already: no lag behind it */ if (Math.abs(nRaw - nW.p) < 1e-5) nW.p = nRaw;
        window.__axNP = nW.p; if (window.__axNHook) window.__axNHook.step({ p: nW.p }); }
      // (26 Nov) contact us (O): its progress to ocean.js
      { const oRaw = oLen() ? clamp01((lpx - lLen() - mLen() - nLen()) / Math.max(1, oLen())) : 0; if (oW.p === null) oW.p = oRaw; oW.p += (oRaw - oW.p) * (snap.own ? 1 : ease(C.fSmooth, dt)); if (Math.abs(oRaw - oW.p) < 1e-5) oW.p = oRaw;
        window.__axOP = oW.p; if (window.__axOHook) window.__axOHook.step({ p: oW.p }); }
      /* (4 Dec, Krispin's log 14:13: the only stall, 219 ms, at the start of the glide into M) resting at the end of L, the sea is built and
         the morph set up in idle time, one piece per idle slot, so the glide into M starts with nothing left to do. A change of the room's
         view (zone, desk) drops it and it is done again */
      if (window.__axMHook && window.__axMorph && st && (C.mIdlePrep ?? 1)){ const atL = Math.abs(scrollY - lEndY()) < 2 && !snap.anim && (mW.p ?? 0) < 0.0005, sig = kObj.lSig ? kObj.lSig() : '';
        const homeP = (C.mHomeFwd ?? 1) && (C.mPrepHome ?? 1);
        if (!homeP && mPrep && mPrepSig !== sig && (mW.p ?? 0) < 0.0005){ mPrep = false; mMorph = false; }
        if (atL && !mMorph && !mIdleBusy && performance.now() - (kStep.lastIn || 0) > 700){ mIdleBusy = true; const ric = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 30));
          const slice = dl => { if (!(Math.abs(scrollY - lEndY()) < 2 && !snap.anim) || mMorph){ mGen = null; mIdleBusy = false; return; }
            if (!mGen){ if (window.__axMHook.prebuildStep && !window.__axMHook.prebuildStep(Math.max(4, Math.min(12, dl.timeRemaining())))){ ric(slice, { timeout: 120 }); return; }   // the sea is built a few ms at a time first
              const T = window.__axMHook.targets && window.__axMHook.targets(); if (!T){ mIdleBusy = false; return; } mGen = window.__axMorph.gen(T); mGenSig = kObj.lSig ? kObj.lSig() : ''; }
            let r = { done: false }; const t0 = performance.now(); while (performance.now() - t0 < Math.max(4, Math.min(12, dl.timeRemaining()))){ r = mGen.next(); if (r.done) break; }
            if (r.done){ mGen = null; mMorph = !!r.value; mPrep = mMorph; mPrepSig = mGenSig; mIdleBusy = false; return; }
            ric(slice, { timeout: 120 }); };
          ric(slice, { timeout: 120 }); } }
      if (kObj.lHomeStep) kObj.lHomeStep(mW.p, snap.trig);   // (2 Dec, QA 29) the camera's way home, in step with the room forming
      if (mW.p < 0.03 && !snap.anim && kObj.lCamOff) kObj.lCamOff();   // (25 Nov) the room has formed again: the camera goes on to the overview
      // (24 Nov) the room's morph: set up once on entry (with the camera as it is), dropped when the scroll goes back into the room
      { const u = kMat.uniforms; if (mW.p >= 0.9995) mFull = true; else if (mFull && mW.p > 0.0005){ mFull = false; mMorph = false; }   /* (4 Dec, 19:36) way back: aim at the waves as they are when M starts to leave */
        if (mW.p > 0.0005 && window.__axMHook && window.__axMorph){ mPrep = false; if (!mMorph){ const q0 = performance.now(); const T = window.__axMHook.targets && window.__axMHook.targets(); const q1 = performance.now(); mMorph = !!(T && window.__axMorph.start(T)); if (TR) TR.mark('perf: morph setup', 'targets ' + Math.round(q1 - q0) + ' ms, start ' + Math.round(performance.now() - q1) + ' ms'); }
          if (mMorph && pts0()){ camera.updateMatrixWorld(true); u.uMInv.value.multiplyMatrices(camera.matrixWorldInverse, pts0().matrixWorld).invert(); } u.uMP.value = mMorph ? mW.p : 0; u.uMPow.value = C.mMorphPow ?? 1.8; u.uMOut.value = C.mMorphOut ?? 0.25; u.uMK.value = mUp.k; u.uMUp.value = mUp.u; u.uMW.value = C.mUpW ?? 0.05; }   /* (30 Nov) room particles travel evenly (1.3), the room is gone by 0.30, before the top slab completes (tA0 0.40) */
        else { if (!mPrep) mMorph = false; u.uMP.value = 0; } } } }
  const iCE = Math.max(0.05, C.iCollapseEnd ?? 0.4), iB0 = Math.min(0.95, C.iBurstAt ?? 0.4), iB1 = Math.max(iB0 + 0.05, C.iBuildEnd ?? 0.8);
  // organic pace (29 Oct): collapse and burst each run slow, fast, slow; the ease power sets how strong (1 = even pace)
  const easeIO = (x, pw) => { x = clamp01(x); pw = Math.max(1, pw); return x < 0.5 ? 0.5 * Math.pow(2 * x, pw) : 1 - 0.5 * Math.pow(2 * (1 - x), pw); };
  const iC = iLen() ? easeIO((iProg - (C.iCollapseFrom ?? 0.08)) / Math.max(0.05, iCE - (C.iCollapseFrom ?? 0.08)), C.iEaseCollapse ?? 2.5) : 0;
  let iB = iLen() ? easeIO((iProg - iB0) / (iB1 - iB0), C.iEaseBurst ?? 2.5) : 0; const iE = iLen() ? sm(iProg / iB1) : 0;
  // one continuous event (30 Oct): collapse and draw-out share one slow-fast-slow curve from iCollapseFrom to iBuildEnd, overlapping
  // by iOverlap, so the strings never stop at the knot; the fastest part of the curve passes through the knot
  let iCc = iC;
  if (iLen() && (C.iContinuous ?? 1)){ const a0 = C.iCollapseFrom ?? 0.06, ov = Math.min(0.9, Math.max(0, C.iOverlap ?? 0.2)), half = (1 + ov) / 2;
    const g = easeIO((iProg - a0) / Math.max(0.05, iB1 - a0), C.iEase ?? 2);
    iCc = clamp01(g / half); iB = clamp01((g - (1 - half)) / half);
    // (4 Dec) the collapse eases into the knot (iKnotEase; it used to stop at full speed) while the sprouting starts iGrowLead earlier,
    // so the slowing collapse and the starting growth overlap: the motion stays even through the knot (no pause)
    if (C.iKnotEase ?? 2) iCc = 1 - Math.pow(1 - iCc, Math.max(1, C.iKnotEase ?? 2));
    // Growth (2 Nov): the expansion can run at an even pace from its start to iBuildEnd, off the fast middle of the curve (iGBuildEven)
    if ((C.iMode ?? 0) >= 0.5 && (C.iGBuildEven ?? 1)){ const qs = iGrowQs() - (C.iGrowLead ?? 0.09); iB = clamp01((iProg - qs) / Math.max(0.05, iB1 - qs)); } }
  iCg = iCc;
  const hE = sm(hProg / Math.max(0.05, C.hApartEnd ?? 0.7));   // come-apart progress (keyframe H reached at hApartEnd of the stretch)
  geoUnwind = hLen() ? sm(hProg / Math.max(0.05, C.hUnwindEnd ?? 0.5)) : 0;
  const gE = gProg * gProg * (3 - 2 * gProg);
  fCam = fProg * (1 - gE);
  const scroll = typeof window.__axAE === 'number' ? window.__axAE : Math.min(1, de.p);   // (23 Nov) dev: __axAE pins the A to E progress for stills
  // hero glow (30 Oct): full at keyframe A, eased out by aGlowOut of the A to E transition; 0 turns either part off (mobile keeps both off)
  { const xB = Math.max(0.01, C.aGlowOut ?? 0.198), xA = (C.aeSmooth ?? 0) ? (C.aGlowFrom ?? 0) : 0, q5 = q => q * q * q * (q * (q * 6 - 15) + 10);
    const hk = (C.aeSmooth ?? 0) ? 1 - q5(clamp01((scroll - xA) / Math.max(0.01, xB - xA))) : 1 - sm(Math.min(1, scroll / xB));   // (23 Nov) released with the camera move, so the blurred foreground does not flare
    U.uAGlow.value = (C.aGlow ?? 0) * hk; const cap = (C.aNearCap ?? 0) > 0 ? C.aNearCap * heroCapPx : 1e5; U.uANearPx.value = cap + (1e5 - cap) * (1 - hk); }
  seqValues(scroll, P);
  // (20 Nov) E1 to E2: the sphere grows a little and moves to the right edge (half cut) as the first item comes in; it keeps its turn
  // and its organisation on each step. The move into the sphere (F) starts from there
  if (eOn() && !mobile){ const k = sm(clamp01(cbE[0])); P.sphX += ((C.eSphX ?? 5.5) - P.sphX) * k; P.sphR += ((C.eSphR ?? 2.2) - P.sphR) * k; }
  /* (7 Dec, Krispin; Figma "Mobile Structure") mobile E2 to E4: the sphere grows and moves down as the title fades: radius eMobR of
     the width (bleeds off both sides), centre at eMobY of the height. From the E1 sphere measured on screen (eMob) */
  else if (eOn() && mobile && eMob && eMob.W === VW() && eMob.H === VH()){ const k = sm(clamp01(cbE[0])), rT = (C.eMobR ?? 0.635) * eMob.W / eMob.k, yT = (eMob.Y || 0) - ((C.eMobY ?? 0.544) * eMob.H - eMob.sy) / eMob.k;
    P.sphR += (rT - P.sphR) * k; P.sphY = (P.sphY || 0) + (yT - (P.sphY || 0)) * k; }
  // (24 Nov) E fit: the sphere keeps its E2 size and place (keyframe E = eSphX, eSphR, so E1 and E2 match). Where it would cross the
  // screen's right edge or the copy column, it moves left and then shrinks to fit the band between them. Weighted by the sphere's
  // formation, so the wave and the swirl are untouched. eFitK/eFitA: screen px per world unit and offset, from the last frame
  // (25 Nov) the fit is measured during the E steps only; from the start of the move into the sphere (F) its result is frozen,
  // so the camera moves into a sphere that no longer changes (before: the fit re-measured each frame and shrank the sphere as the
  // camera closed in, then it popped back). G eases every value to keyframe G after this, so the frozen fit hands over to G
  if ((C.eFitOn ?? 1) && eOn() && !mobile && eFz && fProg > 0.0005){ const w = clamp01(P.sph); P.sphR += (eFz.r - P.sphR) * w; P.sphX += (eFz.x - P.sphX) * w; }
  else if ((C.eFitOn ?? 1) && eOn() && !mobile && eFitK > 0 && el.copy && fProg <= 0.0005){
    const W = VW(), cl = BR(el.copy).left, cw = Math.min(600, Math.max(360, W * (C.eFitCw ?? 0.3))),
      g = Math.min(96, Math.max(48, W * 0.045)), m = Math.min(64, Math.max(24, W * (C.eFitMargin ?? 0.03))),
      b0 = cl + cw + g, b1 = W - m, r0 = eFitK * P.sphR, x0 = eFitA + eFitK * P.sphX,
      rOld = Math.min(r0, Math.max(40, (b1 - b0) / 2)), w = clamp01(P.sph);
    // (3 Dec, Krispin; Sara's call: sphere much bigger) the sphere grows to the largest size that keeps its visible cloud 24 px
    // (eGrowM) off the screen's top, bottom and right edges and clear of the copy column. The visible cloud reaches past the
    // projected radius r by these factors (measured at 1440 x 900 and 1920 x 1080): right 1.14, left 1.05, top 1.08, bottom 1.13 (dust included).
    // The snippets keep their size (Sara: sphere only); eGrow tells eexp.js how much bigger the sphere is than before
    let r = rOld, x;
    if (C.eGrowOn ?? 1){ const M = C.eGrowM ?? 24, H = innerHeight, sy = eSz ? eSz.y : H / 2, kR = 1.14, kL = 1.05, kT = 1.08, kB = 1.13;
      r = Math.max(40, Math.min((sy - M) / kT, (H - M - sy) / kB, (W - M - b0) / (kL + kR))) * (C.eGrowK ?? 1);   // (5 Dec, Krispin) eGrowK 0.9: 10% under the largest fit, clear of the nav bar
      x = Math.max(b0 + kL * r, Math.min(x0, W - M - kR * r)); }
    else x = Math.max(b0 + r, Math.min(x0, b1 - r));
    window.__axEGrow = r / Math.max(1, rOld); window.__axESphK = C.eGrowK ?? 1;
    P.sphR += (P.sphR * r / r0 - P.sphR) * w; P.sphX += ((x - eFitA) / eFitK - P.sphX) * w; eFz = { r: P.sphR, x: P.sphX }; }
  // E to F over the move into the sphere: look values ease to keyframe F; the camera keys stay E's (the move sets the camera)
  if (fProg > 0){ const e = fProg * fProg * (3 - 2 * fProg), keepS = eOn(); for (const k of ANIM) if (!CAM_KEYS.has(k) && !(keepS && (k === 'sphX' || k === 'sphR' || k === 'sphY'))) P[k] = P[k] + (KFA.F[k] - P[k]) * e; }   // (20 Nov) from E4 the sphere keeps its place and size
  // F to G over the pull back: every value, camera keys included, eases to keyframe G
  if (gE > 0 && KFA.G) for (const k of ANIM) P[k] = P[k] + (KFA.G[k] - P[k]) * gE;
  // (3 Dec, Sara's call: the G sphere as large as E's) keyframe G sphR 2.85 (was 2.04): the cloud reaches about 24 px from the top and
  // bottom at 16:9 and 16:10. The sphere scales with the screen height, so on screens taller than wide (tablet portrait) it shrinks by
  // width / height to stay inside the width. Mobile keeps 2.04
  if (gE > 0 && KFA.G && !mobile){ const a = innerWidth / Math.max(1, innerHeight); if (a < 1.0) P.sphR *= 1 + (a - 1) * gE; }
  /* (7 Dec, Krispin) mobile G: the sphere matches E's on screen (radius eMobR of the width, as E2 to E4). Screen px per world unit at the
     sphere's distance from the camera's vertical field of view */
  if (gE > 0 && KFA.G && mobile && (C.gMobMatchE ?? 1)){ const kpx = VH() / (2 * Math.tan(baseFov() * Math.PI / 360) * Math.max(0.5, P.dist)), rT = (C.eMobR ?? 0.635) * VW() / kpx;
    P.sphR += (rT - P.sphR) * gE; }
  // G to H: every value eases to keyframe H as the sphere comes apart
  if (hE > 0 && KFA.H) for (const k of ANIM) P[k] = P[k] + (KFA.H[k] - P[k]) * hE;
  // H to I: every value eases to keyframe I as the new shape builds
  if (iE > 0 && KFA.I) for (const k of ANIM) P[k] = P[k] + (KFA.I[k] - P[k]) * iE;
  // I to J: every value eases to keyframe J as the card slides in
  if (jE > 0 && KFA.J) for (const k of ANIM) P[k] = P[k] + (KFA.J[k] - P[k]) * jE;
  // colour shift (H): background to colBgH, particles to colCoreH, with the come-apart
  if (hLen()){ // I: the colour returns as the strands collapse. Growth version (2 Nov): it returns between iGColFrom and iGColTo of the
    // collapse, so the core is gold before the loops start to leave it
    const gmC = (C.iMode ?? 0) >= 0.5, cF = C.iGColFrom ?? 0.3, cT = Math.max(cF + 0.02, C.iGColTo ?? 0.6);
    const ce = sm(hProg / Math.max(0.05, C.hColourEnd ?? 0.7)) * (gmC ? 1 - sm(Math.min(1, Math.max(0, (iCc - cF) / (cT - cF)))) : 1 - iCc);
    scene.background.copy(_bg0.set(C.colBg)).lerp(_bg1.set(C.colBgH || C.colBg), ce); U.uCoreCol.value.copy(_pc0.set(C.colCore)).lerp(_pc1.set(C.colCoreH || C.colCore), ce);
    root.style.background = '#' + scene.background.getHexString(); }
  stepCb(dt);
  // frame uniforms
  U.uMaskX.value = P.maskX; U.uBokeh.value = P.bokeh; U.uBlurDim.value = P.blurDim;
  U.uInsAmp.value = P.insFlowAmp;
  /* (20 Nov) wave to sphere in one move: the swirl stays off while the sphere forms (sph below unswirlAt) and returns once it has formed */
  { const g = (C.unswirlOn ?? 1) ? Math.min(1, Math.max(0, (P.sph - (C.unswirlAt ?? 0.85)) / Math.max(1e-3, 1 - (C.unswirlAt ?? 0.85)))) : 1, sw = g * g * (3 - 2 * g);
  U.uStand.value = P.pStand * sw; U.uGather.value = P.pGather * sw; U.uTwist.value = P.pTwist * sw; U.uTurn.value = P.pTurn * sw; } U.uDustFade.value = P.dustFade; U.uHold.value = P.strandHold;
  U.uSph.value = Math.pow(Math.max(0, P.sph), C.sphPace);
  // (23 Nov) A to E: the sphere forms at an even pace in time. The play glides with an ease in-out (kGlide), so the scroll
  // position is turned back into play time first; between aeSphK0 and aeSphK1 of the play time the sphere value runs through
  // the band where the particles move (aeSphBand), at near-constant speed
  if ((C.aeSmooth ?? 0) && scroll < 1 && C.aeSphK0 != null){ const u = clamp01(scroll), k = u < 0.5 ? Math.sqrt(u / 2) : 1 - Math.sqrt((1 - u) / 2);
    const bd = C.aeSphBand || [0.3, 0.86], k0 = C.aeSphK0, k1 = C.aeSphK1 ?? 0.95, kz = Math.max(0, k0 - (C.aeSphLead ?? 0.15));
    U.uSph.value = k <= kz ? 0 : mono([kz, k0, k1, 1], [0, bd[0], bd[1], 1], k); } U.uSphR.value = P.sphR; U.uSphWind.value = P.sphWind; U.uSphPrec.value = P.sphPrec; U.uSphShell.value = P.sphShell;
  U.uSphHalo.value = P.sphHalo; U.uSphSwirl.value = P.sphSwirl; U.uSphBright.value = P.sphBright; U.uSphTight.value = P.sphTight; U.uSphRim.value = P.sphRim;
  U.uSphDustKeep.value = P.sphDustKeep; U.uSphDustSize.value = P.sphDustSize; U.uSphSharp.value = P.sphSharp; U.uSphSize.value = P.sphSize;
  U.uSphHaloFade.value = P.sphHaloFade; U.uSphHaloSoft.value = P.sphHaloSoft; U.uSphFill.value = P.sphFill; U.uSphFillB.value = P.sphFillB;
  U.uSphFillSize.value = P.sphFillSize; U.uSphLineSize.value = P.sphLineSize; U.uSphLineB.value = P.sphLineB;
  U.uSphSlide.value = P.sphSlide; U.uSphSlideVar.value = P.sphSlideVar; U.uSphFloat.value = P.sphFloat; U.uSphCalm.value = P.sphCalm;
  { const s = (scroll < 1 ? KFA.E.pStand : P.pStand) * Math.PI / 180; U.uSphAx.value.set(Math.cos(s), Math.sin(s), 0); }
  // camera: orbits the aim point at the keyframe distance and height, looks at it, rolls slightly
  camera.fov = baseFov();
  const cdm = Math.max(0.05, P.dist);
  { const o = P.camOrbit * Math.PI / 180;
    camera.up.set(0, 1, 0); camera.position.set(P.aimX + Math.sin(o) * cdm, P.camY, C.aimZ + Math.cos(o) * cdm);
    camera.lookAt(P.aimX, P.camLook, C.aimZ); camera.rotateZ(P.camRoll * Math.PI / 180); camera.updateMatrixWorld();
    _cr.setFromMatrixColumn(camera.matrixWorld, 0); _cu.setFromMatrixColumn(camera.matrixWorld, 1);
    U.uSphC.value.set(P.aimX, P.camLook, C.aimZ).addScaledVector(_cr, P.sphX).addScaledVector(_cu, P.sphY);
    // into the sphere (F): one spiral arc around the sphere centre and a push inside the shell; the aim leads and lags; lean into the turn
    if (fCam > 0){
      const Cc = U.uSphC.value, off = _v1.copy(camera.position).sub(Cc), r0 = off.length(), hz = Math.hypot(off.x, off.z);
      const p = fPush(), r1 = Math.max(0.05, C.fInside * P.sphR);
      const eKeep = eOn() && !mobile, a = Math.atan2(off.x, off.z) - (eKeep ? (C.fOrbitE ?? 0) : C.fOrbit) * Math.PI / 180 * (1 - Math.pow(1 - p, 1.5));
      const r = r0 * Math.pow(r1 / Math.max(r1, r0), p);
      const dir = _v2.set(Math.sin(a) * hz, off.y, Math.cos(a) * hz).normalize();
      const d0 = _pjS.set(P.aimX, P.camLook, C.aimZ).sub(camera.position).normalize();   // view direction at E4
      camera.position.copy(Cc).addScaledVector(dir, r);
      // (20 Nov) from E4: the camera moves straight towards the sphere while the view holds, so the sphere grows where it is; the
      // view turns to it only once the camera is inside (fAimFrom)
      // (1 Dec) QA E to G "comes at you a couple of times": the view turned to the sphere centre on fCam, which rises with the dive
      // and falls with the pull back. It peaked at 0.85 to 0.91 (the dive and pull back overlap), so the view swung to the centre and
      // straight back (screen centre speed -535 then +600 px/s going back). From E4 the turn now follows the whole move once
      // (dive, then pull back: 0 at E4, 1 at G, where the sphere is centred anyway), so the view turns one way only
      const eTurn = eKeep ? sm((fProg + gProg * gProg * (3 - 2 * gProg)) / 2) : 0;
      const aimT = (eKeep ? camera.position.clone().addScaledVector(d0, cdm) : new THREE.Vector3(P.aimX, P.camLook, C.aimZ)).lerp(Cc, eKeep ? eTurn : sm(fCam + C.fLead * Math.min(1, fCam / Math.max(0.01, C.fLead))));
      if (!fAim.v || eKeep) fAim.v = aimT.clone(); else fAim.v.lerp(aimT, ease(C.fLag, dt));   // from E4 no lag: the view holds exactly
      camera.up.set(0, 1, 0); camera.lookAt(fAim.v);
      const bank = (eKeep ? 0 : C.fBank) * Math.sin(Math.PI * Math.min(1, fCam / 0.85));
      camera.rotateZ((P.camRoll * (1 - sm(fCam)) + bank) * Math.PI / 180);
    } else fAim.v = null;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
  // focus: on the camera distance, pulled to the sphere centre by sphFocus
  { const dC = camera.position.distanceTo(U.uSphC.value), fc = fCam > 0 ? dC : cdm;
    U.uFocus.value = fc + C.focus + P.sphFocus * (dC - fc); U.uNear.value = fc - 1.6; U.uFar.value = fc + 1.6;
    const e = fCam > 0 ? fCam * fCam * (3 - 2 * fCam) : 0; U.uFLook.value = e; U.uFIn.value = e; U.uFFloat.value = C.fDustFloat * e; }
  { const W = VW(), H = VH(); _v1.copy(U.uSphC.value).project(camera); _v2.copy(U.uSphC.value).addScaledVector(_cr, P.sphR * (C.pjSphK ?? 1)).project(camera);
    const kk = Math.min(W / 1440, H / 900); pj.sph.x = (_v1.x + 1) / 2 * W + (C.pjSphDX ?? -12) * kk; pj.sph.y = (1 - _v1.y) / 2 * H + (C.pjSphDY ?? 2) * kk; pj.sph.r = Math.abs(_v2.x - _v1.x) / 2 * W; }
  placeWordmark(scroll); stepText(scroll, fProg); placeHeader();
  // sphere turn through the result claims (scrub, same smoothing as the move into the sphere)
  sphTurn.th += (sphTurnTarget() - sphTurn.th) * ease(C.fSmooth, dt); stepSpin(dt); U.uSphKick.value = sphTurn.th + spin.th;
  {
    U.uFloatAcc.value += dt * C.sphFloatSpeed; U.uFloatAccL.value += dt * C.sphFloatSpeed * (1 + (C.fDustSpeed - 1) * U.uFIn.value);
    U.uBrk.value = hLen() ? hE : 0; { const at = Math.min(0.95, C.hTextAt ?? 0.7); U.uTxtDim.value = hLen() ? sm((hProg - at) / (1 - at)) * (C.hTextDim ?? 0.8) * (1 - (iLen() ? clamp01(iCc / Math.max(0.05, C.iTextOut ?? 0.85)) : 0)) : 0;
      if (iLen()){ const ia = Math.min(0.95, C.iTextAt ?? 0.75); U.uTxtDim.value = Math.max(U.uTxtDim.value, sm((iProg - ia) / ((1 - ia) * (C.iTextDur ?? 0.875))) * (C.iTextDim ?? 0.8)); } }
    // (4 Nov) J: particle motion slows to jSlow of its speed and blur clears (jSharp) as the card slides in
    const jSpd = 1 - jE * (1 - Math.max(0, C.jSlow ?? 1)); U.uSolT.value += dt * jSpd; U.uJSharp.value = jE * Math.min(1, Math.max(0, C.jSharp ?? 0));
    U.uJDis.value = (C.jCloud ?? 1) ? jD * jD * (3 - 2 * jD) : 0; U.uJCloudR.value = C.jCloudR ?? 1.6; U.uJCloudKeep.value = C.jCloudKeep ?? 0.25; U.uJCloudDrift.value = C.jCloudDrift ?? 0.02; U.uJCloudB.value = C.jCloudB ?? 0.7;
    { U.uSolC.value = iCc; U.uSolB.value = iB; U.uSolOrbT.value += dt * iCc * jSpd; if (iLen() && iProg > 0){ { const dB = Math.max(0, iB - solMom.b); solMom.b = iB; const w = Math.min(3, dB * ((C.iMode ?? 0) >= 0.5 ? 0 : (C.iKnotRot ?? 4)) * 0.45 / Math.max(1e-3, dt)) * (C.iMomentum ?? 0.5);
        solMom.v = Math.max(solMom.v * Math.exp(-dt / Math.max(0.1, C.iMomTime ?? 2.5)), w); }   // spin carried on after the scroll stops, settling over iMomTime
      U.uSolSpin.value += dt * jSpd * ((C.iSpin ?? 0.06) + solMom.v) + (jE - (solMom.j ?? 0)) * (C.jTurn ?? 0) * Math.PI / 180; solMom.j = jE; U.uSolFlowT.value += dt * jSpd * (C.iFlow ?? 0.1); } U.uSolDof.value = iB * (C.iDof ?? 0.9); U.uSolBokeh.value = iB * (C.iBokeh ?? 2); U.uSolMask.value = iB * (C.iMask ?? 0); { const rs = P.sphR * (C.iSize ?? 2.1); U.uSolFocusZ.value = camera.position.distanceTo(U.uSphC.value) + (C.iFocus ?? 0) * rs; U.uSolRange.value = Math.max(0.02, (C.iDofRange ?? 0.3) * rs); } U.uTxtDimR.value = C.hTextDimR ?? 0.9; } U.uBrkT.value += dt * (C.hBrkSpeed ?? 1);
    // (4 Nov) J: the ring grows past the card edges and loosens as the card slides in, so particles show round the card
    U.uSolSize.value = (C.iSize ?? 1.15) * (1 + (C.jGrow ?? 0) * jE); U.uSolWander.value = (C.iWander ?? 0.5) * (1 + (C.jLoose ?? 0) * jE);
    U.uSolLooseR.value = (C.iLooseR ?? 0.03) * (1 + (C.jLoose ?? 0) * jE);
    U.uSlideAcc.value += dt * P.sphSlideSpeed; U.uSphSpin.value += dt * P.sphTurn; U.uInsPhase.value += dt * C.insFlowSpeed; t += dt;
  }
  U.uTime.value = t;
  // cursor
  { const k = Math.min(1, C.curEase * Math.min(3, dt * 60)); cur.x += (cur.tx - cur.x) * k; cur.y += (cur.ty - cur.y) * k; cur.on += (cur.ton - cur.on) * k;
    // (1 Dec) QA item 14, Krispin: no cursor effect in H. It fades out over the first 30% of the G to H move and back in over the
    // first 30% of the H to I move (only a faint trail showed in H)
    const hOff = 1 - sm(hProg / 0.3) * (1 - sm(iProg / 0.3));
    U.uCur.value.set(cur.x, cur.y); U.uCurOn.value = cur.on * hOff; U.uCurR.value = P.curR;
    { const md = +(C.curMode ?? 2) > 0.5 ? 2 : 0; U.uCurMode.value = md; if (md) U.tFlow.value = FLOW.step(dt); else FLOW.reset(); }   // (2 Dec, QA 5)
    U.uTanHalf.value = Math.tan(camera.fov * Math.PI / 360);
    U.uCamRight.value.setFromMatrixColumn(camera.matrixWorld, 0); U.uCamUp.value.setFromMatrixColumn(camera.matrixWorld, 1); }
  U.uBright.value = C.bright * (1 - kVis); points.visible = kVis < 0.999;
  kStepSync();
  const pk0 = performance.now();
  if (kVis > 0.001) kObj.update(kVis, kBuild, dt, VW(), VH()); else kObj.off();
  const pk1 = performance.now();
  // (1 Dec, K trembles) log only: GPU time of the frame's draw (EXT_disjoint_timer_query_webgl2, where the browser offers it)
  const gq = TR && TR.on ? gpuQ() : null; if (gq) gq.begin();
  /* (17 Dec, Octo, AS-228) phones, the building's six product steps: the card covers nearly the whole screen, so the scene behind it is
     drawn on every phoneKSkip-th frame only (3: 20 a second) while the card is open and the page is not gliding; the card and its
     collages then have the phone's processor and graphics to themselves. The E copy block (invisible here, but still a blurred layer)
     is hidden while the building shows. phoneKSkip 1 = every frame */
  let skipDraw = false;
  if (phoneDev){ if (!phK.fr) phK.fr = document.querySelector('.ax-k-frame'); const open = !!(phK.fr && phK.fr.classList.contains('is-open')) && kVis > 0.99 && !snap.anim;
    phK.n = open ? phK.n + 1 : 0; skipDraw = open && phK.n > 20 && (phK.n % Math.max(1, C.phoneKSkip ?? 3)) !== 0;
    const hide = kVis > 0.5; if (hide !== phK.hid && el.copy){ phK.hid = hide; el.copy.style.visibility = hide ? 'hidden' : ''; } }
  if (mobile) footBand();
  if (phoneDev && jSkipN >= 0 && diffSteps && diffSteps.busy() && !snap.anim){ jSkipN++; if (jSkipN % 3) skipDraw = true; } else jSkipN = 0;   // (27 Dec, Octo, AS-239) phones: while the graph moves, the scene behind its card is drawn on every third frame
  if (!skipDraw) render();
  /* (6 Dec) the way back: the room's light and size as drawn now, read back for lm.js; then the sea's frame, after this draw, so the
     transition uses this frame's camera and M progress (the sea's own loop otherwise runs before the hero) */
  if (window.__axLLive && window.__axLLive.on){ window.__axLLive.tick(); if (window.__axLLive.seaHost && window.__axMHook && window.__axMHook.seaFrame) window.__axMHook.seaFrame(now); }
  if (gq) gq.end();
  const pk2 = performance.now();
  // (1 Dec, K trembles) log only: this frame's script time before the K update, the K update, the draw call submission, and K's visibility
  if (window.__axTRframe) window.__axTRframe('Main', now, 0, [pk0 - now, pk1 - pk0, pk2 - pk1, kVis, renderer.getPixelRatio(), (renderer.info.render.points || 0) / 1000, renderer.info.render.calls]);
  stepPerf(now);
}
// frame-rate check (engine 2, 27 Oct): measuring starts perfDelayMs after the scene starts (the first seconds carry the cloud
// build, shader compile and font load). Each sample lasts sampleMs. A step down needs lowSamples slow samples in a row: below
// minFps the page first drops to pixel ratio 1, then to fewer particles; once both are used, it keeps the scene unless the
// frame rate stays below staticFps, and only then switches to the static layout. A sample at or above the limit ends the check.
function stepPerf(now){
  if (perf.done) return;
  if (!perf.since) perf.since = now;
  if (now - perf.since < (C.perfDelayMs ?? 3000)) return;
  if (perf.warm < 30){ perf.warm++; return; }
  if (!perf.t0){ perf.t0 = now; perf.frames = 0; return; }
  perf.frames++; const el2 = now - perf.t0; if (el2 < C.sampleMs) return;
  const fps = perf.frames * 1000 / el2; perf.t0 = 0; perf.warm = 0;
  const limit = perf.step >= 2 ? (phoneDev ? Math.min(C.staticFps ?? 15, C.staticFpsM ?? 8) : (C.staticFps ?? 15)) : C.minFps;   /* (27 Dec, Octo, AS-243) phones: only a phone that cannot do 8 frames a second leaves the scene */
  if (fps >= limit){ perf.done = true; return; }
  perf.low++; if (perf.low < Math.max(1, C.lowSamples ?? 2) + (perf.step >= 2 ? 1 : 0)) return;
  perf.low = 0; perf.step++;
  if (perf.step === 1 && Math.min(devicePixelRatio, 2) > 1){ prCap = 1; lastVP = ''; }
  else if (perf.step <= 2){ perf.step = 2; countK = C.countStep; build(); }
  else goStatic('low frame rate (' + Math.round(fps) + ' fps)');
}

updateVP(); build(); requestAnimationFrame(loop);
window.ScrollTrigger.refresh();

// ---------- Sandbox 02 tuning interface (only with ?ax-dev) ----------
/* (11 Dec, Krispin) this block also holds the page's own navigation (window.axHero: goTo and goK for the nav bar, menu, footer,
   Explore the Foundation, the logo and the ?go= links from the subpages; the section anchors; the scrollbar drag across sections).
   It ran only with ?ax-dev, which the sandbox and the prototype frame always add, so those links did nothing on the page opened
   on its own (home.html, or home.html?go=N from a subpage). It now runs always; the tuning-only parts inside keep their own DEV checks. */
{
  const scrollKey = () => [seqMax(), unitPx()].join('|');
  if (DEV) window.__axKMat = kMat;
  /* (3 Dec) section anchors (scroll units): shared by goTo, the navigation reveal and the scrollbar drag (QA 8) */
  const AX_ORD = ['A','E','F','G','H','I','J','K','L','M','N','O','P'];
  const axSecU = id => {
        let u;
        if (id === 'F') u = 1 + holdH() + (C.copyPx + C.fPx) / Math.max(1, C.scrollLen);
        else if (id === 'G') u = 1 + holdH() + (C.copyPx + C.fPx + clSteps() * clLen() + gLen()) / Math.max(1, C.scrollLen);
        else if (id === 'H') u = 1 + holdH() + (C.copyPx + C.fPx + clSteps() * clLen() + gLen() + hLen()) / Math.max(1, C.scrollLen);
        else if (id === 'I') u = 1 + holdH() + (C.copyPx + C.fPx + clSteps() * clLen() + gLen() + hLen() + iLen()) / Math.max(1, C.scrollLen);
        else if (id === 'J') u = seqMax() - (kLen() + kStepsLen() + lLen() + mLen() + nLen() + oLen()) / Math.max(1, C.scrollLen);
        else if (id === 'K') u = seqMax() - (kStepsLen() + lLen() + mLen() + nLen() + oLen()) / Math.max(1, C.scrollLen);
        else if (id === 'L') u = seqMax() - (mLen() + nLen() + oLen()) / Math.max(1, C.scrollLen);
        else if (id === 'M') u = seqMax() - (nLen() + oLen()) / Math.max(1, C.scrollLen);   // (24 Nov) trust and security
        else if (id === 'N') u = seqMax() - oLen() / Math.max(1, C.scrollLen);   // (26 Nov) insights
        else if (id === 'O') u = seqMax();   // (26 Nov) contact us
        else if (id === 'end') u = seqMax();
        else if (id === 'P') u = (pEndY() - st.start) / unitPx();   // (26 Nov) footer
        else u = targetAt(id);
        return u;
      };
  const axSecIdx = y => { const cur = (y - st.start) / unitPx(); let ci = 0; AX_ORD.forEach((k, i) => { if (axSecU(k) <= cur + 0.002) ci = i; }); return ci; };
  /* (27 Dec, Octo, AS-248: Back on iPhone sometimes opened Platform) iOS brings the whole page back from memory and, while doing so, sets
     the scroll to the top and back. The gate that keeps a fast swipe from running past J took that for a scroll up through J and pulled the
     page to it. From leaving until 0.7 s after coming back no scroll rule runs, and the page is held where it was left */
  const bfHold = () => { const y = bf.y, t0 = performance.now(), run = () => { if (Math.abs(scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' });
      if (performance.now() - t0 < 700){ requestAnimationFrame(run); return; } snap.last = scrollY; seq.target = yToU(scrollY); bf.on = false; };
    snapStop(); clearTimeout(snap.timer); if (window.ScrollTrigger) window.ScrollTrigger.update(); run(); };
  addEventListener('pageshow', e => { if (e.persisted && bf.on && st && !isStatic) bfHold(); else bf.on = false; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => { if (bf.on) bfHold(); }, 400); });
  addEventListener('pagehide', () => { try { if (st && !isStatic){ bf.y = Math.round(scrollY); bf.on = true; clearTimeout(snap.timer); if (snap.anim) snapStop(); sessionStorage.setItem('ax-home-sec', AX_ORD[axSecIdx(scrollY)]); sessionStorage.setItem('ax-home-k', String(Math.max(0, kStepAt()))); } } catch (e2) {} });   // (17 Dec, Octo, AS-225) where the visitor was, for the Back button
  window.__axSec = () => AX_ORD[axSecIdx(scrollY)];
  const axSettle = () => { for (const w of [de, fW, gW, hW, iW, jW, kW, lW, mW, nW, oW]) w.p = null; seq.cur = seq.target; };
  const axJumpNow = u => new Promise(res => {   // instant jump (under the cover), then the scene settles at the target
    snapStop(); snap.own = true; clearTimeout(snap.goT);
    const jy = Math.round(st.start + u * unitPx()), hold = () => { if (Math.abs(scrollY - jy) > 2 && !snap.anim && !snap.goRaf) scrollTo({ top: jy, behavior:'instant' }); };
    scrollTo({ top: jy, behavior:'instant' }); setTimeout(hold, 60); setTimeout(hold, 180);   // (22 Dec, Octo, AS-215) the browser can add what was left of a smooth scroll to the jump: corrected under the cover
    if (window.ScrollTrigger) window.ScrollTrigger.update();
    requestAnimationFrame(() => { axSettle(); requestAnimationFrame(() => { axSettle(); snap.own = false; snap.last = scrollY; res(); }); });
  });
  // (3 Dec, QA 8, Krispin: option B) a drag that crosses into a section beyond the next one: the navy cover with the A comes in and
  // stays while the drag goes on; on release the page settles at the nearest section under the cover, then the A reveal plays
  dragX.cross = () => { if (dragX.cov || revealBusy || !(C.revealOn ?? 1) || !st) return; if (Math.abs(axSecIdx(scrollY) - dragX.i0) <= 1) return;
    dragX.cov = true; markReveal(() => new Promise(r => { dragX.wake = r; if (!drag.on) r(); }).then(() => { const cur = (scrollY - st.start) / unitPx(); let best = 0, bd = Infinity;
      AX_ORD.forEach(k => { const d = Math.abs(axSecU(k) - cur); if (d < bd){ bd = d; best = axSecU(k); } }); dragX.cov = false; return axJumpNow(best); })); };
  dragX.idx = y => axSecIdx(y);
  window.axHero = {
    get config(){ return cfg; },
    get mobile(){ return mobile; },
    // apply a full config object live: settings, keyframes and mobile overrides; the cloud rebuilds only if its source changed
    apply(next){
      const sk = scrollKey();
      for (const k of Object.keys(next)) if (k !== 'keyframes') cfg[k] = JSON.parse(JSON.stringify(next[k]));
      for (const id of Object.keys(next.keyframes || {})) KFD[id] = { ...next.keyframes[id] };
      setProfile(mobile); setStatics(); fitKey = ''; lastVP = ''; updateVP();
      if (buildKey() !== builtKey) build();
      if (scrollKey() !== sk) window.ScrollTrigger.refresh();
    },
    // scroll to a keyframe (A to E: middle of its hold), F (end of the move into the sphere) or the end of the claims
    // (5 Dec, Krispin) nav bar and footer: open K capability i (1 to 6) directly. Inside K it steps there; from elsewhere the mark reveal
    // covers an instant jump to the capability's stop (as goTo). Mobile: K's start (the mobile nav comes next week)
    goK(i, raw){   // raw (27 Dec, Octo, AS-248): the step itself, for the way back from a subpage
      if (!kStepsLen()) return this.goTo('K');   /* (8 Dec, Sara call item 5) mobile too: a product link opens its own K card (was: the K overview on mobile) */
      i = Math.max(1, Math.min(6, i | 0)); if (kIL()) i = 2 * i - 1; else if (kMA()) i = i + 1; i = Math.min(kN(), raw || i);   // the capability's step, as a marker click (kObj.onPick)
      if (kStepAt() >= 0 && !snap.anim){ kGo(i); return; }
      /* from elsewhere: to K first (with the mark reveal), then, once K has built and nothing is moving, the step to the capability
         (an instant jump to a capability's stop left its card closed: K opens cards only as it steps) */
      this.goTo('K'); const t0 = performance.now(), poll = () => { if (performance.now() - t0 > 9000) return;
        if (kStepAt() >= 0 && !snap.anim && !snap.own && kBuild >= 0.999){ kGo(i); return; } setTimeout(poll, 100); }; setTimeout(poll, 300);
    },
    goTo(id){
      /* (22 Dec, Octo, AS-215: Who We Serve, then Trust & Security just before it settles) a link clicked during another link's move:
         1. under the A cover it was dropped: now it is kept and taken as the cover ends; 2. the first link's end handler stayed
         registered and ran during the second move (it put the scene at the scroll's place and let the triggers in): now it is removed */
      if (revealBusy){ goQ = id; return; }
      const goMov = !!snap.goDone; if (snap.goRaf){ cancelAnimationFrame(snap.goRaf); snap.goRaf = 0; } if (snap.goDone){ removeEventListener('scrollend', snap.goDone); clearTimeout(snap.goT); snap.goDone = null; }
      /* (22 Dec, Octo, AS-234) Platform always opens on its first step */
      if (id === 'J' && diffSteps && diffSteps.get() !== 1) diffSteps.set(1, !!jAt() && !snap.anim);
      const uOf = axSecU;
      const u = uOf(id);
      /* (3 Dec, Krispin) a jump of more than one section plays the mark reveal: navy cover with the A mark, an instant jump under it,
         then the target shows through the growing mark. A jump to the next section keeps the smooth scroll. */
      const ORD = AX_ORD, ti = ORD.indexOf(id === 'end' ? 'O' : id), ci = axSecIdx(scrollY);
      const settle = axSettle;
      /* (6 Dec, Krispin 12:45: nav bar or footer from the room into M, then up, still jumped) a link pressed in the room passes into M
         without the glide that keeps the room's view for the way back: it is kept here. A link pressed before the room enters M with no
         room view (the way back is then the one made for the centre view); a link pressed in M, N or O keeps what is there */
      if (window.__axAt && window.__axAt().L) mLeft = kObj.lSnap ? kObj.lSnap() : null; else if (ci < ORD.indexOf('L')) mLeft = null;
      /* (16 Dec, Octo, AS-215 re-test: Who We Serve, then Trust & Security just before the room had settled: the room showed for an
         instant under trust and security's title) the room-to-waves transition is prepared in the background while the room rests (it
         takes seconds); a link pressed before that took the fallback pass: the room at full, then its canvas fading out under M's
         first 30%, about 0.2 s of a link's scroll, which reads as a flash. A link from the room into M without a prepared transition
         now goes as the far jumps do, under the mark reveal; with the transition ready it scrolls and morphs as before. navMReveal 0 = off */
      const mCold = id === 'M' && ci === ORD.indexOf('L') && (C.navMReveal ?? 1) && !mobile && !!window.__axLMGate && window.__axLMGate(1, mW.p ?? 0);
      const mMid = (mW.p ?? 0) > 0.0005 && (mW.p ?? 0) < 0.9995, lmPair = !mobile && (id === 'L' || id === 'M') && (goMov || mMid || (id === 'M' && ci === ORD.indexOf('L') && !!(window.__axLBusy && window.__axLBusy())));   // (22 Dec, Octo, AS-215) room and waves not at rest: a clean jump under the cover
      /* (27 Dec, Octo, AS-246) from an open capability every link goes under the mark reveal, the next section too (Platform is next to K):
         the card closes under the cover, so nothing of it is left over the section that opens */
      const kOpen = id !== 'K' && kStepAt() > 0; if (kOpen || (id === 'K' && kStepAt() > 0)){ kStep.idx = 0; if (!kOpen) kObj.step(0); }
      if (ti >= 0 && (Math.abs(ti - ci) > 1 || mCold || lmPair || kOpen) && (C.revealOn ?? 1)){
        markReveal(() => axJumpNow(u));   // runs under the cover: instant jump, then the scene settles at the target before the reveal
        return;
      }
      // (4 Nov) a jump is not a user scroll: snaps and the G to H trigger stay out of it until the smooth scroll ends
      // (25 Nov) once the jump has landed, the scrub smoothing takes the new place at once, so the scene does not replay every
      // section on the way (Go to L showed K building for about 5 s before the room)
      /* (6 Dec, Krispin 12:58 log: after a link into M, the way back paused near its end) the 4 s safety timer below also ran after the
         scroll had ended: it fired during the way back's glide, handed M's progress to the scroll smoothing (held 150 ms, then trailed the
         glide) and called settle. The jump's end now runs once: the first of scrollend and the timer, the other is cancelled */
      snapStop(); snap.own = true; let goEnd = false; const done = () => { if (goEnd || snap.goDone !== done) return; goEnd = true; snap.goDone = null; clearTimeout(snap.goT); removeEventListener('scrollend', done); snap.own = false; snap.last = scrollY; settle(); }; clearTimeout(snap.goT);
      snap.goDone = done; snap.goT = setTimeout(done, 4000); const top = Math.round(st.start + u * unitPx());
      if (mobile){ addEventListener('scrollend', done, { once:true }); scrollTo({ top, behavior:'smooth' }); return; }
      /* (22 Dec, Octo, AS-215) desktop: our own glide in place of the browser's smooth scroll. That one cannot be cancelled: a second
         link's instant jump during it had the rest of the first scroll added on top, and landed past its section (at the footer) */
      const y0 = scrollY, d = top - y0, T = (C.navGlideS ?? 1.1) * 1000, t0 = performance.now(); if (Math.abs(d) < 1){ done(); return; }
      const f = () => { snap.goRaf = 0; if (snap.goDone !== done) return; const k = Math.min(1, (performance.now() - t0) / T), e = k * k * k * (k * (6 * k - 15) + 10);
        scrollTo({ top: y0 + d * e, behavior:'instant' }); if (k < 1) snap.goRaf = requestAnimationFrame(f); else done(); };
      snap.goRaf = requestAnimationFrame(f);
    },
    cam(){ const d = new THREE.Vector3(); camera.getWorldDirection(d); return { pos: camera.position.toArray().map(v => +v.toFixed(2)), dir: d.toArray().map(v => +v.toFixed(3)), fov: +camera.fov.toFixed(2), dist: +P.dist.toFixed(2), camY: +P.camY.toFixed(2), look: +P.camLook.toFixed(2), orbit: +P.camOrbit.toFixed(1), aimX: +P.aimX.toFixed(2), roll: +P.camRoll.toFixed(1), pStand: +P.pStand.toFixed(1), pGather: +P.pGather.toFixed(2), pTwist: +P.pTwist.toFixed(2), msg: +P.msgAmt.toFixed(2) }; },   // dev: camera state
    kDev(i, a){ kObj.devHold(i, a); return kObj.count; },   // dev: hold a K surface fill (tests)
    where(){ return { kProg, kBuild, kVis, lProg, scroll: Math.min(1, sx()), seq: seq.cur, max: seqMax(), fProg, gProg, hProg, iProg, fCam, copyPos, turnDeg: (sphTurn.th + spin.th) * 180 / Math.PI, spinW: spin.w }; }
  };
  try { window.parent.axSandbox && window.parent.axSandbox.ready && window.parent.axSandbox.ready(window.axHero); } catch (e) {}
  // (26 Nov) footer link tree: each homepage section link jumps to its keyframe (as the panel's Go to)
  document.querySelectorAll('[data-ax="footer"] .ax-f-home[data-ax-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); window.axHero.goTo(a.getAttribute('data-ax-go')); }));   // (5 Dec) the column links are bound with the nav bar
}
}

// (13 Nov) short screens (J and K, desktop): the step counter never overlaps the copy. When the copy reaches the counter, the copy
// first moves up (no higher than just under the J title or the card's top inset), then the counter moves down (to 12 px above
// the card's bottom edge). Checked every frame while either card shows; nothing moves when the copy fits.
(function(){
  // all steps share one counter position: the step with the most copy decides how far the counter moves; each step's copy only
  // moves up as far as it needs to itself
  const fit = (blocks, step, minTop, maxBottom) => { if (!blocks.length || !step) return; blocks.forEach(b => b.style.translate = ''); step.style.translate = '';
    const s = BR(step); if (!s.height) return; const gap = 16 * (parseFloat(getComputedStyle(step).scale) || 1); let dn = 0;   // (3 Dec) 16: Lens copy ends 16 above the counter in Sara's Figma
    blocks.forEach(block => { const kids = [...block.children].filter(n => !n.classList.contains('ax-k-more')).map(n => BR(n)).filter(r => r.height);   // (3 Dec) Learn more sits beside the counter if (!kids.length) return;   // the copy's real extent (it may overflow its box)
      const top = Math.min(...kids.map(r => r.top)), bottom = Math.max(...kids.map(r => r.bottom)); let ov = bottom + gap - s.top; if (ov <= 0) return;
      const up = Math.max(0, Math.min(ov, top - minTop)); if (up > 0){ block.style.translate = `0 ${(-up).toFixed(1)}px`; ov -= up; } dn = Math.max(dn, ov); });
    dn = Math.max(0, Math.min(dn, maxBottom - s.bottom)); if (dn > 0) step.style.translate = `0 ${dn.toFixed(1)}px`; };
  const tick = () => { requestAnimationFrame(tick); if (document.documentElement.classList.contains('ax-mobile') || document.querySelector('.ax-mobile')) return;
    const diff = document.querySelector('.ax-diff');
    if (diff && diff.offsetWidth && getComputedStyle(diff).visibility !== 'hidden'){ const r = BR(diff), t = diff.querySelector('.ax-diff-title');
      fit([...diff.querySelectorAll('.ax-diff-block')], diff.querySelector('[data-ax=diff-nav]'), (t ? BR(t).bottom : r.top) + 16, r.bottom - 12); }
    const fr = document.querySelector('[data-ax=k-frame]');
    if (fr && fr.classList.contains('is-open')){ const r = BR(fr);
      fit([...fr.querySelectorAll('.ax-k-card')], fr.querySelector('[data-ax=k-nav]'), r.top + 16, r.bottom - 12);
      /* (3 Dec, Krispin) Learn more on 01 Foundation: placed from the counter, as in Sara's Figma (counter 172 x 80 at 130 / 700,
         pill at 351 / 719), so it stays beside the counter at every screen size */
      const nv = fr.querySelector('[data-ax=k-nav]'), nr = nv && BR(nv);
      if (nr && nr.width) fr.querySelectorAll('.ax-k-card .ax-k-more').forEach(m => { const c = m.offsetParent; if (!c) return; const cr = BR(c);
        m.style.left = (nr.left - cr.left + nr.width * 221 / 172).toFixed(1) + 'px'; m.style.top = (nr.top - cr.top + (nr.height - m.offsetHeight) / 2).toFixed(1) + 'px';   /* (3 Dec, Krispin) centred on the counter box */ });
       } };   // (24 Nov) Learn more keeps its bottom edge on the counter's
  if (typeof window !== 'undefined') requestAnimationFrame(tick);
})();
