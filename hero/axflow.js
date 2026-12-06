// (4 Dec, Krispin 11:57) the hero's cursor trail (cursor.curMode 2, QA 5) for the scenes drawn in their own canvases (M and N sea,
// O ocean). Same method and the same cursor settings as the hero: the pointer's recent movement is kept in a small screen image
// that fades (curFlowTau s), and each particle is carried by what is stored where it sits. Nothing moves while the pointer rests.
// One pointer state for the page; each renderer keeps its own flow image (textures do not cross WebGL contexts).
const P = window.__axFlowPtr || (window.__axFlowPtr = (() => {
  const s = { tx: 0, ty: 0, x: 0, y: 0, ton: 0, on: 0, seen: false };
  addEventListener('pointermove', e => { s.tx = e.clientX / innerWidth * 2 - 1; s.ty = 1 - e.clientY / innerHeight * 2; if (!s.seen){ s.x = s.tx; s.y = s.ty; s.seen = true; } s.ton = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { s.ton = 0; });
  addEventListener('blur', () => { s.ton = 0; });
  return s;
})());

export const FLOW_GLSL = `uniform sampler2D tFlow; uniform float uCurOn, uCurVar, uTanHalf;
  // carries a view-space position by the stored movement where it sits on screen; own: this particle's share (seed 0..1)
  vec4 axFlow(vec4 mv, mat4 pm, float seed){
    if (uCurOn < 0.001) return mv;
    vec4 cp = pm * mv; vec2 suv = cp.xy / cp.w * 0.5 + 0.5;
    if (suv.x <= 0.0 || suv.x >= 1.0 || suv.y <= 0.0 || suv.y >= 1.0) return mv;
    vec2 f = texture2D(tFlow, suv).xy; float own = mix(1.0, 0.15 + 1.7 * fract(seed * 13.7), uCurVar);
    mv.xy += f * uCurOn * own * cp.w * uTanHalf; return mv; }`;

export function makeFlow(THREE, renderer, cfg){
  const C = (cfg && cfg.cursor) || {};
  const mk = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const T = [mk(), mk()]; let i = 0, w = 0, h = 0, px = null, py = null, fresh = true, last = 0;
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
        float g = exp(-dot(dv, dv) / (uR * uR)) * uK * uS * smoothstep(0.0, 0.002, sp);
        vec2 st = length(uV) > 1e-5 ? uV / length(uV) * sp : vec2(0.0);
        vec2 o = mix(prev, st, clamp(g, 0.0, 1.0)); if (dot(st, st) > 1e-10 && dot(prev, prev) > dot(st, st) && g > 0.0) o = mix(prev, st, clamp(g, 0.0, 1.0) * 0.2);
        float l = length(o); if (l > uCap) o *= uCap / l;
        gl_FragColor = vec4(o, 0.0, 1.0);
      }` })));
  const uniforms = { tFlow: { value: T[0].texture }, uCurOn: { value: 0 }, uCurVar: { value: C.curVar ?? 0.6 }, uTanHalf: { value: Math.tan(17.5 * Math.PI / 180) } };
  // call once per drawn frame, before rendering the scene; cam: the scene's perspective camera
  function step(cam, now){
    now = now ?? performance.now(); const dt = last ? Math.min(0.1, Math.max(1e-3, (now - last) / 1000)) : 1 / 60; last = now;
    const on = (C.curMode ?? 2) > 0.5 && (C.curOn ?? 1) && !matchMedia('(hover: none)').matches;
    const k = Math.min(1, (C.curEase ?? 0.21) * Math.min(3, dt * 60)); P.x += (P.tx - P.x) * k; P.y += (P.ty - P.y) * k; P.on += (P.ton - P.on) * k;
    uniforms.uCurOn.value = on ? P.on : 0; uniforms.uCurVar.value = C.curVar ?? 0.6; if (cam) uniforms.uTanHalf.value = Math.tan(cam.fov * Math.PI / 360);
    if (!on){ px = null; fresh = true; return; }
    const asp = innerWidth / Math.max(1, innerHeight), nw = 192, nh = Math.max(64, Math.round(192 / asp));
    if (nw !== w || nh !== h){ w = nw; h = nh; T[0].setSize(w, h); T[1].setSize(w, h); fresh = true; }
    const bx = P.x * asp, by = P.y; if (px === null){ px = bx; py = by; }
    const gain = C.curFlowGain ?? 0.02;
    U2.tPrev.value = T[i].texture; U2.uClr.value = fresh ? 1 : 0; fresh = false;
    U2.uFade.value = Math.exp(-dt / Math.max(0.05, C.curFlowTau ?? 0.173)); U2.uK.value = 1 - Math.exp(-dt / 0.03);
    U2.uA.value.set(px, py); U2.uB.value.set(bx, by); U2.uV.value.set((bx - px) / dt * gain, (by - py) / dt * gain);
    U2.uR.value = C.curFlowR ?? 0.1; U2.uAsp.value = asp; U2.uCap.value = C.curFlowCap ?? 0.036; U2.uS.value = P.ton && P.on > 0.01 ? 1 : 0;
    px = bx; py = by; i ^= 1;
    const prevT = renderer.getRenderTarget(); renderer.setRenderTarget(T[i]); renderer.render(sc, cm); renderer.setRenderTarget(prevT);
    uniforms.tFlow.value = T[i].texture;
  }
  return { uniforms, step };
}
