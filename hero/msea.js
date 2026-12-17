// (3 Dec, Krispin) Trust & Security (M), new scene: a blueprint sea seen from above, drawn in particles (exploration 2a, "works
// build it"). The room no longer turns into slabs: it deconstructs and its particles build this surface (same morph as before, the
// main scene's window.__axMorph, fed by targets() below). The copy floats free over it (Sara, 2 Dec: release the text from its cages),
// desktop copy and layout from Krispin's "M TEXTS" (desktop copy on mobile too). Same hook contract as tsec.js (window.__axMHook,
// window.__axWallSnap for the sea in O, the title proxy read by ins.js). trustSecurity.mSea 0 in config brings back the slabs (tsec.js).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { makeFlow, FLOW_GLSL } from './axflow.js?v=1204f01';
const CFG = await (async () => { try { const h = parent !== window && parent.axSandbox && parent.axSandbox.config; if (h) return h; } catch (e) {}
  try { const r = await fetch('config.json', { cache: 'no-store' }); return r.ok ? await r.json() : {}; } catch (e) { return {}; } })();
if (((CFG.trustSecurity || {}).mSea ?? 1) === 0) await import('./tsec.js?v=1203t01');
else seaM();

function seaM(){
const COPY = {
  title: 'Protect Your Data & Control How It’s Used',
  sub: 'Choose how the platform is deployed, who can access firm data, and where your team reviews AI-assisted work.',
  soc: ['SOC 2 Type II', 'Security and data protection controls undergo independent examination.'],
  colA: [['Managed Deployment', 'Choose Astraeus-managed infrastructure or deployment within your firm’s private cloud.'],
    ['Monitoring & Support', 'Continuous monitoring, auditable logs, version history, and configurable retention.'],
    ['Human Oversight', 'Set review points for supported workflows and keep a record of all activity and changes.']],
  colB: [['Encryption', 'Protected firm data in transit and at rest.'],
    ['Access & Permissions', 'Control who can access data and use AI features through role-based permissions and tenant isolation.'],
    ['Data Privacy', 'Your data stays private. We do not use it to train or update AI models.']]
};
const DEF = {
  // forming (shares of M's scroll), as the slabs: band k forms at tA0 + k * tDA over tLock
  seaA0: 0.2, tA0: 0.15, tDA: 0.054, tLock: 0.117, tPre: 0.06, seaSpan: 0.38, seaLockS: 0.2, seaArrY: 0.4, seaArrN: 0.35, seaArrR: 0.25, mRoom: 0.04, mTOut: 0.06, mT0: 0.06, mT1: 0.18, mTUp0: 0.30, mTUp1: 0.40,
  // sea: camera from above, surface, particles
  // (4 Dec, Krispin 11:43) camera as before (39 degrees). Strands defined as E's; vertical strands in the same style as the horizontal.
  // Beyond seaKneeZ (the bottom third stays as it was) the surface is laid out larger with distance (seaStretchK), so the far waves
  // read as the near ones further away: row spacing on screen top / middle / bottom about 28 / 36 / 46 px (was 3 / 8 / 43)
  seaFov: 54, seaCamY: 13, seaCamZ: 11, seaLookZ: -5, seaBands: 7, seaRow: 0.75, seaCol: 1.5, seaRowDens: 90, seaColDens: 90, seaLoose: 0.36, seaColB: 1, seaKneeZ: -0.4, seaStretchK: 0.16, seaStretchXP: 0.5,
  // (4 Dec, Sara call item 5, A) seaA0 0.2: the sea starts forming at 20% of M (it used the slabs' tA0 0.4), so it gathers while the room dissolves
  // (4 Dec, Krispin 18:05) seaLoose 0.36 (was 0.3): 20% more floating particles
  // (4 Dec, Sara call item 3, Krispin 17:42 option A) seaBright 6.5 (was 4.5); crests half way to the room's pale highlight, per particle
  // (seaCrestTint 0.5, colCrest #FFFFAD). (17:49) seaHiK (the same per screen pixel) is off: pixels flipped gold and pale as the particles moved (glitter)
  seaAmp: 1, seaSpeed: 0.55, seaSway: 0.9, seaSwayS: 0.18, seaSize: 1.6, seaSizeVar: 0.6, seaBright: 6.5, seaCap: 0, seaHiK: 0, seaMinPx: 3, seaHiCol: '#FFFFAD', seaColK: 0.55, seaCrest: 0.9, seaFar: 0.35,
  seaCore: 4, seaBlur: 1, seaFocus: 21, seaFocusFar: 28, seaFocusNear: 7, seaNearBlur: 0.7, seaBokeh: 2.2, seaBokehDim: 0.85, seaShine: 2.5, seaShineSpd: 1.1, seaGust: 1, seaGustRef: 0.6, seaGustTau: 0.25, seaLag: 0,   /* (6 Dec, Krispin 12:06: the floating particles shook while the camera moved; with no camera trail (seaLag, was 0.35) and no clock speed-up (seaGust, was 2.5) they hold still and do not shake: accepted) */ seaLagMax: 1.5, seaLagTau: 0.15, seaScatter: 2.2, seaVoid: 0, seaVoidA: 0.85, colSea: '#EAB358', colCrest: '#FFFFAD', seaCrestTint: 0.5, seaLinear: 1,
  // copy reveal (shares of M) and N
  cSoc: 0.7, cA: 0.74, cB: 0.845, cStep: 0.035, cLen: 0.08, nWallK: 0.9, nZoom: 0.2, seaNCam: 1, seaNCam0: 0, seaNCam1: 1, seaNEaseOut: 2, seaNPitch: 25, seaNMid: 0.5, seaOCam: 1, seaOCam0: 0, seaOCam1: 1, seaOFocus: 13, seaNScale: 0.7, seaFarZ: -90, gapX: 72, gapY: 56, gapY2: 20, scale: 1
};
const S = Object.assign({}, DEF, CFG.trustSecurity || {}, CFG.insights || {}, (window.__axMCfg || {}));
const esc = t => t.replace(/&/g, '&amp;');
const css = `
.ax-msea .ax-m-h{visibility:hidden}
.ax-ms-stage{position:absolute;left:0;top:0;width:1440px;height:900px;transform-origin:0 0;color:var(--ax-white)}
.ax-ms-stage h2{position:absolute;left:171.5px;top:129px;width:1097px;margin:0;font:700 50px/1.28 var(--ax-display);letter-spacing:0;text-align:center}
.ax-ms-sub{position:absolute;left:341.5px;top:217px;width:757px;margin:0;font:400 25px/1.16 var(--ax-body);text-align:center}
.ax-ms-it{position:absolute;width:270px}
.ax-ms-it h3{margin:0 0 10px;font:700 22px/1.18 var(--ax-body);color:#EAB358}
.ax-ms-it p{margin:0;font:400 18px/1.167 var(--ax-body)}
.ax-ms-soc h3{font-size:28px}.ax-ms-soc p{font-size:22px;line-height:1.18}
.ax-ms-badge{position:absolute;width:80px;height:auto;display:none}.ax-ms-badge.is-ok{display:block}
.ax-ms-dot{position:absolute;width:14px;height:14px;border-radius:50%;background:#EAB358}
.ax-ms-seg{position:absolute;width:1px;background:#EAB358;transform-origin:0 0}.ax-msea.is-mob .ax-ms-seg{display:none}.ax-msea:not(.is-mob) .ax-ms-ln{display:none}
.ax-ms-ln{position:absolute;width:1px;background:#EAB358;transform-origin:0 0}
/* (4 Dec, Krispin 18:25) the connectors and dots get the same navy shadow */
/* (5 Dec, Krispin 15:07) one shadow level for dots and connectors: the connector shadows are drawn by copies under the items (.ax-ms-sh), the connectors themselves are drawn above the items, so no dot shadow falls on a connector and no connector shadow on a dot */
.ax-ms-sh{background:transparent !important}
.ax-ms-dot,.ax-ms-sh{box-shadow:0 0 10px #001334,0 0 10px #001334,0 0 10px #001334,0 0 10px #001334,0 0 10px #001334,0 0 10px #001334,0 0 10px #001334,0 0 10px #001334,0 0 10px #001334,0 0 24px #001334,0 0 24px #001334,0 0 24px #001334,0 0 24px #001334,0 0 24px #001334,0 0 24px #001334}
/* (4 Dec, Sara call item 4, Krispin 18:21, S3; 18:23 50% stronger: 1.5 x the layers) readability: a navy shadow layered on the letters, so the waves dim under the words and stay gold around them, with no block shapes */
/* (9 Dec, Krispin 15:07) desktop: the glow 70% less than the original, as the rest of the site (.75 to .3) */
.ax-ms-stage h2,.ax-ms-sub,.ax-ms-it,.ax-ms-soc{text-shadow:0 0 2px rgba(0,19,52,.3),0 0 2px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 10px rgba(0,19,52,.3),0 0 24px rgba(0,19,52,.3),0 0 24px rgba(0,19,52,.3),0 0 24px rgba(0,19,52,.3),0 0 24px rgba(0,19,52,.3),0 0 24px rgba(0,19,52,.3),0 0 24px rgba(0,19,52,.3)}   /* (8 Dec, Krispin 14:42) desktop: 25% less strong */
/* (9 Dec, Krispin 15:20) mobile: 10% less (.5 to .45) */
@media (max-width:767px){.ax-ms-stage h2,.ax-ms-sub,.ax-ms-it,.ax-ms-soc{text-shadow:0 0 2px rgba(0,19,52,.45),0 0 2px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 10px rgba(0,19,52,.45),0 0 24px rgba(0,19,52,.45),0 0 24px rgba(0,19,52,.45),0 0 24px rgba(0,19,52,.45),0 0 24px rgba(0,19,52,.45),0 0 24px rgba(0,19,52,.45),0 0 24px rgba(0,19,52,.45)}}   /* (8 Dec, Krispin) mobile: the text glow at half strength */
.ax-ms-void{position:absolute;inset:0;pointer-events:none}
/* mobile: stacked, as Krispin's M TEXTS (left), desktop copy */
.ax-msea.is-mob .ax-ms-stage{width:358px;height:auto}
.ax-msea.is-mob .ax-ms-stage h2{position:relative;left:0;top:0;width:auto;text-align:left;white-space:normal;font-size:30px;line-height:1.15}
.ax-msea.is-mob .ax-ms-sub{position:relative;left:0;top:0;width:auto;text-align:left;margin-top:10px;font-size:15px;line-height:1.3}
.ax-msea.is-mob .ax-ms-it{position:relative;left:0 !important;top:0 !important;width:auto;padding-left:34px;margin-top:22px}
.ax-msea.is-mob .ax-ms-it.ax-ms-soc{padding-left:0;margin-top:26px}
.ax-msea.is-mob .ax-ms-it h3{font-size:17px;margin-bottom:6px}.ax-msea.is-mob .ax-ms-soc h3{font-size:19px}
.ax-msea.is-mob .ax-ms-it p{font-size:14px}
.ax-msea.is-mob .ax-ms-dot{left:0 !important;top:1px !important;width:16px;height:16px}
.ax-msea.is-mob .ax-ms-it .ax-ms-dot{position:absolute}
.ax-msea.is-mob .ax-ms-ln{left:8px}
.ax-ms-list,.ax-ms-in{display:contents}
/* (7 Dec, Krispin) mobile: title and subline at the other sections' title sizes, left aligned, fixed; SOC 2, the badge and the six items
   at card sizes (J, K and L cards) in a list that scrolls under them, faded at its edges; the next scroll at its end moves on */
.ax-msea.is-mob .ax-ms-stage h2{font-size:var(--t-d3,27.5px);line-height:normal}
.ax-msea.is-mob .ax-ms-sub{margin-top:13px;font-size:var(--t-body,14px);line-height:normal}
.ax-msea.is-mob .ax-ms-list{display:block;position:relative;overflow:hidden;margin-top:0}
.ax-msea.is-mob .ax-ms-in{display:block;position:relative;padding:0 0 8px}
.ax-msea.is-mob .ax-ms-in>.ax-ms-sub{margin-bottom:24px}
.ax-msea.is-mob .ax-ms-it.ax-ms-soc{margin-top:0}
.ax-msea.is-mob .ax-ms-it h3{font-size:var(--t-bodyl,18.8px);line-height:normal}.ax-msea.is-mob .ax-ms-soc h3{font-size:calc(var(--t-bodyl,18.8px)*1.2)}
.ax-msea.is-mob .ax-ms-it p{font-size:var(--t-body,14px);line-height:normal}
.ax-msea.is-mob .ax-ms-badge.is-ok{display:block;position:relative;left:0 !important;top:0 !important;width:64px;margin-top:16px}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
// desktop positions (1440 x 900 stage, Krispin's desktop layout): SOC 2 left; column A with its chain line; column B
// (4 Dec, Sara's Figma "M Layout", 1:1; Krispin: clean grid, 14 px dots) rows 368 / 520 / 672; column A text x 624, dot centre
// x 587.5; column B text x 990, dot centre x 959.5; dot centre y = row + 13 (the middle of the 22 px title line); SOC 2 at 157, badge 146 / 516
const G = { rows: [368, 520, 672], soc: [157, 368, 312], badge: [146, 516], aX: 624, bX: 990, aW: [284, 253, 279], bW: [226, 304, 304], aC: 587.5, bC: 959.5, dotY: 13, dot: 14 };
// (4 Dec, Krispin 14:38, option a) the lower block (SOC 2, badge, both columns, dots, links) sits cShiftX px right of Sara's Figma, so its
// visible edges balance: the short top-right item (Encryption) made the block read left of centre
{ const sx = S.cShiftX ?? 10; G.soc[0] += sx; G.badge[0] += sx; G.aX += sx; G.bX += sx; G.aC += sx; G.bC += sx; }
const wrapEl = document.createElement('div'); wrapEl.className = 'ax-m ax-msea'; wrapEl.setAttribute('data-ax', 'm');
const item = (t, b, cls, x, y, w) => `<div class="ax-ms-it ${cls || ''}" style="left:${x}px;top:${y}px${w ? ';width:' + w + 'px' : ''}"><h3>${esc(t)}</h3><p>${b}</p></div>`;
wrapEl.innerHTML = '<canvas class="ax-m-cv" aria-hidden="true"></canvas><div class="ax-ms-void"></div><div class="ax-m-h" aria-hidden="true"></div>' +
  '<div class="ax-ms-stage" role="region" aria-label="Trust and Security">' +
  `<h2>${esc(COPY.title)}</h2><p class="ax-ms-sub">${COPY.sub}</p>` +
  item(COPY.soc[0], COPY.soc[1], 'ax-ms-soc', G.soc[0], G.soc[1], G.soc[2]) +
  `<img class="ax-ms-badge" src="soc-badge.png" alt="AICPA SOC" style="left:${G.badge[0]}px;top:${G.badge[1]}px">` +
  '<div class="ax-ms-ln"></div><div class="ax-ms-seg"></div><div class="ax-ms-seg"></div><div class="ax-ms-seg"></div><div class="ax-ms-seg"></div>' +
  COPY.colA.map(([t, b], i) => item(t, b, 'ax-ms-a', G.aX, G.rows[i], G.aW[i])).join('') +
  COPY.colB.map(([t, b], i) => item(t, b, 'ax-ms-b', G.bX, G.rows[i], G.bW[i])).join('') + '</div>';
document.body.appendChild(wrapEl);
const cv = wrapEl.querySelector('canvas'), headEl = wrapEl.querySelector('.ax-m-h'), stage = wrapEl.querySelector('.ax-ms-stage'), voidEl = wrapEl.querySelector('.ax-ms-void');
const h2El = stage.querySelector('h2'), subEl = stage.querySelector('.ax-ms-sub'), lnEl = stage.querySelector('.ax-ms-ln');
const segEls = [...stage.querySelectorAll('.ax-ms-seg')], badgeEl = stage.querySelector('.ax-ms-badge');
/* (5 Dec, Krispin 15:07) connector shadows stay where the connectors were (under the items); the connectors move to the end of the stage
   (above the items). Each shadow copy follows its connector's inline style */
[lnEl, ...segEls].forEach(e => { const sh = e.cloneNode(false); sh.classList.add('ax-ms-sh'); sh.setAttribute('aria-hidden', 'true'); e.before(sh);
  const sync = () => { sh.style.cssText = e.style.cssText; }; sync(); new MutationObserver(sync).observe(e, { attributes: true, attributeFilter: ['style'] }); });
stage.append(lnEl, ...segEls);
// (7 Dec, Krispin) the list (SOC 2, badge, items, links): a clip and a moving inner; display:contents on desktop, so the desktop layout is untouched
const listEl = document.createElement('div'), inEl = document.createElement('div'); listEl.className = 'ax-ms-list'; inEl.className = 'ax-ms-in'; listEl.appendChild(inEl);
[...stage.children].forEach(n => inEl.appendChild(n)); stage.appendChild(listEl);   /* (8 Dec, Krispin) mobile: the title and subline scroll with the list (the whole column); desktop: display:contents, same order */
const LS = { s: 0, max: 0, no: 1, on: false };
badgeEl.addEventListener('load', () => badgeEl.classList.add('is-ok')); if (badgeEl.complete && badgeEl.naturalWidth) badgeEl.classList.add('is-ok');
const socEl = stage.querySelector('.ax-ms-soc'), aEls = [...stage.querySelectorAll('.ax-ms-a')], bEls = [...stage.querySelectorAll('.ax-ms-b')];
const dotsFor = (els, x, mob) => els.forEach((e, i) => { const d = document.createElement('div'); d.className = 'ax-ms-dot'; e.appendChild(d); e._dot = d; });
dotsFor(aEls); dotsFor(bEls);
const tsMob = () => innerWidth <= 767;

// ---- renderer and camera (from above, looking out over the surface)
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); renderer.setClearColor(0x000000, 0);
const FL = makeFlow(THREE, renderer, CFG);   // (4 Dec, Krispin 11:57) the hero's cursor trail
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(S.seaFov, 1, 0.5, 400), grp = new THREE.Group(); scene.add(grp);
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
// (4 Dec, Krispin 11:22) gold standard E: with seaLinear the sea adds its light in a linear half-float target and one pass writes it
// out as the hero does (light over the page navy, then sRGB, overlaps past full brightness scaled back with the hue kept). The canvas
// stays transparent: the pass writes the smallest coverage that gives that colour over the navy
let seaRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: S.seaMSAA ?? 4 });
const seaOutS = new THREE.Scene(), seaOutC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const bgHex = hex((CFG.colours && CFG.colours.colBg) || '#001334');
seaOutS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { tD: { value: seaRT.texture }, uBgS: { value: new THREE.Vector3(...bgHex) }, uSeaCap: { value: S.seaCap ?? 0 }, uHiK: { value: S.seaHiK ?? 0 }, uHiC: { value: new THREE.Vector3(...hex(S.seaHiCol ?? '#FFFFAD')) } },
  depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tD; uniform vec3 uBgS; uniform float uSeaCap, uHiK; uniform vec3 uHiC; varying vec2 vUv;
    vec3 toSRGB(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }
    vec3 toLin(vec3 c){ return mix(pow((c + 0.055) / 1.055, vec3(2.4)), c / 12.92, vec3(lessThanEqual(c, vec3(0.04045)))); }
    // (4 Dec, Krispin 12:04) seaCap 0: overlaps lighten as in K and L
    void main(){ vec3 L = max(texture2D(tD, vUv).rgb, 0.0); if (max(L.r, max(L.g, L.b)) < 1e-5){ gl_FragColor = vec4(0.0); return; }
      vec3 c = toLin(uBgS) + L; float m = max(c.r, max(c.g, c.b)); if (m > 1.0) c /= mix(1.0, m, uSeaCap); vec3 T = toSRGB(c), B = uBgS;
      // (4 Dec, Sara call item 3) seaHiK: the brightest light turns towards the room's pale highlight (seaHiCol), as the room's dense overlaps do; 0 = off
      if (uHiK > 0.0){ float lt = max(T.r, max(T.g, T.b)); T = mix(T, uHiC, uHiK * smoothstep(0.55, 1.0, lt)); }
      vec3 up = (T - B) / max(vec3(1e-4), 1.0 - B), dn = (B - T) / max(vec3(1e-4), B);
      float a = clamp(max(max(max(up.r, up.g), up.b), max(max(dn.r, dn.g), dn.b)), 0.0, 1.0);
      gl_FragColor = vec4(T - B * (1.0 - a), a); }` })));
function draw(){ FL.step(cam); if (!S.seaLinear){ renderer.setRenderTarget(null); renderer.render(scene, cam); return; }
  const v = renderer.getDrawingBufferSize(new THREE.Vector2()); if (seaRT.width !== v.x || seaRT.height !== v.y) seaRT.setSize(v.x, v.y);
  renderer.setRenderTarget(seaRT); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(seaOutS, seaOutC); }
// the surface: three rolling swells (they move with time), the lines meander sideways (also slowly), so no line runs straight
const GLSL_H = `
  float hS(float x, float z, float t){ return uAmp * (0.6 * sin(0.33 * x + 0.55 * z + t * 0.6) + 0.38 * sin(0.75 * x - 0.28 * z + 1.3 + t * 0.45) + 0.18 * sin(1.5 * x + 1.05 * z + 0.4 + t * 0.9)); }
  vec2 wS(float x, float z, float t){ return vec2(x + uSway * sin(0.22 * z + 0.4 * sin(0.13 * x) + t * uSwayS), z + 0.7 * uSway * sin(0.19 * x + 0.3 + t * uSwayS * 0.8)); }`;
const hJS = (x, z, t) => S.seaAmp * (0.6 * Math.sin(0.33 * x + 0.55 * z + t * 0.6) + 0.38 * Math.sin(0.75 * x - 0.28 * z + 1.3 + t * 0.45) + 0.18 * Math.sin(1.5 * x + 1.05 * z + 0.4 + t * 0.9));
const sOfJS = u => u < S.seaKneeZ ? Math.exp(S.seaStretchK * (S.seaKneeZ - u)) : 1, zOfJS = u => u < S.seaKneeZ ? S.seaKneeZ - (Math.exp(S.seaStretchK * (S.seaKneeZ - u)) - 1) / S.seaStretchK : u;
const xOfJS = u => u >= S.seaKneeZ ? 1 : Math.pow(Math.hypot(S.seaCamY, S.seaCamZ - zOfJS(u)) / Math.hypot(S.seaCamY, S.seaCamZ - S.seaKneeZ), S.seaStretchXP);
const W3 = (w, u, t) => { const [qx, qz] = wJS(w, u, t), s = sOfJS(qz), h = hJS(qx, qz, t); return [qx * xOfJS(qz), h * (qz < S.seaKneeZ ? s * (S.seaCamZ - S.seaKneeZ) / (S.seaCamZ - zOfJS(qz)) : 1), zOfJS(qz), h]; };
const wJS = (x, z, t) => [x + S.seaSway * Math.sin(0.22 * z + 0.4 * Math.sin(0.13 * x) + t * S.seaSwayS), z + 0.7 * S.seaSway * Math.sin(0.19 * x + 0.3 + t * S.seaSwayS * 0.8)];
const U = { uT: { value: 0 }, uP: { value: 0 }, uPR: { value: 1 }, uAmp: { value: S.seaAmp }, uSway: { value: S.seaSway }, uSwayS: { value: S.seaSwayS }, uSpeed: { value: S.seaSpeed },
  uA0: { value: S.tA0 }, uDA: { value: S.tDA }, uLock: { value: S.seaLockS }, uPre: { value: S.tPre }, uScat: { value: S.seaScatter }, uK0: { value: 1 }, uMinPx: { value: S.seaMinPx ?? 0 }, uPxK: { value: 1 }, uHW: { value: 0.05 }, uOWK: { value: 1 }, uScatOn: { value: S.seaScatOn ?? 0 }, uLooseKeep: { value: 1 }, uLag: { value: new THREE.Vector3() },
  uCol: { value: new THREE.Vector3(...hex(S.colSea)) }, uCrC: { value: new THREE.Vector3(...hex(S.colCrest)) }, uCrest: { value: S.seaCrest }, uCrT: { value: S.seaCrestTint ?? 0.35 }, uLin: { value: S.seaLinear ? 1 : 0 }, uBright: { value: S.seaBright },
  uFar: { value: S.seaFar }, uBrk: { value: 0 }, uBrkKeep: { value: S.seaBrkKeep ?? 0.25 }, uBrkRow: { value: S.seaRow }, uBrkCol: { value: S.seaCol }, uBrkB: { value: S.seaBrkB ?? 1 }, uZ0: { value: -90 }, uFoot: { value: 0 }, uFootLen: { value: S.seaFootLen ?? 0.45 }, uLooseH: { value: S.seaLooseH ?? 1.2 }, uLooseBlur: { value: S.seaLooseBlur ?? 0.8 }, uKz: { value: S.seaKneeZ }, uKk: { value: S.seaStretchK }, uCamZ: { value: S.seaCamZ }, uFocus: { value: S.seaFocus }, uFocusFar: { value: S.seaFocusFar }, uFocusNear: { value: S.seaFocusNear }, uNearBlur: { value: S.seaNearBlur }, uBokeh: { value: S.seaBokeh }, uBokehDim: { value: S.seaBokehDim }, uShine: { value: S.seaShine }, uShineSpd: { value: S.seaShineSpd }, uCamY: { value: S.seaCamY }, uXp: { value: S.seaStretchXP }, uCore: { value: S.seaCore }, uBlur: { value: S.seaBlur }, uRef: { value: 20 }, uNOut: { value: 0 } };
Object.assign(U, FL.uniforms);
const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
  vertexShader: `
    attribute float aR; attribute float aB; attribute float aS; attribute float aBand; attribute float aK; attribute float aArr; attribute float aAsg;
    uniform float uBrk, uBrkKeep, uBrkRow, uBrkCol, uBrkB, uOWK; float km = 0.0, kv = 1.0, kbr = 0.0; uniform vec3 uLag; uniform float uPxK; uniform float uMinPx, uLooseKeep, uHW, uScatOn; uniform float uT, uP, uPR, uAmp, uSway, uSwayS, uSpeed, uA0, uDA, uLock, uPre, uScat, uK0, uCrest, uBright, uFar, uBlur, uRef, uZ0, uFoot, uFootLen, uLooseH, uLooseBlur, uKz, uKk, uCamZ, uCamY, uXp, uFocus, uFocusFar, uFocusNear, uNearBlur, uBokeh, uBokehDim, uShine, uShineSpd;
    float sOf(float u){ return u < uKz ? exp(uKk * (uKz - u)) : 1.0; }
float zOf(float u){ return u < uKz ? uKz - (exp(uKk * (uKz - u)) - 1.0) / uKk : u; }
    // across: grows with the square root of the distance ratio, so the cross lines still converge with the perspective (s made them fan out)
    float xOf(float u){ if (u >= uKz) return 1.0; float d = length(vec2(uCamY, uCamZ - zOf(u))), dk = length(vec2(uCamY, uCamZ - uKz)); return pow(d / dk, uXp); }
    // wave height beyond the knee: grows with s, less the flattening of the shallower view, so a wave keeps its near shape on screen
    float hOf(float u){ return u < uKz ? sOf(u) * (uCamZ - uKz) / (uCamZ - zOf(u)) : 1.0; }
        uniform vec3 uCol, uCrC; uniform float uCrT; varying vec3 vC; varying float vB; varying float vBl;
    ${GLSL_H}
    ${FLOW_GLSL}
    void main(){
      float t = uT * uSpeed;
      // each band of the surface forms as the room's particles bound for it arrive (main scene), as the slabs did: from a slight
      // scatter into place, fading up to its level. Scrolling up the first band runs ahead with the room (uK0)
      // (3 Dec, Krispin: not section by section) each point forms at its own time (aArr: height, a slow noise field and chance),
      // as the room particle bound for it arrives, so the surface grows everywhere at once and evenly, without edges
      // (4 Dec, Krispin 19:36) a point a room particle lands on appears as that particle arrives (the hand-over window uHW before aArr + uLock,
      // the same window the room particle fades over, on the main scene's clock uP * uK0); the other points fade in on their own time, in place
      float c = mix(smoothstep(aArr - uPre, aArr + uLock, uP), smoothstep(aArr + uLock - uHW, aArr + uLock, uP * uK0), aAsg), g = (1.0 - smoothstep(0.0, 1.0, c)) * uScatOn;
      /* (5 Dec, Krispin 19:12 and 19:17: one system, no switch; the end as the old wave in camera and density) the O ending: the lines
         loosen (b1), then each point flies at its own pace (km) to a place on the old wave (ocean.js: its footprint, swells and flow
         shape, the same camera); a share stays on its line (uBrkKeep, the strands that remain) */
      float rr = fract(aR * 41.3), keep = step(uBrkKeep, fract(aR * 7.31));
      float b1 = clamp(uBrk * 2.5 - rr * 0.6, 0.0, 1.0); b1 = b1 * b1 * (3.0 - 2.0 * b1) * keep;
      km = clamp((uBrk - 0.05 - 0.35 * rr) / 0.6, 0.0, 1.0); km = km * km * (3.0 - 2.0 * km) * keep;
      /* (5 Dec, Krispin 19:35: the fade-in too fast; try 2 s) the moved points brighten slowly over the whole breakup, each a little
         behind its own flight, so a point is on its way before it shows */
      kbr = clamp((uBrk - 0.1 - 0.3 * rr) / 0.6, 0.0, 1.0); kbr = kbr * kbr * keep;
      vec2 lay = position.xz + b1 * vec2((fract(aR * 123.4) - 0.5) * uBrkCol, (fract(aR * 567.8) - 0.5) * uBrkRow);
      vec2 q = wS(lay.x, lay.y, t); float y = hS(q.x, q.y, t), s = sOf(q.y);
      // position holds the surface layout (x, depth); beyond the knee it is laid out larger by s, waves and all
      vec3 p = vec3(q.x * xOf(q.y), y * hOf(q.y), zOf(q.y)) + uScat * g * s * vec3(sin(aR * 91.7), cos(aR * 37.3), 0.6 * sin(aR * 53.1));
      // loose particles drift a little above the surface
      // (4 Dec, Krispin 13:42) loose particles float in a band above and below the surface (uLooseH), as the dust in A
      p.y += s * (aK * (uLooseH * (2.0 * fract(aR * 5.1) - 0.6)) + aK * 0.2 * sin(uT * 0.7 + aR * 30.0));
      // (4 Dec, Krispin 15:15, B) loose particles trail the camera while it moves, some more than others; parallax makes the near ones lag most
      p += aK * uLag * (0.4 + 0.6 * fract(aR * 17.3));
      if (km > 0.0){
        float h1 = fract(sin(aR * 127.1 + 3.7) * 43758.545), h2 = fract(sin(aR * 311.7 + 1.9) * 24634.634), h3 = fract(sin(aR * 74.7 + 5.3) * 35791.271);   // independent draws (fract of multiples of one random fall on lines: streaks)
        float zt = -40.0 + pow(h1, 0.7) * 44.0, xt = (h2 * 2.0 - 1.0) * (4.0 + abs(zt - 12.0) * 0.62) * uOWK;   /* (6 Dec, Krispin 13:08) wider on screens wider than 16:10 (fit, uOWK) */
        float fk = clamp((4.0 - zt) / 24.0, 0.0, 1.0); fk = fk * fk * (3.0 - 2.0 * fk); kv = step(h3, fk * fk);   // the old wave thins towards the near edge
        float mt = uT * 0.5, yt = 0.0; vec2 pz = vec2(xt, zt);
        yt += 0.42 * sin(0.6614 * dot(vec2(0.1772, 0.9842), pz) - sqrt(9.8 * 0.6614) * 0.35 * mt + 0.6);
        yt += 0.24 * sin(1.0833 * dot(vec2(-0.4819, 0.8762), pz) + sqrt(9.8 * 1.0833) * 0.35 * mt + 0.9);
        yt += 0.09 * sin(2.0268 * dot(vec2(0.8321, 0.5547), pz) - sqrt(9.8 * 2.0268) * 0.35 * mt + 1.4);
        yt += 0.035 * sin(3.9270 * dot(vec2(-0.1961, 0.9806), pz) + sqrt(9.8 * 3.9270) * 0.35 * mt + 2.1);
        float ip = -7.0 + 0.23 * 1.4 * sin(xt * 0.23 + mt * 0.07 * 0.31 + 1.3);
        vec3 tg = vec3(xt, yt + 0.63 * (sin(xt * 0.53 - ip) - sin(xt * 0.53)), zt + 0.63 * 1.23 * (cos(xt * 0.53 - ip) - cos(xt * 0.53)));
        tg += 0.17 * vec3(0.5 * sin(mt * 0.9 + aR * 41.0 + xt * 0.3), 0.35 * sin(mt * 1.1 + aR * 73.0 + tg.z * 0.4), 0.6 * sin(mt * 0.7 + aR * 19.0));
        p = mix(p, tg, km); }
      vec4 mv = modelViewMatrix * vec4(p, 1.0); float dz = -mv.z; mv = axFlow(mv, projectionMatrix, aR);
      float crest = clamp((y / max(0.001, uAmp) + 0.4) / 1.4, 0.0, 1.0);
      // (4 Dec, Krispin 11:53) depth of field as on E: sharp in a focus band (uFocus, the middle of the screen), softer and larger
      // towards the near edge and into the distance. Shine: crests catch light, with glints that travel along them as the sea rolls
      float dd = dz - uFocus, bl = uBlur * (dd > 0.0 ? clamp(dd / uFocusFar, 0.0, 1.0) : uNearBlur * clamp(-dd / uFocusNear, 0.0, 1.0)); bl = max(bl, aK * uLooseBlur * step(0.5, fract(aR * 7.7)) * fract(aR * 3.3));
      float far = mix(1.0, uFar, smoothstep(14.0, 60.0, dz)) * smoothstep(uZ0, uZ0 + 18.0, zOf(q.y)); far = mix(far, kv * uBrkB, kbr) * mix(1.0, kv, km);   // (4 Dec) the far edge of the surface fades out, so the horizon has no hard line
      float gl = smoothstep(0.55, 1.0, crest) * pow(max(0.0, sin(q.x * 0.55 + q.y * 0.35 - uT * uShineSpd + 2.0 * sin(q.y * 0.21 + uT * 0.2))), 6.0);
      float tw = 0.75 + 0.25 * sin(uT * (1.5 + 2.0 * fract(aR * 13.7)) + aR * 40.0);
      vB = aB * c * uBright * (0.55 + uCrest * crest) * far * (1.0 + uShine * gl * tw) / mix(1.0, pow(1.0 + uBokeh * bl, 2.0), uBokehDim); vBl = bl;   // a blurred disc spreads its light: dimmer as it grows
      vC = mix(uCol, uCrC, crest * uCrT);
      gl_Position = projectionMatrix * mv;
      // (4 Dec, Krispin 17:57: particles blink on and off, like fireflies) a point smaller than a few screen pixels lights 1, 2 or 4 pixels
      // as it crosses the pixel grid, so it flashes; brighter waves (item 3) made it visible. Points below seaMinPx device pixels are drawn
      // at seaMinPx with the same total light (dimmer per pixel), so they glide instead of blinking. 0 = off
      { float ps = aS * uPR * uPxK * clamp(uRef / dz, 0.35, 2.2) * (1.0 + uBokeh * bl), mp = uMinPx * uPR * uPxK; if (ps < mp){ vB *= (ps * ps) / (mp * mp); ps = mp; } gl_PointSize = max(1.0, ps); }
      if (aK > 0.5 && fract(aR * 29.31) > uLooseKeep){ gl_PointSize = 0.0; gl_Position = vec4(9.0, 9.0, 9.0, 1.0); }   // (4 Dec, perf test) a share of the loose particles off
      /* (4 Dec, Krispin 13:42) scrolling on to the footer the sea's layer moves up with it; its bottom edge must not cut a straight line, so
         (as O's ocean did) the particles thin out towards the layer's bottom over uFootLen of the screen, only while the footer comes in */
      if (uFoot > 0.0){ float yb = clamp((gl_Position.y / gl_Position.w + 1.0) * 0.5 / uFootLen, 0.0, 1.0); float kp = pow(yb * yb * (3.0 - 2.0 * yb), 2.0);
        vB *= mix(1.0, step(fract(aR * 71.3), kp), uFoot); }
    }`,
  fragmentShader: `
    uniform float uCore, uLin; varying vec3 vC; varying float vB; varying float vBl;
    float lin(float x){ return x <= 0.04045 ? x / 12.92 : pow((x + 0.055) / 1.055, 2.4); }
    void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0; if (r > 1.0) discard;
      float core = exp(-r * r * uCore * mix(1.0, 0.3, vBl)); vec3 o = vC * core * vB;
      // (4 Dec, Krispin 11:22) gold standard E: the colour is light in linear space, as in the hero. A lone particle keeps the
      // brightness it had (its red channel converts back to the same value); the colour now follows the hero's
      if (uLin > 0.5){ float mx = max(vC.r, max(vC.g, vC.b)); vec3 cl = vec3(lin(vC.r), lin(vC.g), lin(vC.b)); o = cl * (lin(min(1.0, mx * core * vB)) / max(1e-4, lin(mx))); }
      gl_FragColor = vec4(o, max(o.r, max(o.g, o.b))); }`
});
let needShow = false, pts = null, built = false, shown = false, mp = 0, fitK = 1;
const cS = { p: new THREE.Vector3(), pp: new THREE.Vector3(), t: 0, pt: 0, r: 0, pr: 0, ok: false }, cV = new THREE.Vector3(); let stepT = 0;   // (6 Dec) see camRec
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const gauss = () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * rnd()); };
/* (4 Dec, Krispin 13:22) N: the camera pulls back and lowers towards the horizon (O goes lower still, to the eye line). camT 0 is M's view,
   camT 1 the end of N: angle seaNPitch (25 degrees, the horizon just shows) and the waves at seaNScale (0.7) of their size on screen.
   The camera turns about M's look point on the surface. seaNCam 0 brings back the old N (the surface shrunk, the view unchanged) */
let camT = 0;
const camAt = t => { /* (4 Dec, Krispin 13:42) the end of N sits halfway between M's camera and O's (position, aim and lens), seaNMid 0.5 */
  const o = oView(), m = (S.seaNMid ?? 0.5) * t, y = S.seaCamY + (o.y - S.seaCamY) * m, z = S.seaCamZ + (o.z - S.seaCamZ) * m, ly = o.ly * m, lz = S.seaLookZ + (o.lz - S.seaLookZ) * m;
  return { y, z, ly, lz, fov: S.seaFov + (o.fov - S.seaFov) * m, d: Math.hypot(y - ly, z - lz), d0: Math.hypot(S.seaCamY, S.seaCamZ - S.seaLookZ) }; };
/* (4 Dec, Krispin 13:30) O: the same sea; the camera goes on from the end of N to O's own eye line (ocean.js camera: 3.95 above the sea,
   looking down to a point 12 ahead, 0.8 lower; fov 35). camO 0 is the end of N, 1 O's view. seaOCam 0 brings back O's own ocean */
let camO = 0; const _lk = new THREE.Vector3();
const oView = () => ({ y: S.seaOY ?? 3.95, z: S.seaOZ ?? 12, ly: (S.seaOY ?? 3.95) - (S.seaODrop ?? 0.8), lz: (S.seaOZ ?? 12) - (S.seaODist ?? 12), fov: S.seaOFov ?? 35 });
function camSet(){ const W = innerWidth, H = innerHeight, c = camAt(camT); let px = c.y, pz = c.z, ly = c.ly, lz = c.lz, fov = c.fov;
  if (camO > 0){ const o = oView(), k = camO; px += (o.y - px) * k; pz += (o.z - pz) * k; ly += (o.ly - ly) * k; lz += (o.lz - lz) * k; fov += (o.fov - fov) * k; }
  cam.fov = fov; cam.aspect = W / H; cam.position.set(0, px, pz); cam.lookAt(_lk.set(0, ly, lz)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return c; }
// rows and columns of the surface, wide and deep enough to overflow the screen at any size (frustum on the y = 0 plane, plus margin)
/* (4 Dec) the build as a generator: build() runs it at once; the idle preparation in L runs it a few milliseconds at a time */
function build(){ const b0 = performance.now(), g = buildGen(); while (!g.next().done); if (window.__axTRmark) window.__axTRmark('perf: sea build', Math.round(performance.now() - b0) + ' ms'); }   // (5 Dec, diagnostic)
let bGen = null;
function* buildGen(){
  seed = 7; const W = innerWidth, H = innerHeight, v = new THREE.Vector3(), d = new THREE.Vector3();
  const hit = (sx, sy) => { v.set(sx, sy, 0.5).unproject(cam); d.copy(v).sub(cam.position).normalize(); if (d.y > -0.02) return null; const s = -cam.position.y / d.y; return cam.position.clone().addScaledVector(d, s); };
  // (4 Dec) wide and deep enough for M's view and the end of N's (lower, further back): the union of both
  const views = [[0, 0], [1, 0], [1, 1]].map(([t, o]) => { camT = t; camO = o; camSet(); const near = hit(0, -1.15), farP = hit(0, 1.05); return { z1: (near ? near.z : 10) + 3, z0: Math.max(S.seaFarZ ?? -90, farP ? farP.z - 6 : (S.seaFarZ ?? -90)), cy: cam.position.y, cz: cam.position.z }; });
  camT = 0; camO = 0; camSet(); const use = views.filter((v, i) => i === 0 || (i === 1 && (S.seaNCam ?? 1)) || (i === 2 && (S.seaOCam ?? 1))), z1 = Math.max(...use.map(v => v.z1)), z0 = Math.min(...use.map(v => v.z0)); U.uZ0.value = z0;
  const hfW = Math.atan(Math.tan(S.seaFov * Math.PI / 360) * cam.aspect), halfW = z => Math.max(...use.map(c => Math.tan(hfW) * Math.hypot(c.cy, c.cz - z) * 1.25 + 4));
  const P = [], R = [], B = [], SZ = [], K = [], LN = []; let lid = 0, ri = 0, ci = 0;   // (5 Dec) LN: the line each point is on (row +n, column -n, loose 0), for the L to M sprouting (lm.js)
  const push = (x, z, k, b) => { LN.push(lid); P.push(x, 0, z); R.push(rnd()); B.push(b); SZ.push(S.seaSize * (0.6 + S.seaSizeVar * rnd()) * (k ? 0.8 : 1)); K.push(k); };
  // layout space: u is depth (u = z up to the knee), w is across; beyond the knee one unit of layout covers s(u) units of sea
  const u1 = z1, u0 = z0 < S.seaKneeZ ? S.seaKneeZ - Math.log(1 + S.seaStretchK * (S.seaKneeZ - z0)) / S.seaStretchK : z0, hwU = u => halfW(zOfJS(u)) / xOfJS(u);
  for (let u = u0; u <= u1; u += S.seaRow){ lid = ++ri; const hw = hwU(u), n = Math.round(hw * 2 * S.seaRowDens); for (let i = 0; i < n; i++) push(-hw + rnd() * hw * 2, u + gauss() * 0.02, 0, 0.5 + 0.5 * rnd()); yield 0; }
  const hwMax = Math.max(hwU(u0), hwU(u1)); for (let x = -hwMax; x <= hwMax; x += S.seaCol){ yield 0; lid = -(++ci); const n = Math.round((u1 - u0) * S.seaColDens); for (let i = 0; i < n; i++){ const u = u0 + rnd() * (u1 - u0); if (Math.abs(x) > hwU(u)) continue; push(x + gauss() * 0.02, u, 0, (S.seaColB ?? 1) * (0.5 + 0.5 * rnd())); } }
  lid = 0; const nl = Math.round(P.length / 3 * S.seaLoose); for (let i = 0; i < nl; i++){ if ((i & 16383) === 16383) yield 0; const u = u0 + rnd() * (u1 - u0), hw = hwU(u); push(-hw + rnd() * hw * 2, u, 1, 0.25 + 0.5 * rnd()); }
  // forming bands by where each point sits on screen (top first), as the slabs formed top first
  const N = P.length / 3, BD = new Float32Array(N), AR = new Float32Array(N);
  for (let i = 0; i < N; i++){ if ((i & 16383) === 16383) yield 0; const [x, y3, z] = W3(P[i * 3], P[i * 3 + 2], 0); v.set(x, y3, z).project(cam); const fy = Math.min(1, Math.max(0, (1 - v.y) / 2)), sx = (v.x + 1) / 2 * W, sy = fy * H;
    BD[i] = Math.min(S.seaBands - 1, Math.floor(fy * S.seaBands));
    const nz = 0.5 + 0.5 * Math.sin(sx * 0.0061 + sy * 0.0042 + 1.7) * Math.cos(sy * 0.0073 - sx * 0.0029 + 0.4);
    AR[i] = (S.seaA0 ?? S.tA0) + S.seaSpan * Math.min(1, S.seaArrY * fy + S.seaArrN * nz + S.seaArrR * rnd()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R, 1)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 1));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('aBand', new THREE.BufferAttribute(BD, 1)); g.setAttribute('aArr', new THREE.BufferAttribute(AR, 1)); g.setAttribute('aLine', new THREE.Float32BufferAttribute(LN, 1)); g.setAttribute('aAsg', new THREE.BufferAttribute(new Float32Array(AR.length), 1));
  if (pts){ grp.remove(pts); pts.geometry.dispose(); } pts = new THREE.Points(g, mat); pts.frustumCulled = false; grp.add(pts); built = true; fit();
}
// stage: desktop scales the 1440 x 900 layout to the screen; mobile stacks under the header. The title proxy (.ax-m-h) keeps the
// slabs' title place and size, so Insights (ins.js) lays out exactly as approved
function fit(){
  const W = innerWidth, H = innerHeight, pr = Math.min((window.__axPhone || (('ontouchstart' in window) && matchMedia('(pointer: coarse)').matches && Math.min(screen.width || innerWidth, screen.height || innerHeight) <= 820)) ? 1.5 : 2, devicePixelRatio || 1); renderer.setPixelRatio(pr);   /* (17 Dec, Octo, AS-228) phones: pixel ratio 1.5 (memory) */
  /* (6 Dec, Krispin 13:08, "Wide screen O": on a screen wider than 16:10 O's wave ended short of the sides) O's wave is laid out wider by
     how much wider the screen is than 16:10, plus a margin so it runs past the edges. 16:10 and narrower: unchanged */
  { const a = W / Math.max(1, H), r = S.seaOWideRef ?? 1.6; U.uOWK.value = a > r ? (a / r) * (S.seaOWideM ?? 1.15) : 1; } renderer.setSize(W, H, false); U.uPR.value = pr; U.uRef.value = S.seaRef ?? 18; camSet();
  /* (9 Dec, Sara: the mesh gets thicker on smaller screens; her large monitor, 2557 x 1208 CSS px at 1x, is the look for every screen)
     the grid's spacing on screen follows the screen height (the lens is fixed), points were a fixed size: points and their minimum
     size now scale with the height against her 1208 px, in CSS pixels, so line weight and light per area match hers on any screen */
  U.uPxK.value = Math.max(0.2, H / Math.max(1, S.seaRefH ?? 1208));
  const mob = tsMob(); wrapEl.classList.toggle('is-mob', mob);
  if (mob){ const M = S.mob || {}; stage.style.left = (M.side ?? 16) + 'px'; stage.style.top = (M.titleTop ?? 104) + 'px'; stage.style.width = (W - 2 * (M.side ?? 16)) + 'px'; stage.style.transform = '';
    stage.style.transform = '';   /* (7 Dec, Krispin) no shrink to fit: the list scrolls instead */
    listEl.style.height = Math.max(80, H - (M.titleTop ?? 104) - listEl.offsetTop - (M.bottom ?? 24)) + 'px';
    // the chain line runs through the six dots
    const its = [...aEls, ...bEls], first = its[0], last = its[its.length - 1]; lnEl.style.left = '8px'; lnEl.style.top = (first.offsetTop + 9) + 'px'; lnEl.style.height = (last.offsetTop - first.offsetTop) + 'px';
    headEl.style.top = (M.titleTop ?? 104) + 'px'; headEl.style.setProperty('--fh', (M.titlePx ?? 30) + 'px'); headEl.style.setProperty('--fs', (M.subPx ?? 15) + 'px'); fitK = 1; lsApply(); return; }
  listEl.style.height = ''; inEl.style.transform = ''; listEl.style.maskImage = listEl.style.webkitMaskImage = ''; LS.max = 0; LS.s = 0;
  // mobile order: A then B in one list; desktop: two columns
  stage.style.width = ''; const k = Math.min(W / 1440, H / 900); fitK = k;
  /* (15 Dec, Octo, AS-224) as the hero's stage: on Safari 18+ a scale above 1 goes as CSS zoom (crisp type), else as the transform. With zoom the
     element's own left and top are zoomed too, so they are set in unzoomed px */
  { const z = k > 1 && (window.__axBigZoom ? window.__axBigZoom() : (() => { const ua = navigator.userAgent; return /AppleWebKit/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/.test(ua) && +((ua.match(/Version\/(\d+)/) || [])[1] || 0) >= 18; })()), lf = (W - 1440 * k) / 2, tp = (H - 900 * k) / 2;
    stage.style.zoom = z ? k.toFixed(4) : ''; stage.style.transform = z ? '' : `scale(${k.toFixed(4)})`; stage.style.left = (z ? lf / k : lf).toFixed(1) + 'px'; stage.style.top = (z ? tp / k : tp).toFixed(1) + 'px'; }
  const hd = G.dot / 2; aEls.forEach(e => { e._dot.style.left = (G.aC - hd - G.aX) + 'px'; e._dot.style.top = (G.dotY - hd) + 'px'; }); bEls.forEach(e => { e._dot.style.left = (G.bC - hd - G.bX) + 'px'; e._dot.style.top = (G.dotY - hd) + 'px'; });
  // connectors: vertical, dot centre to dot centre, two per column (A top-middle, A middle-bottom, B top-middle, B middle-bottom)
  segEls.forEach((e, j) => { const x = j < 2 ? G.aC : G.bC, r = j % 2; e.style.left = (x - 0.5) + 'px'; e.style.top = (G.rows[r] + G.dotY) + 'px'; e.style.height = (G.rows[r + 1] - G.rows[r]) + 'px'; });
  // title proxy for Insights: the slabs' layout values (gw 1470, gh 638 at the default gaps)
  const gw = 3 * 442 + 2 * S.gapX, gh = 168 + 2 * 169 + 2 * S.gapY + (S.gapY2 ?? 0), Hs = 313 + gh + 140, ko = Math.min((W * 0.9) / gw, H / Hs) * S.scale;
  headEl.style.top = ((H - Hs * ko) / 2 + 92 * ko).toFixed(1) + 'px'; headEl.style.setProperty('--fh', (64 * ko).toFixed(1) + 'px'); headEl.style.setProperty('--fs', (28 * ko).toFixed(1) + 'px');
  voidEl.style.background = S.seaVoid ? `radial-gradient(ellipse ${860 * k}px ${540 * k}px at 50% 53%,rgba(0,19,52,${S.seaVoidA}) 0%,rgba(0,19,52,${S.seaVoidA * 0.95}) 62%,rgba(0,19,52,0) 100%)` : '';
}
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const R = (a, b, p) => sm((p - a) / Math.max(1e-6, b - a));
const MV = { roomOut: 0, titleOut: 0, cov: false }, TT = { last: null, up: 0, k: null };
// targets for the main scene's morph: screen px of the surface's points per band (top first). The main scene maps the room's particles
// onto them top to bottom, each band's share by its size. No fall (fallPx 0), no wall
function targets(){
  if (!built) build(); camSet(); grp.updateMatrixWorld(true);
  const P = pts.geometry.attributes.position, AR = pts.geometry.attributes.aArr, KK = pts.geometry.attributes.aK, W = innerWidth, H = innerHeight, v = new THREE.Vector3(), t = U.uT.value * S.seaSpeed;
  // (4 Dec, Krispin 19:36) every on-screen point of the lines (no sampling), with its index: each room particle gets its own point and the
  // point stays hidden until that particle lands on it (assign); points no particle goes to fade in during the forming
  const out = [], idx = [], step = Math.max(1, S.seaTgtStep ?? 1);
  for (let i = 0; i < P.count; i += step){ if (KK.getX(i) > 0.5) continue; const [x, y3, z] = W3(P.getX(i), P.getZ(i), t); v.set(x, y3, z).applyMatrix4(grp.matrixWorld).project(cam);
    if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || v.z > 1) continue; out.push((v.x + 1) / 2 * W, (1 - v.y) / 2 * H, AR.getX(i)); idx.push(i); }
  const AS = pts.geometry.attributes.aAsg;
  return { pts: out, idx, cards: [], wall: [], lock: U.uLock.value, fallPx: 0, assign(list){ const a = AS.array; a.fill(0); for (let j = 0; j < list.length; j++) a[idx[list[j]]] = 1; AS.needsUpdate = true; } };
}
// Contact (O): where the surface's points sit on screen at the end of Insights, so ocean.js turns them into the sea. [x, y, b], NDC
/* (5 Dec, 19:02) the read as a generator, so the O ending can spread it over frames (ocean.js wallGen); __axWallSnap runs it at once */
window.__axWallSnapGen = function* (maxN){   // (5 Dec) maxN: how many sea points at most (the O ending takes the whole sea)
  if (!pts) return null; camSet(); grp.updateMatrixWorld(true);
  const P = pts.geometry.attributes.position, BB = pts.geometry.attributes.aB, v = new THREE.Vector3(), out = [], step = Math.max(1, Math.floor(P.count / (maxN || 60000)));
  for (let i = 0, n = 0; i < P.count; i += step, n++){ if ((n & 8191) === 8191){ yield 0; camSet(); grp.updateMatrixWorld(true); } const t = U.uT.value * S.seaSpeed, [x, y3, z, y] = W3(P.getX(i), P.getZ(i), t); v.set(x, y3, z).applyMatrix4(grp.matrixWorld).project(cam);
    if (Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05 || v.z > 1) continue; const crest = Math.min(1, Math.max(0, (y / Math.max(0.001, S.seaAmp) + 0.4) / 1.4)); out.push(v.x, v.y, BB.getX(i) * S.seaBright * (0.55 + S.seaCrest * crest)); }
  return new Float32Array(out); };
window.__axWallSnap = (maxN) => { const g = window.__axWallSnapGen(maxN); let r; while (!(r = g.next()).done); return r.value; };
function frame(){
  /* (5 Dec, Krispin's recording "M", 60 fps) two one-frame faults at the hand-over with the room:
     down: the sea's canvas was shown before it drew, so for about 50 ms it still held its last frame from the previous pass (the
     room at full brightness, centre view) over the zone view; it now shows only after a fresh draw (end of this function).
     up: as M p reached 0 the canvas hid, but the room stayed hidden for one more frame (lm.js released it in its own loop): one
     empty frame. The room is released here, before the hero draws */
  const on = mp > 0.0005; if (on !== shown){ shown = on; if (on){ if (!built) build(); needShow = true; } else { wrapEl.style.visibility = 'hidden'; needShow = false; if (window.__axLMFrame) window.__axLMFrame(0); } }
  MV.roomOut = R(0, S.mRoom, mp); MV.titleOut = R(0, S.mTOut, mp);
  if (!on) return;
  cv.style.opacity = String(1 - (window.__axSeaFade || 0)); U.uP.value = mp; U.uBrk.value = R(S.seaBrk0 ?? 0.3, S.seaBrk1 ?? 0.9, Math.min(1, window.__axOP || 0));   /* (5 Dec) __axSeaFade: the O ending fades the sea out (ocean.js) */ if (TT.hw != null) U.uHW.value = TT.hw;
  const np = Math.min(1, (window.__axNP || 0) * S.nWallK), no = R(0.05, 0.4, np); U.uNOut.value = no;
  // N: the view pulls back a little while the Insights cards come in; the surface stays
  /* (4 Dec, Krispin 13:26) more organic: the move runs over most of N (seaNCam0 to seaNCam1 of N's own progress, not the wall's 0.9 pace),
     starts softly and ends in a long slowdown (power seaNEaseOut), so the copy and the cards (in at 0.78) arrive while it is still settling */
  // (4 Dec, Krispin 13:53) no thinning at the footer (it read as waves fading in on the way back): a soft navy edge on top of the footer covers
  // the sea's bottom as the footer rises (astraeus-hero.css .ax-footer::before). uFoot stays 0; seaFootThin 1 brings the thinning back
  if (S.seaFootThin){ const fq = window.__axFootQ || 0, f2 = Math.min(1, fq / 0.12); U.uFoot.value = f2 * f2 * (3 - 2 * f2); } else U.uFoot.value = 0;
  { const op = Math.min(1, window.__axOP || 0), u = (S.seaOCam ?? 1) ? R(S.seaOCam0 ?? 0.02, S.seaOCam1 ?? 0.9, op) : 0;
    camO = (S.seaCamEase ?? 0) ? (1 - Math.pow(1 - u, S.seaNEaseOut ?? 2)) * (u < 0.3 ? (u / 0.3) * (u / 0.3) * (3 - 2 * u / 0.3) : 1) : u; }
  if (S.seaNCam ?? 1){ const u = R(S.seaNCam0 ?? 0.15, S.seaNCam1 ?? 1, Math.min(1, window.__axNP || 0)); camT = (S.seaCamEase ?? 0) ? (1 - Math.pow(1 - u, S.seaNEaseOut ?? 3)) * (u < 0.3 ? (u / 0.3) * (u / 0.3) * (3 - 2 * u / 0.3) : 1) : u;   /* (4 Dec, Krispin 13:53) the camera follows the section's progress: the glide's one curve shapes the move (seaCamEase 1: the earlier own easing) */ grp.scale.setScalar(1); const c = camSet(); U.uFocus.value = S.seaFocus * c.d / c.d0 + ((S.seaOFocus ?? 13) - S.seaFocus * c.d / c.d0) * camO; }
  else { camT = 0; camSet(); grp.scale.setScalar(1 / (1 + S.nZoom * R(0.2, 0.7, np))); U.uFocus.value = S.seaFocus; }
  camRec();
  // title: in as the room's leaves; scrolling up it leaves before the room forms (as before)
  if (mp < (TT.last ?? mp) - 1e-4) TT.up = 1; else if (mp > (TT.last ?? mp) + 1e-4) TT.up = 0; TT.last = mp;
  const ktD = R(S.mT0, S.mT1, mp), ktU = R(S.mTUp0, S.mTUp1, mp * U.uK0.value);
  TT.k = TT.k == null ? ktD : (TT.up ? Math.min(TT.k, ktU) : Math.max(TT.k, ktD)); TT.k = Math.min(TT.k, ktD > 0 || TT.up ? 1 : 0);
  const kt = (TT.up ? TT.k : Math.max(TT.k, ktD)) * (1 - no), ty = '';   // (6 Dec, Krispin 11:26) the title and subtitle fade in place: no upward move
  [h2El, subEl].forEach(e => { e.style.opacity = kt.toFixed(3); e.style.transform = ty; });
  // copy: SOC 2 once the surface has formed, then column A down its chain line (one, then two), then column B
  const io = (e, a) => { const o = R(a, a + S.cLen, mp) * (1 - no); e.style.opacity = o.toFixed(3); e.style.transform = `translateY(${((1 - o) * 10).toFixed(1)}px)`; };
  { const cs = (S.cMech ?? 1) && !tsMob() ? (S.cSocMech ?? 0.6) : S.cSoc; io(socEl, cs); io(badgeEl, cs + 0.02); }   // (4 Dec) SOC 2 first, ahead of the links
  if ((S.cMech ?? 1) && !tsMob()){
    /* (4 Dec, Krispin 14:30) mechanical, as the slabs' links were: in each column (A, then B) a dot and its item come in, the link draws
       down to the next dot, and only when it arrives does that dot come in and the next link start. cMechA start, cDotIn per item, cLinkIn per link */
    const fi = S.cDotIn ?? 0.028, fl = S.cLinkIn ?? 0.045, colLen = 3 * fi + 2 * fl, t0 = S.cMechA ?? 0.64;   // (4 Dec, 14:45) 50% slower: each dot and link 1.5 times as long; starts earlier so B ends at 0.99
    [aEls, bEls].forEach((els, c) => { const s0 = t0 + c * colLen;
      els.forEach((e, i) => { const a = s0 + i * (fi + fl), o = R(a, a + fi, mp) * (1 - no); e.style.opacity = o.toFixed(3); e.style.transform = ''; });
      [0, 1].forEach(r => { const a = s0 + r * (fi + fl) + fi, g = R(a, a + fl, mp), sg = segEls[c * 2 + r]; sg.style.transform = `scaleY(${g.toFixed(3)})`; sg.style.opacity = (1 - no).toFixed(3); }); }); }
  else { aEls.forEach((e, i) => io(e, S.cA + i * S.cStep)); bEls.forEach((e, i) => io(e, S.cB + i * S.cStep));
  // (4 Dec, Sara: connectors fall in left to right) column A first, then B; each segment draws down from one item to the next as it appears
  segEls.forEach((e, j) => { const a = (j < 2 ? S.cA : S.cB) + (j % 2) * S.cStep, g = R(a + 0.02, a + S.cStep + 0.02, mp); e.style.transform = `scaleY(${g.toFixed(3)})`; e.style.opacity = (1 - no).toFixed(3); }); }
  const lg = R(S.cA + 0.02, S.cA + 2 * S.cStep + 0.02, mp); lnEl.style.transform = `scaleY(${lg.toFixed(3)})`; lnEl.style.opacity = (1 - no).toFixed(3);
  voidEl.style.opacity = (R(S.cSoc - 0.05, S.cSoc + 0.05, mp) * (1 - no)).toFixed(3);
  LS.no = no; if (tsMob()){ if (mp < 0.5 || no > 0.5) LS.s = 0; lsApply(); }   /* (8 Dec) M is always reached with the column at its top, from either side */
  if (needShow){ needShow = false; if (!MV.cov){ if (window.__axLMFrame) window.__axLMFrame(mp); draw(); } wrapEl.style.visibility = MV.cov ? 'hidden' : 'visible'; }
}
function lsApply(){ if (!tsMob()) return; const vis = listEl.clientHeight; LS.max = Math.max(0, inEl.offsetHeight - vis); LS.s = Math.max(0, Math.min(LS.max, LS.s));
  inEl.style.transform = `translateY(${(-LS.s).toFixed(1)}px)`;
  const fT = Math.min(16, LS.s), fB = Math.min(48, LS.max - LS.s), g = `linear-gradient(to bottom, transparent 0, #000 ${fT.toFixed(1)}px, #000 ${(vis - fB).toFixed(1)}px, transparent ${vis}px)`;
  if (listEl.style.maskImage !== g){ listEl.style.maskImage = g; listEl.style.webkitMaskImage = g; } }
// (7 Dec, Krispin) the list takes the scroll while it can move (registered before the page's own handlers, which it then stops); at
// either end the scroll goes on to the page (N below, the room above)
{ const can = d => tsMob() && shown && !MV.cov && mp > 0.97 && LS.no < 0.02 && ((d > 0 && LS.s < LS.max - 0.5) || (d < 0 && LS.s > 0.5));
  const eat = e => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('wheel', e => { if (!can(e.deltaY)) return; eat(e); LS.s += e.deltaY; lsApply(); }, { passive: false, capture: true });
  /* (8 Dec, Krispin) a slight roadblock at either end: a swipe that starts with the column at its end is held for lsBlockPx (80) of travel
     before the page takes it (on to N, or back to the room); the swipe that brings the end into view stops there */
  let ty = null, ty0 = null, own = null;
  const atEnd = d => tsMob() && shown && !MV.cov && mp > 0.97 && LS.no < 0.02 && ((d > 0 && LS.s >= LS.max - 0.5) || (d < 0 && LS.s <= 0.5));
  addEventListener('touchstart', e => { ty = ty0 = e.touches[0] ? e.touches[0].clientY : null; own = null; }, { passive: true, capture: true });
  addEventListener('touchmove', e => { if (ty === null || !e.touches[0]) return; const y = e.touches[0].clientY, d = ty - y;
    if (own === null){ if (Math.abs(d) < 4) return; own = can(d) ? 'list' : atEnd(d) ? 'block' : false; }
    if (own === 'block'){ if (Math.abs(ty0 - y) < (S.lsBlockPx ?? 80)){ eat(e); return; } own = false; return; }
    if (!own) return; eat(e); LS.s += d; ty = y; lsApply(); }, { passive: false, capture: true });
  addEventListener('touchend', e => { if (own) e.stopImmediatePropagation(); ty = ty0 = null; own = null; }, { capture: true }); }
const t0 = performance.now();
// (4 Dec, Krispin 14:03) scroll log: every sea frame (when drawn, the gap, the draw time, the wave clock, progress and camera), so a freeze shows
let seaSkip = 0; let gLast = t0, gPrev = 0, gS = 0, gClock = 0, gHave = false; const gV = new THREE.Vector3(), gLp = new THREE.Vector3(), gCv = new THREE.Vector3();
// (4 Dec, 14:54) and the sea's own graphics time (GPU ms, from a timer query; -1 while not available), read a frame or two later
const GQ = (() => { const gl = renderer.getContext(), ext = gl.getExtension && gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext || !gl.createQuery) return null;
  const pend = []; let last = -1; return { begin(){ const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); return q; }, end(q){ gl.endQuery(ext.TIME_ELAPSED_EXT); pend.push(q); },
    read(){ while (pend.length && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)){ const q = pend.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) last = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); } return last; } }; })();
/* (6 Dec) seaFrame: one sea frame. Normally the sea's own loop runs it (before the hero draws). While the room's layer drives the way back
   (__axLLive.seaHost) the hero runs it right after its own draw, so the transition uses this frame's M progress and camera */
/* (6 Dec, Krispin 11:49: the floating particles shake while the camera moves) the camera's speed (it offsets the floating particles, uLag)
   and the forming's speed (the wave gust) were measured as the camera's move between two sea frames divided by the time between those
   sea frames. The camera is moved in the page's step, one frame earlier, so with uneven frame times (10, 20, 30 ms) each move was divided
   by the next frame's time: the speed read 0.3 to 3 times its true value from frame to frame and the floating particles jumped by up to
   about 10 px. Now each camera place is recorded with the time of the step that set it (camRec), and the speed is the move between the
   last two steps divided by the time between those same steps */
function camRec(){ const t = stepT || performance.now(); grp.updateMatrixWorld(); cam.updateMatrixWorld(); const lp = grp.worldToLocal(cam.getWorldPosition(new THREE.Vector3())), r = mp + camT + camO;
  if (!cS.ok){ cS.p.copy(lp); cS.pp.copy(lp); cS.t = t; cS.pt = t; cS.r = r; cS.pr = r; cS.ok = true; return; }
  if (t === cS.t){ cS.p.copy(lp); cS.r = r; return; }
  cS.pp.copy(cS.p); cS.pt = cS.t; cS.pr = cS.r; cS.p.copy(lp); cS.t = t; cS.r = r; }
function seaFrame(now){ if (!shown || MV.cov){ seaSkip++; gHave = false; cS.ok = false; gPrev = mp + camT + camO; return; } { const dt = Math.min(0.05, Math.max(0, ((now || t0) - gLast) / 1000)); gLast = now || t0;
    // (4 Dec, Krispin 15:15, A) wave gust: the sea's own clock runs faster while the camera or the forming moves (up to seaGust times), easing back as it lands
    const pr = mp + camT + camO, sdt = (cS.t - cS.pt) / 1000, v = cS.ok && sdt > 0 ? Math.abs(cS.r - cS.pr) / sdt : 0; gPrev = pr; gS += (Math.min(1, v / S.seaGustRef) - gS) * (1 - Math.exp(-dt / S.seaGustTau));
    // (4 Dec, Krispin 19:36) the waves hold still while they form (M below full), so the room particles land exactly on their points; they roll on from there
    if (mp < 0.9995 && (S.seaHold ?? 0)) gClock = U.uT.value; else gClock += dt * (1 + (S.seaGust - 1) * gS); U.uT.value = gClock;
    // (B) the camera's speed in the surface's own space, smoothed; the loose particles are offset against it
    if (cS.ok && dt > 0){ if (sdt > 0) cV.copy(cS.p).sub(cS.pp).divideScalar(sdt); else cV.set(0, 0, 0); gCv.lerp(cV, 1 - Math.exp(-dt / S.seaLagTau)); } gHave = true;
    U.uLag.value.copy(gCv).multiplyScalar(-S.seaLag); if (U.uLag.value.length() > S.seaLagMax) U.uLag.value.setLength(S.seaLagMax); } const q0 = performance.now(), logOn = !!(window.__axTRon && window.__axTRon()), gq = logOn && GQ ? GQ.begin() : null; if (window.__axLMFrame) window.__axLMFrame(mp); draw(); if (gq) GQ.end(gq);
  if (logOn) window.__axTRframe('Sea', now || q0, 0, [performance.now() - q0, U.uT.value, mp, camT, camO, window.__axOP || 0, shown ? 1 : 0, MV.cov ? 1 : 0, seaSkip, GQ ? GQ.read() : -1]); seaSkip = 0; }
(function loop(now){ requestAnimationFrame(loop); const RL = window.__axLLive; if (RL && RL.on && RL.seaHost) return; seaFrame(now); })();
let rT = 0; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (built) build(); else fit(); }, 150); });
function cover(b){ b = !!b; if (b === !!MV.cov) return; MV.cov = b; wrapEl.style.visibility = shown && !b ? 'visible' : 'hidden'; if (!b && shown && built) draw(); }
/* (4 Dec, Krispin 19:27, perf test) hold Alt and press 1 to 5 to switch one recent sea change off and on (0: all back on). Each switch is
   written to the scroll log ('sea test'), so the sea GPU ms per setting can be read from one log. 1 minimum size 3 px, 2 the 20% extra
   loose particles, 3 brightness 6.5 (off: 4.5), 4 4x edge smoothing of the sea layer (MSAA), 5 pale crests */
{ const T = { minpx: 1, loose: 1, bright: 1, msaa: 1, crest: 1 }, keys = ['minpx', 'loose', 'bright', 'msaa', 'crest'];
  let tag = null; const show = () => { if (!tag){ tag = document.createElement('div'); tag.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;font:12px/1.3 monospace;color:#fff;background:rgba(0,0,0,.6);padding:4px 6px;pointer-events:none'; document.body.appendChild(tag); }
    tag.textContent = 'sea test: ' + keys.map((k, i) => (i + 1) + ' ' + k + ' ' + (T[k] ? 'on' : 'OFF')).join(' | '); };
  const apply = () => { U.uMinPx.value = T.minpx ? (S.seaMinPx ?? 0) : 0; U.uLooseKeep.value = T.loose ? 1 : 0.3 / 0.36; U.uBright.value = T.bright ? S.seaBright : 4.5; U.uCrT.value = T.crest ? (S.seaCrestTint ?? 0) : 0;
    const smp = T.msaa ? (S.seaMSAA ?? 4) : 0; if (seaRT.samples !== smp){ const w = seaRT.width, h = seaRT.height; seaRT.dispose(); seaRT = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: smp }); seaOutS.children[0].material.uniforms.tD.value = seaRT.texture; }
    show(); if (window.__axTRmark) window.__axTRmark('sea test', keys.map(k => k + (T[k] ? '+' : '-')).join(' ')); };
  addEventListener('keydown', e => { if (!e.altKey) return; const m = /^Digit([0-5])$/.exec(e.code); if (!m) return; e.preventDefault(); const n = +m[1]; if (n === 0) keys.forEach(k => { T[k] = 1; }); else T[keys[n - 1]] ^= 1; apply(); }); }
/* (4 Dec, L to M fresh build) lm.js draws the transition in this layer: its scene, camera, renderer and a frame call */
window.__axSeaCore = { S, get mat(){ return mat; }, get shown(){ return shown; },
  ndc(){ if (!built) build(); camSet(); grp.updateMatrixWorld(true); const P = pts.geometry.attributes.position, n = P.count, o = new Float32Array(n * 3), v = new THREE.Vector3(), t = U.uT.value * S.seaSpeed;
    for (let i = 0; i < n; i++){ const [x, y3, z] = W3(P.getX(i), P.getZ(i), t); v.set(x, y3, z).applyMatrix4(grp.matrixWorld).project(cam); o[i * 3] = v.x; o[i * 3 + 1] = v.y; o[i * 3 + 2] = (Math.abs(v.x) <= 1.02 && Math.abs(v.y) <= 1.02 && v.z < 1) ? 1 : 0; } return o; },
  // (5 Dec, Krispin 13:24, item 4) the same as ndc() in slices: yields every 4096 particles so lm.js can spread it over frames (the camera and
  // the wave clock are taken once, at the start)
  *ndcGen(){ if (!built){ if (!bGen) bGen = buildGen(); while (!bGen.next().done) yield; bGen = null; } camSet(); grp.updateMatrixWorld(true); const P = pts.geometry.attributes.position, n = P.count, o = new Float32Array(n * 3), v = new THREE.Vector3(), t = U.uT.value * S.seaSpeed, M = grp.matrixWorld.clone(), cc = cam.clone();
    for (let i = 0; i < n; i++){ const [x, y3, z] = W3(P.getX(i), P.getZ(i), t); v.set(x, y3, z).applyMatrix4(M).project(cc); o[i * 3] = v.x; o[i * 3 + 1] = v.y; o[i * 3 + 2] = v.z < 1 ? ((Math.abs(v.x) <= 1.02 && Math.abs(v.y) <= 1.02) ? 1 : 0.5) : 0; if ((i & 4095) === 4095) yield; } return o; },   /* (5 Dec 14:17) 0.5: in front of the camera, off screen (lm.js takes those within its margin) */
  get built(){ return built; }, get camTO(){ return camT + camO; },
  get outU(){ return seaOutS.children[0].material.uniforms; }, THREE, scene, cam, renderer, grp, U, get pts(){ return pts; }, draw(){ draw(); }, show(on){ wrapEl.style.visibility = on ? 'visible' : 'hidden'; cv.style.opacity = '1'; } };
window.__axMHook = { seaFrame: now => seaFrame(now), prebuild(){ if (built) return false; build(); return true; }, prebuildStep(ms){ if (built) return true; if (!bGen) bGen = buildGen(); const t0 = performance.now(); while (performance.now() - t0 < ms){ if (bGen.next().done){ bGen = null; return true; } } return false; }, cover, step(o){ stepT = +o.t || performance.now(); mp = Math.min(1, Math.max(0, +o.p || 0)); U.uK0.value = o.k ?? 1; TT.hw = o.w; frame(); }, targets, get p(){ return mp; }, get roomOut(){ return MV.roomOut; }, get titleOut(){ return MV.titleOut; } };
fit();
}
