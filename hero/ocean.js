// (26 Nov) Contact Us (O): the section after Insights. Krispin: the hero wave in a new form, an ocean surface made of particles that
// waves as a real ocean would. Locked still (26 Nov): far swells under the copy, the CTA may sit over them; the near side thins out
// in a long fade, so the page ends on plain navy for the footer; mostly sharp particles, bokeh only on some crest particles.
// The particles use the hero's look (keyframe A camera, size, depth of field, pulse, core), ported from astraeus-hero.js.
// The engine passes progress through window.__axOHook.step({ p }): 0 at the end of Insights, 1 at the end of this section.
// N to O (26 Nov, Krispin): as M to N, it follows the scroll. The Insights copy and cards leave first; the layer then takes over the
// wall's particles where they sit on screen and they fall down and forward into the sea; extra particles are born on the wall and
// brighten on the way (the sea needs more than the wall has); the Contact copy comes in last.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { makeFlow, FLOW_GLSL } from './axflow.js?v=1204f01';
const CFG = await (async () => { try { const h = parent !== window && parent.axSandbox && parent.axSandbox.config; if (h) return h; } catch (e) {}
  try { const r = await fetch('config.json', { cache: 'no-store' }); return r.ok ? await r.json() : {}; } catch (e) { return {}; } })();
const O = Object.assign({ oN: 260000, oY: -2.35, oFar: -40, oNear: 4, oFadeLen: 24, oFadePow: 2, oSpeed: 0.35, oSwell: 1, oBlur: 0.12, oBokehShare: 0.05, oCrestBokeh: 0.35, oIn: 0.3, oTitleTop: 0.15, oPace: 0.5, oLift: 1.0, oNOut0: 0.08, oNOut: 0.25, oMorph0: 0, oMorph1: 0.75, oStag: 0.6, oArc: 0.4, oFromD: 40, oFromDV: 15, oWB: 1, oCopy0: 0.53, oCopy1: 0.79, pFadeOut: 0.5, oFlowPhase: -7, oLagSpeed: 0.07, oDir: [1, -1, 1, -1] }, CFG.contact || {});
// hero values (keyframe A): particle look and depth of field
const G = k => { for (const g of ['particle', 'depthOfField', 'screen', 'colours', 'scroll']) if (CFG[g] && k in CFG[g]) return CFG[g][k]; };
const A = (CFG.keyframes && CFG.keyframes.A) || {}, IW = CFG.insightsWave || {};
const H = { size: G('size') ?? 3.36, minPx: G('minPx') ?? 3.4, core: G('core') ?? 1.35, coreSize: G('coreSize') ?? 1.16, bright: G('bright') ?? 1.3, depthFade: G('depthFade') ?? 0.68,
  sizeVar: G('sizeVar') ?? 1.82, pulseAmt: G('pulseAmt') ?? 0.73, pulseSpeed: G('pulseSpeed') ?? 1, flashShare: G('flashShare') ?? 0.35, seed: G('seed') ?? 11,
  focus: G('focus') ?? 0.35, focusRange: G('focusRange') ?? 4.35, blurNear: G('blurNear') ?? 0.83, blurFar: G('blurFar') ?? 0.87, maskY: G('maskY') ?? 0, maskR: G('maskR') ?? 0.55,
  maskFeather: G('maskFeather') ?? 0.7, maskAspect: G('maskAspect') ?? 2.52, maskAngle: G('maskAngle') ?? -13, aGlow: G('aGlow') ?? 0.83, aNearCap: G('aNearCap') ?? 0.036,
  blurCap: G('blurCap') ?? 0.08, ptMin: G('ptMin') ?? 0.4, ptMax: G('ptMax') ?? 1.6, vhRef: G('vhRef') ?? 900, colBg: G('colBg') ?? '#001334', colCore: G('colCore') ?? '#EAB358',
  insFlowAmp: A.insFlowAmp ?? 0.63, insFlowFreq: IW.insFlowFreq ?? 0.53, insFlowRoll: IW.insFlowRoll ?? 1.23, insVar: IW.insVar ?? 0.23, insInd: IW.insInd ?? 0.03, insTurb: IW.insTurb ?? 0.17, insTurbS: IW.insTurbS ?? 1,
  bokeh: A.bokeh ?? 0.48, blurDim: A.blurDim ?? 1, maskX: A.maskX ?? 0, dist: A.dist ?? 12, camY: A.camY ?? 1.6, camLook: A.camLook ?? -0.2 };

const css = `
.ax-o{position:fixed;inset:0;z-index:10;pointer-events:none;visibility:hidden;opacity:0;color:var(--ax-white)}
.ax-o-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.ax-o-h{position:absolute;left:0;right:0;text-align:center}
.ax-o-h h2{margin:0 auto;max-width:var(--hw,16em);font:700 var(--fh,52px)/var(--hl,1.08) var(--ax-display);letter-spacing:0;text-shadow:var(--hsh,none)}
.ax-o-h p{margin:var(--pg,.7em) auto 0;max-width:var(--pw,44em);font:400 var(--fs,22px)/var(--pl,1.4) var(--ax-body);text-shadow:var(--psh,none)}
.ax-o-h .ax-btn{margin-top:var(--bt,32px);color:var(--ax-white);text-decoration:none;pointer-events:auto}
.ax-o-h .ax-btn{color:#000000}
@media (max-width:767px){.ax-o-br{display:none}}   /* (9 Dec, Krispin) desktop: the title breaks after "With"; mobile wraps as it fits */`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const el = document.createElement('section'); el.className = 'ax-o'; el.setAttribute('data-ax', 'o'); el.setAttribute('aria-label', 'Contact us');
el.innerHTML = '<canvas class="ax-o-cv" aria-hidden="true"></canvas><div class="ax-o-h"><h2>What Could Your Firm Do With<br class="ax-o-br"> More Capacity?</h2>' +
  '<p>Bring us a workflow your team wants to improve. We’ll show how Astraeus connects the data, supports the work, and fits your operating model.</p>' +
  '<a class="ax-btn" href="contact.html" data-ax="o-contact"><span class="ax-btn-l">See us in action</span></a></div>';
document.body.appendChild(el);
// (10 Dec, Krispin) the button opens the Contact page (was a # placeholder until the page existed)
/* (4 Dec, Krispin 13:30) contact.oSea 1: O shows the M and N sea (msea.js), its camera carried on to O's eye line; this file keeps the
   copy, the button, the logo and the footer move, and no longer draws its own ocean. oSea 0 brings the ocean back */
/* (5 Dec, Krispin 17:29) contact.oSea 2, the O ending: the M and N sea carries on into O while its camera comes down (msea.js, seaOCam1);
   from oMorph0 its particles break up and fly from where they are on screen into this ocean (the old O wave and its camera), done by oMorph1.
   Scrolling back reverses it; below oMorph0 the sea shows again */
const HYB = ((CFG.contact || {}).oSea ?? 1) === 2 && ((CFG.trustSecurity || {}).mSea ?? 1) !== 0;
const SEA = (((CFG.contact || {}).oSea ?? 1) === 1 || HYB) && ((CFG.trustSecurity || {}).mSea ?? 1) !== 0;
const cv = el.querySelector('canvas'), head = el.querySelector('.ax-o-h'), ctaEl = el.querySelector('.ax-btn');
if (SEA && !HYB) cv.style.display = 'none';
const logo = document.querySelector('.ax-logo svg');

// ---- renderer: as the hero, the scene renders into a linear half-float target, then one pass writes it to the screen in sRGB
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const FL = makeFlow(THREE, renderer, CFG);   // (4 Dec, Krispin 11:57) the hero's cursor trail
const scene = new THREE.Scene(); scene.background = new THREE.Color(H.colBg);
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
const outScene = new THREE.Scene(), outCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
outScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: rt.texture }, uCap: { value: (G('goldCap') ?? 1) ? 1 : 0 } }, depthTest: false, depthWrite: false,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uCap; varying vec2 vUv;
    vec3 toSRGB(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }
    // (4 Dec, Krispin 11:22) gold standard E: where overlapping particles add past full brightness the light is scaled back as a
    // whole (hue kept), so dense areas stay gold instead of clipping to yellow and white. Below full brightness nothing changes
    void main(){ vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb; float m = max(c.r, max(c.g, c.b)); if (uCap > 0.5 && m > 1.0) c /= m; gl_FragColor = vec4(toSRGB(c), t.a); }` })));

// ---- particles: places on the sea plane (x, z), denser far away; the near side thins out over oFadeLen (the end of the ocean)
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry(H.seed * 6151 + 29);
const N = Math.round(O.oN), xz = new Float32Array(N * 2), size = new Float32Array(N), ph = new Float32Array(N * 4);
for (let i = 0; i < N; i++){
  let z = 0; for (let t = 0; t < 40; t++){ z = O.oFar + Math.pow(rnd(), 0.7) * (O.oNear - O.oFar); const k = Math.min(1, Math.max(0, (O.oNear - z) / O.oFadeLen)); if (rnd() < Math.pow(k * k * (3 - 2 * k), O.oFadePow)) break; }
  const w = 4 + Math.abs(z - 12) * 0.62; xz[i * 2] = (rnd() * 2 - 1) * w; xz[i * 2 + 1] = z;
  const tr = rnd(), tier = tr < 0.72 ? 1 : tr < 0.94 ? 1.9 : 3.2; size[i] = Math.pow(tier, H.sizeVar) * (0.8 + rnd() * 0.4) * 0.11;
  ph[i * 4] = rnd() * 6.283; ph[i * 4 + 1] = 0.35 + rnd() * 1.1; ph[i * 4 + 2] = rnd() < H.flashShare ? 1 : 0; ph[i * 4 + 3] = rnd();
}
const bk = new Float32Array(N * 2); for (let i = 0; i < N; i++){ bk[i * 2] = rnd(); bk[i * 2 + 1] = rnd(); }
const from = new Float32Array(N * 3), fromB = new Float32Array(N * 2);   // start place (world) and [start brightness, delay]; set from the wall on entry
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));   // placed in the shader
geo.setAttribute('aXZ', new THREE.BufferAttribute(xz, 2)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
geo.setAttribute('aPh', new THREE.BufferAttribute(ph, 4)); geo.setAttribute('aBk', new THREE.BufferAttribute(bk, 2));
geo.setAttribute('aFrom', new THREE.BufferAttribute(from, 3)); geo.setAttribute('aFB', new THREE.BufferAttribute(fromB, 2));
// swells: [direction x, direction z, wavelength, height]; a long swell, a cross swell and two chops (the locked still)
const W = [[0.18, 1, 9.5, 0.42], [-0.55, 1, 5.8, 0.24], [0.9, 0.6, 3.1, 0.09], [-0.2, 1, 1.6, 0.035]], WPH = [0.6, 0.9, 1.4, 2.1];
const U = { uT: { value: 0 }, uMT: { value: 0 }, uX: { value: 1 }, uStag: { value: O.oStag }, uArc: { value: O.oArc }, uWB: { value: O.oWB }, uEO: { value: HYB ? 1 : 0 }, uY: { value: O.oY }, uSpd: { value: O.oSpeed }, uSwell: { value: O.oSwell }, uB0: { value: O.oBlur }, uBS: { value: O.oBokehShare }, uBC: { value: O.oCrestBokeh },
  uW: { value: W.map(([a, b, L, h]) => { const n = Math.hypot(a, b); return new THREE.Vector4(a / n, b / n, L, h); }) }, uWP: { value: new THREE.Vector4(...WPH) }, uWD: { value: new THREE.Vector4(...O.oDir) },
  uIA: { value: H.insFlowAmp }, uIF: { value: H.insFlowFreq }, uIR: { value: H.insFlowRoll }, uIV: { value: H.insVar }, uII: { value: H.insInd }, uIP0: { value: O.oFlowPhase }, uIL: { value: O.oLagSpeed }, uTb: { value: H.insTurb }, uTbS: { value: H.insTurbS },
  uPR: { value: 1 }, uHk: { value: 1 }, uSize: { value: H.size }, uMinPx: { value: H.minPx }, uMaxPt: { value: 1e4 }, uNearPx: { value: 1e5 },
  uFocus: { value: H.dist + H.focus }, uFocusRange: { value: H.focusRange }, uBokeh: { value: H.bokeh }, uBlurNear: { value: H.blurNear }, uBlurFar: { value: H.blurFar },
  uMaskX: { value: H.maskX }, uMaskY: { value: H.maskY }, uMaskR: { value: H.maskR }, uMaskFeather: { value: H.maskFeather }, uMaskAspect: { value: H.maskAspect }, uMaskAngle: { value: H.maskAngle * Math.PI / 180 }, uAspect: { value: 1 },
  uNear: { value: H.dist - 1.6 }, uFar: { value: H.dist + 1.6 }, uDepthFade: { value: H.depthFade }, uBlurDim: { value: H.blurDim }, uAGlow: { value: H.aGlow },
  uPulseAmt: { value: H.pulseAmt }, uPulseSpeed: { value: H.pulseSpeed }, uCoreCol: { value: new THREE.Color(H.colCore) }, uCore: { value: H.core }, uCoreK: { value: 70 / (H.coreSize * H.coreSize) }, uBright: { value: H.bright * (O.oLight ?? 1.6) }   /* (4 Dec, Krispin 12:04) lighter, towards K and L */ };
Object.assign(U, FL.uniforms);
const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec2 aXZ; attribute float aSize; attribute vec4 aPh; attribute vec2 aBk; attribute vec3 aFrom; attribute vec2 aFB;
    uniform float uX, uStag, uArc, uWB, uEO;
    uniform float uT, uMT, uY, uSpd, uSwell, uB0, uBS, uBC; uniform vec4 uW[4]; uniform vec4 uWP, uWD;
    uniform float uIA, uIF, uIR, uIV, uII, uIP0, uIL, uTb, uTbS;
    uniform float uPR, uHk, uSize, uMinPx, uMaxPt, uNearPx, uNear, uFar, uDepthFade, uBlurDim, uAGlow, uPulseAmt, uPulseSpeed;
    uniform float uFocus, uFocusRange, uBokeh, uBlurNear, uBlurFar, uMaskX, uMaskY, uMaskR, uMaskFeather, uMaskAspect, uMaskAngle, uAspect;
    varying float vB; varying float vCoreScale; varying float vBlur;
    float depthBlur(float dist){ return clamp((abs(dist - uFocus) - uFocusRange * 0.5) / (uFocusRange * 1.5 + 0.5), 0.0, 1.0) * (dist < uFocus ? uBlurNear : uBlurFar); }
    float screenBlur(vec4 clip){ vec2 d = clip.xy / clip.w - vec2(uMaskX, uMaskY); d.x *= uAspect; float c = cos(uMaskAngle), s = sin(uMaskAngle);
      d = vec2(c * d.x + s * d.y, -s * d.x + c * d.y); return smoothstep(uMaskR, uMaskR + uMaskFeather, length(vec2(d.x / uMaskAspect, d.y))); }
    ${FLOW_GLSL}
    void main(){
      // the sea (26 Nov, v2; Krispin: natural, organic; no rolling): swells move the surface up and down only. They cross each other
      // (uWD: each runs forward or back along its own direction) at deep-water speeds slowed by uSpd
      float y = 0.0;
      for (int i = 0; i < 4; i++){ vec4 w = uW[i]; float k = 6.2832 / w.z, a = w.w * uSwell, om = sqrt(9.8 * k) * uSpd;
        y += a * sin(k * dot(w.xy, aXZ) - uWD[i] * om * uMT + uWP[i]); }
      // the hero wave's own shape on top (the locked still was built with it): its broad flow along x, held at one phase (uIP0) and
      // only breathing through the hero's organic lags (regions and particles run a little ahead or behind, uIL); and the hero's
      // turbulence, so every particle drifts on its own
      float x = aXZ.x, sd = aPh.w, lt = uMT * uIL;
      float ip = uIP0 + uIV * 1.4 * sin(x * 0.23 + lt * 0.31 + 1.3) + uII * 0.9 * sin(sd * 6.2832 + lt * (0.4 + 0.3 * sd));
      vec3 p = vec3(x, uY + y, aXZ.y);
      p.y += uIA * (sin(x * uIF - ip) - sin(x * uIF));
      p.z += uIA * uIR * (cos(x * uIF - ip) - cos(x * uIF));
      float tw = uMT * uTbS;
      p += uTb * vec3(0.5 * sin(tw * 0.9 + sd * 41.0 + x * 0.3), 0.35 * sin(tw * 1.1 + sd * 73.0 + p.z * 0.4), 0.6 * sin(tw * 0.7 + sd * 19.0));
      // N to O: from its place on the wall each particle falls down and forward into its place on the sea (a curve that starts
      // downward and flattens onto the water), each from its own moment (aFB.y: the lower wall first)
      float kx = clamp(uX * (1.0 + uStag) - aFB.y * uStag, 0.0, 1.0); kx = uEO > 0.5 ? kx * (2.0 - kx) : kx * kx * (3.0 - 2.0 * kx);   // (5 Dec, Krispin 18:13: no pause at the hand-over) the ending starts at full speed and settles
      if (kx < 1.0){ vec3 c1 = vec3(mix(aFrom.x, p.x, 0.3), p.y + uArc, mix(aFrom.z, p.z, 0.35)); float u = 1.0 - kx; p = u * u * aFrom + 2.0 * u * kx * c1 + kx * kx * p; }
      vec4 mv = axFlow(viewMatrix * vec4(p, 1.0), projectionMatrix, sd);
      gl_Position = projectionMatrix * mv;
      float px = aSize * uSize * uPR * uHk * (260.0 / -mv.z), minPx = uMinPx * uPR * 3.0 * uHk;
      vCoreScale = clamp(px / minPx, 1.0, 4.0);
      // bokeh only on some particles: a few anywhere (uBS), more on the high crests (uBC); it comes and goes as the crests travel
      float cr = clamp((y / uSwell - 0.25) / 0.35, 0.0, 1.0), share = uBS + uBC * cr * cr;
      float kb = mix(uB0, 0.6 + 0.4 * aBk.y, smoothstep(aBk.x - 0.06, aBk.x + 0.06, share));
      float blur = max(depthBlur(-mv.z), screenBlur(gl_Position)) * kb;
      vBlur = blur;
      float grow = 1.0 + blur * uBokeh;
      gl_PointSize = min(min(max(px, minPx) * grow, uMaxPt), uNearPx);
      float s2 = 0.5 + 0.5 * sin(uT * uPulseSpeed * aPh.y + aPh.x), g = mix(s2, 0.12 + 0.88 * pow(s2, 7.0), aPh.z);
      float br = 1.0 - uPulseAmt * (1.0 - g);
      br *= mix(1.0 - uDepthFade, 1.0, smoothstep(uFar, uNear, -mv.z));
      br /= pow(grow, uBlurDim);
      br *= 1.0 / (1.0 + uAGlow * blur * blur * 3.0);
      vB = br * mix(aFB.x * uWB, 1.0, smoothstep(0.0, 0.7, kx));   // the wall's faint level at the start; extra particles start unseen
    }`,
  fragmentShader: `
    uniform vec3 uCoreCol; uniform float uCore, uCoreK, uBright;
    varying float vB; varying float vCoreScale; varying float vBlur;
    void main(){
      vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0; if (r > 1.0) discard;
      float core = exp(-r * r * uCoreK * vCoreScale * mix(1.0, 0.04, vBlur));
      gl_FragColor = vec4(uCoreCol * core * uCore * (1.0 - 0.6 * vBlur) * vB * uBright, 1.0);
    }` });
const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);

// ---- layout: the hero's keyframe A camera; copy sized for a 1440 × 900 frame and scaled with the screen
let vpKey = '';
function layout(){
  const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, (window.__axPhone || (('ontouchstart' in window) && matchMedia('(pointer: coarse)').matches && Math.min(screen.width || innerWidth, screen.height || innerHeight) <= 820)) ? 1.5 : 2), key = [w, h, pr].join('|'); if (key === vpKey) return; vpKey = key;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); rt.setSize(Math.round(w * pr), Math.round(h * pr));
  camera.aspect = w / h; camera.position.set(0, H.camY, H.dist); camera.lookAt(0, H.camLook + O.oLift, 0);   // (26 Nov) Krispin: the whole surface a little lower, clear of the CTA: the view tilts up (oLift), so everything moves down on screen by the same amount camera.updateProjectionMatrix();
  U.uPR.value = pr; U.uAspect.value = w / h; U.uHk.value = Math.min(H.ptMax, Math.max(H.ptMin, h / Math.max(100, H.vhRef)));
  U.uMaxPt.value = Math.max(4, H.blurCap * h * pr); U.uNearPx.value = H.aNearCap > 0 ? H.aNearCap * h * pr : 1e5;
  const k = Math.min(w / 1440, h / 900);
  head.style.top = (h * O.oTitleTop) + 'px'; head.style.setProperty('--fh', Math.max(30, 52 * k) + 'px'); head.style.setProperty('--fs', Math.max(15, 22 * k) + 'px'); head.style.setProperty('--bt', Math.max(20, 32 * k) + 'px');
  /* (3 Dec, final copy, Sara's Figma 1440 x 900) desktop: title Space Grotesk Bold 55 (line 70) in a 1226 box, top 274, black 25% blur 4
     shadow; 20 to the body (Public Sans 25, line 29) in a 947 box, 50% shadow; 50 to the button */
  if (w >= 768){ head.style.top = (274 * k) + 'px'; head.style.padding = '';
    for (const [k9, v9] of [['--fh', 55 * k + 'px'], ['--hl', '1.273'], ['--hw', 1226 * k + 'px'], ['--fs', 25 * k + 'px'], ['--pl', '1.16'], ['--pw', 947 * k + 'px'], ['--pg', 20 * k + 'px'], ['--bt', 50 * k + 'px'], ['--hsh', '0 0 4px rgba(0,0,0,.25)'], ['--psh', '0 0 4px rgba(0,0,0,.5)']]) head.style.setProperty(k9, v9); }
  else { for (const k9 of ['--hl', '--hw', '--pl', '--pw', '--hsh', '--psh']) head.style.removeProperty(k9);
    /* (9 Dec, Krispin: Sara's desktop 20 / 50 at 0.55) mobile: body 14 like the other sections, 11 title to body, 27.5 body to button */
    head.style.setProperty('--fs', '14px'); head.style.setProperty('--pg', '11px'); head.style.setProperty('--bt', '27.5px');
    /* (9 Dec, Krispin) mobile: 16 px side padding like the other sections; the block centred on the screen */
    head.style.padding = '0 16px'; head.style.top = Math.max(0, (h - head.offsetHeight) / 2).toFixed(1) + 'px'; }
}
addEventListener('resize', layout); layout();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { vpKey = ''; layout(); });   // re-centre once the fonts have set the block's height

// ---- N to O: take the wall over. Sea and wall particles are matched by screen column and, within a column, top to bottom, so each
// falls about straight down; a wall particle used more than once seeds an extra particle (start brightness 0, a small scatter)
const _v = new THREE.Vector3(), _d = new THREE.Vector3();
/* (5 Dec, Krispin 19:02 video "O jump": the screen froze for about 0.19 s at the hand-over; measured here 276 ms: sea read 109, ocean side 122,
   pairing 45) the take as a generator: the ocean side once per viewport (cached), the sea read and the pairing a few milliseconds per frame,
   started oPrep before oMorph0. takeWall() runs it at once (the old wall mode, or a fast jump) */
let ocC = null;
function* wallGen(){
  layout(); camera.updateMatrixWorld(true);
  const NB = HYB ? 360 : 48, bin = x => Math.min(NB - 1, Math.max(0, Math.floor((x + 1.05) / 2.1 * NB))), r2 = mulberry(77);
  const key = innerWidth + 'x' + innerHeight + ':' + NB;
  if (!ocC || ocC.key !== key){ const sy = new Float32Array(N), sd = new Float32Array(N), sb = [...Array(NB)].map(() => []);
    for (let i = 0; i < N; i++){ _v.set(xz[i * 2], O.oY, xz[i * 2 + 1]); sd[i] = _v.distanceTo(camera.position); _v.project(camera); sy[i] = _v.y; sb[bin(_v.x)].push(i); if ((i & 16383) === 16383) yield 0; }
    for (let b = 0; b < NB; b++){ sb[b].sort((a, c) => sy[c] - sy[a]); if ((b & 31) === 31) yield 0; }
    ocC = { key, sd, sb }; }
  const { sd, sb } = ocC;
  let W = new Float32Array(0);
  if (window.__axWallSnapGen){ const g = window.__axWallSnapGen(HYB ? N * 2 : 0); let r; while (!(r = g.next()).done) yield 0; W = r.value || W; }
  else if (window.__axWallSnap) W = window.__axWallSnap(HYB ? N * 2 : 0) || W;
  const nw = W.length / 3, wb = [...Array(NB)].map(() => []), used = new Uint8Array(nw);
  for (let j = 0; j < nw; j++) wb[bin(W[j * 3])].push(j);
  yield 0;
  for (let b = 0; b < NB; b++){ wb[b].sort((a, c) => W[c * 3 + 1] - W[a * 3 + 1]); if ((b & 63) === 63) yield 0; }
  for (let b = 0; b < NB; b++){ const S = sb[b]; if (!S.length) continue;
    let L = wb[b]; for (let o = 1; !L.length && o < NB; o++) L = (wb[b - o] && wb[b - o].length ? wb[b - o] : wb[b + o]) || [];
    S.forEach((i, r) => { let x, y, br;
      if (L.length){ const j = L[Math.floor(r * L.length / S.length)]; x = W[j * 3]; y = W[j * 3 + 1]; br = used[j] ? 0 : W[j * 3 + 2]; if (used[j]){ x += (r2() - 0.5) * 0.012; y += (r2() - 0.5) * 0.012; } used[j] = 1; }
      else { x = (b + r2()) / NB * 2.1 - 1.05; y = r2() * 2 - 1; br = 0; }
      _v.set(x, y, 0.5).unproject(camera); _d.copy(_v).sub(camera.position).normalize();
      const d = HYB ? sd[i] * (0.9 + 0.2 * r2()) : Math.max(O.oFromD + r2() * O.oFromDV, sd[i] + 3); _v.copy(camera.position).addScaledVector(_d, d);   // (5 Dec) the ending: from the sea point on screen, at about the ocean particle's own depth
      from[i * 3] = _v.x; from[i * 3 + 1] = _v.y; from[i * 3 + 2] = _v.z;
      fromB[i * 2] = br; fromB[i * 2 + 1] = 0.6 * (y + 1) / 2 + 0.4 * r2(); });
    if ((b & 15) === 15) yield 0; }
  geo.attributes.aFrom.needsUpdate = true; geo.attributes.aFB.needsUpdate = true;
}
function takeWall(){ const g = wallGen(); while (!g.next().done); }
let wg = null, wReady = false;   // the take in progress (the ending); one has finished
function wallStep(ms){ if (!wg) wg = wallGen(); const t = performance.now(); while (performance.now() - t < ms){ if (wg.next().done){ wg = null; return true; } } return false; }

// ---- progress and drawing: draws only while the layer shows
let p = 0, raf = 0, t0 = performance.now(), taken = false;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function placeLayer(){ const m = document.querySelector('.ax-m'); if (m && (m.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) m.after(el); }   // above the wall layer (same z-index), below Insights
// (26 Nov) O to P (Krispin): a simple scroll. The footer rises from below and this layer moves up with it by the same distance, so
// the sea scrolls up and its top part stays in view above the footer; the copy and CTA fade out over the first pFadeOut of it
const foot = document.querySelector('[data-ax="footer"]');
function footMove(){ const d = foot ? Math.max(0, innerHeight - foot.getBoundingClientRect().top) : 0, fh = foot ? Math.max(1, foot.offsetHeight) : 1, tr = d > 0.5 ? `translate3d(0,${(-d).toFixed(1)}px,0)` : '';
  el.style.transform = tr; if (SEA){ const sw = document.querySelector('.ax-msea'); if (sw) sw.style.transform = tr; } window.__axFootQ = d / fh; return d / fh; }
addEventListener('scroll', () => { if (p > 0.0005) footMove(); }, { passive: true });
function frame(now){
  raf = 0; const on = p > 0.0005;
  if (window.__axNHook && window.__axNHook.fade) window.__axNHook.fade(1 - sm(O.oNOut0, Math.max(O.oNOut0 + 0.01, O.oNOut), p));   // (26 Nov) the wall starts falling first; the Insights copy leaves while it falls
  if (!on){ window.__axSeaFade = 0; el.style.mixBlendMode = ''; if (window.__axMHook && window.__axMHook.cover) window.__axMHook.cover(false); taken = false; el.style.transform = ''; if (SEA){ const sw = document.querySelector('.ax-msea'); if (sw) sw.style.transform = ''; } el.style.visibility = 'hidden'; el.style.opacity = 0; if (logo) logo.style.opacity = ''; if (window.__axWmHide) window.__axWmHide(false); return; }   // (2 Dec, QA 39) the wall layer back first   /* (15 Dec, Octo, AS-221) the drawn wordmark back as the SVG hides */
  if (HYB){ const m = p >= O.oMorph0;   // the ending: the sea until oMorph0, then this ocean takes the sea's particles over
    if (!m) window.__axSeaFade = 0;
    // from oPrep before the hand-over the take runs a few ms per frame and repeats, so the pairing is fresh; one finished take is needed to hand over
    if (!taken && p >= O.oMorph0 - (O.oPrep ?? 0.06)){ if (wallStep(m && !wReady ? 1e9 : (O.oPrepMs ?? 6))) wReady = true; if (m && wReady){ wg = null; placeLayer(); taken = true; } }
    else if (!taken){ wg = null; wReady = false; }
    if (!m && taken){ taken = false; wReady = false; if (window.__axMHook && window.__axMHook.cover) window.__axMHook.cover(false); }
    cv.style.visibility = m && taken ? '' : 'hidden'; }
  else if (!taken){ placeLayer(); if (!SEA) takeWall(); taken = true; }
  el.style.visibility = 'visible'; el.style.opacity = 1; const fq = footMove(), fo = 1 - sm(0, Math.max(0.01, O.pFadeOut), fq); head.style.opacity = (sm(O.oCopy0, O.oCopy1, p) * fo).toFixed(3); ctaEl.style.pointerEvents = fo < 0.5 ? 'none' : '';
  if (logo) logo.style.opacity = 1; if (window.__axWmHide) window.__axWmHide(true);   // the hero wordmark sits in the canvas under this layer: the page logo takes its place   /* (15 Dec, Octo, AS-221) and the drawn one is switched off, so the two never overlap */
  layout(); U.uT.value = (now - t0) / 1000; U.uMT.value = U.uT.value * O.oPace;   // movement clock: oPace slows the waves and the drift together; the twinkle keeps the hero's pace
  U.uX.value = Math.min(1, Math.max(0, (p - O.oMorph0) / Math.max(0.01, O.oMorph1 - O.oMorph0)));   // (26 Nov) linear: the wall is already falling while the Insights copy leaves (Krispin: no moment of an empty wall)
  if (!SEA || (HYB && taken)){ FL.step(camera, now); renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(outScene, outCam);
  /* (5 Dec, Krispin 18:28, option A) the ending: the sea keeps rolling and fades out from oMorph0 to oSeaOut while this ocean's particles
     come in on top of it and peel off; the sea goes off only once faded */
  const sf = HYB ? sm(O.oMorph0, Math.max(O.oMorph0 + 0.01, O.oSeaOut ?? 0.6), p) : 1; if (HYB){ window.__axSeaFade = sf; const bm = sf < 0.999 ? 'lighten' : ''; if (el.style.mixBlendMode !== bm) el.style.mixBlendMode = bm; }   // the ocean's navy must not hide the fading sea: the lighter of the two shows
  if (sf >= 0.999 && window.__axMHook && window.__axMHook.cover) window.__axMHook.cover(true); else if (window.__axMHook && window.__axMHook.cover) window.__axMHook.cover(false); }   // (2 Dec, QA 39) the sea has drawn: the wall layer under it goes off
  raf = requestAnimationFrame(frame);
}
window.__axOHook = { step({ p: q }){ p = q; if (!raf) raf = requestAnimationFrame(frame); } };
if (/[?&]ax-dev/.test(location.search)) window.__axO = { O, U, set(k, v){ O[k] = v; const m = { oY: 'uY', oSpeed: 'uSpd', oSwell: 'uSwell', oBlur: 'uB0', oBokehShare: 'uBS', oCrestBokeh: 'uBC', oStag: 'uStag', oArc: 'uArc', oWB: 'uWB' }; if (m[k]) U[m[k]].value = v; } };   // dev check only
