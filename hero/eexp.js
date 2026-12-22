// (23 Nov) E product screens, concept C (orbit round the sphere), carried over from Sandbox 03 (fixed to 'c' here).
// Sandbox 03 notes: Two concepts, switchable: 'a' (LoanPro: list plus one large screen)
// and 'c' (Hatom: screens on an orbit round the sphere). The engine calls step() every frame from E1 to E4 while on() is true.
(function(){
  const sm = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const q5 = k => { k = Math.min(1, Math.max(0, k)); return k * k * k * (k * (k * 6 - 15) + 10); };
  const st = { mode: 'c', cnt: null, dots: null, base: null };
  const FIG = () => { const h = window.axHero, c = h && h.config && h.config.story; return !(c && c.eFig === 0) && !document.querySelector('.ax-mobile'); };   // (3 Dec) final copy layout (desktop)
  const SPH = { a: { eSphX: 5.5, eSphR: 2.2 }, c: { eSphX: 2.27, eSphR: 2.35 }, e: { eSphX: 5.5, eSphR: 2.2 }, h: { eSphX: 2.27, eSphR: 2.04 } };   // sphere place and size from E2 per concept

  function applySphere(){
    const h = window.axHero; if (!h || !h.config) return false;
    const cfg = JSON.parse(JSON.stringify(h.config)), s = SPH[st.mode];
    if (!s) return true;
    if (!st.base) st.base = { eSphX: cfg.story.eSphX, eSphR: cfg.story.eSphR };
    cfg.story.eSphX = s.eSphX; cfg.story.eSphR = s.eSphR; h.apply(cfg); return true;
  }
  function resetDom(o){
    o.nodes.forEach(N => { N.style.zIndex = ''; N.style.filter = ''; N.style.willChange = ''; N.style.transformOrigin = ''; delete N.dataset.kf; delete N.dataset.pr; });
    o.blocks.forEach(b => { b.style.display = ''; b.style.transform = ''; b.style.willChange = ''; const p = b.querySelector('p'); if (p){ p.style.maxHeight = ''; p.style.opacity = ''; p.style.overflow = ''; p.style.clipPath = ''; } });
  }
  // (24 Nov) the counter's space grows on the same curve as the title shrink (the engine's smoothstep of the first step), so the
  // column height, and with it the centred title, changes along one ease with no kink; the counter text fades in after the
  // title has started shrinking
  function counter(o, on, s){
    if (!st.cnt){ st.cnt = document.createElement('div'); st.cnt.style.cssText = 'font:500 14px/1 "Public Sans",sans-serif;letter-spacing:.08em;color:#EAB358;overflow:hidden;white-space:nowrap;translate:0 var(--etd,0px)'; o.blocks[0].parentNode.insertBefore(st.cnt, o.blocks[0]); }
    const e0 = Math.min(1, Math.max(0, o.cbE[0])), q = sm(e0), f = sm((e0 - 0.35) / 0.45);
    /* (3 Dec, final copy, Sara's Figma) the counter is on from E1 ("01 – 03"), Public Sans SemiBold 20 gold, 33 above the first item,
       and follows the title's fade */
    if (FIG()){ st.cnt.style.cssText = 'font:600 calc(var(--t-body)*.8*var(--tsc,1))/1.2 "Public Sans",sans-serif;letter-spacing:0;color:#EAB358;white-space:nowrap;margin:0 0 calc(var(--t-body)*1.32*var(--tsc,1))';
      st.cnt.style.opacity = o.title ? (o.title.style.opacity || '1') : '1'; st.cnt.textContent = '0' + (s + 1) + ' \u2013 03'; return; }
    st.cnt.style.display = e0 > 0.0005 ? '' : 'none';
    st.cnt.style.height = (14 * q).toFixed(2) + 'px'; st.cnt.style.marginBottom = (18 * q).toFixed(2) + 'px'; st.cnt.style.opacity = f.toFixed(3);
    if (e0 > 0.0005) st.cnt.textContent = '0' + (s + 1) + ' \u2014 03';
  }
  function place(N, x, cy, w, op, z, blur){
    const k = w / (+N.dataset.w), h = (+N.dataset.h) * k;
    N.style.visibility = op > 0.003 ? 'visible' : 'hidden'; N.style.opacity = op.toFixed(3);
    N.style.transform = `translate(${x.toFixed(1)}px,${(cy - h / 2).toFixed(1)}px)`; N.style.width = w.toFixed(1) + 'px'; N.style.height = h.toFixed(1) + 'px';
    N.style.setProperty('--pjpad', '0px'); N.style.zIndex = String(z); N.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
    const sc = N.firstElementChild.nextElementSibling; if (sc) sc.style.transform = `scale(${k.toFixed(4)})`;
  }
  // (1 Dec) QA: the snippet copy shook while the screens moved. Every frame the box was resized in layout and its content rescaled,
  // so the text was laid out and drawn again at a new size each frame (glyphs snap to the pixel grid differently at each size),
  // and the blur switched off with a small jump at the end. Here the content is drawn once at its front size (kF, changes only
  // with the window) and the screen moves and scales as one image on the graphics layer, so the copy keeps its shape while moving.
  function placeC(N, x, cy, w, kF, op, z, blur, rest){
    const w0 = +N.dataset.w, h0 = +N.dataset.h, bw = w0 * kF, bh = h0 * kF, s = w / bw;
    N.style.visibility = op > 0.003 ? 'visible' : 'hidden'; N.style.opacity = op.toFixed(3);
    if (N.dataset.kf !== kF.toFixed(4)){ N.dataset.kf = kF.toFixed(4); N.style.width = bw.toFixed(2) + 'px'; N.style.height = bh.toFixed(2) + 'px';
      const sc = N.firstElementChild.nextElementSibling; if (sc) sc.style.transform = `scale(${kF.toFixed(4)})`; }
    N.style.transformOrigin = '0 0'; N.style.willChange = 'transform,opacity,filter';
    // the graphics layer keeps the resolution it was first drawn at, so it is first drawn at full front size (3 frames, invisible)
    const pr = +(N.dataset.pr || 0); if (pr < 3){ N.dataset.pr = pr + 1; N.style.visibility = 'visible'; N.style.opacity = '0.004';
      N.style.transform = `translate3d(${x.toFixed(2)}px,${(cy - bh / 2).toFixed(2)}px,0) scale(1)`; N.style.filter = 'blur(0px)'; return; }
    // sub-pixel position while moving (smooth); as a screen comes to rest it eases onto whole pixels (at most half a pixel, over the
    // last few per cent of the move), as an image placed between pixels is drawn slightly soft
    let tx = x, ty = cy - bh * s / 2;
    /* (22 Dec, Octo, AS-219.5 and 6) desktop (rest -1). The easing onto whole pixels in the last few per cent of the move read as small
       settling steps, and the screen kept the soft bitmap it was moved with. Now it lands where it lands; once it has been still for
       0.15 s it glides the part-pixel over 0.3 s, then lets go of its graphics layer and blur, so the browser draws it sharp at the
       screen's own resolution. Any movement takes the layer back */
    if (rest < 0){ const now = performance.now(), L = N._ax || (N._ax = { x: 1e9, y: 0, s: 0, t: 0 }), mv = Math.abs(tx - L.x) > 0.02 || Math.abs(ty - L.y) > 0.02 || Math.abs(s - L.s) > 2e-5 || blur > 0.05;
      if (mv){ L.t = now; L.x = tx; L.y = ty; L.s = s; } const f = sm((now - L.t - 150) / 300);
      if (f > 0){ const q = innerWidth / Math.max(1, st.dbg.W) * (window.devicePixelRatio || 1); tx += (Math.round(tx * q) / q - tx) * f; ty += (Math.round(ty * q) / q - ty) * f; }
      if (f >= 1){ N.style.willChange = 'auto'; if (!L.on){ L.on = true; N.style.filter = 'none'; N.style.transform = `translate(${tx.toFixed(3)}px,${ty.toFixed(3)}px) scale(${s.toFixed(5)})`; } N.style.zIndex = String(z); return; }
      L.on = false; }
    if (rest > 0){ tx += (Math.round(tx) - tx) * rest; ty += (Math.round(ty) - ty) * rest; }
    N.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${s.toFixed(5)})`;
    // the blur is applied before the scale, so it is divided by the scale to keep its size on screen as before
    N.style.setProperty('--pjpad', '0px'); N.style.zIndex = String(z); N.style.filter = `blur(${Math.max(0, blur / Math.max(0.05, s)).toFixed(2)}px)`;
  }
  // layout shared by both concepts: margins follow the header logo; the copy column width follows the screen width;
  // the copy column is centred on the sphere's height (its visible box, smoothed so opening an item never jumps the title)
  function frame(o, cwK, kind){
    const { W } = o, L = parseFloat(o.copy.style.left) || 40, s9 = Math.min(W / 1440, o.H / 900), cw = FIG() ? 468 * s9 : Math.min(600, Math.max(360, W * cwK)), g = Math.min(96, Math.max(48, W * 0.045));   // (3 Dec) Figma: widest body 468
    o.copy.style.width = cw.toFixed(0) + 'px';
    // centring: the visible column (title top to the last item's bottom) is centred on the sphere's centre line. Its height is
    // measured each frame with the open body swapped for the longest body, so it stays constant between steps (no drift)
    const top0 = parseFloat(o.copy.style.top) || 0, tr = (window.__axBR || (e => e.getBoundingClientRect()))(o.title);
    let bot = -1e9, pNow = 0, pMax = 0;
    o.blocks.forEach(b => { const r = (window.__axBR || (e => e.getBoundingClientRect()))(b); if (r.height > 0.5) bot = Math.max(bot, r.bottom); const p = b.querySelector('p'); if (p) pMax = Math.max(pMax, p.scrollHeight); });
    pNow = st.shift || 0;   // (1 Dec) the open bodies above the last item, as moved by items()
    if (FIG()){ const off = tr.top - top0; o.copy.style.top = (o.H / 2 - 262 * s9 - off).toFixed(1) + 'px'; return { L, cw, g, R: o.W - L }; }   // (3 Dec) Figma: title top 188 of 900, kept through E1 to E4
    if (bot > tr.top){ const hgt = bot - tr.top - pNow + pMax, off = tr.top - top0;
      const top = Math.max(110, o.sph.y - hgt / 2 - off); o.copy.style.top = top.toFixed(1) + 'px'; }
    return { L, cw, g, R: o.W - L };
  }

  // items, the same in both concepts: all three titles from E2, the active item open, the others dim and closed, counter above
  function items(o, on, a, s){
    counter(o, on, s);
    // (1 Dec) QA "bump": the bodies opened to a fixed 160 px (real heights 104, 78, 78) in whole pixels, so one body finished
    // opening before the other started closing (the column went down, then up) and the end of each move stepped 1 px at a time.
    // Now each body opens by its own height, and the bodies take no layout room: the open part is shown with a clip and the items
    // below move by a sub-pixel transform, so the opening and closing run in step and every move glides.
    let y = 0; const fig = FIG(), tOp = o.title ? +(o.title.style.opacity || 1) : 1, e0 = Math.min(1, Math.max(0, o.cbE[0]));
    o.blocks.forEach((b, i) => {
      /* (3 Dec, Sara's Figma) the three titles show from E1 at 50%; the active one opens at 100% from E2; the body sits 16 below its
         title (p offset in CSS), so the items below move by the body height plus that gap */
      const act = Math.max(0, 1 - Math.abs(a - i)) * (fig ? e0 : 1), p = b.querySelector('p');
      b.style.display = ''; b.style.marginTop = ''; b.style.maxHeight = ''; b.style.overflow = ''; b.style.opacity = fig ? ((0.5 + 0.5 * act) * tOp).toFixed(3) : (on ? (0.35 + 0.65 * act) * Math.min(1, o.cbE[0] * 1.5) : 0); b.style.filter = 'none';
      b.style.willChange = 'transform'; b.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
      if (p){ p.style.overflow = 'visible'; p.style.maxHeight = '0px'; const h = p.scrollHeight + (fig ? parseFloat(getComputedStyle(p).top) || 0 : 0), k = act * h;
        p.style.clipPath = `inset(-4px -40px ${(-k).toFixed(2)}px -40px)`; p.style.opacity = act.toFixed(3); if (i < o.blocks.length - 1) y += k; }
    });
    st.shift = y;
  }

  // A: all three titles from E2; the active item open, the others dim and closed; one large screen, which crossfades per step
  function stepA(o){
    const { t, H, vis } = o, on = o.cbE[0] > 0.002, a = Math.min(2, Math.max(0, t - 1)), s = Math.round(a);
    items(o, on, a, s);
    const f = frame(o, 0.3, 'a'), x0 = f.L + f.cw + f.g, cy = o.sph.y;
    o.nodes.forEach((N, j) => {
      const ar = (+N.dataset.h) / (+N.dataset.w), w = Math.min(f.R - x0, 960, (H * 0.68) / ar);
      // in sequence, no overlap: the outgoing screen fades out over the first 45% of the step, the incoming one fades in over the
      // last 45% and settles 16 px up into place
      const d = j - a, k = d >= 0 ? sm((0.45 - d) / 0.45 + 0) : sm((0.45 + d) / 0.45), kin = d > 0 ? sm((1 - d - 0.55) / 0.45) : 1;
      const vis1 = d > 0 ? kin : (d < 0 ? sm((d + 0.45) / 0.45) : 1);
      const op = on && Math.abs(d) < 1 ? vis1 * sm(o.cbE[0] * 1.3) * vis : 0;
      place(N, x0, cy + (d > 0 ? 16 * (1 - kin) : 0), w, op, 20, 0);
    });
  }

  // C: the three screens sit on an orbit round the sphere; each step turns the orbit a third; the active screen faces front,
  // its centre on the sphere's centre line, level with the copy column
  function stepC(o){
    const { t, W, H, vis } = o, on = o.cbE[0] > 0.002, a = Math.min(2, Math.max(0, t - 1)), s = Math.round(a);
    items(o, on, a, s);
    const f = frame(o, 0.3, 'a');
    // front screen width follows the sphere's size on screen (it scales with the viewport): 1.85 x the sphere radius, at least
    // 420 px, at most 40% of the width and 55% of the height, and never reaching into the text column (48 to 96 px gap kept)
    // screens fade in on their own clock (not the scroll): a smoothed appear value follows the first step's progress with a
    // 0.6 s time constant; the front screen leads, the back screens follow 0.3 later; each rises 24 px, sharpens from an 8 px blur
    // and grows from 94% to full size as it comes in. Scrolling back up plays it in reverse.
    { const now = performance.now(), dt = st.tA ? Math.min(0.1, (now - st.tA) / 1000) : 0.016; st.tA = now;
      st.app = st.app == null ? o.cbE[0] : st.app + (o.cbE[0] - st.app) * (1 - Math.exp(-dt / 0.6)); }
    // (3 Dec, Krispin) the sphere is now larger (window.__axEGrow x its old size): the screens keep their old size (Sara: sphere only)
    // and their orbit stays 1.09 x the radius, centred on the sphere; the resting back screens are kept 24 px inside the screen
    const S = o.sph, sK = window.__axESphK || 1, G = Math.max(1, (window.__axEGrow || 1) / sK) * sK, rB = S.r / G,   /* (5 Dec) sK: the sphere's 10% reduction (eGrowK); the screens keep their size */ Ry = 0, app = st.app, ar0 = Math.max(...o.nodes.map(N => (+N.dataset.h) / (+N.dataset.w0 || +N.dataset.w)));
    // (24 Nov) a compacted screen keeps its content at the same size on screen: its width counts against its original width (data-w0)
    const wk = N => (+N.dataset.w) / (+N.dataset.w0 || +N.dataset.w);
    const clear = 2 * (S.x - (f.L + f.cw + f.g)), wF = Math.max(300, Math.min(Math.max(420, rB * 1.6), W * 0.4, (H * 0.55) / ar0, clear));
    const hc0 = (window.axHero && window.axHero.config && window.axHero.config.story) || {}, Rx = Math.min(S.r * 1.09, Math.max(rB * 1.09, (W - 24 - S.x - S.r * (hc0.pjCX ?? 0.05) - 0.1825 * wF) / 0.866));
    // ring turns right -> front -> left. E2: snippet 1 comes out from behind the sphere, swings round the right side to the
    // front; snippet 2 comes out from behind to wait at the back right. E3: 1 to back left, 2 to front, 3 comes out from behind
    // to the back right. E4: 3 to front, 2 to back left, 1 carries on round behind and comes out at the back right.
    // (27 Nov, Krispin) the orbit is centred on the sphere as seen: the visible particle cloud sits about 5% of the radius right of
    // (and 1% below) the projected centre (measured at 1440 x 900, 1512 x 783 and 2177 x 1224), so the screens sat slightly left
    const hc = (window.axHero && window.axHero.config && window.axHero.config.story) || {}, CX = S.r * (hc.pjCX ?? 0.05), CY = S.r * (hc.pjCY ?? 0.012);
    const TAU = 2 * Math.PI / 3;
    o.nodes.forEach((N, j) => {
      let th = Math.PI / 2 - (j - a) * TAU, em = 1;
      if (j === 0){ const e = sm(app / 0.85); th -= Math.PI * (1 - e); em = e; }
      else if (j === 1){ const e = sm((app - 0.2) / 0.8); th -= (Math.PI / 3) * (1 - e); em = e; }
      else { em = sm((th + Math.PI / 2) / (Math.PI / 3)); }             // snippet 3 hidden until it passes behind the sphere
      const d = (Math.sin(th) + 1) / 2;                                   // d 1 = front, 0 = back
      const sc = (0.42 + 0.58 * d * d) * (1 - 0.2 * (1 - d) / 0.75), w = wF * sc * wk(N), x = S.x + CX + Rx * Math.cos(th) - w / 2, cy = S.y + CY;
      // (24 Nov) hover: only the settled front screen responds; it grows 25% about its centre over 0.4 s, eased in and out
      // (smootherstep of a linear 0.4 s ramp, reversible midway), and comes above
      // everything. Pointer position is tested against the screen's box (the overlay does not take pointer events)
      const front = d > 0.97 && em > 0.99 && app > 0.98 && vis > 0.98, hk = front ? q5(st.hov || 0) : 0, w2 = w * (1 + 0.25 * hk), cy2 = cy;
      if (front){ const h = w2 * (+N.dataset.h) / (+N.dataset.w); st.fr = { x: x - (w2 - w) / 2, y: cy - h / 2, w: w2, h: h }; }   // the box as shown, so the edge does not flicker
      placeC(N, x - (w2 - w) / 2, cy2, w2, wF * wk(N) / (+N.dataset.w), app > 0.002 ? (0.35 + 0.65 * d) * em * vis : 0, 10 + Math.round(d * 10) + (hk > 0.001 ? 20 : 0), (1 - d) * 1.25 + 4 * (1 - em), -1);
    });
    { const now = performance.now(), dt = st.tH ? Math.min(0.1, (now - st.tH) / 1000) : 0.016; st.tH = now;
      const r = st.fr, /* (22 Dec, Octo, AS-237) on large screens the stage is scaled up: the pointer (screen px) is taken into the stage's own px first */
        q = innerWidth / Math.max(1, W), mx = st.mx / q, my = st.my / q, inside = !!r && st.mx != null && mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
      st.hov = Math.min(1, Math.max(0, (st.hov || 0) + (inside ? 1 : -1) * dt / 0.4)); st.fr = null; }
  }
  addEventListener('mousemove', e => { if (e.pointerType === 'touch') return; st.mx = e.clientX; st.my = e.clientY; }, { passive: true });
  document.addEventListener('mouseleave', () => { st.mx = null; });


  // shared: the entry from E1 to E2 runs on its own clock (0.6 s time constant), not the scroll, so screens fade in organically
  function appear(o){ const now = performance.now(), dt = st.tA ? Math.min(0.1, (now - st.tA) / 1000) : 0.016; st.tA = now;
    st.app = st.app == null ? o.cbE[0] : st.app + (o.cbE[0] - st.app) * (1 - Math.exp(-dt / 0.6)); return st.app; }
  function resetInner(N){ const sc = N.firstElementChild.nextElementSibling; N.style.overflow = ''; N.style.borderRadius = ''; N.style.boxShadow = ''; if (sc) sc.style.borderRadius = ''; }
  function cardBox(o, f){ const x0 = f.L + f.cw + f.g, wMax = Math.min(f.R - x0, 960);
    const ar = Math.max(...o.nodes.map(N => (+N.dataset.h) / (+N.dataset.w))); return { x0, w: Math.min(wMax, (o.H * 0.68) / ar), cy: o.sph.y }; }

  // E (stack): each new screen slides up from below over the last; earlier screens stay behind, smaller (8% per step), raised
  // (34 px per step) and dimmer, so by E4 the three screens form a stack
  function stepE(o){
    const { t, vis } = o, on = o.cbE[0] > 0.002, a = Math.min(2, Math.max(0, t - 1)), s = Math.round(a), app = appear(o);
    items(o, on, a, s); const f = frame(o, 0.3, 'a'), B = cardBox(o, f);
    o.nodes.forEach((N, j) => { resetInner(N);
      const d = a - j; if (!on || d <= -1){ place(N, B.x0, B.cy, B.w, 0, 0, 0); return; }
      const kin = d < 0 ? sm(1 + d) : 1, dep = Math.max(0, d), sc = 1 - 0.08 * dep, w = B.w * sc;
      // top-aligned stack (the screens differ in height): each screen's top sits 34 px above the one in front of it
      const arM = Math.max(...o.nodes.map(M => (+M.dataset.h) / (+M.dataset.w))), top = B.cy - B.w * arM / 2, hj = w * (+N.dataset.h) / (+N.dataset.w);
      const k0 = j === 0 ? sm(app / 0.8) : 1, y = top + hj / 2 - 34 * dep + (1 - kin) * o.H * 0.35 + (j === 0 ? 24 * (1 - k0) : 0);
      place(N, B.x0 + (B.w - w) / 2, y, w, kin * k0 * (1 - 0.3 * Math.min(2, dep)) * vis, 20 - Math.round(dep * 3), 0);
      N.style.filter = dep > 0.01 ? `brightness(${(1 - 0.25 * Math.min(2, dep)).toFixed(3)})` : '';
    });
  }

  // H (half orbit): each snippet comes out from behind the sphere as it turns: it starts small at the back of the sphere,
  // swings round the right side and comes to rest in front. Rest places: 1 top left, 2 top right, 3 bottom right, each with
  // its inner corner 20% of the radius off the sphere's centre. Snippets stay once in; when a newer one arrives, the older ones
  // shrink to 85% and go slightly out of focus. Each snippet runs on its own smoothed clock (0.6 s) following its step.
  function stepH(o){
    const { t, vis } = o, on = o.cbE[0] > 0.002, a = Math.min(2, Math.max(0, t - 1)), s = Math.round(a);
    items(o, on, a, s); const f = frame(o, 0.3, 'a');
    const S = o.sph, now = performance.now(), dt = st.tH ? Math.min(0.1, (now - st.tH) / 1000) : 0.016; st.tH = now;
    if (!st.h) st.h = [0, 0, 0];
    for (let j = 0; j < 3; j++) st.h[j] += (o.cbE[j] - st.h[j]) * (1 - Math.exp(-dt / 0.6));
    const QD = [[-1, -1], [1, -1], [1, 1]], off = S.r * 0.2, xMin = f.L + f.cw + f.g, pad = 24;
    o.nodes.forEach((N, j) => { resetInner(N);
      const p = st.h[j], ph = Math.PI * sm(p), e = sm(p);          // ph 0 = behind, pi = in front
      const ar = (+N.dataset.h) / (+N.dataset.w), wF = Math.min(S.r * 1.3, o.W * 0.3), hF = wF * ar, q = QD[j];
      // rest: the corner nearest the sphere's centre sits 20% of the radius off it, toward the snippet's quadrant (kept in frame)
      let fx = S.x + q[0] * off + (q[0] < 0 ? -wF : 0), fy = S.y + q[1] * off + (q[1] < 0 ? -hF : 0);
      fx = Math.min(Math.max(fx, xMin), o.W - pad - wF); fy = Math.min(Math.max(fy, 100), o.H - pad - hF);
      const fcx = fx + wF / 2, fcy = fy + hF / 2;
      // older snippets: smaller and out of focus once the next one has come in
      const nx = j < 2 ? sm(st.h[j + 1]) : 0, k2 = 1 - 0.15 * nx;
      const w = wF * (0.3 + 0.7 * e) * k2, R1 = Math.min(S.r * 1.35, o.W - pad - w / 2 - S.x);
      const bx = S.x, by = S.y - 0.25 * S.r, cx = bx + (fcx - bx) * e + R1 * Math.sin(ph), cy = by + (fcy - by) * e;
      const op = on && p > 0.002 ? (0.35 + 0.65 * e) * (1 - 0.15 * nx) * vis : 0;
      place(N, cx - w / 2, cy, w, op, 20 + j, 3 * (1 - e) + 1.6 * nx);
    });
  }

  // (7 Dec, Krispin; Figma "Mobile Structure") mobile E: the same copy, one item at a time. E1 is the title over the sphere, as before.
  // From E2 the title fades out, the sphere is larger and lower (bleeding off both sides, hero.js), one product screen at a time
  // orbits in from the right to the front, as on desktop, centred on the sphere, and the active item's text fades in under it, with
  // the desktop counter ("01 – 03", gold) above it as an eyebrow. The text keeps its natural height; the screen shrinks to leave room
  /* (7 Dec, Krispin 10:41) mobile: screen 3 (Lens) laid out wider so it has the height of screens 1 and 2 at the text width. The prompt
     stretches, the two number cards share the extra width (white space on their right), the chart plot stretches horizontally and its
     month labels and legend move with it (text is not scaled). lw = 529 restores the desktop layout */
  function lensSet(N, lw){
    if (!N || +N.dataset.lw === lw) return; const L = N.querySelector('.ax-pj-lens'); if (!L) return; N.dataset.lw = lw;
    const base = 529, ex = lw - base, on = ex > 0.5, q = L.querySelector('.ax-pj-q'), card = L.querySelector('.axps-023'), k0 = L.querySelector('.axps-023-kc0'), k1 = L.querySelector('.axps-023-kc1'), cg = L.querySelector('.ax-pj-cg');
    N.dataset.w = String(on ? lw : base); L.style.width = on ? lw + 'px' : ''; if (q) q.style.width = on ? (lw - 40) + 'px' : ''; if (card) card.style.width = on ? lw + 'px' : '';
    const kw = (lw - 48) / 2; if (k0) k0.style.width = on ? kw + 'px' : ''; if (k1){ k1.style.width = on ? kw + 'px' : ''; k1.style.left = on ? (28 + kw) + 'px' : ''; }
    if (!cg) return; const svg = cg.querySelector('svg'), sx = 1 + ex / (510 * 0.8);
    if (svg){ svg.setAttribute('preserveAspectRatio', on ? 'none' : 'xMidYMid meet'); svg.setAttribute('width', on ? (510 * sx).toFixed(2) : '510'); svg.style.overflow = 'visible'; }
    cg.querySelectorAll('[class*="axps-023-t-x"]').forEach(e => { e.style.translate = ''; const c = (parseFloat(getComputedStyle(e).left) || 0) + e.offsetWidth / 2; e.style.translate = on ? ((c - 60) * (sx - 1)).toFixed(2) + 'px 0' : ''; });
    cg.querySelectorAll('.axps-023-t-lu,.axps-023-t-lb,.axps-023-t-ld').forEach(e => { e.style.translate = on ? (510 * (sx - 1)).toFixed(2) + 'px 0' : ''; });
    delete N.dataset.kf;
  }
  function stepM(o){
    const { t, W, H, vis } = o, e0 = Math.min(1, Math.max(0, o.cbE[0])), a = Math.min(2, Math.max(0, t - 1)), s = Math.round(a), app = appear(o);
    const cp = o.copy, hc = (window.axHero && window.axHero.config && window.axHero.config.story) || {}, TK = hc.eMobTextK ?? 1.25;
    // (7 Dec, Krispin 10:30) E1: the title centred on the screen, both ways
    if (o.title){ const cw = W - 2 * (parseFloat(cp.style.left) || 16); o.title.style.textAlign = 'center'; o.title.style.width = cw.toFixed(0) + 'px'; o.title.style.maxWidth = 'none'; cp.style.width = cw.toFixed(0) + 'px';   // (10:36) the title box spans the column, so the centring is to the screen
      cp.style.top = (H / 2 - o.title.offsetTop - o.title.offsetHeight / 2).toFixed(1) + 'px'; }
    const cTop = parseFloat(cp.style.top) || 0;
    if (o.title){ const f = +(o.title.style.opacity || 1); o.title.style.opacity = (f * (1 - sm(e0 / 0.5))).toFixed(3); }
    /* (7 Dec, Krispin 09:44) the item text eMobTextK (1.25) x larger. The visible items are runtime copies outside the column's layout
       (aria-hidden), so the column, and with it the E1 title's place, keeps the size of the original items; the originals stay
       in the page for reading tools, invisible */
    if (!st.mw){ st.mw = document.createElement('div'); st.mw.className = 'ax-e-mob'; st.mw.setAttribute('aria-hidden', 'true');
      st.mw.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none';
      st.cntM = document.createElement('div'); st.cntM.className = 'ax-e-cnt'; st.mw.appendChild(st.cntM);
      st.mb = o.blocks.map(b => { const c = b.cloneNode(true); c.removeAttribute('data-ax'); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;margin:0'; st.mw.appendChild(c); return c; });
      cp.appendChild(st.mw); }
    const fk = W + 'x' + H + ':' + TK + ':' + (document.fonts ? document.fonts.status : '');
    if (st.mfk !== fk){ st.mfk = fk; const b0 = o.blocks[0], h3 = b0.querySelector('h3'), p = b0.querySelector('p'), fs = e => parseFloat(getComputedStyle(e).fontSize) || 16;
      const body = parseFloat(getComputedStyle(cp).getPropertyValue('--t-body')) || fs(p);
      st.mb.forEach(c => { const ch = c.querySelector('h3'), cpp = c.querySelector('p'); if (ch) ch.style.fontSize = (fs(h3) * TK).toFixed(2) + 'px'; if (cpp){ cpp.style.fontSize = (fs(p) * TK).toFixed(2) + 'px'; cpp.style.position = 'static'; cpp.style.top = 'auto'; } c.style.opacity = '0'; });
      st.cntM.style.cssText = 'position:absolute;left:0;font:600 ' + (body * 0.8 * TK).toFixed(2) + 'px/1.2 "Public Sans",sans-serif;letter-spacing:0;color:#EAB358;white-space:nowrap';
      st.cntG = body * 1.32; }
    st.mw.style.width = (W - 2 * (parseFloat(cp.style.left) || 16)).toFixed(0) + 'px';
    o.blocks.forEach(b => { b.style.opacity = '0'; b.style.pointerEvents = 'none'; });
    const C9 = st.cntM; C9.textContent = '0' + (s + 1) + ' – 03';
    const cntH = C9.offsetHeight, cntG = st.cntG || 20;
    let tH = 0; st.mb.forEach(c => { tH = Math.max(tH, c.offsetHeight); }); tH += cntH + cntG;
    { const ar12 = Math.max(...o.nodes.slice(0, 2).map(N => (+N.dataset.h) / (+N.dataset.w))); lensSet(o.nodes[2], Math.max(529, Math.round(470 / ar12))); }
    const S = o.sph, ar0 = Math.max(...o.nodes.map(N => (+N.dataset.h) / (+N.dataset.w))), wk = () => 1;   // (10:36, Krispin) every screen the text block's width (no desktop compaction)
    const gap = (hc.eMobGap ?? 0.057) * H, bot = H - (hc.eMobBot ?? 24);
    /* (7 Dec, Krispin 10:30: screens much larger) the text sits at the bottom (eMobBot from the edge); the screen fills the band between
       the header and the text: the full content width where the height allows, centred in the band */
    const side = parseFloat(cp.style.left) || 16, top0 = (window.axHero && window.axHero.config && window.axHero.config.wordmark && window.axHero.config.wordmark.heroHdrPx) || 120;
    /* (10:48, Krispin) screen and text as one group, a short gap (eMobGapPx 32) between them, centred on the screen (kept below the
       header and above the bottom margin). The slot takes the tallest screen, so the text does not move between steps */
    const gap2 = hc.eMobGapPx ?? 32, room = Math.max(80, bot - top0 - gap2 - tH);
    const hS = Math.max(...o.nodes.map(N => { const a = (+N.dataset.h) / (+N.dataset.w); return Math.min(W - 2 * side, room / a) * a; }));
    const gH = hS + gap2 + tH, gTop = Math.min(Math.max(top0, S.y - gH / 2), bot - gH)   /* (10:58, Krispin) centred on the sphere (kept below the header and above the bottom margin) */, yText = gTop + hS + gap2, band = room, cyS = gTop + hS / 2;
    st.mw.style.top = (yText - cTop).toFixed(1) + 'px';
    const tIn = sm((e0 - 0.5) / 0.5);
    let cOp = 0;
    st.mb.forEach((c, i) => { const ki = Math.max(0, 1 - Math.abs(a - i) * 2), op = sm(ki) * tIn * vis; cOp = Math.max(cOp, op);
      c.style.opacity = op.toFixed(3); c.style.top = (cntH + cntG).toFixed(1) + 'px'; });
    C9.style.top = '0px'; C9.style.opacity = cOp.toFixed(3);
    // screens: the desktop orbit (right -> front -> left), radius wide enough that the side places are off screen; a screen shows only
    // as it swings to the front, so one screen at a time comes in from the right and leaves to the left
    const Rx = W * (hc.eMobRx ?? 0.8), TAU = 2 * Math.PI / 3;
    o.nodes.forEach((N, j) => {
      let th = Math.PI / 2 - (j - a) * TAU, em = 1;
      if (j === 0){ const e = sm(app / 0.85); th -= Math.PI * (1 - e); em = e; }
      else if (j === 1){ const e = sm((app - 0.2) / 0.8); th -= (Math.PI / 3) * (1 - e); em = e; }
      else { em = sm((th + Math.PI / 2) / (Math.PI / 3)); }
      const wJ = Math.max(120, Math.min(W - 2 * side, band / ((+N.dataset.h) / (+N.dataset.w)))), d = (Math.sin(th) + 1) / 2, sc = (0.42 + 0.58 * d * d), w = wJ * sc, x = W / 2 + Rx * Math.cos(th) - w / 2, cy = cyS;   // (10:36) each screen its own fit: the text width where its height allows
      const rest = sm(1 - Math.abs(a - Math.round(a)) / 0.06) * sm((app - 0.94) / 0.06);
      placeC(N, x, cy, w, wJ / (+N.dataset.w), app > 0.002 ? sm((d - 0.3) / 0.6) * em * vis : 0, 10 + Math.round(d * 10), (1 - d) * 2 + 4 * (1 - em), rest);
    });
  }

  window.__axEHook = {
    on: () => ['a', 'c', 'e', 'h'].includes(st.mode),
    step(o){ st.dbg = { sph: o.sph, W: o.W, H: o.H }; if (document.querySelector('.ax-mobile')){ if (st.mw) st.mw.style.display = ''; stepM(o); return; } if (st.mw) st.mw.style.display = 'none'; if (o.nodes[2] && o.nodes[2].dataset.lw) lensSet(o.nodes[2], 529); ({ a: stepA, c: stepC, e: stepE, h: stepH })[st.mode](o); },
    setMode(m){ st.mode = m; const h = window.axHero; if (st.cnt) st.cnt.style.display = 'none'; st.colH = null; st.app = null; st.h = null; const cp = document.querySelector('[data-ax="copy"]'); if (cp) cp.style.width = '';
      if (h && h.config && st.base && m === 'off'){ const cfg = JSON.parse(JSON.stringify(h.config)); cfg.story.eSphX = st.base.eSphX; cfg.story.eSphR = st.base.eSphR; h.apply(cfg); }
      else applySphere();
      document.querySelectorAll('[data-ax="copy-block"]').forEach(b => { b.style.display = ''; b.style.marginTop = ''; b.style.maxHeight = ''; b.style.overflow = ''; b.style.transform = ''; b.style.willChange = ''; const p = b.querySelector('p'); if (p){ p.style.maxHeight = ''; p.style.opacity = ''; p.style.overflow = ''; p.style.clipPath = ''; } });
      document.querySelectorAll('.ax-pj-i').forEach(N => { N.style.zIndex = ''; N.style.filter = ''; N.style.willChange = ''; N.style.transformOrigin = ''; delete N.dataset.kf; N.style.overflow = ''; N.style.borderRadius = ''; N.style.boxShadow = ''; N.style.maskImage = ''; N.style.webkitMaskImage = ''; const sc = N.firstElementChild && N.firstElementChild.nextElementSibling; if (sc){ sc.style.borderRadius = ''; sc.style.boxShadow = ''; } }); },
    get mode(){ return st.mode; },
    dbg: () => st.dbg
  };
  // wait for the engine, then set the sphere for the starting concept
  const iv = setInterval(() => { if (applySphere()) clearInterval(iv); }, 300);
})();
