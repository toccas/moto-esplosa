// STRUMENTO TEMPORANEO DI MISURA (da cancellare a fine lavoro)
// Fotocamera ufficiale del giro a 360° calibrata sui punti di contatto delle ruote.
export const CAM = { F: 4071.343, D: 13.30704, h: 0.8068954, u0: 549.82298, v0: 321.4457, tx: -0.00806286, tz: -0.00079383, th0: 0.00019643 };
export const W = 1100, H = 629, N = 36;
const BASE = 'https://media.triumphmotorcycles.co.uk/image/upload/q_auto:eco/sitecoremedialibrary/media-library/images/motorcycles/roadsters-supersports/my24/lk2_lj2_daytona_660/';
export const URL360 = c => `${BASE}629/daytona%20660_my24_${c || 'snowdonia'}%20${c === 'carnival' ? 'red' : 'white'}_360_629px.png`;
export const URLHD = `${BASE}bike%20page%20images/bikes-my24-daytona-660-handling-1410x793.png`;

export const phi = f => (-10 * f) * Math.PI / 180 + CAM.th0;
export function proj(f, x, y, z) {
  const a = phi(f), c = Math.cos(a), s = Math.sin(a), X = x - CAM.tx, Z = z - CAM.tz;
  const lat = X * c - Z * s, zc = CAM.D - (X * s + Z * c);
  return [CAM.u0 + CAM.F * lat / zc, CAM.v0 + CAM.F * (CAM.h - y) / zc, zc];
}
export function ray(f, u, v) {
  const a = phi(f), c = Math.cos(a), s = Math.sin(a);
  const o = [CAM.tx + CAM.D * s, CAM.h, CAM.tz + CAM.D * c];
  const lx = (u - CAM.u0) / CAM.F, ly = -(v - CAM.v0) / CAM.F;
  const d = [lx * c - s, ly, -lx * s - c]; const n = Math.hypot(...d);
  return { o, d: d.map(k => k / n) };
}
// punto 3D dal pixel, data z (piano longitudinale)
export function atZ(f, u, v, z) { const r = ray(f, u, v), t = (z - r.o[2]) / r.d[2]; return [r.o[0] + t * r.d[0], r.o[1] + t * r.d[1], z]; }
export function atX(f, u, v, x) { const r = ray(f, u, v), t = (x - r.o[0]) / r.d[0]; return [x, r.o[1] + t * r.d[1], r.o[2] + t * r.d[2]]; }
// triangolazione ai minimi quadrati: obs = [[f,u,v],...]
export function tri(obs) {
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
  for (const [f, u, v] of obs) {
    const { o, d } = ray(f, u, v);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const m = (i === j ? 1 : 0) - d[i] * d[j]; A[i][j] += m; b[i] += m * o[j]; }
  }
  const p = solve3(A, b); let e = 0;
  for (const [f, u, v] of obs) { const q = proj(f, ...p); e += (q[0] - u) ** 2 + (q[1] - v) ** 2; }
  return { p: p.map(k => +k.toFixed(4)), err: +Math.sqrt(e / obs.length).toFixed(2) };
}
function solve3(A, b) {
  const m = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < 3; i++) { let k = i; for (let j = i + 1; j < 3; j++) if (Math.abs(m[j][i]) > Math.abs(m[k][i])) k = j;[m[i], m[k]] = [m[k], m[i]];
    for (let j = i + 1; j < 3; j++) { const q = m[j][i] / m[i][i]; for (let c = i; c < 4; c++) m[j][c] -= q * m[i][c]; } }
  const x = [0, 0, 0]; for (let i = 2; i >= 0; i--) { let s = m[i][3]; for (let j = i + 1; j < 3; j++) s -= m[i][j] * x[j]; x[i] = s / m[i][i]; } return x;
}

export const D = { lum: [], alpha: [], rgb: [], img: null, hd: null };
const load = u => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = u; });
export async function loadFrames() {
  const im = await load(URL360()); D.img = im;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  for (let f = 0; f < N; f++) {
    g.clearRect(0, 0, W, H); g.drawImage(im, f * W, 0, W, H, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H), l = new Float32Array(W * H);
    for (let k = 0; k < a.length; k++) { a[k] = d[k * 4 + 3]; const t = a[k] / 255; l[k] = (0.3 * d[k * 4] + 0.59 * d[k * 4 + 1] + 0.11 * d[k * 4 + 2]) * t + 40 * (1 - t); }
    D.alpha.push(a); D.lum.push(l);
  }
  return N;
}
export async function loadHD() { D.hd = await load(URLHD); return [D.hd.naturalWidth, D.hd.naturalHeight]; }
const bil = (l, u, v) => { const x = Math.floor(u), y = Math.floor(v); if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) return 40; const a = u - x, b = v - y, k = y * W + x; return (l[k] * (1 - a) + l[k + 1] * a) * (1 - b) + (l[k + W] * (1 - a) + l[k + W + 1] * a) * b; };

// stereo multi-vista: profondita' del punto visto al pixel (u,v) del fotogramma f.
// Il piano della toppa puo' essere inclinato (pendenze dz/dx, dz/dy provate).
export function depth(f, u, v, { frames = [-3, -2, -1, 1, 2, 3], z0 = 0, z1 = 0.45, nz = 91, half = 6, slopes = [-0.6, -0.3, 0, 0.3, 0.6], axis = 'z' } = {}) {
  // riferimento: normale al fotogramma; w = profondita' lungo l'asse della camera (dep)
  const a = phi(f), c = Math.cos(a), s = Math.sin(a);
  const ref = [], off = []; const l0 = D.lum[f];
  for (let j = -half; j <= half; j += 1) for (let i = -half; i <= half; i += 1) { off.push([i, j]); ref.push(bil(l0, u + i, v + j)); }
  const mean = q => q.reduce((x, y) => x + y, 0) / q.length; const m0 = mean(ref); let s0 = 0; for (const r of ref) s0 += (r - m0) ** 2; s0 = Math.sqrt(s0) || 1e-6;
  const pt = (uu, vv, dep) => { const zc = CAM.D - dep, lat = (uu - CAM.u0) * zc / CAM.F, y = CAM.h - (vv - CAM.v0) * zc / CAM.F; return [CAM.tx + lat * c + dep * s, y, CAM.tz - lat * s + dep * c]; };
  const cur = []; let best = { score: -9 };
  const nf = frames.map(k => (f + k + 36) % 36);
  for (let iz = 0; iz < nz; iz++) {
    const dep = z0 + (z1 - z0) * iz / (nz - 1); let bs = -9, bsl = null;
    for (const sx of slopes) for (const sy of slopes) {
      const sc = [];
      for (const g of nf) {
        const lg = D.lum[g]; let sm = 0, sq = 0, sr = 0;
        for (let k = 0; k < off.length; k++) {
          const mm = (CAM.D - dep) / CAM.F; const p = pt(u + off[k][0], v + off[k][1], dep + (off[k][0] * sx - off[k][1] * sy) * mm);
          const q = proj(g, p[0], p[1], p[2]); const val = bil(lg, q[0], q[1]); sm += val; sq += val * val; sr += val * (ref[k] - m0);
        }
        const n = off.length, sd = Math.sqrt(Math.max(1e-6, sq - sm * sm / n)); sc.push(sr / (sd * s0));
      }
      sc.sort((x, y) => y - x); const keep = Math.max(2, Math.ceil(sc.length / 2)); const val = sc.slice(0, keep).reduce((x, y) => x + y, 0) / keep;
      if (val > bs) { bs = val; bsl = [sx, sy]; }
    }
    cur.push(bs); if (bs > best.score) best = { score: bs, dep, slope: bsl, iz };
  }
  const p = pt(u, v, best.dep);
  // secondo massimo (ambiguita')
  let second = -9; for (let k = 0; k < cur.length; k++) if (Math.abs(k - best.iz) > 5) second = Math.max(second, cur[k]);
  return { p: p.map(k => +k.toFixed(3)), dep: +best.dep.toFixed(3), score: +best.score.toFixed(3), second: +second.toFixed(3), slope: best.slope, tex: +(s0 / Math.sqrt(off.length)).toFixed(1) };
}

// inviluppo visuale (visual hull): per ogni (x,y) la massima |z| compatibile con tutte le sagome
export function inside(x, y, z, T = 128, skip = null) {
  for (let f = 0; f < N; f++) { if (skip && skip.has(f)) continue; const q = proj(f, x, y, z); const u = Math.round(q[0]), v = Math.round(q[1]); if (u < 0 || v < 0 || u >= W || v >= H) return false; if (D.alpha[f][v * W + u] < T) return false; }
  return true;
}
export function slice(y, { x0 = -1.15, x1 = 1.15, dx = 0.01, zm = 0.46, dz = 0.004 } = {}) { // sezione orizzontale
  const out = []; for (let x = x0; x <= x1 + 1e-9; x += dx) { let a = null, b = null; for (let z = -zm; z <= zm; z += dz) if (inside(x, y, z)) { if (a === null) a = z; b = z; } out.push([+x.toFixed(3), a, b]); } return out;
}

// visualizzatore: ritaglio di un fotogramma con griglia in pixel sorgente + punti/linee 3D proiettati
export function show(cv, f, sx, sy, sw, sh, { outW = 1600, grid = 50, pts = [], lines = [], hd = false, labels = true, contrast = 1, bright = 1 } = {}) {
  const k = outW / sw; cv.width = outW; cv.height = Math.round(sh * k); const g = cv.getContext('2d');
  g.fillStyle = '#7d8794'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high'; g.filter = `contrast(${contrast}) brightness(${bright})`;
  if (hd && D.hd) { const { s, a, b } = HD; g.drawImage(D.hd, sx * s + a, sy * s + b, sw * s, sh * s, 0, 0, cv.width, cv.height); }
  else g.drawImage(D.img, f * W + sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  g.filter = 'none';
  if (grid) { g.font = '12px monospace'; g.lineWidth = 1; for (let x = Math.ceil(sx / grid) * grid; x < sx + sw; x += grid) { g.strokeStyle = 'rgba(255,230,0,.38)'; g.beginPath(); g.moveTo((x - sx) * k, 0); g.lineTo((x - sx) * k, cv.height); g.stroke(); g.fillStyle = '#000'; g.fillRect((x - sx) * k, 0, 28, 14); g.fillStyle = '#fe0'; g.fillText(x, (x - sx) * k + 2, 11); }
    for (let y = Math.ceil(sy / grid) * grid; y < sy + sh; y += grid) { g.strokeStyle = 'rgba(0,255,255,.38)'; g.beginPath(); g.moveTo(0, (y - sy) * k); g.lineTo(cv.width, (y - sy) * k); g.stroke(); g.fillStyle = '#000'; g.fillRect(0, (y - sy) * k, 28, 14); g.fillStyle = '#0ff'; g.fillText(y, 2, (y - sy) * k + 11); } }
  for (const L of lines) { g.strokeStyle = L.c || '#f0f'; g.lineWidth = 1.5; g.beginPath(); L.p.forEach((q, i) => { const r = proj(f, ...q); const X = (r[0] - sx) * k, Y = (r[1] - sy) * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }
  pts.forEach((q, i) => { const r = q.length > 2 ? proj(f, q[0], q[1], q[2]) : q; const X = (r[0] - sx) * k, Y = (r[1] - sy) * k; g.strokeStyle = '#f0f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X - 6, Y); g.lineTo(X + 6, Y); g.moveTo(X, Y - 6); g.lineTo(X, Y + 6); g.stroke(); if (labels) { g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeText(q[3] ?? i, X + 7, Y - 5); g.fillText(q[3] ?? i, X + 7, Y - 5); } });
}
// foto laterale ad alta risoluzione: stessa inquadratura del fotogramma 0, scala s e traslazione (a,b)
export const HD = { s: 1.94, a: 0, b: 0 };
export function fitHD() {
  const w = D.hd.naturalWidth, h = D.hd.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(D.hd, 0, 0);
  const d = g.getImageData(0, 0, w, h).data; const A = new Uint8Array(w * h); for (let k = 0; k < A.length; k++) A[k] = d[k * 4 + 3];
  const ext = (al, ww, hh, T) => { let x0 = 1e9, x1 = -1, y0 = 1e9; for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) if (al[y * ww + x] >= T) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; } return [x0, x1, y0]; };
  const e0 = ext(D.alpha[0], W, H, 250), e1 = ext(A, w, h, 250); let s = (e1[1] - e1[0]) / (e0[1] - e0[0]), a = e1[0] - e0[0] * s, b = e1[2] - e0[2] * s;
  const cost = (S, X, Y) => { let e = 0, n = 0; for (let v = 215; v < 560; v += 2) for (let u = 215; u < 870; u += 2) { const x = Math.round(u * S + X), y = Math.round(v * S + Y); if (x < 0 || y < 0 || x >= w || y >= h) continue; n++; const p = A[y * w + x] >= 128, q = D.alpha[0][v * W + u] >= 128; if (p !== q) e++; } return e / n; };
  let best = cost(s, a, b), st = [0.004, 1.5, 1.5]; for (let it = 0; it < 26; it++) { let imp = false; for (const [i, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const q = [s, a, b]; q[i] += sg * st[i]; if (i === 0) { q[1] -= sg * st[0] * 550; q[2] -= sg * st[0] * 380; } const cc = cost(...q); if (cc < best) { best = cc;[s, a, b] = q; imp = true; } } if (!imp) st = st.map(k => k * 0.5); }
  Object.assign(HD, { s, a, b }); return { ...HD, diff: best, e0, e1 };
}

// --- misura affinata + ritagli con nome ---------------------------------
export const CROPS = { // nome: [fotogramma, sx, sy, sw, sh, larghezza schermata letta, hd]
  C1: [0, 530, 205, 300, 1280], C2: [0, 530, 360, 300, 1280], C3: [0, 300, 235, 300, 1280], C4: [0, 210, 265, 240, 1280],
  C5: [0, 400, 350, 240, 1280], C6: [0, 400, 420, 240, 1280], C7: [0, 225, 370, 240, 880],
  L1: [18, 430, 300, 260, 1280], L2: [18, 430, 390, 260, 1280], L3: [18, 620, 370, 250, 912],
  F1: [27, 400, 205, 300, 1280], F2: [27, 450, 360, 200, 653], R1: [9, 400, 210, 300, 1280], R2: [9, 450, 360, 200, 653],
  Q1: [33, 500, 205, 340, 1280], Q2: [33, 500, 360, 340, 1280], T1: [30, 440, 205, 340, 1280], T2: [30, 440, 370, 340, 1280],
};
export const px = (c, X, Y) => { const [f, sx, sy, sw, w] = CROPS[c]; const k = w / sw; return [sx + X / k, sy + Y / k]; };
export function fine(f, u, v, o = {}) {
  const a = depth(f, u, v, { z0: -0.03, z1: 0.43, nz: 58, half: 5, slopes: [-0.5, 0, 0.5], ...o });
  const b = depth(f, u, v, { frames: o.frames2 || [-4, -3, -2, -1, 1, 2, 3, 4], z0: a.dep - 0.012, z1: a.dep + 0.012, nz: 25, half: o.half2 || 6, slopes: [-0.8, -0.4, 0, 0.4, 0.8] });
  return { p: b.p, s: b.score, amb: a.second / Math.max(a.score, 1e-3), dep: b.dep };
}
// misura un elenco di punti letti su un ritaglio: restituisce [x,y,z,score]
export function M3(crop, pts, o) { const f = CROPS[crop][0]; return pts.map(([X, Y]) => { const [u, v] = px(crop, X, Y); const r = fine(f, u, v, o); return [...r.p, +r.s.toFixed(2)]; }); }
export const store = {};
export async function save(name, obj) { return (await fetch('http://localhost:8099/save/' + name, { method: 'POST', body: JSON.stringify(obj) })).text(); }
