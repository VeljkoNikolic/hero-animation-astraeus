// (4 Dec 2026, Krispin 23:46) L to M, step 1: the room turns into the waves, patch mapping (the slabs' logic, all patches at once).
// L: the room's own particles (furniture, window frames, plants: types 16 to 19 and 31) that are on screen, read from the room's own
// drawing code (window.__axRoomData). Nothing else of L is drawn during the move.
// M: the waves' particles on screen (msea.js).
// The waves' on-screen particles are split into 3 x 4 patches of equal count (rows top to bottom, then left to right). The room is split
// the same way: by height into the rows in proportion to their counts, each row left to right in proportion to its patches; inside a
// patch the room particles keep their left-to-right order. Every room particle leaves at the start of M and lands on its own wave
// particle by 75% of M; the patch's other particles fade in in place from 10% to 75%. Look: room look to wave look on the same clock.
// The room's canvas is hidden while this runs; the waves' own particles take over at the end.
const LM = { st: null, busy: false, sig: '', pts: null, mat: null, lastMp: 0, glideSig: '' };
// (5 Dec, Krispin 11:26, issue 1) one mapping for the whole room: 3 x 4 patches cut the room into three sections (wall, furniture tops,
// furniture bottoms and floor). Now 128 thin rows of one patch each, matched in order (no random): each room particle goes to the wave
// particle at the same relative height and the same relative left-to-right place, so neighbours stay neighbours and no cut opens.
// NR 3, NC 4, jit 1 restores the patches
// (5 Dec, Krispin 11:38 to 11:42) each room particle builds the part of the wave closest to where it is: it goes to the nearest free
// wave particle on screen (travel kept as short as possible; dense furniture spreads to the next-nearest free points). Wave particles no
// room particle takes are the extras. near 0 restores the 128-row mapping (5 Dec 11:26)
const C0 = { arr: 0.75, pow: 1.3, ex0: 0.1, NR: 128, NC: 1, jit: 0, near: 1,
  // (5 Dec, Krispin 11:54 to 12:01) sprouting: a wave particle no room particle lands on grows out along its own line (row or column of the
  // waves) from the nearest point of that line a room particle lands on; a line with no such point grows from the nearest crossing line that
  // has one. It starts sp0 + spK x its distance (0 near, 1 far) and travels spT along the line; it lights up as it starts. Loose particles
  // fade in from lo0 to lo1. sprout 0 restores the plain fade (ex0 to arr)
  sprout: 1, sp0: 0.65, spK: 0.12, spT: 0.2, grow: 2, gA0: 0.25, gAS: 0.3, gD: 0.3, gOv: 0.05, gT: 0.22, gJ: 0.4, sJ: 0.06, rArr: 0.5,   // grow 2 (5 Dec 12:38, one continuous action): each crossing has its own arrival gA0 + gAS x (smooth field + gJ jitter), gathered over gD; its strands start gOv before it completes and grow over up to gT; extras start when the room strand they grow from reaches them (+ up to sJ)
  rg0: 0.45, rgK: 0.15, rgT: 0.2, rDim: 0.6,   // (5 Dec 12:32, Krispin: option A) room particles gather on the nearest crossing of their line by rArr, then grow along it to their place (rg0 + rgK x distance, over rgT); rDim: light held back while gathered, so crossings do not stack into bright dots
  lo0: 0.4, lo1: 0.85,
  mg: 1.4 };   // (5 Dec, Krispin 14:17) the waves keep moving after the build: wave particles up to this far outside the screen (NDC) take part, so the edges and the bottom form with the rest on the way down and leave with the rest on the way up. 1 restores l20   // starts once the room particles are about 90% of their way (e 0.9 at 0.69); light grows with the travel so particles waiting on one anchor do not stack into a bright dot
function* nearMap(rx, ry, px, py){
  const nR = rx.length, nW = px.length, A = innerWidth / Math.max(1, innerHeight), GX = 192, GY = Math.max(8, Math.round(GX / A));
  const cx = x => Math.min(GX - 1, Math.max(0, Math.floor((x + 1) * 0.5 * GX))), cy = y => Math.min(GY - 1, Math.max(0, Math.floor((y + 1) * 0.5 * GY)));
  const cnt = new Int32Array(GX * GY + 1); for (let j = 0; j < nW; j++) cnt[cy(py[j]) * GX + cx(px[j]) + 1]++;
  for (let k = 1; k <= GX * GY; k++) cnt[k] += cnt[k - 1];
  const start = cnt.slice(), fill = cnt.slice(0, GX * GY), list = new Int32Array(nW), taken = new Uint8Array(nW), left = new Int32Array(GX * GY);
  for (let j = 0; j < nW; j++){ const c = cy(py[j]) * GX + cx(px[j]); list[fill[c]++] = j; left[c]++; }
  const order = Array.from({ length: nR }, (_, i) => i), h = i => { let v = (i * 2654435761) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; return v ^ (v >>> 13); };
  order.sort((a, b) => h(a) - h(b));
  const tgt = new Int32Array(nR).fill(-1), cw = 2 / GX * A, chh = 2 / GY;   // cell size in aspect-corrected units
  for (const i of order){ if ((++LM.it & 63) === 0 && performance.now() > LM.dl) yield; const x = rx[i], y = ry[i], gx = cx(x), gy = cy(y); let best = -1, bd = Infinity;
    for (let r = 0; r < Math.max(GX, GY); r++){
      const ring = (r - 1) * Math.min(cw, chh); if (best >= 0 && ring * ring > bd) break;
      for (let yy = gy - r; yy <= gy + r; yy++){ if (yy < 0 || yy >= GY) continue;
        for (let xx = gx - r; xx <= gx + r; xx++){ if (xx < 0 || xx >= GX) continue; if (r && yy !== gy - r && yy !== gy + r && xx !== gx - r && xx !== gx + r) continue;
          const c = yy * GX + xx; if (!left[c]) continue;
          for (let q = start[c]; q < start[c + 1]; q++){ const j = list[q]; if (taken[j]) continue; const dx = (px[j] - x) * A, dy = py[j] - y, d = dx * dx + dy * dy; if (d < bd){ bd = d; best = j; } } } } }
    if (best < 0) break; tgt[i] = best; taken[best] = 1; left[cy(py[best]) * GX + cx(px[best])]--; }
  return tgt;
}

function patchMap(rx, ry, px, py){
  const NR = C0.NR, NC = C0.NC, nW = px.length, nR = rx.length, patch = new Int32Array(nW), tgt = new Int32Array(nR).fill(-1);
  const byYdesc = (n, y) => Array.from({ length: n }, (_, i) => i).sort((a, b) => y[b] - y[a] || a - b);
  const split = (arr, k) => { const out = [], n = arr.length; for (let i = 0; i < k; i++) out.push(arr.slice(Math.floor(i * n / k), Math.floor((i + 1) * n / k))); return out; };
  const wo = byYdesc(nW, py), rows = split(wo, NR), cnt = new Array(NR * NC).fill(0), members = [];
  rows.forEach((ix, r) => { const s = ix.slice().sort((a, b) => px[a] - px[b] || a - b); split(s, NC).forEach((jx, c) => { const k = r * NC + c; jx.forEach(j => { patch[j] = k; }); cnt[k] = jx.length; members[k] = jx.slice().sort((a, b) => px[a] - px[b] || a - b); }); });
  const ro = byYdesc(nR, ry); let o = 0;
  for (let r = 0; r < NR; r++){ let rowc = 0; for (let c = 0; c < NC; c++) rowc += cnt[r * NC + c]; let tot = 0; for (let k = 0; k < NR * NC; k++) tot += cnt[k];
    const n = r === NR - 1 ? nR - o : Math.round(nR * rowc / tot), grp = ro.slice(o, o + n).sort((a, b) => rx[a] - rx[b] || a - b); o += n; let o2 = 0;
    for (let c = 0; c < NC; c++){ const k = r * NC + c, m = c === NC - 1 ? grp.length - o2 : Math.round(grp.length * cnt[k] / rowc), cs = grp.slice(o2, o2 + m); o2 += m;
      const tp = members[k], L = tp.length; for (let i = 0; i < cs.length; i++) tgt[cs[i]] = tp[Math.min(L - 1, Math.floor((i + (C0.jit ? Math.random() : 0.5)) / cs.length * L))]; } }
  return tgt;
}

function* sprouts(A, wid, tgt, taken, done){
  const nW = wid.length, LN = A.aLine, P = A.position, line = j => Math.round(LN.getX(wid[j])), X = j => P.getX(wid[j]), Z = j => P.getZ(wid[j]);
  const landed = new Map(), sumU = new Map(), sumX = new Map(), add = (m, k, v) => { const o = m.get(k); if (o){ o[0] += v; o[1]++; } else m.set(k, [v, 1]); };
  for (let j = 0; j < nW; j++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; const L = line(j); if (!L) continue; if (L > 0) add(sumU, L, Z(j)); else add(sumX, L, X(j)); }
  const dn = new Map();   // (grow 2) when the room particle at a landed place is in place
  for (let j = 0; j < nW; j++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; if (!taken[j]) continue; const L = line(j); if (!L) continue; const a = landed.get(L); const v = L > 0 ? X(j) : Z(j); if (a) a.push(v); else landed.set(L, [v]); if (done) dn.set(L + ':' + v, done[j]); }
  for (const a of landed.values()){ if (performance.now() > LM.dl) yield; a.sort((p, q) => p - q); }   /* (5 Dec, Krispin 20:03 log: 64 to 75 ms frames, longest step 'sprouts') the sorts yield between lines */
  const near = (a, v) => { let lo = 0, hi = a.length - 1; while (lo < hi){ const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } let b = a[lo]; if (lo > 0 && Math.abs(a[lo - 1] - v) < Math.abs(b - v)) b = a[lo - 1]; return b; };
  const rows = [], cols = []; landed.forEach((a, L) => { if (L > 0) rows.push([sumU.get(L)[0] / sumU.get(L)[1], L]); else cols.push([sumX.get(L)[0] / sumX.get(L)[1], L]); });
  rows.sort((p, q) => p[0] - q[0]); cols.sort((p, q) => p[0] - q[0]);
  const nearLine = (arr, v) => { if (!arr.length) return null; let lo = 0, hi = arr.length - 1; while (lo < hi){ const m = (lo + hi) >> 1; if (arr[m][0] < v) lo = m + 1; else hi = m; } let b = arr[lo]; if (lo > 0 && Math.abs(arr[lo - 1][0] - v) < Math.abs(b[0] - v)) b = arr[lo - 1]; return b; };
  const out = new Map(), ds = []; let own = 0, cross = 0;
  for (let j = 0; j < nW; j++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; if (taken[j]) continue; const L = line(j); if (!L) continue; const x = X(j), z = Z(j); let ax, az, d;
    let t0 = -1, dl = 0;   // t0: when the room strand it grows from reaches the anchor; dl: its own way along its line
    if (L > 0){ const a = landed.get(L); if (a){ ax = near(a, x); az = z; d = Math.abs(x - ax); dl = d; t0 = dn.get(L + ':' + ax) ?? -1; own++; } else { const c = nearLine(cols, x); if (!c) continue; const su = near(landed.get(c[1]), z); ax = c[0]; az = z; dl = Math.abs(x - ax); d = Math.abs(z - su) + dl; t0 = (dn.get(c[1] + ':' + su) ?? -1); if (t0 >= 0) t0 += 0.04 * Math.min(4, Math.abs(z - su)); cross++; } }
    else { const a = landed.get(L); if (a){ ax = x; az = near(a, z); d = Math.abs(z - az); dl = d; t0 = dn.get(L + ':' + az) ?? -1; own++; } else { const r = nearLine(rows, z); if (!r) continue; const sx = near(landed.get(r[1]), x); ax = x; az = r[0]; dl = Math.abs(z - az); d = Math.abs(x - sx) + dl; t0 = (dn.get(r[1] + ':' + sx) ?? -1); if (t0 >= 0) t0 += 0.04 * Math.min(4, Math.abs(x - sx)); cross++; } }
    out.set(j, [ax, az, d, 0, t0, dl]); ds.push(d); }
  // the 95th percentile of the distances from a histogram (the full sort of every distance was one long step)
  let dTop = 0; for (let i = 0; i < ds.length; i++){ if ((++LM.it & 4095) === 0 && performance.now() > LM.dl) yield; if (ds[i] > dTop) dTop = ds[i]; }
  const HB = 2048, hist = new Uint32Array(HB); for (let i = 0; i < ds.length; i++){ if ((++LM.it & 4095) === 0 && performance.now() > LM.dl) yield; hist[Math.min(HB - 1, Math.floor(ds[i] / Math.max(1e-9, dTop) * HB))]++; }
  let dQ = dTop; { const want = Math.floor(ds.length * 0.95); let c = 0; for (let b = 0; b < HB; b++){ c += hist[b]; if (c > want){ dQ = (b + 1) / HB * dTop; break; } } }
  const dMax = Math.max(1e-6, dQ || 1);
  const dlM = 4; for (const [j, q] of out){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; const dnn = Math.min(1, q[2] / dMax); let a0, a1;
    if (done && q[4] >= 0){ const hj = Math.sin(j * 12.9898) * 43758.5453; a0 = Math.min(0.9, q[4] - 0.02 + C0.sJ * (hj - Math.floor(hj))); a1 = Math.min(0.97, a0 + C0.gT * (0.3 + 0.7 * Math.min(1, q[5] / dlM))); if (a1 <= a0 + 0.02) a1 = Math.min(0.99, a0 + 0.05); }
    else { a0 = C0.sp0 + C0.spK * dnn; a1 = Math.min(0.97, a0 + C0.spT); }
    q[2] = a0; q[3] = a1; q.length = 4; }
  out.info = { own, cross, dMax: +dMax.toFixed(2) };
  return out;
}

// (5 Dec, option A) per room particle: the nearest crossing on its own wave line (row: nearest column; column: nearest row), and its grow timing
function* seeds(A, wid, tgt, nR){
  const LN = A.aLine, P = A.position, sumU = new Map(), sumX = new Map(), add = (m, k, v) => { const o = m.get(k); if (o){ o[0] += v; o[1]++; } else m.set(k, [v, 1]); };
  for (let j = 0; j < wid.length; j++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; const L = Math.round(LN.getX(wid[j])); if (L > 0) add(sumU, L, P.getZ(wid[j])); else if (L < 0) add(sumX, L, P.getX(wid[j])); }
  const rows = [], cols = []; sumU.forEach(o => rows.push(o[0] / o[1])); sumX.forEach(o => cols.push(o[0] / o[1])); rows.sort((a, b) => a - b); cols.sort((a, b) => a - b);
  const near = (a, v) => { if (!a.length) return null; let lo = 0, hi = a.length - 1; while (lo < hi){ const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } let b = a[lo]; if (lo > 0 && Math.abs(a[lo - 1] - v) < Math.abs(b - v)) b = a[lo - 1]; return b; };
  const out = new Float32Array(nR * 4).fill(-1), d = new Float32Array(nR).fill(-1); let n = 0, dm = 1e-6;
  for (let i = 0; i < nR; i++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; const j = wid[tgt[i]], L = Math.round(LN.getX(j)); if (!L) continue; const x = P.getX(j), z = P.getZ(j);
    if (L > 0){ const c = near(cols, x); if (c == null) continue; out[i * 4] = c; out[i * 4 + 1] = z; d[i] = Math.abs(x - c); }
    else { const r = near(rows, z); if (r == null) continue; out[i * 4] = x; out[i * 4 + 1] = r; d[i] = Math.abs(z - r); }
    dm = Math.max(dm, d[i]); n++; }
  const g = new Float32Array(nR * 2).fill(-1), hs = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  const fld = (x, z) => 0.5 + 0.3 * Math.sin(x * 0.55 + 1.3) * Math.sin(z * 0.9 + 0.4) + 0.2 * Math.sin(x * 0.23 - z * 0.41 + 2.1);
  for (let i = 0; i < nR; i++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; if (d[i] < 0) continue;
    if (C0.grow < 2){ const a0 = C0.rg0 + C0.rgK * d[i] / dm; out[i * 4 + 2] = a0; out[i * 4 + 3] = Math.min(0.97, a0 + C0.rgT); continue; }
    const cx = out[i * 4], cz = out[i * 4 + 1], h = hs(Math.round(cx * 50), Math.round(cz * 50)), f = Math.min(1, Math.max(0, (1 - C0.gJ) * fld(cx, cz) + C0.gJ * h));
    const tA = C0.gA0 + C0.gAS * f, tS = Math.max(0, tA - C0.gD), a0 = tA - C0.gOv * (0.5 + 0.5 * hs(i, 7)), a1 = Math.min(0.97, a0 + C0.gT * (0.25 + 0.75 * d[i] / dm));
    out[i * 4 + 2] = a0; out[i * 4 + 3] = a1; g[i * 2] = tS; g[i * 2 + 1] = tA; }
  out.g = g; out.info = { n, dMax: +dm.toFixed(2) }; return out;
}

/* (5 Dec, Krispin 13:24, item 4) the build as a job spread over frames: it yields whenever the frame's time budget (LM.dl) is used up, so the
   page never stops. Steps: the room's capture (read from the graphics card in the background), the waves' screen places (in slices), the
   mapping, the crossings, the sprouting, the buffers; at the end one off-screen draw uploads the buffers so the glide's first frame does not */
function* buildG(SC, key){
  const t0 = performance.now(), tm = {}; let R = null, tS = t0;
  const as03 = !!(window.__axLMobSig && window.__axLMobSig() && key === 'down' + window.__axLMobSig() + vpKey());   /* (8 Dec, Krispin) mobile: the room as it rests at 03, drawn off screen */
  LM.stage = 'capture issue';
  const cap = window.__axRoomCapture ? window.__axRoomCapture(as03) : null; tm.issue = Math.round(performance.now() - tS);
  LM.stage = 'capture read';
  if (cap){ tS = performance.now(); while (!(R = cap.poll())){ if (cap.failed || performance.now() - tS > CAP_MAX_MS){ if (cap.cancel) cap.cancel(); break; } LM.capWait = cap; yield 'fence'; } LM.capWait = null; tm.capWait = Math.round(performance.now() - tS); tm.read = R ? R.readMs : -1; }
  if (R && R.raw){ LM.stage = 'capture unpack'; tS = performance.now(); const { A: CA, B: CB, N } = R; let n = 0; for (let i = 0; i < N; i++){ if ((++LM.it & 4095) === 0 && performance.now() > LM.dl) yield; if (CB[i * 4 + 2] > 0.5) n++; }
    const D = new Float32Array(n * 6), KD = new Float32Array(n), IX = new Int32Array(n); let j = 0, jk = 0;
    for (let i = 0; i < N; i++){ if ((++LM.it & 4095) === 0 && performance.now() > LM.dl) yield; if (CB[i * 4 + 2] <= 0.5) continue; D[j++] = CA[i * 4]; D[j++] = CA[i * 4 + 1]; D[j++] = CA[i * 4 + 2]; D[j++] = CA[i * 4 + 3]; D[j++] = CB[i * 4]; D[j++] = CB[i * 4 + 1]; IX[jk] = i; KD[jk++] = CB[i * 4 + 3]; }
    R = { data: D, kind: KD, src: IX, n, N, ms: R.ms, col: R.col, core: R.core, coreK: R.coreK, bright: R.bright, cap: R.cap }; tm.unpack = Math.round(performance.now() - tS); }
  if (!R){ tS = performance.now(); R = window.__axRoomData && window.__axRoomData(as03); tm.syncCap = Math.round(performance.now() - tS); if (window.__axTRmark) window.__axTRmark('lm: capture fell back to the blocking read', tm.syncCap + ' ms'); }
  if (!R) return null;
  LM.stage = 'ndc';
  tS = performance.now(); const W = yield* SC.ndcGen(); tm.ndc = Math.round(performance.now() - tS); tS = performance.now();
  LM.stage = 'filter';
  const A = SC.pts.geometry.attributes, nAll = A.position.count, wid = [];
  for (let i = 0; i < nAll; i++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; const x = W[i * 3], y = W[i * 3 + 1]; if (!(W[i * 3 + 2] > 0 && Math.abs(x) <= C0.mg && Math.abs(y) <= C0.mg)) continue; if (A.aK.getX(i) > 0.5 && (A.aR.getX(i) * 29.31 % 1) > SC.U.uLooseKeep.value) continue; wid.push(i); }
  /* (8 Dec, Krispin: desktop, on the way back into the room the far-left wall, column and plant faded in) the way back plays the way down in
     reverse and lands on the room's centre view; a way down that leaves from a zone (camera turned) had only taken the room particles on screen
     then. Room particles off screen in that view but on screen in the centre view take part too: they leave from (and return to) beyond the
     edge of the screen. Desktop only (mobile: its own 03 preparation) */
  let homeOn = null;
  if (!as03 && R.src && key.startsWith('down') && !key.startsWith('down-1,-1,0') && window.__axRoomCapture && !(window.__axLMobSig && window.__axLMobSig())){
    LM.stage = 'home capture'; tS = performance.now(); const c2 = window.__axRoomCapture('home'); let R2 = null;
    if (c2){ while (!(R2 = c2.poll())){ if (c2.failed || performance.now() - tS > CAP_MAX_MS){ if (c2.cancel) c2.cancel(); break; } LM.capWait = c2; yield 'fence'; } LM.capWait = null; }
    if (R2 && R2.raw){ const { A: HA, B: HB, N: HN } = R2; homeOn = new Uint8Array(HN);
      for (let i = 0; i < HN; i++){ if ((++LM.it & 4095) === 0 && performance.now() > LM.dl) yield; if (HB[i * 4 + 2] > 0.5 && Math.abs(HA[i * 4]) <= 1 && Math.abs(HA[i * 4 + 1]) <= 1) homeOn[i] = 1; } }
    tm.home = Math.round(performance.now() - tS); }
  const D = R.data, KD = R.kind, rid = [];
  for (let i = 0; i < R.n; i++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; const k = Math.round(KD[i]), x = D[i * 6], y = D[i * 6 + 1]; if (!((k >= 16 && k <= 19) || k === 31)) continue;
    if (Math.abs(x) <= 1 && Math.abs(y) <= 1) rid.push(i); else if (homeOn && homeOn[R.src[i]]){ rid.push(i); tm.homeAdd = (tm.homeAdd || 0) + 1; } }
  const nW = wid.length, nR = rid.length; if (!nW || !nR) return null;
  const px = new Float32Array(nW), py = new Float32Array(nW), rx = new Float32Array(nR), ry = new Float32Array(nR);
  for (let j = 0; j < nW; j++){ px[j] = W[wid[j] * 3]; py[j] = W[wid[j] * 3 + 1]; } for (let i = 0; i < nR; i++){ rx[i] = D[rid[i] * 6]; ry[i] = D[rid[i] * 6 + 1]; }
  tm.filter = Math.round(performance.now() - tS); tS = performance.now(); yield;
  LM.stage = 'map';
  const tgt = C0.near ? yield* nearMap(rx, ry, px, py) : patchMap(rx, ry, px, py); tm.map = Math.round(performance.now() - tS); tS = performance.now(); const taken = new Uint8Array(nW); for (let i = 0; i < nR; i++) taken[tgt[i]] = 1;
  let nX = 0; for (let j = 0; j < nW; j++) if (!taken[j]) nX++;
  // one vertex per room particle (travels) and one per remaining on-screen wave particle (fades in in place)
  LM.stage = 'buffers';
  const T = SC.THREE, n = nR + nX, names = ['aR', 'aB', 'aS', 'aK', 'aArr', 'aAsg', 'aBand'], P = new Float32Array(n * 3), cp = {}; names.forEach(k => { cp[k] = new Float32Array(n); });
  const S0 = new Float32Array(n * 4), S1 = new Float32Array(n * 4), SP = new Float32Array(n * 4).fill(-1); let v = 0;
  const SL = new Float32Array(n).fill(-1), SRC = new Int32Array(nR), TS = new Float32Array(nR);   // (6 Dec) per room particle: its slot in the live read (astraeus-hero.js __axLLive), its room index, where it lands
  LM.stage = 'seeds';
  const rs = C0.grow && A.aLine ? yield* seeds(A, wid, tgt, nR) : null, done = new Float32Array(nW).fill(-1); if (rs && C0.grow >= 2) for (let i = 0; i < nR; i++) if (rs[i * 4 + 3] >= 0) done[tgt[i]] = rs[i * 4 + 3];
  LM.stage = 'sprouts';
  tm.seeds = Math.round(performance.now() - tS); tS = performance.now();
  const sp = C0.sprout && A.aLine ? yield* sprouts(A, wid, tgt, taken, rs && C0.grow >= 2 ? done : null) : null; tm.sprouts = Math.round(performance.now() - tS); tS = performance.now();
  LM.stage = 'assembly';
  const put = (j, sx, sy, b, s, ks, extra) => { P[v * 3] = A.position.getX(j); P[v * 3 + 1] = A.position.getY(j); P[v * 3 + 2] = A.position.getZ(j); names.forEach(k => { if (A[k]) cp[k][v] = A[k].getX(j); });
    S0[v * 4] = sx; S0[v * 4 + 1] = sy; S0[v * 4 + 2] = b; S0[v * 4 + 3] = s; S1[v * 4] = ks; S1[v * 4 + 1] = 1; S1[v * 4 + 2] = 0; S1[v * 4 + 3] = extra; v++; };
  for (let i = 0; i < nR; i++){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; const d = rid[i] * 6; const vi = v; if (rs && rs[i * 4 + 2] >= 0) for (let c = 0; c < 4; c++) SP[v * 4 + c] = rs[i * 4 + c]; put(wid[tgt[i]], D[d], D[d + 1], D[d + 2], D[d + 3], D[d + 4], 0); if (rs && rs.g && rs.g[i * 2] >= 0){ S1[vi * 4 + 1] = rs.g[i * 2]; S1[vi * 4 + 2] = rs.g[i * 2 + 1]; } else { S1[vi * 4 + 1] = 0; S1[vi * 4 + 2] = C0.grow >= 2 ? C0.gA0 + C0.gAS : (C0.grow ? C0.rArr : C0.arr); } SL[vi] = vi; SRC[vi] = R.src ? R.src[rid[i]] : -1; TS[vi] = S1[vi * 4 + 1]; }
  for (let j = 0; j < nW; j++) if (!taken[j]){ if ((++LM.it & 511) === 0 && performance.now() > LM.dl) yield; if (sp && sp.has(j)){ const q = sp.get(j); SP[v * 4] = q[0]; SP[v * 4 + 1] = q[1]; SP[v * 4 + 2] = q[2]; SP[v * 4 + 3] = q[3]; } else if (sp){ SP[v * 4 + 2] = -2; } put(wid[j], px[j], py[j], 0, 1, 1, 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); names.forEach(k => g.setAttribute(k, new T.BufferAttribute(cp[k], 1)));
  g.setAttribute('aL0', new T.BufferAttribute(S0, 4)); g.setAttribute('aLS', new T.BufferAttribute(SL, 1)); g.setAttribute('aL1', new T.BufferAttribute(S1, 4)); g.setAttribute('aSp', new T.BufferAttribute(SP, 4));
  LM.stage = 'material';
  tm.buffers = Math.round(performance.now() - tS); yield; tS = performance.now();
  if (!LM.mat) LM.mat = makeMat(SC, R);
  LM.stage = 'upload'; yield;
  const pts = new T.Points(g, LM.mat); pts.frustumCulled = false;
  { const rd = SC.renderer, rt = new T.WebGLRenderTarget(1, 1), sc = new T.Scene(), rt0 = rd.getRenderTarget(); sc.add(pts); pts.visible = true; rd.setRenderTarget(rt); rd.render(sc, SC.cam); rd.setRenderTarget(rt0); sc.remove(pts); rt.dispose(); }   // uploads the buffers now
  pts.visible = false; SC.grp.add(pts); tm.upload = Math.round(performance.now() - tS);
  const st = { sig: key, dir: key.startsWith('up') ? 'up' : 'down', room: nR, waves: nW, extra: nX, sprout: sp ? sp.size : 0, spInfo: sp ? sp.info : null, grow: rs ? rs.info : null, ms: Math.round(performance.now() - t0), capMs: R.ms, tm };
  return { pts, st, uni: { col: R.col, core: R.core, coreK: R.coreK, bright: R.bright }, src: R.src ? SRC : null, ts: TS };
}
function makeMat(SC, R){
  const T = SC.THREE, src = SC.mat, U = Object.assign({}, src.uniforms, { uRCol: { value: new T.Vector3(...R.col) }, uRCore: { value: R.core }, uRCoreK: { value: R.coreK }, uRBright: { value: R.bright }, uLMp: { value: 0 },
    tLive: { value: null }, uLive: { value: 0 }, uLTW: { value: 1 }, uLTH: { value: 1 }, uLMin: { value: 1 }, uLVP: { value: new T.Matrix4() } });
  let vs = src.vertexShader.replace(/float c = mix\(smoothstep\(aArr - uPre[^;]*;/, 'float c = 1.0, g = 0.0;');
  vs = vs.replace('float t = uT * uSpeed;', 'float t = uT * uSpeed; vec3 lmP = position; if (aSp.z >= 0.0) lmP = mix(vec3(aSp.x, 0.0, aSp.y), position, smoothstep(aSp.z, aSp.w, uLMp));').replace('vec2 q = wS(position.x, position.z, t);', 'vec2 q = wS(lmP.x, lmP.z, t);');
  vs = 'attribute vec4 aL0; attribute vec4 aL1; attribute vec4 aSp; attribute float aLS; attribute vec3 aLW; uniform float uLMp; uniform sampler2D tLive; uniform float uLive, uLTW, uLTH, uLMin; uniform mat4 uLVP; varying float vE; varying float vB0; varying float vK0; varying float vX;\n' + vs.replace(/\}\s*$/, `
      { float e = pow(clamp((uLMp - aL1.y) / max(aL1.z - aL1.y, 0.01), 0.0, 1.0), ${C0.pow.toFixed(3)});
        if (aL1.w > 0.5){ float t = clamp((uLMp - ${C0.ex0.toFixed(3)}) / ${(C0.arr - C0.ex0).toFixed(3)}, 0.0, 1.0); vX = t * t * (3.0 - 2.0 * t); if (aSp.z >= 0.0) vX = smoothstep(aSp.z, aSp.w, uLMp); else if (aSp.z < -1.5) vX = smoothstep(${C0.lo0.toFixed(3)}, ${C0.lo1.toFixed(3)}, uLMp); vE = 1.0; vB0 = 0.0; vK0 = 1.0; }
        else { vX = aSp.z >= 0.0 ? 1.0 - ${C0.rDim.toFixed(3)} * smoothstep(aL1.y, aL1.z, uLMp) * (1.0 - smoothstep(aSp.z, aSp.w, uLMp)) : 1.0; vE = e;
          /* (6 Dec) the way back: the room particle aims at the room as the moving camera draws it now (live place, size, light, core), and
             from the moment it lands (uLMp at or below its landing point aL1.y) the room's own layer draws it instead */
          vec4 L0 = aL0; float k0 = aL1.x; bool lv = uLive > 0.5 && aLS >= 0.0;
          if (lv){ vec4 d = texture2D(tLive, vec2((mod(aLS, uLTW) + 0.5) / uLTW, (floor(aLS / uLTW) + 0.5) / uLTH)); vec4 cw = uLVP * vec4(aLW, 1.0); if (d.z > 0.0 && cw.w > 1e-4){ L0 = vec4(cw.xy / cw.w, d.z, d.w); k0 = clamp(d.w / max(uLMin, 1e-3), 1.0, 4.0); } else L0.z = 0.0; }
          vB0 = L0.z; vK0 = k0; vec2 n1 = gl_Position.xy / max(gl_Position.w, 1e-6); gl_Position = vec4(mix(L0.xy, n1, e), 0.0, 1.0); gl_PointSize = mix(L0.w, gl_PointSize, e);
          if (lv && uLMp <= aL1.y) gl_PointSize = 0.0; } }
    }`);
  const fs = src.fragmentShader.replace('uniform float uCore, uLin;', 'uniform float uCore, uLin; uniform vec3 uRCol; uniform float uRCore, uRCoreK, uRBright; varying float vE; varying float vB0; varying float vK0; varying float vX;')
    .replace(/gl_FragColor = vec4\(o, max\(o\.r, max\(o\.g, o\.b\)\)\); \}\s*$/, `vec3 h = uRCol * exp(-r * r * uRCoreK * vK0) * uRCore * vB0 * uRBright; o = mix(h, o, vE) * vX;
      gl_FragColor = vec4(o, max(o.r, max(o.g, o.b))); }`);
  return new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: src.blending, blendEquation: src.blendEquation, blendSrc: src.blendSrc, blendDst: src.blendDst, blendSrcAlpha: src.blendSrcAlpha, blendDstAlpha: src.blendDstAlpha, vertexShader: vs, fragmentShader: fs });
}

// per frame, from the waves' loop (before it draws)
/* (5 Dec, Krispin 13:24, items 1, 3, 5) finished transitions are kept by key: direction, the room's view (zone, desk, step) and the window
   size. The way back always starts from the centre view, so its one transition is reused on every visit; a way down per zone view, the last 3 */
const vpKey = () => '|' + innerWidth + 'x' + innerHeight, KEEP = 3;
LM.cache = new Map(); LM.bud = 6; LM.budWait = 40; LM.job = null;   // bud: ms of work per frame while resting (twice that while a glide waits)
 LM.it = 0; LM.dl = 0; LM.homeT = 0;
function keep(key, e){ if (LM.cache.has(key)) drop(key); LM.cache.set(key, e); while (LM.cache.size > KEEP){ const k0 = [...LM.cache.keys()].find(k => LM.cache.get(k).pts !== LM.pts); if (!k0) break; drop(k0); } }
function drop(key){ const e = LM.cache.get(key); if (!e) return; LM.cache.delete(key); if (e.pts !== LM.pts){ const SC = window.__axSeaCore; if (SC) SC.grp.remove(e.pts); e.pts.geometry.dispose(); } }
function use(e){ const SC = window.__axSeaCore; if (LM.pts && LM.pts !== e.pts) LM.pts.visible = false; LM.pts = e.pts; LM.st = e.st; window.__axLMInfo = e.st;
  const u = LM.mat.uniforms; u.uRCol.value.set(...e.uni.col); u.uRCore.value = e.uni.core; u.uRCoreK.value = e.uni.coreK; u.uRBright.value = e.uni.bright; }
// the glide waits while this is true (astraeus-hero.js, mGlide): no finished transition for the room as it is now
const GATE_MAX_MS = 900;   /* (27 Dec, Octo, AS-247: Safari needed several scrolls from Operations & Finance to trust and security) was 4000: Safari prepares the transition several times slower than Chrome, and until it was ready the scroll did nothing visible. The first scroll now starts the move within 0.9 s, and the preparation gets more of each frame while it waits */   // (5 Dec, freeze fix) the glide never waits longer than this: it then runs without the transition
/* (6 Dec) the way down can be played back only with the room view it left from (astraeus-hero.js mLeft); without it (M entered by a
   link from before the room) the way back is the one made for the centre view, built while M rests */
window.__axLMRevOK = () => !!((window.__axLMRevOn ?? 1) && LM.downKey && LM.cache.has(LM.downKey) && (!window.__axMLeftOK || window.__axMLeftOK()));
window.__axLMGate = (dir, p) => { if (!window.__axSeaCore) return false; let w = false;
  const kd = 'down' + (window.__axLSig ? window.__axLSig() : '') + vpKey(), ku = 'up-1,-1,0' + vpKey();
  if (dir > 0 && p < 0.03) w = !LM.cache.has(kd) && !LM.failed.has(kd);
  else if (dir < 0 && p > 0.97) w = !window.__axLMRevOK() && !LM.cache.has(ku) && !LM.failed.has(ku);
  const n = performance.now(); if (!w){ LM.gateT = 0; return false; } if (!LM.gateT || n - LM.gateLast > 500) LM.gateT = n; LM.gateLast = n;
  if (n - LM.gateT > GATE_MAX_MS){ if (window.__axTRmark && !LM.gateOut) window.__axTRmark('lm: glide wait gave up'); LM.gateOut = true; return false; } LM.gateOut = false; return true; };
const JOB_MAX_WORK = 20000, CAP_MAX_MS = 3000;   // (5 Dec, freeze fix) a job whose own work passes 20 s, or a capture not read back within 3 s, is dropped; that room view is not tried again (LM.failed), the page goes on without its transition
LM.failed = new Set();
function runJob(budget){ const J = LM.job; if (!J) return; if (J.work > JOB_MAX_WORK){ if (window.__axTRmark) window.__axTRmark('lm: job dropped (too long)', J.key); LM.failed.add(J.key); cancelJob(); return; }
  budget = Math.min(budget, 50); LM.dl = performance.now() + budget; const s0 = performance.now(); let r;
  try { do { r = J.gen.next(); } while (!r.done && r.value !== 'fence' && performance.now() < LM.dl); } catch (e) { console.error('lm', e); LM.job = null; return; }
  const dt = performance.now() - s0; J.frames++; J.work += dt; if (dt > J.maxStep){ J.maxStep = dt; J.maxAt = LM.stage; }
  if (r.done){ LM.job = null; if (r.value){ keep(J.key, r.value); if (window.__axTRmark) window.__axTRmark('perf: lm job ' + J.key, Math.round(performance.now() - J.t0) + ' ms over ' + J.frames + ' frames, work ' + Math.round(J.work) + ' ms, longest frame step ' + Math.round(J.maxStep) + ' ms (' + J.maxAt + '), ' + JSON.stringify(r.value.st.tm)); } } }
function cancelJob(){ const J = LM.job; if (!J) return; if (LM.capWait) { LM.capWait.cancel(); LM.capWait = null; } LM.job = null; if (window.__axTRmark) window.__axTRmark('lm: job dropped', J.key); }

// per frame, from the waves' loop (before it draws)
window.__axLMFrame = mp => {
  const SC = window.__axSeaCore; if (!SC) return;
  if (LM.lastMp <= 0.0005 && mp > 0.0005){ LM.glideSig = 'down' + (window.__axLSigPre != null ? window.__axLSigPre : window.__axLSig ? window.__axLSig() : '') + vpKey(); window.__axLSigPre = null; LM.downKey = LM.glideSig; }
  /* (5 Dec, Krispin 20:50: scrolling up is the way down in reverse) the way back plays the transition of the last way down backwards
     (M p falling), from the view the room was left in (astraeus-hero.js lRestore); the separate way-back transition only when there is none */
  const upSig = () => (window.__axLMRevOK && window.__axLMRevOK()) ? LM.downKey : 'up' + (window.__axLSig ? window.__axLSig() : '') + vpKey();
  if (LM.lastMp >= 0.9995 && mp < 0.9995) LM.glideSig = upSig();
  /* (5 Dec, Krispin 14:35, jump before the room settles) M p eases towards 1 and can still be at 0.99 when the way back starts, so the
     check above never fired and the way down was played backwards (the zone view), then the room jumped to the centre view. The way back
     is any fall from above 0.97 (the same point where the room is sent to its centre view, astraeus-hero.js mGlide) */
  else if (LM.lastMp > 0.97 && mp < LM.lastMp && LM.glideSig !== upSig() && !(window.__axLMRevOK && window.__axLMRevOK() && LM.glideSig === LM.downKey)) LM.glideSig = upSig();
  const mid = mp > 0.0005 && mp < 0.9995; let e = LM.cache.get(LM.glideSig);
  /* (5 Dec, Krispin 16:48, freeze fix) no build inside a frame any more. The blocking build waited for the room capture's GPU fence, which
     never reports done inside one task in Chrome: the page hung for good. When M starts without a prepared transition (a jump under the
     navy cover, a scroll bar drag, a fling before the background job finished), this pass plays without it: the room's canvas fades out
     over the first 30% of M and the waves form on their own */
  if (mid && !e && LM.noTr !== LM.glideSig){ LM.noTr = LM.glideSig; if (window.__axTRmark) window.__axTRmark('lm: no transition this pass', LM.glideSig); }
  if (mid && e && LM.pts !== e.pts) use(e);
  if (mid && e){ LM.pts.visible = true; SC.pts.visible = false; window.__axLMHide = true; LM.mat.uniforms.uLMp.value = mp; roomFade(1); liveU(e, SC); }
  else { if (window.__axLLive) window.__axLLive.used = false; if (LM.pts) LM.pts.visible = false; if (SC.pts) SC.pts.visible = true; window.__axLMHide = mp >= 0.9995; const ro = mid ? 1 - Math.min(1, mp / 0.3) : 1;
    /* (14 Dec, Octo, AS-215) arriving at M: the hide flag and the canvas back to full landed in the same frame, so a frame the room had
       already drawn showed at full opacity for an instant under the sea (the office flash). The canvas now returns to full two frames
       later, once the room's loop has drawn with the flag set */
    /* (22 Dec, Octo, AS-215) desktop: at rest in the waves the room's canvas stays fully transparent (the logo is the header's own SVG by
       then), so nothing it draws can show; it comes back with the way up, or when the waves are hidden */
    if (mp >= 0.9995 && window.innerWidth > 767) roomFade(0);
    else if (ro >= 0.999 && roomOp < 0.999 && mp >= 0.9995){ if (!LM.roomBack){ LM.roomBack = true; requestAnimationFrame(() => requestAnimationFrame(() => { LM.roomBack = false; if (LM.lastMp >= 0.9995) roomFade(1); })); } } else roomFade(ro); }
  LM.lastMp = mp; };
/* (6 Dec) the way back with the camera travelling (astraeus-hero.js mOvRun): the room particles aim at the room as it is drawn now, read back
   from the room's layer (__axLLive); used only for the transition that read was made for. used tells the room's layer to draw the landed ones */
function liveU(e, SC){ const u = LM.mat.uniforms, L = window.__axLLive, T = SC.THREE;
  const ok = !!(L && L.on && L.ready && L.key === LM.glideSig && e.src && L.n === e.src.length && L.data);
  if (ok){ if (!LM.ltex || LM.ltex.image.width !== L.TW || LM.ltex.image.height !== L.TH){ if (LM.ltex) LM.ltex.dispose();
      LM.ltex = new T.DataTexture(new Float32Array(L.TW * L.TH * 4), L.TW, L.TH, T.RGBAFormat, T.FloatType); LM.ltex.minFilter = LM.ltex.magFilter = T.NearestFilter; LM.ltex.generateMipmaps = false; LM.lstamp = -1; }
    if (LM.lstamp !== L.stamp){ LM.ltex.image.data.set(L.data); LM.ltex.needsUpdate = true; LM.lstamp = L.stamp; }
    const gA = e.pts.geometry; if (!gA.userData.lwKey || gA.userData.lwKey !== L.key || !gA.attributes.aLW){ const nv = gA.attributes.position.count, W = new Float32Array(nv * 3), n = Math.min(L.n, nv);
      for (let j = 0; j < n * 3; j++) W[j] = L.wpos[j]; gA.setAttribute('aLW', new T.BufferAttribute(W, 3)); gA.userData.lwKey = L.key; }
    const c = L.cam; LM.vpA = LM.vpA || new T.Matrix4(); LM.vpB = LM.vpB || new T.Matrix4(); u.uLVP.value.copy(LM.vpA.fromArray(c.projectionMatrix.elements).multiply(LM.vpB.fromArray(c.matrixWorldInverse.elements)));
    u.tLive.value = LM.ltex; u.uLive.value = 1; u.uLTW.value = L.TW; u.uLTH.value = L.TH; u.uLMin.value = L.minPx; u.uRBright.value = L.bright; }
  else { u.uLive.value = 0; u.uRBright.value = e.uni.bright; }
  if (L) L.used = ok; }
/* (6 Dec) the transition the way back from M will play: the last way down (down true, played in reverse), else the way-back transition made
   for the room as it is now (the room's centre view, built while M rests: the case of arriving in M from the nav bar or the footer) */
window.__axLMSrc = down => { const key = down ? LM.downKey : 'up' + (window.__axLSig ? window.__axLSig() : '') + vpKey(), e = key && LM.cache.get(key); return e && e.src && e.src.length ? { src: e.src, ts: e.ts, key } : null; };
let roomCv = null, roomOp = 1;
function roomFade(o){ if (!roomCv) roomCv = document.querySelector('canvas.ax-canvas'); if (!roomCv) return; o = Math.max(0, Math.min(1, o)); if (Math.abs(o - roomOp) < 0.002) return; roomOp = o; roomCv.style.opacity = o >= 0.999 ? '' : o.toFixed(3); }

// the scheduler: builds only while the page rests in L (the way down for the room as it is) or in M, not N (the way back, from the centre view)
(function watch(now){ requestAnimationFrame(watch); if (window.__axMorph) window.__axMorph = null;
  /* (5 Dec, diagnostic) per frame: M p, room view (zone, desk, step, dim, brightness, camera x y z, room drawn), transition drawn, room hidden by it, waves drawn, waves shown, transition dir (1 down, -1 up, 0 none), its signature matches the glide */
  if (window.__axTRframe && window.__axTRon && window.__axTRon() && window.__axLDbg){ const S1 = window.__axSeaCore, d = window.__axLDbg(), mp1 = S1 && S1.shown && window.__axMHook ? window.__axMHook.p : 0; window.__axTRframe('LMd', now || performance.now(), 0, [mp1].concat(d, [LM.pts && LM.pts.visible ? 1 : 0, window.__axLMHide ? 1 : 0, S1 && S1.pts && S1.pts.visible ? 1 : 0, S1 && S1.shown ? 1 : 0, LM.st ? (LM.st.dir === 'down' ? 1 : -1) : 0, LM.st && LM.st.sig === LM.glideSig ? 1 : 0, LM.job ? 1 : 0])); }
  { const S0 = window.__axSeaCore; if (S0 && !S0.shown){ window.__axLMHide = false; if (LM.pts) LM.pts.visible = false; LM.lastMp = 0; roomFade(1); } }   /* (5 Dec) the room's canvas back to full whenever the waves are hidden */   /* the wave loop stops when hidden: release the room here so it shows again at L */
  const SC = window.__axSeaCore; if (!SC || !window.__axRoomData || !window.__axAt || !window.__axLSig) return;
  const at = window.__axAt(), mp = SC.shown ? (window.__axMHook ? window.__axMHook.p : 0) : 0; let want = null;
  if (!at.anim){
    const ms03 = window.__axLMobSig && window.__axLMobSig();   /* (8 Dec, Krispin) mobile: the way down is always from 03, prepared from the moment the room is reached, whatever the view */
    if (ms03 && (at.Lr ?? at.L) && mp < 0.0005) want = 'down' + ms03 + vpKey();
    else if ((at.Lr ?? at.L) && mp < 0.0005 && !(window.__axLBusy && window.__axLBusy())) want = 'down' + window.__axLSig() + vpKey();
    else if ((at.Mr ?? at.M) && mp > 0.99 && SC.camTO < 1e-3){   /* (8 Dec) the way back is prepared wherever the page rests in M, as the way down in the room */
      if (window.__axLSig() !== '-1,-1,0'){ if (window.__axLHome) window.__axLHome(); LM.homeT = performance.now(); }   // the way back lands on the centre view
      else if (performance.now() - LM.homeT > 150 && !window.__axLMRevOK()) want = 'up-1,-1,0' + vpKey(); } }
  if (LM.job && ((want && LM.job.key !== want) || (!(at.Lr ?? at.L) && !(at.Mr ?? at.M)))) cancelJob();   /* (8 Dec, Krispin option C) built wherever the page rests in the room (at.Lr), not only at the exact stop */   // a moment with no wish (the camera settling) does not drop the work
  if (want && !(window.innerWidth > 767 && !at.wait && performance.now() - (LM.busyT || 0) < 900) && !LM.cache.has(want) && !LM.job && !LM.failed.has(want)) LM.job = { key: want, gen: buildG(SC, want), t0: performance.now(), frames: 0, maxStep: 0, work: 0, maxAt: '' };
  /* (11 Dec, Krispin; Sara call 10 Dec: Advisors to Firm Leadership "really choppy", desktop) the job pauses while the room's camera moves
     between zones on desktop: its frames overran their budget (Krispin's log: 45 ms a frame on average, up to 177 ms, with the job running;
     1.8 ms without), so every turn played at a few frames a second. It is not dropped; it goes on once the camera is still, and as before
     whenever a glide is waiting for it. Mobile unchanged */
  const lDesk = !(window.__axLMobSig && window.__axLMobSig()); if (window.__axLBusy && window.__axLBusy()) LM.busyT = performance.now();
  /* (22 Dec, Octo, AS-216) the job (its capture and mapping cost frames) started the moment the camera counted as still, while the zone's
     text and view were easing out their last pixels: it now waits 0.9 s more, unless a glide needs it */
  const lMove = lDesk && !at.wait && performance.now() - (LM.busyT || 0) < 900;
  if (LM.job && !lMove) runJob(at.wait ? LM.budWait : LM.bud); })();   /* (5 Dec, 20:03) while a glide waits for it, the job gets 24 ms a frame (was 12): the wait is about a third as long */
window.__axLM = { LM };
