// Astraeus homepage hero: behaviour bundle.
// Reads structure and copy from the page (data-ax attributes) and settings from config.json (data-ax-config on the root).
// Uses the page's gsap and ScrollTrigger globals (Webflow's built-in GSAP); it never loads its own copy.
// Three.js r160 from the CDN.
// Engine 2 (27 Oct): one engine for the prototype and Sandbox 02. Mobile can override any setting (mobile.settings) and any
// keyframe value (mobile.keyframes). Sandbox 02 opens the page with ?ax-dev; only then the tuning interface (window.axHero)
// exists and the settings come from the sandbox panel. Without ?ax-dev the bundle behaves as before.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const ax = (name, scope = document) => scope.querySelector(`[data-ax="${name}"]`);
const axAll = (name, scope = document) => [...scope.querySelectorAll(`[data-ax="${name}"]`)];
const clamp01 = v => Math.min(1, Math.max(0, v));
const sm = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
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
const GROUPS = ['scroll', 'story', 'keyframeF', 'type', 'screen', 'sphere', 'pillar', 'insightsWave', 'wordmark', 'particle', 'depthOfField', 'camera', 'colours', 'cursor', 'performance'];
const baseSettings = () => { const o = {}; for (const g of GROUPS) Object.assign(o, cfg[g]); return o; };
const C = baseSettings();
const KFD = cfg.keyframes, KF = ['A', 'B', 'C', 'D', 'E'];
const ANIM = Object.keys(KFD.A);
const CAM_KEYS = new Set(['camOrbit', 'camRoll', 'dist', 'camY', 'camLook', 'aimX']);
const P = { ...C, ...KFD.A };   // values of the current frame

// ---------- Elements ----------
const el = {
  canvas: ax('canvas', root), fallback: ax('fallback', root), statement: ax('hero-statement', root), cta: ax('cta-scroll', root), question: ax('question', root),
  copy: ax('copy', root), title: ax('copy-title', root), blocks: axAll('copy-block', root),
  claims: ax('claims', root), claim: axAll('claim', root), note: ax('claims-note', root),
  logo: ax('logo'), toggle: ax('menu-toggle'), menu: ax('menu'), close: ax('menu-close')
};
el.row = el.claim[0] ? el.claim[0].parentElement : null;
el.fig = el.claim.map(c => ax('claim-figure', c)); el.line = el.claim.map(c => ax('claim-line', c));

// Stage layer: every hero child sits in one layer that is laid out at the stage size and scaled down as one image
// on screens shorter than minH.
const stage = document.createElement('div'); stage.className = 'ax-stage';
while (root.firstChild) stage.appendChild(root.firstChild);
root.appendChild(stage);

// ---------- Scroll sequence ----------
const kfPos = () => { const d = Math.min(Math.max(C.kfPosD, 0.06), 0.98), c = Math.min(C.kfPosC, d - 0.02), b = Math.min(C.kfPosB, c - 0.02); return [0, b, c, d, 1]; };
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
  for (const id of [...KF, 'F']) KFA[id] = { ...KFD[id], ...((m && mo.keyframes && mo.keyframes[id]) || {}) };
  KV = Object.fromEntries(ANIM.map(k => [k, KF.map(id => KFA[id][k])]));
  root.classList.toggle('ax-mobile', m);
}
function seqValues(x, out){ const xs = kfPos(); for (const k of ANIM) out[k] = mono(xs, KV[k], x); }
// Holds: at A, B, C and D the scene holds still for a stretch of scroll before the next transition starts
const kfHolds = () => [C.holdA, C.holdKf, C.holdKf, C.holdKf].map(v => Math.max(0, +v || 0) / Math.max(1, C.scrollLen));
const holdH = () => kfHolds().reduce((a, b) => a + b, 0);
function warp(u){ const xs = kfPos(), h = kfHolds(); let off = 0;
  for (let i = 0; i < 4; i++){ const st = xs[i] + off; if (u < st) return u - off; if (u < st + h[i]) return xs[i]; off += h[i]; }
  return u - off; }
function unwarp(x){ const xs = kfPos(), h = kfHolds(); let off = 0; for (let i = 0; i < 4; i++) if (x > xs[i] + 1e-9) off += h[i]; return x + off; }
const clLen = () => C.clFadePx + C.clHoldPx;
const seqMax = () => 1 + holdH() + (Math.max(0, C.copyPx) + Math.max(0, C.fPx) + 3 * clLen()) / Math.max(1, C.scrollLen);
const seq = { cur:0, target:0 };
const sx = () => warp(seq.cur);

// Minimum stage height: below minH the stage is laid out as on a minH tall screen and scaled down as one image
const vpScale = () => (innerHeight < C.minH ? innerHeight / Math.max(1, C.minH) : 1);
const VW = () => innerWidth / vpScale(), VH = () => innerHeight / vpScale();
// Scroll distances are set at the reference height vhRef and scale with the screen height, clamped
const vk = () => Math.min(C.vhMax, Math.max(C.vhMin, innerHeight / Math.max(100, C.vhRef)));
const unitPx = () => C.scrollLen * vk();

// ---------- Logo source ----------
const logoSvg = el.logo ? el.logo.querySelector('svg') : null;
const vb = logoSvg && logoSvg.viewBox && logoSvg.viewBox.baseVal && logoSvg.viewBox.baseVal.width ? logoSvg.viewBox.baseVal : { width:1226, height:234 };
const WM_W = vb.width, WM_H = vb.height;
const WM_PATHS = logoSvg ? [...logoSvg.querySelectorAll('path')].map(p => p.getAttribute('d')) : [];

// ---------- Fits (once per screen size, settings, font load and menu state) ----------
const menu = { open:false, lastFocus:null };
let fitKey = '', fontsReady = 0, heroMsgSize = C.heroMsgSize, wmHeroW = C.heroLogoW;
// hero anchors (share of the stage height): the logo centre and the statement centre. heroCentre = 1 centres the whole hero
// group (logo, statement, CTA) on the screen; otherwise the logo centre sits at wmHeroY as set
let heroY = C.wmHeroY, heroMY = C.heroMsgY;
// copyOnSphere = 1: the E copy column is centred on the sphere's centre as framed at keyframe E (stage px from the top);
// worked out once per screen size from the keyframe E camera, so the column does not drift while the camera moves
let sphereAtE = null;
function sphereScreenY(){
  const E = KFA.E, W = VW(), H = VH(), cam = new THREE.PerspectiveCamera(baseFov(), W / Math.max(1, H), 0.1, 200), o = E.camOrbit * Math.PI / 180, d = Math.max(0.05, E.dist);
  cam.position.set(E.aimX + Math.sin(o) * d, E.camY, C.aimZ + Math.cos(o) * d); cam.up.set(0, 1, 0);
  cam.lookAt(E.aimX, E.camLook, C.aimZ); cam.rotateZ(E.camRoll * Math.PI / 180); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const r = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), u = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
  const c = new THREE.Vector3(E.aimX, E.camLook, C.aimZ).addScaledVector(r, E.sphX).addScaledVector(u, E.sphY).project(cam);
  return (1 - c.y) / 2 * H;
}
if (document.fonts){ document.fonts.ready.then(() => { fontsReady++; }); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { fontsReady++; }); }
function fitOnce(e, name, cap, avail, height){ if (!e) return;
  e.style.setProperty(name, cap); const h = height ? height() : e.offsetHeight;
  e.style.setProperty(name, Math.max(0.15, Math.min(cap, cap * avail / Math.max(1, h))).toFixed(4)); }
// hero group: statement plus text CTA below it (CTA at 40/70 of the statement size, gap 0.325 em of the CTA size)
const ctaGap = () => 0.325 * 0.5714 * parseFloat(el.statement.style.fontSize || 0);
// ctaBottom > 0: the CTA sits that many px above the bottom of the screen and leaves the hero group (mobile)
const ctaDocked = () => !!el.cta && C.ctaBottom > 0;
function heroGroupHeight(){ return el.statement.offsetHeight + (el.cta && !ctaDocked() ? ctaGap() + el.cta.offsetHeight : 0); }
function setHeroFont(px){ el.statement.style.fontSize = px + 'px'; if (el.cta) el.cta.style.fontSize = (0.5714 * px) + 'px'; }
function stepFits(){
  if (isStatic){ const nav = el.menu && el.menu.querySelector('nav'); if (nav && menu.open) fitOnce(nav, '--mf', 1, innerHeight - (C.heroHdrPx + 0.04 * innerHeight) - 32); return; }
  const key = [VW(), VH(), typeK, fontsReady, menu.open].join('|');
  if (key === fitKey) return; fitKey = key;
  const H = VH(), W = VW(), avail = H - C.heroHdrPx - 16 - 32;
  document.documentElement.style.setProperty('--ts', C.tScale);
  // E copy column: own cap (eScale); measured with the blocks at full size, then the block reduction (cbScale) applies
  el.copy.style.setProperty('--cbs', 1); fitOnce(el.copy, '--tsc', Math.min(C.tScale, C.eScale), avail); el.copy.style.setProperty('--cbs', C.cbScale);
  fitOnce(el.question, '--tsq', C.tScale, avail);
  el.claims.style.paddingTop = (C.heroHdrPx + 16) + 'px'; el.claims.style.paddingBottom = '32px';
  el.claims.style.setProperty('--cls', C.clScale * C.tScale);
  // notePx > 0: the claims note has its own size (px at full fit), off its desktop relationship to the claims (mobile)
  if (el.note) el.note.style.fontSize = C.notePx > 0 ? `calc(${C.notePx}px * var(--clf, 1))` : '';
  fitOnce(el.claims, '--clf', 1, avail, () => el.row.offsetHeight + (el.note ? el.note.offsetHeight + el.note.offsetTop - el.row.offsetTop - el.row.offsetHeight : 0));
  // hero group: logo + gap + statement + CTA, logo centre fixed at wmHeroY (or the whole group centred: heroCentre)
  { const cap = C.tScale * typeK; setHeroFont(C.heroMsgSize * cap * W / 100);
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
    heroMsgSize = C.heroMsgSize * tsH; wmHeroW = C.heroLogoW * tsH; }
  sphereAtE = C.copyOnSphere ? sphereScreenY() : null;
  // menu items
  const nav = el.menu && el.menu.querySelector('nav'); if (nav && menu.open) fitOnce(nav, '--mf', 1, (H - (C.heroHdrPx + 0.04 * H) - 32) * vpScale());
}

// Logo and hamburger positions (written by the scene each frame, or once in the static layout)
const wmSm = { off:null, m:null, t:0 };
const logoRect = { x:0, y:0, w:0, h:0 };

// ---------- Header and menu ----------
function placeHeader(){
  const k = isStatic ? 1 : vpScale(), W = isStatic ? innerWidth : VW(), H = isStatic ? innerHeight : VH(), cy = (C.wmHdrY + C.wmHdrH / 2) * H * k, side = C.wmHdrX * W * k;
  for (const b of [el.toggle, el.close]){ if (!b) continue; b.style.top = (cy - 22) + 'px'; b.style.right = (side - 10) + 'px'; }
  const docked = wmSm.m === null ? 0 : clamp01((wmSm.m - 0.6) / 0.4);
  if (el.toggle){ el.toggle.style.opacity = docked; el.toggle.style.visibility = docked > 0.01 ? 'visible' : 'hidden'; }
  if (el.logo){ const s = el.logo.style; s.left = logoRect.x + 'px'; s.top = logoRect.y + 'px'; s.width = logoRect.w + 'px'; s.height = logoRect.h + 'px'; }
  if (el.menu){ const lg = el.menu.querySelector('.ax-menu-logo'), nav = el.menu.querySelector('nav'), lh = C.wmHdrH * H * k;
    el.menu.style.setProperty('--ax-mvw', (W / 100 * k * typeK) + 'px');
    if (lg){ lg.style.left = side + 'px'; lg.style.top = (C.wmHdrY * H * k) + 'px'; lg.style.height = lh + 'px'; lg.style.width = (lh * WM_W / WM_H) + 'px'; }
    if (nav){ nav.style.left = side + 'px'; nav.style.top = ((C.heroHdrPx + 0.04 * H) * k) + 'px'; } }
}
function setMenu(open){
  if (!el.menu || menu.open === open) return;
  menu.open = open; el.toggle && el.toggle.setAttribute('aria-expanded', String(open));
  if (open){ menu.lastFocus = document.activeElement; document.documentElement.style.overflow = 'hidden'; document.body.style.overflow = 'hidden';
    el.menu.hidden = false; stepFits(); void el.menu.offsetWidth; el.menu.classList.add('is-open');
    setTimeout(() => { const a = el.menu.querySelector('a'); a && a.focus(); }, 30); }
  else { el.menu.classList.remove('is-open'); document.documentElement.style.overflow = ''; document.body.style.overflow = '';
    setTimeout(() => { if (!menu.open) el.menu.hidden = true; }, 260);
    (menu.lastFocus && menu.lastFocus.focus ? menu.lastFocus : el.toggle).focus(); }
}
if (el.toggle) el.toggle.addEventListener('click', () => setMenu(true));
if (el.close) el.close.addEventListener('click', () => setMenu(false));
if (el.menu){
  el.menu.addEventListener('click', e => { const tg = e.target; if (tg === el.menu || tg.tagName === 'NAV' || tg.tagName === 'UL') setMenu(false); });
  el.menu.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href') || '';
    if (href.charAt(0) !== '#') return;   // real page links navigate normally
    e.preventDefault(); setMenu(false); if (a.getAttribute('aria-current') === 'page') scrollTo({ top:0, behavior:'smooth' });
  }));
}
addEventListener('keydown', e => {
  if (!menu.open) return;
  if (e.key === 'Escape'){ e.preventDefault(); setMenu(false); return; }
  if (e.key === 'Tab'){ const f = [...el.menu.querySelectorAll('a')]; if (el.close) f.push(el.close);
    const i = f.indexOf(document.activeElement); e.preventDefault();
    f[e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length].focus(); }
});
if (el.logo) el.logo.addEventListener('click', e => { if ((el.logo.getAttribute('href') || '').charAt(0) === '#'){ e.preventDefault(); scrollTo({ top:0, behavior:'smooth' }); } });

// ---------- Fallbacks ----------
// Static layout for no WebGL, reduced motion, or a device too slow for the scene: the hero becomes a normal page section
// with every text visible in reading order, and the page logo shows in the header.
let isStatic = false, renderer = null, st = null;
const figText = el.fig.map(f => f ? f.textContent : '');
// mobile type: the desktop relationships, raised by one factor so the copy block body and the claims note meet their minimums
function typeFactor(w){
  if (innerWidth > 767) return 1;
  const body = 2.7778 * w / 100 * Math.min(C.tScale, C.eScale) * C.cbScale, note = 1.3889 * w / 100 * C.clScale * C.tScale;
  const mo = MOB(); return Math.max(1, (mo.minBody || 0) / body, (mo.minNote || 0) / note);
}
function staticLayout(){
  const W = innerWidth, H = innerHeight, mob = W <= 767;
  if (mob !== mobile) setProfile(mob);
  typeK = typeFactor(W);
  stage.style.setProperty('--vw', (W / 100) + 'px'); stage.style.setProperty('--tvw', (W / 100 * typeK) + 'px');
  logoRect.h = C.wmHdrH * H; logoRect.w = logoRect.h * WM_W / WM_H; logoRect.x = Math.max(16, C.wmHdrX * W); logoRect.y = C.wmHdrY * H;
  el.copy.style.setProperty('--tsc', Math.min(C.tScale, C.eScale)); el.copy.style.setProperty('--cbs', C.cbScale);
  el.claims.style.setProperty('--cls', C.clScale * C.tScale); el.claims.style.setProperty('--clf', 1);
  wmSm.m = 1; placeHeader();
}
function goStatic(reason){
  if (isStatic) return; isStatic = true;
  if (st){ st.kill(true); st = null; }
  if (renderer){ try { renderer.dispose(); } catch (e) {} }
  root.classList.add('ax-static'); document.documentElement.classList.add('ax-static-page');
  for (const e of [stage, el.statement, el.cta, el.question, el.copy, el.title, ...el.blocks, el.claims, ...el.claim, ...el.fig, ...el.line, el.note]) if (e) e.removeAttribute('style');
  el.fig.forEach((f, i) => { if (f) f.textContent = figText[i]; });
  if (el.fallback && el.fallback.children.length) el.fallback.hidden = false;   // optional still image, shown only in the static layout
  staticLayout(); addEventListener('resize', staticLayout);
  root.setAttribute('data-ax-mode', 'static');
  console.info('Astraeus hero: static layout (' + reason + ')');
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
if (reducedMQ.matches){ goStatic('reduced motion'); return; }
try { renderer = new THREE.WebGLRenderer({ canvas:el.canvas, antialias:false, powerPreference:'high-performance' }); }
catch (e){ goStatic('no WebGL'); return; }
if (reducedMQ.addEventListener) reducedMQ.addEventListener('change', e => { if (e.matches) goStatic('reduced motion'); });
renderer.debug.onShaderError = () => goStatic('shader error');
el.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); goStatic('WebGL context lost'); });
// Low-power devices: start reduced on weak hardware, then step down by measured frame rate (pixel ratio 1, then fewer
// particles, then the static layout)
const lowSpec = (navigator.deviceMemory && navigator.deviceMemory <= C.lowMemoryGB) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= C.lowCores);
let prCap = lowSpec ? 1 : 2, countK = lowSpec ? C.countStep : 1;
const perf = { step: lowSpec ? 2 : 0, warm:0, t0:0, frames:0, done:false, low:0, since:0 };
document.addEventListener('visibilitychange', () => { perf.t0 = 0; perf.warm = 0; perf.low = 0; });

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
  uniforms:{ tDiffuse:{ value:rt.texture } }, depthTest:false, depthWrite:false,
  vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader:`uniform sampler2D tDiffuse; varying vec2 vUv;
    vec3 toSRGB(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }
    void main(){ vec4 t = texture2D(tDiffuse, vUv); gl_FragColor = vec4(toSRGB(t.rgb), t.a); }`
});
outScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), outMat));
function render(){
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(outScene, outCam);
}

// ---------- Particle material ----------
const U = {
  uTime:{value:0}, uPR:{value:renderer.getPixelRatio()}, uSize:{value:1}, uMinPx:{value:2.4},
  uCore:{value:1}, uCoreK:{value:70}, uBright:{value:1}, uDepthFade:{value:0.5}, uNear:{value:4}, uFar:{value:8},
  uPulseAmt:{value:0}, uPulseSpeed:{value:1}, uCoreCol:{value:new THREE.Color(C.colCore)},
  uFocus:{value:8.6}, uFocusRange:{value:1.2}, uBokeh:{value:3}, uBlurNear:{value:1}, uBlurFar:{value:1}, uBlurDim:{value:1.25},
  uMaskX:{value:0}, uMaskY:{value:0}, uMaskR:{value:0.55}, uMaskFeather:{value:0.7}, uMaskAspect:{value:1.6}, uMaskAngle:{value:0}, uAspect:{value:1.6},
  uCur:{value:new THREE.Vector2(9, 9)}, uCurOn:{value:0}, uCurAmt:{value:0.6}, uCurR:{value:0.25}, uTanHalf:{value:Math.tan(17.5 * Math.PI / 180)}, uCurVar:{value:0.6},
  uCamRight:{value:new THREE.Vector3(1, 0, 0)}, uCamUp:{value:new THREE.Vector3(0, 1, 0)},
  uInsAmp:{value:0.35}, uInsFreq:{value:0.12}, uInsRoll:{value:1}, uInsPhase:{value:0}, uInsVar:{value:0}, uInsInd:{value:0}, uInsTurb:{value:0}, uInsTurbS:{value:0.45}, uInsCalm:{value:0.85},
  uStand:{value:0}, uPivX:{value:-8}, uPivY:{value:0}, uPillarLen:{value:16}, uGather:{value:0}, uWaist:{value:0.6}, uWaistAt:{value:0.6}, uTwist:{value:0}, uTurn:{value:0}, uDustFade:{value:0}, uHold:{value:0},
  uSph:{value:0}, uSphR:{value:2}, uSphC:{value:new THREE.Vector3()}, uSphAx:{value:new THREE.Vector3(0, 1, 0)}, uSphWind:{value:2.5}, uSphPrec:{value:0.5}, uSphShell:{value:0.04},
  uSphHalo:{value:1}, uSphSwirl:{value:1}, uSphStagger:{value:0.6}, uSphBright:{value:1}, uSphSpin:{value:0}, uChains:{value:11}, uSphTight:{value:0}, uSphRim:{value:0},
  uSphDustKeep:{value:1}, uSphDustSize:{value:1}, uSphSharp:{value:0}, uSphSize:{value:1}, uSphHaloFade:{value:0}, uSphHaloSoft:{value:0}, uSphKick:{value:0},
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
  uniform float uSph, uSphR, uSphWind, uSphPrec, uSphShell, uSphHalo, uSphSwirl, uSphStagger, uSphBright, uSphSpin, uChains, uSphTight, uSphRim;
  uniform float uSphDustKeep, uSphDustSize, uSphSharp, uSphSize, uSphHaloFade, uSphHaloSoft, uSphKick, uSphMass, uGeoNode, uGeoGap;
  uniform float uSphFill, uSphFillB, uSphFillSize, uSphLineSize, uSphLineB, uSphSlide, uSphSlideVar, uSphFloat, uSphCalm;
  uniform mat3 uGeoM[16]; uniform float uGeoK[16];
  uniform float uFLook, uFIn, uFFloat, uHk, uMaxPt, uFloatAcc, uFloatAccL, uSlideAcc;
  uniform vec3 uSphOrg, uSphC, uSphAx;
  uniform float uBlurDim, uDustFade, uHold;
  uniform float uStand, uPivX, uPivY, uPillarLen, uGather, uWaist, uWaistAt, uTwist, uTurn;
  uniform float uInsAmp, uInsFreq, uInsRoll, uInsPhase, uInsVar, uInsInd, uInsTurb, uInsTurbS, uInsCalm;
  uniform float uTime, uPR, uSize, uMinPx, uDepthFade, uNear, uFar, uPulseAmt, uPulseSpeed;
  uniform vec2 uCur; uniform float uCurOn, uCurAmt, uCurR, uTanHalf, uCurVar; uniform vec3 uCamRight, uCamUp;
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
    float kS = 0.0, kL = 0.0, sphB = 1.0, sphPx = 1.0, sphFillK = 0.0, sphSoft = 0.0, geoNode = 0.0;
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
      sphB *= haloK;
      // into the sphere (F): strands return to the pillar look; loose particles keep the E look
      kL = kS * (1.0 - uFLook * step(0.0, aSph.x) * (1.0 - sphFillK));
      sphB = mix(1.0, sphB, kL) * (1.0 + geoNode * kS); sphPx = mix(1.0, sphPx * uSphSize, kL);
    }
    vec4 cwp = modelMatrix * vec4(p, 1.0);
    // cursor: particles move aside around the pointer
    if (uCurOn > 0.001){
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
    float px = aSize * uSize * uPR * uHk * (260.0 / -mv.z) * sphPx;
    float minPx = uMinPx * uPR * 3.0 * uHk;
    vCoreScale = clamp(px / minPx, 1.0, 4.0);
    float blur = max(blurAll(-mv.z, gl_Position) * (1.0 - uSphSharp * kL), sphSoft * kL);
    vBlur = blur;
    float grow = 1.0 + blur * max(uBokeh, 1.2 * sphSoft * kL);
    gl_PointSize = min(max(px, minPx) * grow, uMaxPt);
    // pulse: each particle breathes at its own speed; a share flashes
    float s2 = 0.5 + 0.5 * sin(t * uPulseSpeed * aFreq + aPhase);
    float flash = pow(s2, 7.0);
    float g = mix(s2, 0.12 + 0.88 * flash, aFlash);
    float br = 1.0 - uPulseAmt * (1.0 - g);
    float near = smoothstep(uFar, uNear, -mv.z);
    br *= mix(1.0 - uDepthFade, 1.0, near);
    br /= pow(grow, uBlurDim);
    br *= 1.0 - uDustFade * (1.0 - clamp(onS, 0.0, 1.0));
    br *= mix(1.0, uSphBright, kL) * sphB;
    br *= mix(1.0, smoothstep(0.2, 0.9, -mv.z), uFLook);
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
// Menu logo: a copy of the page logo
if (el.menu && logoSvg){ const c = logoSvg.cloneNode(true); c.removeAttribute('class'); c.setAttribute('class', 'ax-menu-logo'); el.menu.insertBefore(c, el.menu.firstChild); }

// ---------- Particles ----------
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
  if (points){ points.geometry.dispose(); scene.remove(points); }
  points = new THREE.Points(geo, mat); points.frustumCulled = false; points.renderOrder = 1; scene.add(points);
}

// Static uniforms (do not change over the scroll)
function setStatics(){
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
}
setStatics();

// ---------- Copy blocks and geodesic organisation ----------
const cbStartPx = i => C.cb1Px + i * (C.cbFadePx + C.cbHoldPx);
let copyPos = 0;   // 0 to 1 over the copy scroll past keyframe E
const cbTarget = i => { const k = clamp01((copyPos * C.copyPx - cbStartPx(i)) / Math.max(1, C.cbFadePx)); return smoother(k); };
const cbE = [0, 0, 0], geoE = [0, 0, 0], geoV = [0, 0, 0];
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
    let k = clamp01(clamp01(geoE[gf]) * 1.5 - 0.5 * rank); k = k * k * (3 - 2 * k);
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
const claimsPx = () => (sx() - 1) * C.scrollLen - C.copyPx - C.fPx;   // scroll px past the move into the sphere
const sphTurn = { th:0 };
const sphTurnTarget = () => { const W = Math.max(1, C.clFadePx + C.clHoldPx), px0 = claimsPx(); let a = 0;
  for (let i = 0; i < 3; i++) a += sm((px0 - i * clLen()) / W); return a * C.clTurn * Math.PI / 180; };

// ---------- Hero, logo slide and dock ----------
// Logo and statement: the logo moves up like a page scroll until its centre reaches the header band's centre line, then
// shrinks into the header. The statement fades out with a blur in place.
function heroGeo(scroll){
  const H = VH(), hh = heroGroupHeight();
  const D = Math.max(1, heroMY * H - hh / 2 - C.heroHdrPx), rate = D / Math.max(1e-4, C.heroSlideTo);
  const off = scroll * rate, dockOff = Math.max(0, heroY * H - C.heroHdrPx / 2), dockAt = dockOff / rate;
  return { H, off, m: clamp01((scroll - dockAt) / Math.max(1e-4, C.heroMorph)) };
}
function placeWordmark(scroll){
  const dist = Math.max(0.2, Math.max(0.05, P.dist) - C.wmDepth);
  const hH = Math.tan(camera.fov * Math.PI / 360) * dist, hW = hH * camera.aspect;
  const asp = camera.aspect, ratio = WM_H / WM_W;
  const bw = wmHeroW, big = { left:(1 - bw) / 2, width:bw };
  const hdr = { left:C.wmHdrX, width:C.wmHdrH / ratio / asp };
  const g = heroGeo(scroll), now = performance.now(), dt = wmSm.t ? Math.min(0.1, (now - wmSm.t) / 1000) : 1; wmSm.t = now;
  const a = ease(Math.min(1, Math.max(0.01, C.wmEase)), dt);
  wmSm.off = wmSm.off === null ? g.off : wmSm.off + (g.off - wmSm.off) * a; wmSm.m = wmSm.m === null ? g.m : wmSm.m + (g.m - wmSm.m) * a;
  const lo = Math.min(wmSm.off, Math.max(0, heroY * g.H - C.heroHdrPx / 2));
  const km = clamp01(wmSm.m), e2 = km * km * (3 - 2 * km), es2 = 1 - Math.pow(1 - km, 2.5);
  const cy = (heroY * g.H - lo) / g.H;
  const L2 = big.left + (hdr.left - big.left) * e2, W2 = big.width + (hdr.width - big.width) * es2, h2 = W2 * ratio * asp;
  const w = 2 * hW * W2, hh = w * ratio, wTex = w / (1 - 2 * WM_PAD), hTex = hh / (1 - 2 * WM_PADY);
  for (const m of [wmCol, wmDepth]){ m.scale.set(wTex, hTex, 1); m.position.set(-hW + 2 * hW * L2 + w / 2, -hH + 2 * hH * (1 - cy - h2 / 2) + hh / 2, -dist); }
  // the logo link sits over the drawn wordmark (screen px), so it can be clicked and shows keyboard focus there
  const k = vpScale(), Wp = VW(), Hp = VH();
  logoRect.x = L2 * Wp * k; logoRect.w = W2 * Wp * k; logoRect.h = logoRect.w * ratio; logoRect.y = (cy * Hp) * k - logoRect.h / 2;
}

// ---------- Text per frame ----------
function stepText(scroll, fProg){
  const W = VW(), H = VH();
  // question fades out over the first half of the text change; the copy title fades in over the second half
  const a = C.msg2At - C.msg2Len / 2, hl = Math.max(1e-4, C.msg2Len / 2);
  const fo = sm((scroll - a) / hl), f = sm((scroll - a - hl) / Math.max(1e-4, C.msg2InLen));
  const v = clamp01(P.msgAmt);
  const blur = k => k > 0.001 ? `blur(${(C.msg2Blur * k).toFixed(2)}px)` : 'none';
  // hero statement and CTA: fade out with a blur; the statement's top sits 109 px (Figma, 1440 frame) below the logo
  { const g = sm((scroll - C.heroOutFrom) / Math.max(1e-4, C.heroOutTo - C.heroOutFrom));
    setHeroFont(heroMsgSize * W / 100);
    const logoBottom = heroY * H + 0.5 * wmHeroW * W * (WM_H / WM_W);
    const top = logoBottom + 109 * (W / 1440) * (heroMsgSize / C.heroMsgSize);
    for (const e of [el.statement, el.cta]){ if (!e) continue; e.style.opacity = 1 - g; e.style.visibility = g > 0.98 ? 'hidden' : 'visible'; e.style.filter = blur(g); }
    el.statement.style.top = top + 'px';
    if (el.cta) el.cta.style.top = (ctaDocked() ? H - el.cta.offsetHeight - C.ctaBottom : top + el.statement.offsetHeight + ctaGap()) + 'px'; }
  // question, centred in the area below the header band
  { const top0 = C.heroHdrPx + 16, avail = H - top0 - 32;
    el.question.style.top = (top0 + Math.max(0, (avail - el.question.offsetHeight) / 2)) + 'px';
    el.question.style.opacity = v * (1 - fo); el.question.style.filter = blur(fo); }
  // E copy column: aligned with the header logo; grows slightly and fades as the camera moves into the sphere
  { const tk = Math.min(1, fProg / Math.max(0.01, C.fTextOut)), tf = tk * tk * (3 - 2 * tk), m2 = el.copy;
    m2.style.opacity = v * (1 - tf); m2.style.filter = blur(tf);
    m2.style.transformOrigin = '50% 50%'; m2.style.transform = tf > 0 ? `scale(${(1 + (C.fTextScale - 1) * tf).toFixed(4)})` : 'none';
    m2.style.left = (mobile ? Math.max(16, C.wmHdrX * W) : C.wmHdrX * W) + 'px';
    const top0 = C.heroHdrPx + 16, avail = H - top0 - 32, h2 = m2.offsetHeight;
    const y0 = sphereAtE !== null ? Math.min(Math.max(top0, sphereAtE - h2 / 2), Math.max(top0, H - 32 - h2)) : top0 + Math.max(0, (avail - h2) / 2);
    m2.style.top = (y0 + C.copyShift * H) + 'px';
    if (el.title){ el.title.style.opacity = f; el.title.style.filter = f < 0.999 ? `blur(${(C.msg2Blur * (1 - f)).toFixed(2)}px)` : 'none'; }
    el.blocks.forEach((b, i) => { const e = clamp01(cbE[i]); b.style.opacity = e; b.style.transform = `translateY(${((1 - e) * C.cbRise).toFixed(1)}px)`;
      b.style.filter = e < 0.999 ? `blur(${(C.msg2Blur * 0.6 * (1 - e)).toFixed(2)}px)` : 'none'; }); }
  // result claims: each fades in and stays, counting up from 0; the note comes in with claim one
  { const px0 = claimsPx(), Fd = Math.max(1, C.clFadePx);
    if (el.note) el.note.style.opacity = sm(px0 / Fd);
    el.claim.forEach((cl, i) => {
      const lp = px0 - i * clLen(), kin = clamp01(lp / Fd), on = lp > 0;
      cl.style.opacity = on ? 1 : 0; if (!on) return;
      const vv = sm(kin), fig = el.fig[i], line = el.line[i];
      if (fig) fig.style.opacity = vv; if (line) line.style.opacity = vv;
      if (fig && fig.dataset.axCount){ const t = Math.round(+fig.dataset.axCount * vv) + (fig.dataset.axSuffix || ''); if (fig.textContent !== t) fig.textContent = t; }
    }); }
}

// ---------- Scroll (GSAP ScrollTrigger: pin and progress) ----------
try { history.scrollRestoration = 'manual'; } catch (e) {}
st = window.ScrollTrigger.create({
  trigger:root, start:'top top', end:() => '+=' + Math.round(seqMax() * unitPx()),
  pin:true, pinSpacing:true, invalidateOnRefresh:true,
  onUpdate:self => { seq.target = self.progress * seqMax(); }
});
const targetAt = id => { const xs = kfPos(), h = kfHolds(), i = KF.indexOf(id); return unwarp(xs[i]) + (h[i] || 0) / 2; };
if (el.cta) el.cta.addEventListener('click', () => {
  // scrolls to the middle of the hold at the target keyframe (data-ax-target)
  if (isStatic){ el.question.scrollIntoView({ behavior:'smooth' }); return; }
  const id = el.cta.getAttribute('data-ax-target') || 'C';
  scrollTo({ top: st.start + targetAt(id) * unitPx(), behavior:'smooth' });
});

// ---------- Screen ----------
let lastVP = '';
function updateVP(){
  const k = vpScale(), w = VW(), h = VH(), key = [k, w, h, innerWidth].join('|');
  if (key === lastVP) return; lastVP = key;
  const mob = innerWidth <= 767; if (mob !== mobile){ setProfile(mob); setStatics(); fitKey = ''; if (points && buildKey() !== builtKey) build(); }
  // mobile type: the desktop relationships, raised by one factor so the copy block body and the claims note meet their minimums
  typeK = typeFactor(w);
  stage.style.setProperty('--tvw', (w / 100 * typeK) + 'px');
  stage.style.width = w + 'px'; stage.style.height = h + 'px'; stage.style.transform = k < 1 ? `scale(${k})` : 'none';
  stage.style.setProperty('--vw', (w / 100) + 'px');
  renderer.setPixelRatio(Math.min(devicePixelRatio, prCap)); renderer.setSize(w, h, false);
  const pr = renderer.getPixelRatio(); rt.setSize(Math.round(w * pr), Math.round(h * pr));
  camera.aspect = w / h; camera.updateProjectionMatrix();
  U.uPR.value = pr; U.uAspect.value = w / Math.max(1, h);
  // particle size follows the screen height; blur cap at a share of the screen height
  U.uHk.value = Math.min(C.ptMax, Math.max(C.ptMin, h / Math.max(100, C.vhRef)));
  U.uMaxPt.value = Math.max(4, C.blurCap * h * pr);
}
// Wide-screen guard: past wideAspect the view stops widening; the vertical angle narrows instead
function baseFov(){ const a = VW() / Math.max(1, VH()), A = Math.max(1, C.wideAspect);
  return a <= A ? 35 : 2 * Math.atan(Math.tan(35 * Math.PI / 360) * A / a) * 180 / Math.PI; }

// ---------- Pointer ----------
const cur = { x:0, y:0, tx:0, ty:0, on:0, ton:0 };
el.canvas.addEventListener('pointermove', e => { cur.tx = e.clientX / innerWidth * 2 - 1; cur.ty = 1 - e.clientY / innerHeight * 2; if (!cur.ton){ cur.x = cur.tx; cur.y = cur.ty; } cur.ton = 1; });
el.canvas.addEventListener('pointerleave', () => { cur.ton = 0; });

// ---------- Loop ----------
const de = { p:null }, fW = { p:null }, fAim = { v:null };
let fProg = 0, t = 0, last = performance.now();
const fPush = () => { const k = Math.min(1, fProg / 0.2), ein = k * k * (3 - 2 * k); return ein * (1 - Math.pow(1 - fProg, 1.74)); };
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _cr = new THREE.Vector3(), _cu = new THREE.Vector3();
function loop(now){
  if (isStatic) return;
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (menu.open){ perf.t0 = 0; return; }   // scene paused while the menu is open
  updateVP(); stepFits();
  // scroll: light ease towards the target; D to E and the move into the sphere scrub with their own smoothing
  { const k = ease(C.scrollEase, dt); seq.cur += (seq.target - seq.cur) * k; if (Math.abs(seq.target - seq.cur) < 1e-5) seq.cur = seq.target; }
  { const x = Math.min(1, sx()); if (de.p === null) de.p = x; de.p += (x - de.p) * ease(C.fSmooth, dt); if (Math.abs(x - de.p) < 1e-5) de.p = x; }
  copyPos = clamp01((sx() - 1) * C.scrollLen / Math.max(1, C.copyPx));
  { const raw = clamp01((sx() - 1 - C.copyPx / Math.max(1, C.scrollLen)) * C.scrollLen / Math.max(1, C.fPx));
    if (fW.p === null) fW.p = raw; fW.p += (raw - fW.p) * ease(C.fSmooth, dt); if (Math.abs(raw - fW.p) < 1e-5) fW.p = raw;
    fProg = clamp01(fW.p); }
  const scroll = Math.min(1, de.p);
  seqValues(scroll, P);
  // E to F over the move into the sphere: look values ease to keyframe F; the camera keys stay E's (the move sets the camera)
  if (fProg > 0){ const e = fProg * fProg * (3 - 2 * fProg); for (const k of ANIM) if (!CAM_KEYS.has(k)) P[k] = P[k] + (KFA.F[k] - P[k]) * e; }
  stepCb(dt);
  // frame uniforms
  U.uMaskX.value = P.maskX; U.uBokeh.value = P.bokeh; U.uBlurDim.value = P.blurDim;
  U.uInsAmp.value = P.insFlowAmp;
  U.uStand.value = P.pStand; U.uGather.value = P.pGather; U.uTwist.value = P.pTwist; U.uTurn.value = P.pTurn; U.uDustFade.value = P.dustFade; U.uHold.value = P.strandHold;
  U.uSph.value = Math.pow(Math.max(0, P.sph), C.sphPace); U.uSphR.value = P.sphR; U.uSphWind.value = P.sphWind; U.uSphPrec.value = P.sphPrec; U.uSphShell.value = P.sphShell;
  U.uSphHalo.value = P.sphHalo; U.uSphSwirl.value = P.sphSwirl; U.uSphBright.value = P.sphBright; U.uSphTight.value = P.sphTight; U.uSphRim.value = P.sphRim;
  U.uSphDustKeep.value = P.sphDustKeep; U.uSphDustSize.value = P.sphDustSize; U.uSphSharp.value = P.sphSharp; U.uSphSize.value = P.sphSize;
  U.uSphHaloFade.value = P.sphHaloFade; U.uSphHaloSoft.value = P.sphHaloSoft; U.uSphFill.value = P.sphFill; U.uSphFillB.value = P.sphFillB;
  U.uSphFillSize.value = P.sphFillSize; U.uSphLineSize.value = P.sphLineSize; U.uSphLineB.value = P.sphLineB;
  U.uSphSlide.value = P.sphSlide; U.uSphSlideVar.value = P.sphSlideVar; U.uSphFloat.value = P.sphFloat; U.uSphCalm.value = P.sphCalm;
  { const s = P.pStand * Math.PI / 180; U.uSphAx.value.set(Math.cos(s), Math.sin(s), 0); }
  // camera: orbits the aim point at the keyframe distance and height, looks at it, rolls slightly
  camera.fov = baseFov();
  const cdm = Math.max(0.05, P.dist);
  { const o = P.camOrbit * Math.PI / 180;
    camera.up.set(0, 1, 0); camera.position.set(P.aimX + Math.sin(o) * cdm, P.camY, C.aimZ + Math.cos(o) * cdm);
    camera.lookAt(P.aimX, P.camLook, C.aimZ); camera.rotateZ(P.camRoll * Math.PI / 180); camera.updateMatrixWorld();
    _cr.setFromMatrixColumn(camera.matrixWorld, 0); _cu.setFromMatrixColumn(camera.matrixWorld, 1);
    U.uSphC.value.set(P.aimX, P.camLook, C.aimZ).addScaledVector(_cr, P.sphX).addScaledVector(_cu, P.sphY);
    // into the sphere (F): one spiral arc around the sphere centre and a push inside the shell; the aim leads and lags; lean into the turn
    if (fProg > 0){
      const Cc = U.uSphC.value, off = _v1.copy(camera.position).sub(Cc), r0 = off.length(), hz = Math.hypot(off.x, off.z);
      const p = fPush(), r1 = Math.max(0.05, C.fInside * P.sphR);
      const a = Math.atan2(off.x, off.z) - C.fOrbit * Math.PI / 180 * (1 - Math.pow(1 - p, 1.5));
      const r = r0 * Math.pow(r1 / Math.max(r1, r0), p);
      const dir = _v2.set(Math.sin(a) * hz, off.y, Math.cos(a) * hz).normalize();
      camera.position.copy(Cc).addScaledVector(dir, r);
      const aimT = new THREE.Vector3(P.aimX, P.camLook, C.aimZ).lerp(Cc, sm(fProg + C.fLead * Math.min(1, fProg / Math.max(0.01, C.fLead))));
      if (!fAim.v) fAim.v = aimT.clone(); else fAim.v.lerp(aimT, ease(C.fLag, dt));
      camera.up.set(0, 1, 0); camera.lookAt(fAim.v);
      const bank = C.fBank * Math.sin(Math.PI * Math.min(1, fProg / 0.85));
      camera.rotateZ((P.camRoll * (1 - sm(fProg)) + bank) * Math.PI / 180);
    } else fAim.v = null;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
  // focus: on the camera distance, pulled to the sphere centre by sphFocus
  { const dC = camera.position.distanceTo(U.uSphC.value), fc = fProg > 0 ? dC : cdm;
    U.uFocus.value = fc + C.focus + P.sphFocus * (dC - fc); U.uNear.value = fc - 1.6; U.uFar.value = fc + 1.6;
    const e = fProg > 0 ? fProg * fProg * (3 - 2 * fProg) : 0; U.uFLook.value = e; U.uFIn.value = e; U.uFFloat.value = C.fDustFloat * e; }
  placeWordmark(scroll); stepText(scroll, fProg); placeHeader();
  // sphere turn through the result claims (scrub, same smoothing as the move into the sphere)
  sphTurn.th += (sphTurnTarget() - sphTurn.th) * ease(C.fSmooth, dt); U.uSphKick.value = sphTurn.th;
  {
    U.uFloatAcc.value += dt * C.sphFloatSpeed; U.uFloatAccL.value += dt * C.sphFloatSpeed * (1 + (C.fDustSpeed - 1) * U.uFIn.value);
    U.uSlideAcc.value += dt * P.sphSlideSpeed; U.uSphSpin.value += dt * P.sphTurn; U.uInsPhase.value += dt * C.insFlowSpeed; t += dt;
  }
  U.uTime.value = t;
  // cursor
  { const k = Math.min(1, C.curEase * Math.min(3, dt * 60)); cur.x += (cur.tx - cur.x) * k; cur.y += (cur.ty - cur.y) * k; cur.on += (cur.ton - cur.on) * k;
    U.uCur.value.set(cur.x, cur.y); U.uCurOn.value = cur.on; U.uCurR.value = P.curR;
    U.uTanHalf.value = Math.tan(camera.fov * Math.PI / 360);
    U.uCamRight.value.setFromMatrixColumn(camera.matrixWorld, 0); U.uCamUp.value.setFromMatrixColumn(camera.matrixWorld, 1); }
  render();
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
  const limit = perf.step >= 2 ? (C.staticFps ?? 15) : C.minFps;
  if (fps >= limit){ perf.done = true; return; }
  perf.low++; if (perf.low < Math.max(1, C.lowSamples ?? 2)) return;
  perf.low = 0; perf.step++;
  if (perf.step === 1 && Math.min(devicePixelRatio, 2) > 1){ prCap = 1; lastVP = ''; }
  else if (perf.step <= 2){ perf.step = 2; countK = C.countStep; build(); }
  else goStatic('low frame rate (' + Math.round(fps) + ' fps)');
}

updateVP(); build(); requestAnimationFrame(loop);
window.ScrollTrigger.refresh();

// ---------- Sandbox 02 tuning interface (only with ?ax-dev) ----------
if (DEV){
  const scrollKey = () => [seqMax(), unitPx()].join('|');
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
    goTo(id){
      let u;
      if (id === 'F') u = 1 + holdH() + (C.copyPx + C.fPx) / Math.max(1, C.scrollLen);
      else if (id === 'end') u = seqMax();
      else u = targetAt(id);
      scrollTo({ top: st.start + u * unitPx(), behavior:'smooth' });
    },
    where(){ return { scroll: Math.min(1, sx()), seq: seq.cur, max: seqMax(), fProg, copyPos }; }
  };
  try { window.parent.axSandbox && window.parent.axSandbox.ready && window.parent.axSandbox.ready(window.axHero); } catch (e) {}
}
}
