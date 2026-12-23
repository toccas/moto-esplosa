// Libreria geometrica del modello: pannelli tagliati su contorno misurato, loft, tubi, fusioni, viteria.
// Unità: metri. Assi: x = avanti, y = alto, z = destra del pilota.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

/* ------------------------------------------------------------------ */
/* Normali con spigoli vivi                                            */
/* ------------------------------------------------------------------ */
// salda i vertici entro 5 micron con una tabella hash a indirizzamento aperto
function salda(pos) {
  const nV = pos.length / 3; let cap = 64; while (cap < nV * 2) cap <<= 1; const mask = cap - 1, T = new Int32Array(cap).fill(-1), rim = new Int32Array(nV), Q = new Int32Array(nV * 3), P = new Float64Array(nV * 3); let n = 0;
  for (let i = 0; i < nV; i++) {
    const i3 = i * 3, x = Math.round(pos[i3] * 2e5), y = Math.round(pos[i3 + 1] * 2e5), z = Math.round(pos[i3 + 2] * 2e5); let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); h = (h ^ (h >>> 13)) & mask;
    for (;;) { const j = T[h]; if (j < 0) { T[h] = n; const n3 = n * 3; Q[n3] = x; Q[n3 + 1] = y; Q[n3 + 2] = z; P[n3] = pos[i3]; P[n3 + 1] = pos[i3 + 1]; P[n3 + 2] = pos[i3 + 2]; rim[i] = n++; break; } const j3 = j * 3; if (Q[j3] === x && Q[j3 + 1] === y && Q[j3 + 2] === z) { rim[i] = j; break; } h = (h + 1) & mask; }
  }
  return { rim, P, n };
}
// pos: array piatto xyz, idx: triangoli. Salda i vertici coincidenti e divide le normali oltre l'angolo "crease".
export function finisci(pos, idx, crease = 35, marca = 0) {
  const { rim, P, n: nP } = salda(pos); const T = new Uint32Array(idx.length); let m = 0, mk = 0;
  for (let t = 0; t < idx.length; t += 3) { const a = rim[idx[t]], b = rim[idx[t + 1]], c = rim[idx[t + 2]]; if (a !== b && b !== c && a !== c) { T[m++] = a; T[m++] = b; T[m++] = c; if (t < marca) mk = m; } }
  const nT = m / 3, FN = new Float64Array(m), W = new Float64Array(m), da = new Uint32Array(nP + 1);
  for (let k = 0; k < m; k++) da[T[k] + 1]++; for (let i = 0; i < nP; i++) da[i + 1] += da[i];
  const pieno = da.slice(0, nP), adj = new Uint32Array(m); // angoli (corner) che toccano ogni vertice
  for (let t = 0; t < nT; t++) {
    const t3 = t * 3, a = T[t3] * 3, b = T[t3 + 1] * 3, c = T[t3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], wx = P[c] - P[b], wy = P[c + 1] - P[b + 1], wz = P[c + 2] - P[b + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; FN[t3] = nx / l; FN[t3 + 1] = ny / l; FN[t3 + 2] = nz / l;
    const lu = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1, lv = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1, lw = Math.sqrt(wx * wx + wy * wy + wz * wz) || 1;
    const A = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy + uz * vz) / (lu * lv)))), B = Math.acos(Math.max(-1, Math.min(1, -(ux * wx + uy * wy + uz * wz) / (lu * lw)))); W[t3] = A; W[t3 + 1] = B; W[t3 + 2] = Math.max(0, PI - A - B);
    for (let k = 0; k < 3; k++) adj[pieno[T[t3 + k]]++] = t3 + k;
  }
  const cosC = Math.cos(crease * PI / 180), oP = new Float32Array(m * 3), oN = new Float32Array(m * 3), oI = new Uint32Array(m), primo = new Int32Array(nP).fill(-1), poi = new Int32Array(m); let q = 0;
  for (let k = 0; k < m; k++) {
    const v = T[k], t3 = k - k % 3, fx = FN[t3], fy = FN[t3 + 1], fz = FN[t3 + 2]; let nx = 0, ny = 0, nz = 0;
    for (let j = da[v]; j < da[v + 1]; j++) { const c = adj[j], s3 = c - c % 3, gx = FN[s3], gy = FN[s3 + 1], gz = FN[s3 + 2]; if (fx * gx + fy * gy + fz * gz >= cosC) { const w = W[c]; nx += gx * w; ny += gy * w; nz += gz * w; } }
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l; let r = primo[v];
    while (r >= 0 && oN[r * 3] * nx + oN[r * 3 + 1] * ny + oN[r * 3 + 2] * nz <= 0.9998) r = poi[r];
    if (r < 0) { r = q++; const r3 = r * 3, v3 = v * 3; oP[r3] = P[v3]; oP[r3 + 1] = P[v3 + 1]; oP[r3 + 2] = P[v3 + 2]; oN[r3] = nx; oN[r3 + 1] = ny; oN[r3 + 2] = nz; poi[r] = primo[v]; primo[v] = r; }
    oI[k] = r;
  }
  const g = new THREE.BufferGeometry(); if (marca) g.userData.nf = mk;
  g.setAttribute('position', new THREE.BufferAttribute(oP.slice(0, q * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(oN.slice(0, q * 3), 3)); g.setIndex(new THREE.BufferAttribute(oI, 1));
  return g;
}
// ricalcola le normali con spigolo a partire da una geometria qualsiasi
export function spigola(g, crease = 35) {
  const p = Array.from(g.attributes.position.array), i = g.index ? Array.from(g.index.array) : p.map((_, k) => k).slice(0, p.length / 3);
  return finisci(p, i, crease);
}
export function pulisci(g, uv = false) { // attributi uniformi per l'unione
  if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); }
  if (!g.attributes.normal) g.computeVertexNormals();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(uv && k === 'uv')) g.deleteAttribute(k);
  g.morphAttributes = {}; g.groups = [];
  return g;
}
export const unisci = (l, uv = false) => { l = l.flat(9).filter(Boolean); return l.length === 1 ? pulisci(l[0], uv) : mergeGeometries(l.map(g => pulisci(g, uv)), false); };
export function specchia(g) { // simmetria rispetto al piano longitudinale (z -> -z)
  const c = pulisci(g.clone(), true); const p = c.attributes.position, n = c.attributes.normal, i = c.index.array;
  for (let k = 0; k < p.count; k++) { p.setZ(k, -p.getZ(k)); n.setZ(k, -n.getZ(k)); }
  for (let k = 0; k < i.length; k += 3) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; }
  return c;
}
export const sposta = (g, x, y, z) => { g.translate(x, y, z); return g; };
export const ruota = (g, ax, ay, az) => { if (ax) g.rotateX(ax); if (ay) g.rotateY(ay); if (az) g.rotateZ(az); return g; };

/* ------------------------------------------------------------------ */
/* Curve                                                               */
/* ------------------------------------------------------------------ */
// spline centripeta fra spigoli (terzo elemento di coordinata = 1 -> spigolo). dim = 2 o 3
export function spline(pts, passo, { chiusa = false, dim = 2 } = {}) {
  const n = pts.length, sp = pts.map(p => p[dim] === 1); if (!chiusa) { sp[0] = sp[n - 1] = true; }
  let start = sp.indexOf(true); const out = [];
  const D = (a, b) => { let s = 0; for (let k = 0; k < dim; k++) s += (a[k] - b[k]) ** 2; return Math.sqrt(s); };
  const seg = (P, giro) => { // P lista di punti, estremi vivi (o giro completo)
    const m = P.length, G = i => giro ? P[(i + m * 4) % m] : i < 0 ? P[0].map((v, k) => k < dim ? 2 * P[0][k] - P[1][k] : v) : i >= m ? P[m - 1].map((v, k) => k < dim ? 2 * P[m - 1][k] - P[m - 2][k] : v) : P[i];
    const last = giro ? m : m - 1;
    for (let i = 0; i < last; i++) {
      const p0 = G(i - 1), p1 = G(i), p2 = G(i + 1), p3 = G(i + 2);
      const d1 = Math.max(1e-6, Math.sqrt(D(p0, p1))), d2 = Math.max(1e-6, Math.sqrt(D(p1, p2))), d3 = Math.max(1e-6, Math.sqrt(D(p2, p3)));
      const L = D(p1, p2), k = Math.max(1, Math.round(L / passo));
      for (let j = 0; j < k; j++) {
        const u = j / k, q = [];
        for (let c = 0; c < dim; c++) {
          const m1 = (p2[c] - p1[c]) + d2 * ((p1[c] - p0[c]) / d1 - (p2[c] - p0[c]) / (d1 + d2));
          const m2 = (p2[c] - p1[c]) + d2 * ((p3[c] - p2[c]) / d3 - (p3[c] - p1[c]) / (d2 + d3));
          const a = 2 * (p1[c] - p2[c]) + m1 + m2, b = -3 * (p1[c] - p2[c]) - 2 * m1 - m2;
          q.push(((a * u + b) * u + m1) * u + p1[c]);
        }
        if (j === 0 && P[i % m][dim] === 1) q.vivo = true;
        out.push(q);
      }
    }
  };
  if (start < 0) seg(pts, true);
  else {
    const o = chiusa ? [...pts.slice(start), ...pts.slice(0, start), pts[start]] : pts;
    let a = 0; for (let i = 1; i < o.length; i++) if (o[i][dim] === 1 || i === o.length - 1) { seg(o.slice(a, i + 1), false); a = i; }
    if (!chiusa) { const e = o[o.length - 1].slice(0, dim); e.vivo = true; out.push(e); }
  }
  return out;
}
export const area2 = P => { let s = 0; for (let i = 0, n = P.length; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
export function dentro(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
export function distBordo(P, x, y, chiuso = true) {
  let m = 1e9; for (let i = 0, n = P.length, e = chiuso ? n : n - 1; i < e; i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-12;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)), d = (x - a[0] - t * dx) ** 2 + (y - a[1] - t * dy) ** 2; if (d < m) m = d; } return Math.sqrt(m);
}
// distanza con segno da una polilinea aperta (positiva a sinistra del verso)
export function distSegno(P, x, y) {
  let m = 1e9, s = 1; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; let dx = b[0] - a[0], dy = b[1] - a[1]; const L = dx * dx + dy * dy || 1e-12;
    let t = ((x - a[0]) * dx + (y - a[1]) * dy) / L; const lo = i === 0 ? -1e9 : 0, hi = i === P.length - 2 ? 1e9 : 1; t = Math.max(lo, Math.min(hi, t));
    const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, d = ex * ex + ey * ey; if (d < m) { m = d; s = dx * ey - dy * ex >= 0 ? 1 : -1; } } return s * Math.sqrt(m);
}

/* ------------------------------------------------------------------ */
/* Triangolazione di Delaunay (scansione per ascissa)                  */
/* ------------------------------------------------------------------ */
export function delaunay(pts) {
  const n = pts.length; if (n < 3) return [];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const d = Math.max(x1 - x0, y1 - y0) || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, S = [];
  // leggerissimo rumore deterministico contro i punti cocircolari
  for (let i = 0; i < n; i++) { const r = Math.sin(i * 12.9898) * 43758.5453, q = Math.sin(i * 78.233) * 12543.1234; S.push([pts[i][0] + (r - Math.floor(r) - 0.5) * d * 1e-7, pts[i][1] + (q - Math.floor(q) - 0.5) * d * 1e-7]); }
  S.push([mx - 20 * d, my - d], [mx, my + 20 * d], [mx + 20 * d, my - d]);
  const cc = (i, j, k) => { const a = S[i], b = S[j], c = S[k], D = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])) || 1e-30, A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, C = c[0] ** 2 + c[1] ** 2;
    const ux = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / D, uy = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / D; return { i, j, k, x: ux, y: uy, r: (a[0] - ux) ** 2 + (a[1] - uy) ** 2 }; };
  const ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => S[a][0] - S[b][0]);
  let aperti = [cc(n, n + 1, n + 2)]; const chiusi = [];
  for (const c of ord) {
    const E = new Map(), px = S[c][0], py = S[c][1], resta = [];
    for (const t of aperti) {
      const dx = px - t.x; if (dx > 0 && dx * dx > t.r) { chiusi.push(t); continue; }
      const dy = py - t.y; if (dx * dx + dy * dy - t.r > 1e-16) { resta.push(t); continue; }
      for (const [a, b] of [[t.i, t.j], [t.j, t.k], [t.k, t.i]]) { const k = a < b ? a * (n + 3) + b : b * (n + 3) + a; E.has(k) ? E.set(k, null) : E.set(k, [a, b]); }
    }
    aperti = resta; for (const e of E.values()) if (e) aperti.push(cc(e[0], e[1], c));
  }
  const out = []; for (const t of [...chiusi, ...aperti]) if (t.i < n && t.j < n && t.k < n) {
    const a = S[t.i], b = S[t.j], c = S[t.k]; const o = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(o) < 1e-14) continue; o > 0 ? out.push(t.i, t.j, t.k) : out.push(t.i, t.k, t.j);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Superficie interpolante (thin-plate spline) da punti misurati        */
/* ------------------------------------------------------------------ */
export function tps(P, lisc = 1e-4) { // P: [[a,b,c,(peso)],...]
  const n = P.length, N = n + 3, A = Array.from({ length: N }, () => new Float64Array(N + 1));
  let s = 0; for (const p of P) s = Math.max(s, Math.abs(p[0] - P[0][0]), Math.abs(p[1] - P[0][1])); s = s || 1;
  const U = r2 => r2 < 1e-14 ? 0 : 0.5 * r2 * Math.log(r2);
  const X = P.map(p => (p[0] - P[0][0]) / s), Y = P.map(p => (p[1] - P[0][1]) / s);
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] = U((X[i] - X[j]) ** 2 + (Y[i] - Y[j]) ** 2); A[i][i] += lisc / (P[i][3] || 1); A[i][n] = A[n][i] = 1; A[i][n + 1] = A[n + 1][i] = X[i]; A[i][n + 2] = A[n + 2][i] = Y[i]; A[i][N] = P[i][2]; }
  for (let i = 0; i < N; i++) { let m = i; for (let j = i + 1; j < N; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; [A[i], A[m]] = [A[m], A[i]]; const p = A[i][i] || 1e-12;
    for (let j = i + 1; j < N; j++) { const f = A[j][i] / p; if (f) for (let c = i; c <= N; c++) A[j][c] -= f * A[i][c]; } }
  const w = new Float64Array(N); for (let i = N - 1; i >= 0; i--) { let v = A[i][N]; for (let j = i + 1; j < N; j++) v -= A[i][j] * w[j]; w[i] = v / (A[i][i] || 1e-12); }
  const x0 = P[0][0], y0 = P[0][1];
  return (a, b) => { const x = (a - x0) / s, y = (b - y0) / s; let v = w[n] + w[n + 1] * x + w[n + 2] * y; for (let i = 0; i < n; i++) v += w[i] * U((x - X[i]) ** 2 + (y - Y[i]) ** 2); return v; };
}

/* ------------------------------------------------------------------ */
/* Pannello: contorno misurato + campo di profondità                    */
/* ------------------------------------------------------------------ */
export const LATO_DX = { u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] };
export const LATO_SX = { u: [-1, 0, 0], v: [0, 1, 0], w: [0, 0, -1] };
export const FRONTE = { u: [0, 0, -1], v: [0, 1, 0], w: [1, 0, 0] };
export const DIETRO = { u: [0, 0, 1], v: [0, 1, 0], w: [-1, 0, 0] };
export const ALTO = { u: [1, 0, 0], v: [0, 0, -1], w: [0, 1, 0] };
export const BASSO = { u: [1, 0, 0], v: [0, 0, 1], w: [0, -1, 0] };
export const vista = gradi => { const a = gradi * PI / 180, c = Math.cos(a), s = Math.sin(a); return { u: [c, 0, -s], v: [0, 1, 0], w: [s, 0, c] }; };
export const inVista = (F, p) => F.da ? F.da(p) : [p[0] * F.u[0] + p[1] * F.u[1] + p[2] * F.u[2], p[0] * F.v[0] + p[1] * F.v[1] + p[2] * F.v[2], p[0] * F.w[0] + p[1] * F.w[1] + p[2] * F.w[2]];

// riferimento cilindrico: asse k per il punto o, angolo zero nella direzione e; a = R0*angolo, b = lungo l'asse, c = raggio
export function cilindrico(o, k, e, R0) {
  const f = [k[1] * e[2] - k[2] * e[1], k[2] * e[0] - k[0] * e[2], k[0] * e[1] - k[1] * e[0]]; const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  return { da: p => { const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], x = dot(d, e), y = dot(d, f); return [R0 * Math.atan2(y, x), dot(d, k), Math.hypot(x, y)]; },
    a: (a, b, c) => { const t = a / R0, x = c * Math.cos(t), y = c * Math.sin(t); return [0, 1, 2].map(i => o[i] + k[i] * b + e[i] * x + f[i] * y); } };
}
/* opzioni: bordo [[a,b,(1=spigolo)]...], fori [[...]], campo(a,b), dietro(a,b)|null, t spessore, h passo, r raccordo spigolo,
   pieghe [polilinee, con .passo se va infittita], liscio (true o funzione: dove usare le normali esatte del campo), F riferimento, crease, tondo (raggio di arrotondamento largo del bordo), o origine */
export function pannello({ bordo, fori = [], campo, dietro = null, t = 0.0025, h = 0.009, r = 0.0012, pieghe = [], F = LATO_DX, crease = 30, tondo = 0, tondoD = 0, soloFronte = false, o = [0, 0, 0], passoBordo = null, liscio = false }) {
  const pb = passoBordo || h * 0.75; const anelli = [spline(bordo, pb, { chiusa: true }), ...fori.map(f => spline(f, Math.min(pb, h * 0.6), { chiusa: true }))];
  anelli.forEach((A, i) => { if ((area2(A) > 0) !== (i === 0)) A.reverse(); });
  // normali 2D verso l'interno del materiale
  const nor = anelli.map(A => A.map((p, i) => { const n = A.length, a = A[(i + n - 1) % n], b = A[(i + 1) % n]; let x1 = p[0] - a[0], y1 = p[1] - a[1], x2 = b[0] - p[0], y2 = b[1] - p[1]; const l1 = Math.hypot(x1, y1) || 1, l2 = Math.hypot(x2, y2) || 1; x1 /= l1; y1 /= l1; x2 /= l2; y2 /= l2;
    let nx = -(y1 + y2), ny = x1 + x2; const l = Math.hypot(nx, ny); if (l < 0.05) return [-y1, x1]; nx /= l; ny /= l; const k = 1 / Math.max(0.45, nx * -y1 + ny * x1); return [nx * k, ny * k]; }));
  const rientro = d => anelli.map((A, i) => A.map((p, j) => [p[0] + nor[i][j][0] * d, p[1] + nor[i][j][1] * d]));
  const I = rientro(r); const est = anelli[0], buchi = anelli.slice(1);
  // punti interni
  const pts = [], inizio = []; for (const A of I) { inizio.push(pts.length); pts.push(...A); }
  const nBordo = pts.length; const cr = pieghe.map(c => spline(c, c.passo || h * 0.8).filter(p => dentro(est, p[0], p[1]) && !buchi.some(b => dentro(b, p[0], p[1])) && anelli.every(A => distBordo(A, p[0], p[1]) > h * 0.4))); for (const c of cr) pts.push(...c);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of est) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const hy = h * 0.866; let riga = 0; for (let y = y0 + hy * 0.5; y < y1; y += hy, riga++) for (let x = x0 + (riga % 2 ? h * 0.5 : 0); x < x1; x += h) {
    if (!dentro(est, x, y) || buchi.some(b => dentro(b, x, y))) continue; if (I.some(A => distBordo(A, x, y) < h * 0.55)) continue; if (cr.some(c => c.length > 1 && distBordo(c, x, y, false) < h * 0.55)) continue; pts.push([x, y]); }
  if (tondo || tondoD) { // anelli intermedi per descrivere il raccordo largo
    const R = Math.max(tondo, tondoD); for (const d of [0.18, 0.42, 0.75]) { const A = rientro(r + R * d); A.forEach((B, i) => B.forEach((p, j) => { if (j % 2 && d > 0.3) return; if (distBordo(anelli[i], p[0], p[1]) > (r + R * d) * 0.9 && dentro(est, p[0], p[1]) && !buchi.some(b => dentro(b, p[0], p[1]))) pts.push(p); })); } }
  const tri = delaunay(pts), T = []; const IE = I[0], IB = I.slice(1);
  for (let k = 0; k < tri.length; k += 3) { const a = pts[tri[k]], b = pts[tri[k + 1]], c = pts[tri[k + 2]], x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3; if (dentro(IE, x, y) && !IB.some(q => dentro(q, x, y))) T.push(tri[k], tri[k + 1], tri[k + 2]); }
  const rol = (x, y, R) => { if (!R) return 0; let d = 1e9; for (const A of anelli) d = Math.min(d, distBordo(A, x, y)); if (d >= R) return 0; const q = R - d; return R - Math.sqrt(Math.max(0, R * R - q * q)); };
  const W = F.a ? F.a : (a, b, c) => [o[0] + a * F.u[0] + b * F.v[0] + c * F.w[0], o[1] + a * F.u[1] + b * F.v[1] + c * F.w[1], o[2] + a * F.u[2] + b * F.v[2] + c * F.w[2]];
  // sistema destrorso?
  const det = F.a ? 1 : F.u[0] * (F.v[1] * F.w[2] - F.v[2] * F.w[1]) - F.u[1] * (F.v[0] * F.w[2] - F.v[2] * F.w[0]) + F.u[2] * (F.v[0] * F.w[1] - F.v[1] * F.w[0]);
  const pos = [], idx = []; const add = p => { pos.push(...p); return pos.length / 3 - 1; }; const tr = (a, b, c) => det > 0 ? idx.push(a, b, c) : idx.push(a, c, b);
  const z = pts.map(p => campo(p[0], p[1]) - rol(p[0], p[1], tondo)); const e = 1e-4;
  const gr = pts.map(p => [(campo(p[0] + e, p[1]) - campo(p[0] - e, p[1])) / (2 * e), (campo(p[0], p[1] + e) - campo(p[0], p[1] - e)) / (2 * e)].map(v => Math.max(-3, Math.min(3, v))));
  const fronte = pts.map((p, i) => add(W(p[0], p[1], z[i]))); for (let k = 0; k < T.length; k += 3) tr(fronte[T[k]], fronte[T[k + 1]], fronte[T[k + 2]]);
  // raccordo dello spigolo anteriore: da rientro r (quota z) al bordo (quota z - r)
  const passi = r > 0.0009 ? [30, 60, 90] : [90]; let prec = I.map((A, i) => A.map((_, j) => fronte[inizio[i] + j]));
  for (const g of passi) { const s = Math.sin(g * PI / 180), c = 1 - Math.cos(g * PI / 180); const q = rientro(r * (1 - s)).map((A, i) => A.map((p, j) => add(W(p[0], p[1], z[inizio[i] + j] - r * c))));
    q.forEach((A, i) => { const n = A.length; for (let j = 0; j < n; j++) { const k = (j + 1) % n; tr(prec[i][j], A[j], A[k]); tr(prec[i][j], A[k], prec[i][k]); } }); prec = q; }
  if (soloFronte) return finisci(pos, idx, crease);
  const marca = idx.length; // retro
  const zb = pts.map((p, i) => dietro ? Math.min(dietro(p[0], p[1]) + rol(p[0], p[1], tondoD), z[i] - 0.0002) : z[i] - t * Math.min(2.2, Math.hypot(1, gr[i][0], gr[i][1])));
  const retro = pts.map((p, i) => add(W(p[0], p[1], zb[i]))); for (let k = 0; k < T.length; k += 3) tr(retro[T[k]], retro[T[k + 2]], retro[T[k + 1]]);
  const rb = dietro ? Math.min(r, 0.002) : 0; let ult = prec; if (rb) { const q = anelli.map((A, i) => A.map((p, j) => add(W(p[0], p[1], Math.min(zb[inizio[i] + j] + rb, z[inizio[i] + j] - r))))); q.forEach((A, i) => { const n = A.length; for (let j = 0; j < n; j++) { const k = (j + 1) % n; tr(prec[i][j], A[j], A[k]); tr(prec[i][j], A[k], prec[i][k]); } }); ult = q; }
  I.forEach((A, i) => { const n = A.length; for (let j = 0; j < n; j++) { const k = (j + 1) % n, a = retro[inizio[i] + j], b = retro[inizio[i] + k]; tr(ult[i][j], a, b); tr(ult[i][j], b, ult[i][k]); } });
  const G0 = finisci(pos, idx, crease, marca); if (!liscio) return G0;
  // normali esatte della faccia a vista, indipendenti dalla maglia (superfici raccordate lucide)
  const P = G0.attributes.position, N = G0.attributes.normal, I0 = G0.index.array, visti = new Uint8Array(P.count), zf = (x, y) => campo(x, y) - rol(x, y, tondo), D = 3e-4;
  for (let k = 0; k < G0.userData.nf; k++) { const v = I0[k]; if (visti[v]) continue; visti[v] = 1; const q = inVista(F, [P.getX(v) - o[0], P.getY(v) - o[1], P.getZ(v) - o[2]]); if (liscio !== true && !liscio(q[0], q[1])) continue; const gx = (zf(q[0] + D, q[1]) - zf(q[0] - D, q[1])) / (2 * D), gy = (zf(q[0], q[1] + D) - zf(q[0], q[1] - D)) / (2 * D), l = Math.hypot(gx, gy, 1); const n = [0, 1, 2].map(i => (-gx * F.u[i] - gy * F.v[i] + F.w[i]) / l); if (n[0] * N.getX(v) + n[1] * N.getY(v) + n[2] * N.getZ(v) > 0.7) N.setXYZ(v, ...n); }
  return G0;
}
// pezzo fuso/forgiato piatto: contorno, spessore fra w0 e w1, bordi arrotondati
export const fuso = ({ bordo, fori, w0, w1, r = 0.003, h = 0.006, F = LATO_DX, crease = 40, o, campo, dietro, passoBordo, liscio }) => pannello({ bordo, fori, campo: campo || (() => w1), dietro: dietro || (() => w0), r: 0.0008, tondo: r, tondoD: r, h, F, crease, o, passoBordo, liscio });

/* ------------------------------------------------------------------ */
/* Loft                                                                */
/* ------------------------------------------------------------------ */
// sezioni: array di anelli (stesso numero di punti [x,y,z]). passi = suddivisioni fra sezioni (spline). spigoli = indici di sezione vivi
export function loft(sezioni, { chiuso = true, passi = 1, tappoI = true, tappoF = true, crease = 40, spigoli = [], t = 0 } = {}) {
  let S = sezioni; const m = S[0].length;
  if (passi > 1) { const col = Array.from({ length: m }, (_, j) => { const P = S.map((s, i) => [...s[j], spigoli.includes(i) ? 1 : 0]); const out = []; const n = P.length;
      // spline uniforme per colonna (parametro = indice sezione) con spigoli
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < passi; k++) { const u = k / passi, p1 = P[i], p2 = P[i + 1], p0 = i > 0 && !p1[3] ? P[i - 1] : [2 * p1[0] - p2[0], 2 * p1[1] - p2[1], 2 * p1[2] - p2[2]], p3 = i < n - 2 && !p2[3] ? P[i + 2] : [2 * p2[0] - p1[0], 2 * p2[1] - p1[1], 2 * p2[2] - p1[2]];
        const q = []; for (let c = 0; c < 3; c++) q.push(0.5 * (2 * p1[c] + (p2[c] - p0[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * u * u * u)); out.push(q); }
      out.push(P[n - 1].slice(0, 3)); return out; }); S = col[0].map((_, i) => col.map(c => c[i])); }
  const n = S.length, pos = S.flat().flat(), idx = []; const last = chiuso ? m : m - 1;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < last; j++) { const a = i * m + j, b = i * m + (j + 1) % m, c = a + m, d = b + m; idx.push(a, b, d, a, d, c); }
  const tappo = (i, inv) => { const c = [0, 0, 0]; for (const p of S[i]) for (let k = 0; k < 3; k++) c[k] += p[k] / m; pos.push(...c); const q = pos.length / 3 - 1; for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; inv ? idx.push(q, b, a) : idx.push(q, a, b); } };
  if (chiuso && tappoI) tappo(0, true); if (chiuso && tappoF) tappo(n - 1, false);
  let g = finisci(pos, idx, crease);
  if (!chiuso && t) g = guscio(g, t, crease);
  return g;
}
// verso delle normali: se il volume e' negativo inverte i triangoli
export function verso(g, fuori = true) { const p = g.attributes.position.array, i = g.index.array; let v = 0; for (let k = 0; k < i.length; k += 3) { const a = i[k] * 3, b = i[k + 1] * 3, c = i[k + 2] * 3; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return (v > 0) === fuori ? g : inverti(g); }
export function inverti(g) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; } const n = g.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, -n.getX(k), -n.getY(k), -n.getZ(k)); return g; }
// da superficie aperta a guscio con spessore t (verso l'interno, contro la normale)
export function guscio(g, t = 0.0025, crease = 35) {
  const i0 = g.index.array, { rim, P, n } = salda(g.attributes.position.array), N = new Float64Array(n * 3), I = [], E = new Map();
  for (let k = 0; k < i0.length; k += 3) { const a = rim[i0[k]], b = rim[i0[k + 1]], c = rim[i0[k + 2]]; if (a === b || b === c || a === c) continue; I.push(a, b, c); const A = a * 3, B = b * 3, C = c * 3, u = [P[B] - P[A], P[B + 1] - P[A + 1], P[B + 2] - P[A + 2]], v = [P[C] - P[A], P[C + 1] - P[A + 1], P[C + 2] - P[A + 2]]; const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const q of [a, b, c]) for (let s = 0; s < 3; s++) N[q * 3 + s] += m[s]; for (const [x, y] of [[a, b], [b, c], [c, a]]) { const kk = x < y ? x * n + y : y * n + x; E.has(kk) ? E.set(kk, null) : E.set(kk, [x, y]); } }
  const pos = new Float64Array(n * 6); for (let i = 0; i < n; i++) { const a = i * 3, l = Math.hypot(N[a], N[a + 1], N[a + 2]) || 1; for (let s = 0; s < 3; s++) { pos[a + s] = P[a + s]; pos[a + n * 3 + s] = P[a + s] - N[a + s] / l * t; } }
  const idx = [...I]; for (let k = 0; k < I.length; k += 3) idx.push(I[k] + n, I[k + 2] + n, I[k + 1] + n); for (const e of E.values()) if (e) { const [a, b] = e; idx.push(a, b + n, b, a, a + n, b + n); }
  return finisci(pos, idx, crease);
}

/* ------------------------------------------------------------------ */
/* Primitive                                                           */
/* ------------------------------------------------------------------ */
const Z = V(0, 0, 1), Y = V(0, 1, 0);
export const orienta = (g, p, dir, su = Y) => { const q = new THREE.Quaternion().setFromUnitVectors(su, V(...dir).normalize()); g.applyQuaternion(q); g.translate(...p); return g; };
export const cil = (a, b, r1, r2 = r1, seg = 28, aperto = false) => { const A = V(...a), B = V(...b), L = A.distanceTo(B); const g = new THREE.CylinderGeometry(r2, r1, L, seg, 1, aperto); g.translate(0, L / 2, 0); return pulisci(orienta(g, a, B.sub(A).toArray())); };
// solido di rivoluzione: profilo [[r, s],...] lungo l'asse dir a partire da p. crease per gli spigoli
export function tornito(profilo, p = [0, 0, 0], dir = [0, 0, 1], { seg = 48, crease = 32, a0 = 0, a1 = PI * 2, chiudi = false } = {}) {
  const pos = [], idx = [], pr = chiudi ? [...profilo, profilo[0]] : profilo, m = pr.length, giro = a1 - a0 > PI * 2 - 1e-6, n = giro ? seg : seg + 1;
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / seg, c = Math.cos(a), s = Math.sin(a); for (const [r, h] of pr) pos.push(r * c, h, -r * s); }
  for (let i = 0; i < seg; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = ((i + 1) % n) * m + j; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  let g = finisci(pos, idx, crease); if (giro && (chiudi || (pr[0][0] < 1e-6 && pr[m - 1][0] < 1e-6))) g = verso(g); return orienta(g, p, dir);
}
// disco/anello pieno fra ri e re, spesso s, con smusso
export const anello = (ri, re, s, p, dir, { seg = 48, sm = 0.0006 } = {}) => tornito([[ri, sm], [ri + sm, 0], [re - sm, 0], [re, sm], [re, s - sm], [re - sm, s], [ri + sm, s], [ri, s - sm]], p, dir, { seg, chiudi: true });
export const disco = (re, s, p, dir, { seg = 40, sm = 0.001 } = {}) => tornito([[0, 0], [re - sm, 0], [re, sm], [re, s - sm], [re - sm, s], [0, s]], p, dir, { seg });
// tubo lungo una curva. r numero o funzione(t)
export function tubo(P, r, { seg = 0, rad = 14, chiuso = false, tens = 0.5, tappi = true, passo = 0.008, morbido = true } = {}) {
  const pts = P.map(p => V(...p)); const C = morbido ? new THREE.CatmullRomCurve3(pts, chiuso, 'centripetal', tens) : new THREE.CurvePath(); if (!morbido) for (let i = 0; i < pts.length - 1; i++) C.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  const L = C.getLength(); const n = seg || Math.max(4, Math.min(240, Math.ceil(L / passo))); const fr = morbido ? C.computeFrenetFrames(n, chiuso) : null; const pos = [], nor = [], idx = []; const R = typeof r === 'function' ? r : () => r;
  let N0 = null; for (let i = 0; i <= n; i++) { const u = i / n, c = C.getPointAt(u); let N, B; if (fr) { N = fr.normals[i]; B = fr.binormals[i]; } else { const T = C.getTangentAt(u); N0 = N0 || (Math.abs(T.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)); N = N0.clone().addScaledVector(T, -N0.dot(T)).normalize(); B = T.clone().cross(N); N0 = N; }
    for (let j = 0; j <= rad; j++) { const a = j / rad * PI * 2, x = -Math.cos(a), y = Math.sin(a), q = R(u); const nx = x * N.x + y * B.x, ny = x * N.y + y * B.y, nz = x * N.z + y * B.z; pos.push(c.x + nx * q, c.y + ny * q, c.z + nz * q); nor.push(nx, ny, nz); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  if (tappi && !chiuso) for (const e of [0, 1]) { const c = C.getPointAt(e), T = C.getTangentAt(e).multiplyScalar(e ? 1 : -1), base = e * n * (rad + 1), q = pos.length / 3; pos.push(c.x, c.y, c.z); nor.push(T.x, T.y, T.z); for (let j = 0; j <= rad; j++) { const k = (base + j) * 3; pos.push(pos[k], pos[k + 1], pos[k + 2]); nor.push(T.x, T.y, T.z); } for (let j = 0; j < rad; j++) e ? idx.push(q, q + 1 + j, q + 2 + j) : idx.push(q, q + 2 + j, q + 1 + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
// sezione rettangolare arrotondata nel piano (a,b): n punti per quarto
export function sezione(w, h, r, n = 5) { r = Math.min(r, w / 2 - 1e-5, h / 2 - 1e-5); const P = []; for (const [cx, cy, a0] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270]]) for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * PI / 180; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return P; }
// trave: sezione rettangolare arrotondata trascinata lungo punti. W,H numeri o array per punto; su = direzione "alto" della sezione
export function trave(P, W, H, R = 0.006, { su = [0, 0, 1], passi = 6, n = 4, crease = 30, tappi = true } = {}) {
  const pts = P.map(p => V(...p)), C = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const N = (pts.length - 1) * passi, S = []; const at = (a, u) => { if (typeof a === 'number') return a; const q = u * (a.length - 1), i = Math.min(a.length - 2, Math.floor(q)); return a[i] + (a[i + 1] - a[i]) * (q - i); }; const U = V(...su).normalize();
  for (let i = 0; i <= N; i++) { const u = i / N, c = C.getPoint(u), T = C.getTangent(u), S1 = U.clone().addScaledVector(T, -U.dot(T)).normalize(), S2 = T.clone().cross(S1).normalize(); S.push(sezione(at(W, u), at(H, u), at(R, u), n).map(([a, b]) => [c.x + S2.x * a + S1.x * b, c.y + S2.y * a + S1.y * b, c.z + S2.z * a + S1.z * b])); }
  return verso(loft(S, { crease, tappoI: tappi, tappoF: tappi }));
}
// scatola con spigoli arrotondati, centrata in p, ruotata (rx,ry,rz)
export function scatola(p, w, h, d, r = 0.003, rot = [0, 0, 0], seg = 3) {
  r = Math.min(r, w / 2 - 1e-5, h / 2 - 1e-5, d / 2 - 1e-5); const g = new THREE.BoxGeometry(w, h, d, seg * 2 + 1, seg * 2 + 1, seg * 2 + 1).toNonIndexed(); const q = g.attributes.position, n = g.attributes.normal, B = [w / 2 - r, h / 2 - r, d / 2 - r], M = [w / 2, h / 2, d / 2], S = seg * 2 + 1;
  // ridistribuisce i vertici: tutti i tagli cadono nella fascia del raccordo
  const map = (v, m, b) => { const u = Math.round((v / (2 * m) + 0.5) * S); const e = u <= seg ? -m + (u / seg) * r * (seg ? 1 : 0) : m - ((S - u) / seg) * r; return Math.abs(e) > m ? Math.sign(e) * m : e; };
  for (let i = 0; i < q.count; i++) { const a = [map(q.getX(i), M[0]), map(q.getY(i), M[1]), map(q.getZ(i), M[2])]; const c = a.map((v, k) => Math.max(-B[k], Math.min(B[k], v))); let e = a.map((v, k) => v - c[k]); const l = Math.hypot(...e); if (l > 1e-9) { e = e.map(v => v / l); q.setXYZ(i, c[0] + e[0] * r, c[1] + e[1] * r, c[2] + e[2] * r); n.setXYZ(i, ...e); } }
  g.deleteAttribute('uv'); const o = finisci(Array.from(q.array), Array.from({ length: q.count }, (_, i) => i), 40); if (rot[0]) o.rotateX(rot[0]); if (rot[1]) o.rotateY(rot[1]); if (rot[2]) o.rotateZ(rot[2]); o.translate(...p); return o;
}
export const sfera = (p, r, seg = 20) => { const g = new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)); g.translate(...p); return pulisci(g); };
// estrusione di un contorno 2D (con fori) lungo +w del riferimento, con smusso
export function estruso(bordo, fori, w0, w1, { F = LATO_DX, sm = 0.0008, passo = 0.004, crease = 30, o = [0, 0, 0], spl = true } = {}) {
  const R = spl ? spline(bordo, passo, { chiusa: true }) : bordo; const S = new THREE.Shape(R.map(p => new THREE.Vector2(p[0], p[1]))); for (const f of fori || []) S.holes.push(new THREE.Path((spl ? spline(f, passo, { chiusa: true }) : f).map(p => new THREE.Vector2(p[0], p[1]))));
  const g = new THREE.ExtrudeGeometry(S, { depth: Math.max(1e-5, w1 - w0 - 2 * sm), bevelEnabled: sm > 0, bevelThickness: sm, bevelSize: sm, bevelOffset: -sm, bevelSegments: 1, steps: 1, curveSegments: 6 }); g.translate(0, 0, w0 + sm);
  const m = new THREE.Matrix4().set(F.u[0], F.v[0], F.w[0], o[0], F.u[1], F.v[1], F.w[1], o[1], F.u[2], F.v[2], F.w[2], o[2], 0, 0, 0, 1); g.applyMatrix4(m); g.deleteAttribute('uv'); let q = spigola(g, crease); if (m.determinant() < 0) q = inverti(q); return q;
}
export const cerchio = (cx, cy, r, n = 20, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + i / n * PI * 2), cy + r * Math.sin(a0 + i / n * PI * 2)]);
export const poligono = (cx, cy, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + i / n * PI * 2), cy + r * Math.sin(a0 + i / n * PI * 2), 1]);

/* ------------------------------------------------------------------ */
/* Viteria                                                             */
/* ------------------------------------------------------------------ */
// testa di vite: 'f' esagonale flangiata, 'b' brugola bombata, 'c' cilindrica incassata, 't' torx larga da carena, 'd' dado
export function vite(p, dir, r = 0.004, tipo = 'f', gambo = 0) {
  const g = []; const nd = V(...dir).normalize();
  if (tipo === 'f' || tipo === 'd') { g.push(tornito([[0, 0], [r * 1.25, 0], [r * 1.25, r * 0.22], [r * 0.95, r * 0.45], [0, r * 0.45]], [0, 0, 0], [0, 1, 0], { seg: 18 })); const e = new THREE.CylinderGeometry(r * 0.92, r * 0.95, r * 0.95, 6); e.translate(0, r * 0.9, 0); g.push(spigola(e, 20)); if (tipo === 'd') g.push(tornito([[0, 0], [r * 0.5, 0], [r * 0.5, r * 1.8], [0, r * 1.8]], [0, 0, 0], [0, 1, 0], { seg: 12 })); }
  else { const alt = tipo === 'c' ? r * 1.1 : r * 0.62, bor = tipo === 'c' ? 0.12 : 0.5; g.push(tornito([[r, 0], [r, alt * 0.35], [r * (1 - bor * 0.35), alt * 0.82], [r * (1 - bor), alt], [r * 0.45, alt], [r * 0.42, alt * 0.35]], [0, 0, 0], [0, 1, 0], { seg: 20 })); const f = new THREE.CylinderGeometry(r * 0.46, r * 0.46, 1e-5, 6); f.translate(0, alt * 0.35, 0); g.push(pulisci(f)); }
  if (gambo) g.push(cil([0, 0, 0], [0, -gambo, 0], r * 0.55, r * 0.55, 12)); return unisci(g.map(k => orienta(k, p, nd.toArray())));
}
export const viti = (lista, dir, r, tipo, gambo) => lista.map(p => vite(p, dir, r, tipo, gambo));
// molla elicoidale
export function molla(a, b, R, filo, spire, { morte = 1, seg = 0, rad = 8 } = {}) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B), T = B.clone().sub(A).normalize(); const N = (Math.abs(T.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)).cross(T).normalize(), M = T.clone().cross(N); const n = seg || Math.ceil(spire * 22), P = []; const m = morte / spire;
  for (let i = 0; i <= n; i++) { const u = i / n; let s; if (u < m) s = filo + (u / m) * filo * 2 * 0.5; else if (u > 1 - m) s = L - filo - ((1 - u) / m) * filo; else s = 2 * filo + (u - m) / (1 - 2 * m) * (L - 4 * filo); const c = u * spire * PI * 2; P.push(A.clone().addScaledVector(T, s).addScaledVector(N, Math.cos(c) * R).addScaledVector(M, Math.sin(c) * R).toArray()); }
  return tubo(P, filo, { seg: n * 2, rad, tens: 0.5 });
}
// ruota dentata: n denti, raggio primitivo rp, larghezza w; elica opzionale non rappresentata
export function ingranaggio(n, rp, w, p, dir, { foro = 0.008, alt = 0.0022, seg = 6, sm = 0.0005, mozzo = 0, alleg = 0, frontali = 0 } = {}) {
  const P = [], ra = rp + alt, rf = rp - alt * 1.15, d = PI * 2 / n; for (let i = 0; i < n; i++) { const a = i * d; for (const [f, r] of [[-0.29, rf], [-0.2, rp], [-0.105, ra], [0.105, ra], [0.2, rp], [0.29, rf]]) P.push([r * Math.cos(a + f * d), r * Math.sin(a + f * d)]); }
  const F = base(dir), g = []; const fori = [cerchio(0, 0, foro, 24)]; if (alleg) for (let i = 0; i < alleg; i++) fori.push(cerchio((rf + foro) * 0.55 * Math.cos(i / alleg * PI * 2), (rf + foro) * 0.55 * Math.sin(i / alleg * PI * 2), (rf - foro) * 0.2, 14));
  g.push(estruso(P, fori, -w / 2, w / 2, { F, sm, o: p, spl: false, crease: 25 })); if (mozzo) g.push(anello(foro, foro * 1.55, w + mozzo, V(...p).addScaledVector(V(...dir).normalize(), -(w + mozzo) / 2).toArray(), dir, { seg: 24 }));
  if (frontali) for (let i = 0; i < frontali; i++) { const a = i / frontali * PI * 2, R = (rf + foro) * 0.52; const c = V(...p).addScaledVector(V(...F.u), R * Math.cos(a)).addScaledVector(V(...F.v), R * Math.sin(a)); g.push(cil(c.clone().addScaledVector(V(...F.w), -w / 2 - 0.004).toArray(), c.clone().addScaledVector(V(...F.w), w / 2 + 0.004).toArray(), 0.0042, 0.0042, 10)); }
  return unisci(g);
}
export function base(dir) { const w = V(...dir).normalize(), u = (Math.abs(w.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)).cross(w).normalize(), v = w.clone().cross(u); return { u: u.toArray(), v: v.toArray(), w: w.toArray() }; }
// nastro (decalcomania/bordino) lungo una polilinea 2D appoggiata su un campo
export function nastro(P, larg, campo, { F = LATO_DX, chiuso = false, alza = 0.0004, passo = 0.004 } = {}) {
  const W3 = F.a ? F.a : (x, y, z) => [x * F.u[0] + y * F.v[0] + z * F.w[0], x * F.u[1] + y * F.v[1] + z * F.w[1], x * F.u[2] + y * F.v[2] + z * F.w[2]];
  const S = spline(P, passo, { chiusa: chiuso }), n = S.length, pos = [], idx = []; for (let i = 0; i < n; i++) { const a = S[chiuso ? (i + n - 1) % n : Math.max(0, i - 1)], b = S[chiuso ? (i + 1) % n : Math.min(n - 1, i + 1)], p = S[i]; let x1 = p[0] - a[0], y1 = p[1] - a[1], x2 = b[0] - p[0], y2 = b[1] - p[1]; const l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2); if (l1 < 1e-9) { x1 = x2; y1 = y2; } else { x1 /= l1; y1 /= l1; } if (l2 < 1e-9) { x2 = x1; y2 = y1; } else { x2 /= l2; y2 /= l2; } let nx = -(y1 + y2), ny = x1 + x2; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const l0 = Math.hypot(x1, y1) || 1, k = 1 / Math.max(0.5, (nx * -y1 + ny * x1) / l0);
    for (const s of [1, -1]) { const x = p[0] + nx * larg / 2 * s * k, y = p[1] + ny * larg / 2 * s * k, z = campo(x, y) + alza; pos.push(...W3(x, y, z)); } }
  const m = chiuso ? n : n - 1; for (let i = 0; i < m; i++) { const a = i * 2, b = ((i + 1) % n) * 2; idx.push(a, a + 1, b, a + 1, b + 1, b); } return finisci(pos, idx, 60);
}

/* ------------------------------------------------------------------ */
/* Superfici da punti misurati, con pieghe nitide                      */
/* ------------------------------------------------------------------ */
// piega: { linea:[[x,y,z]...], k:numero|[k0..kn] (metà della variazione di pendenza: >0 valle, <0 cresta), R raggio }
export function campo(punti, { pieghe = [], lisc = 1e-4, F = LATO_DX } = {}) {
  const L = pieghe.map(p => { const Q = p.linea.map(q => q.length > 2 ? inVista(F, q) : q), S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const K = Array.isArray(p.k) ? p.k : [p.k, p.k]; return { Q, S, K, R: p.R || 0.006, D: p.D || 0 }; });
  const f = (x, y) => { let v = 0; for (const { Q, S, K, R, D } of L) { let m = 1e9, sb = 0; for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], LL = dx * dx + dy * dy || 1e-12; let t = ((x - a[0]) * dx + (y - a[1]) * dy) / LL; t = Math.max(i === 0 ? -1e9 : 0, Math.min(i === Q.length - 2 ? 1e9 : 1, t)); const d = (x - a[0] - t * dx) ** 2 + (y - a[1] - t * dy) ** 2; if (d < m) { m = d; sb = S[i] + Math.max(0, Math.min(1, t)) * Math.sqrt(LL); } }
      const u = sb / S[S.length - 1] * (K.length - 1), i = Math.min(K.length - 2, Math.floor(u)), k = K[i] + (K[i + 1] - K[i]) * (u - i); v += k * (Math.sqrt(m + R * R) - R) * (D ? Math.exp(-m / (D * D)) : 1); } return v; };
  const g = tps(punti.map(p => { const [a, b, c] = p.length > 2 ? inVista(F, p) : p; return [a, b, c - f(a, b), p[4]]; }), lisc);
  return (x, y) => g(x, y) + f(x, y);
}
export const piano2 = (P, F = LATO_DX) => P.map(p => { const q = inVista(F, p); return p[3] === 1 ? [q[0], q[1], 1] : [q[0], q[1]]; });
// divide un pannello in faccia a vista e retro (indice segnato da pannello)
export function separa(g) {
  const p = g.attributes.position, n = g.attributes.normal, i = g.index.array, k = g.userData.nf;
  return [[0, k], [k, i.length]].map(([a, b]) => { const m = new Int32Array(p.count).fill(-1), P = [], N = [], J = []; for (let t = a; t < b; t++) { const v = i[t]; let j = m[v]; if (j < 0) { j = m[v] = P.length / 3; P.push(p.getX(v), p.getY(v), p.getZ(v)); N.push(n.getX(v), n.getY(v), n.getZ(v)); } J.push(j); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setIndex(J); return q; });
}
// divide una geometria in due secondo il baricentro dei triangoli
export function dividi(g, test) {
  const p = g.attributes.position, n = g.attributes.normal, i = g.index.array, nf = g.userData.nf, out = [[], []], fr = [0, 0];
  for (let k = 0; k < i.length; k += 3) { if (k === nf) out.forEach((l, j) => { fr[j] = l.length; }); const [a, b, c] = [i[k], i[k + 1], i[k + 2]]; out[test((p.getX(a) + p.getX(b) + p.getX(c)) / 3, (p.getY(a) + p.getY(b) + p.getY(c)) / 3, (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3) ? 0 : 1].push(a, b, c); }
  return out.map((I, z) => { const m = new Map(), P = [], N = [], J = []; for (const v of I) { let j = m.get(v); if (j === undefined) { j = P.length / 3; m.set(v, j); P.push(p.getX(v), p.getY(v), p.getZ(v)); N.push(n.getX(v), n.getY(v), n.getZ(v)); } J.push(j); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setIndex(J); if (nf) q.userData.nf = fr[z]; return q; });
}
// interpolazione lineare in tabella [[x,v],...]
export const tab = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const k = (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * k; } return T[T.length - 1][1]; };
// interpolazione morbida monotona (cubica di Hermite) in tabella
export const tabM = T => { const n = T.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((T[i + 1][1] - T[i][1]) / (T[i + 1][0] - T[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); return x => { if (x <= T[0][0]) return T[0][1]; if (x >= T[n - 1][0]) return T[n - 1][1]; let i = 0; while (x > T[i + 1][0]) i++; const h = T[i + 1][0] - T[i][0], t = (x - T[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * T[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * T[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; };

/* ------------------------------------------------------------------ */
/* Lisciatura dei contorni rilevati (toglie le ondulazioni < L, tiene gli spigoli) */
/* ------------------------------------------------------------------ */
function risolvi5(n, lam, P, dim) { // (I + lam*D'D) q = p con estremi fissi; sistema pentadiagonale
  const a = Array.from({ length: n }, () => new Float64Array(5)), b = P.map(p => p.slice(0, dim)); for (let i = 0; i < n; i++) a[i][2] = 1;
  for (let i = 1; i < n - 1; i++) { const w = [1, -2, 1]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) a[i - 1 + r][2 + c - r] += lam * w[r] * w[c]; }
  for (const e of [0, n - 1]) { a[e].fill(0); a[e][2] = 1; }
  for (let i = 0; i < n; i++) for (let r = i + 1; r <= Math.min(n - 1, i + 2); r++) { const f = a[r][2 + i - r] / a[i][2]; if (!f) continue; for (let c = i; c <= Math.min(n - 1, i + 2); c++) a[r][2 + c - r] -= f * a[i][2 + c - i]; for (let d = 0; d < dim; d++) b[r][d] -= f * b[i][d]; }
  for (let i = n - 1; i >= 0; i--) for (let d = 0; d < dim; d++) { let v = b[i][d]; for (let c = i + 1; c <= Math.min(n - 1, i + 2); c++) v -= a[i][2 + c - i] * b[c][d]; b[i][d] = v / a[i][2]; }
  return b;
}
export function liscia(P, L, passo, { chiusa = true, dim = 2 } = {}) { // P: punti fitti con .vivo sugli spigoli
  const lam = (L / (2 * PI * passo)) ** 4, n = P.length, S = []; P.forEach((p, i) => { if (p.vivo) S.push(i); }); const out = P.slice(); const ric = (I) => { const Q = risolvi5(I.length, lam, I.map(i => P[i]), dim); I.forEach((i, k) => { const q = Q[k]; if (P[i].vivo) q.vivo = true; out[i] = q; }); };
  if (chiusa) { if (!S.length) { const m = 60, I = []; for (let i = -m; i < n + m; i++) I.push(((i % n) + n) % n); const Q = risolvi5(I.length, lam, I.map(i => P[i]), dim); for (let i = 0; i < n; i++) out[i] = Q[i + m]; return out; }
    S.forEach((a, k) => { const b = S[(k + 1) % S.length], I = [a]; let i = a; do { i = (i + 1) % n; I.push(i); } while (i !== b); if (I.length > 3) ric(I); }); }
  else { const T = [0, ...S.filter(i => i > 0 && i < n - 1), n - 1]; for (let k = 0; k < T.length - 1; k++) { const I = []; for (let i = T[k]; i <= T[k + 1]; i++) I.push(i); if (I.length > 3) ric(I); } }
  return out;
}
// contorno rilevato -> contorno fitto e regolare, pronto per pannello(); L = lunghezza d'onda minima conservata
export function contorno(P, L = 0.05, passo = 0.006, opz = {}) { const Q = liscia(spline(P, passo, { chiusa: true, ...opz }), L, passo, opz); return Q.map(q => q.vivo ? [...q, 1] : [...q]); }
export const linea = (P, L = 0.05, passo = 0.006) => contorno(P, L, passo, { chiusa: false });
// scostamento quadratico medio fra campo e punti misurati (mm)
export const scarto = (f, P, F = LATO_DX) => Math.sqrt(P.reduce((s, p) => { const [a, b, c] = inVista(F, p); return s + (f(a, b) - c) ** 2; }, 0) / P.length) * 1000;
// offset di una polilinea aperta (positivo a sinistra del verso)
export const parallela = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [p[0] - y / l * d, p[1] + x / l * d]; });

// divide i triangoli con lati più lunghi di L: la luce si calcola sui vertici e servono punti anche a metà dei pezzi lunghi
export function suddividi(g, L = 0.045, giri = 7) {
  const ix = g.index && g.index.array; if (!ix) return g; const nomi = Object.keys(g.attributes), n0 = g.attributes.position.count, B = nomi.map(k => g.attributes[k].array), D = nomi.map(k => g.attributes[k].itemSize), E = nomi.map(() => []), P = B[nomi.indexOf('position')], PE = E[nomi.indexOf('position')], L2 = L * L; let n = n0;
  const c = (i, k) => i < n0 ? P[i * 3 + k] : PE[(i - n0) * 3 + k], lungo = (a, b) => (c(a, 0) - c(b, 0)) ** 2 + (c(a, 1) - c(b, 1)) ** 2 + (c(a, 2) - c(b, 2)) ** 2, fatti = []; let T = [], m = new Map();
  for (let i = 0; i < ix.length; i += 3) { const a = ix[i], b = ix[i + 1], d = ix[i + 2]; if (lungo(a, b) > L2 || lungo(b, d) > L2 || lungo(d, a) > L2) T.push(a, b, d); else fatti.push(a, b, d); } if (!T.length) return g;
  const mezzo = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; let q = m.get(k); if (q === undefined) { m.set(k, q = n++); nomi.forEach((nome, j) => { const d = D[j], v = []; for (let h = 0; h < d; h++) v.push(((a < n0 ? B[j][a * d + h] : E[j][(a - n0) * d + h]) + (b < n0 ? B[j][b * d + h] : E[j][(b - n0) * d + h])) / 2); if (nome === 'normal') { const l = Math.hypot(...v) || 1; v[0] /= l; v[1] /= l; v[2] /= l; } E[j].push(...v); }); } return q; };
  for (let giro = 0; giro < giri && T.length; giro++) { const U = []; const metti = (a, b, d) => { if (lungo(a, b) > L2 || lungo(b, d) > L2 || lungo(d, a) > L2) U.push(a, b, d); else fatti.push(a, b, d); };
    for (let i = 0; i < T.length; i += 3) { let a = T[i], b = T[i + 1], d = T[i + 2], x = lungo(a, b) > L2, y = lungo(b, d) > L2, z = lungo(d, a) > L2; const q = x + y + z; if (q === 1) { while (!x) { [a, b, d] = [b, d, a]; [x, y, z] = [y, z, x]; } const h = mezzo(a, b); metti(a, h, d); metti(h, b, d); } else if (q === 2) { while (z) { [a, b, d] = [b, d, a]; [x, y, z] = [y, z, x]; } const h = mezzo(a, b), k = mezzo(b, d); metti(h, b, k); if (lungo(a, k) < lungo(h, d)) { metti(a, h, k); metti(a, k, d); } else { metti(a, h, d); metti(h, k, d); } } else { const h = mezzo(a, b), k = mezzo(b, d), w = mezzo(d, a); metti(a, h, w); metti(h, b, k); metti(w, k, d); metti(h, k, w); } }
    T = U; }
  for (const v of T) fatti.push(v); const r = new THREE.BufferGeometry(); nomi.forEach((k, j) => { const v = new Float32Array(n * D[j]); v.set(B[j]); v.set(E[j], n0 * D[j]); r.setAttribute(k, new THREE.BufferAttribute(v, D[j])); }); r.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(fatti) : new Uint16Array(fatti), 1)); return r;
}
