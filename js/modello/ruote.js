// Ruote, pneumatici, perni, corona, pignone e catena (tavole 18681, 18682, 18683).
import * as THREE from 'three';
import * as G from './geo.js';
import { Q } from './misure.js';
const { pannello, fuso, tornito, anello, disco, cil, vite, unisci, spline, estruso, cerchio, ingranaggio, tabM, tab, contorno, orienta, pulisci } = G;
const PI = Math.PI, rad = d => d * PI / 180, simm = P => [...P, ...P.slice(0, -1).reverse().map(([r, z]) => [r, -z])];

export function ruote(ctx) { ruotaAnteriore(ctx); ruotaPosteriore(ctx); trasmissioneFinale(ctx); }

// pneumatico: profilo [r,z] da spalla a spalla (battistrada con trama) + fianchi
function gomma(ctx, id, c, meta, fianco, passi) {
  const T = simm([...meta].reverse()).map(p => p); const P = spline(T, 0.004, {}), seg = 160, pos = [], uv = [], idx = [], L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const m = P.length, tot = L[m - 1];
  for (let i = 0; i <= seg; i++) { const a = i / seg * PI * 2; for (let j = 0; j < m; j++) { pos.push(c[0] + P[j][0] * Math.cos(a), c[1] + P[j][0] * Math.sin(a), P[j][1]); uv.push(i / seg * passi, L[j] / tot); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b + 1, b, a, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  { const n = g.attributes.normal; if (n.getX(Math.floor(m / 2)) < 0) { for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); } const q = g.attributes.normal; for (let j = 0; j < m; j++) q.setXYZ(seg * m + j, q.getX(j), q.getY(j), q.getZ(j)); }
  ctx.pezzoUV(id, 'battistrada', g);
  const f = spline([meta[meta.length - 1], ...fianco], 0.004); // fianchi e superficie interna
  const int = f.map(([r, z]) => [r - 0.004, z - 0.006]).reverse(); const prof = [...f, ...int, [meta[0][0] - 0.009, 0]];
  for (const s of [1, -1]) { const q = f.map(([r, z]) => [r, s * z]); ctx.pezzo(id, 'gomma', verso2(tornito(s > 0 ? q.slice().reverse() : q, c, [0, 0, 1], { seg: 160, crease: 50 }), s)); }
  // interno visibile a pezzo smontato
  const Ti = spline(simm([[meta[0][0] - 0.009, 0], ...meta.slice(1).map(([r, z]) => [r - 0.008, z * 0.93]), ...fianco.map(([r, z]) => [r, z - 0.007])].reverse()), 0.006); ctx.pezzo(id, 'gomma', G.inverti(orientaFuori(tornito(Ti, c, [0, 0, 1], { seg: 96, crease: 60 }), c)));
  // marcature sul fianco
  const rm = (fianco[0][0] + fianco[1][0]) / 2, zm = (fianco[0][1] + fianco[1][1]) / 2;
  for (const s of [1, -1]) for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const a = k * PI + rad(-22 + i * 5.2); ctx.pezzo(id, 'gommaScritta', G.scatola([c[0] + rm * Math.cos(a), c[1] + rm * Math.sin(a), s * (zm + 0.0002)], i % 3 === 1 ? 0.004 : 0.009, 0.0075, 0.0012, 0.0004, [0, 0, a + PI / 2], 1)); }
}
const orientaFuori = (g, c) => { const p = g.attributes.position, n = g.attributes.normal; let s = 0; for (let i = 0; i < p.count; i++) s += n.getX(i) * (p.getX(i) - c[0]) + n.getY(i) * (p.getY(i) - c[1]); return s < 0 ? G.inverti(g) : g; };
const verso2 = (g, s) => { const n = g.attributes.normal; let k = 0; for (let i = 0; i < n.count; i++) k += n.getZ(i); return k * s < 0 ? G.inverti(g) : g; };

// cerchio a 5 razze curve che si biforcano vicino al canale, con foro triangolare
function cerchio5({ c, rin, canale, flangia, a0, svirgola, larg, spess, mozzo }) {
  const g = []; const est = [...canale], int = [...flangia]; g.push(orientaChiuso(tornito([...simm(int), ...simm(est).reverse()], c, [0, 0, 1], { seg: 144, crease: 28, chiudi: true })));
  for (let k = 0; k < 5; k++) { const A = rad(a0 + 72 * k); const pt = (r, d) => { const a = A + rad(svirgola(r)); return [r * Math.cos(a) - d * Math.sin(a), r * Math.sin(a) + d * Math.cos(a)]; };
    const R = larg.map(p => p[0]); const lato = s => larg.map(([r, w]) => pt(r, s * w)); const B = [...lato(-1).map((p, i) => i === 0 || i === R.length - 1 ? [...p, 1] : p), ...lato(1).reverse().map((p, i) => i === 0 || i === R.length - 1 ? [...p, 1] : p)];
    const h0 = rin - 0.0285, h1 = rin - 0.0095; const foro = [pt(h0, 0), pt(h0 + 0.004, 0.0035), pt(h1 - 0.003, 0.0085), pt(h1, 0.006), pt(h1 + 0.0004, 0), pt(h1, -0.006), pt(h1 - 0.003, -0.0085), pt(h0 + 0.004, -0.0035)];
    const zf = (x, y) => spess(Math.hypot(x, y)); g.push(pannello({ bordo: contorno(B, 0.02, 0.005), fori: [contorno(foro, 0.004, 0.002)], campo: zf, dietro: (x, y) => -zf(x, y), r: 0.0009, tondo: 0.0065, tondoD: 0.0065, h: 0.0065, crease: 42, o: [c[0], c[1], 0], passoBordo: 0.0045 })); }
  g.push(...mozzo); return g;
}
const orientaChiuso = g => G.verso(g);

function ruotaAnteriore(ctx) {
  const c = Q.A, { pezzo } = ctx; const spess = tabM([[0.03, 0.026], [0.07, 0.0185], [0.12, 0.0145], [0.165, 0.0125], [0.2, 0.0125]]);
  pezzo('cerchio_ant', 'cerchio', cerchio5({ c, rin: 0.2, a0: 8.5, svirgola: tabM([[0.03, -17], [0.07, -10.5], [0.1, -7], [0.14, -2.5], [0.17, 0], [0.21, 0.6]]),
    flangia: [[0.2299, 0.0478], [0.2286, 0.0502], [0.215, 0.0506], [0.2075, 0.0475], [0.2025, 0.038], [0.2003, 0.022], [0.2, 0]], canale: [[0.2299, 0.0478], [0.2272, 0.0452], [0.217, 0.0446], [0.216, 0.031], [0.2055, 0.022], [0.2045, 0]],
    larg: [[0.036, 0.02], [0.055, 0.0165], [0.08, 0.0128], [0.11, 0.0102], [0.135, 0.0092], [0.15, 0.0104], [0.163, 0.0142], [0.176, 0.0212], [0.188, 0.0292], [0.197, 0.0385], [0.2025, 0.048]], spess,
    mozzo: [G.verso(tornito([[0.022, -0.041], [0.036, -0.041], [0.0385, -0.038], [0.0385, -0.02], [0.044, 0], [0.0385, 0.02], [0.0385, 0.038], [0.036, 0.041], [0.022, 0.041]], c, [0, 0, 1], { seg: 48, chiudi: true })), ...[1, -1].flatMap(s => Array.from({ length: 5 }, (_, i) => { const a = rad(12.7 + 72 * i); return cil([c[0] + 0.049 * Math.cos(a), c[1] + 0.049 * Math.sin(a), 0.01 * s], [c[0] + 0.049 * Math.cos(a), c[1] + 0.049 * Math.sin(a), 0.053 * s], 0.0095, 0.0085, 18); }))] }));
  gomma(ctx, 'pneumatico_ant', c, [[0.2999, 0], [0.299, 0.01], [0.2962, 0.02], [0.2913, 0.03], [0.284, 0.04], [0.2738, 0.049], [0.262, 0.0563], [0.2555, 0.0588]], [[0.248, 0.06], [0.24, 0.0585], [0.233, 0.054], [0.229, 0.0495], [0.2265, 0.0462]], 15);
  pezzo('valvola_ant', 'gomma', cil([c[0] + 0.205 * Math.cos(-1.35), c[1] + 0.205 * Math.sin(-1.35), 0], [c[0] + 0.176 * Math.cos(-1.35), c[1] + 0.176 * Math.sin(-1.35), 0.004], 0.0055, 0.0038, 12)); pezzo('valvola_ant', 'zincato', cil([c[0] + 0.176 * Math.cos(-1.35), c[1] + 0.176 * Math.sin(-1.35), 0.004], [c[0] + 0.168 * Math.cos(-1.35), c[1] + 0.168 * Math.sin(-1.35), 0.005], 0.0034, 0.003, 10));
  // perno Ø17 con testa esagonale incassata, distanziali, paraoli, cuscinetti
  pezzo('perno_ruota_ant', 'zincato', cil([c[0], c[1], -0.118], [c[0], c[1], 0.117], 0.0085, 0.0085, 24), G.verso(tornito([[0.0055, 0.1165], [0.0055, 0.1215], [0.0125, 0.1215], [0.0138, 0.12], [0.0138, 0.112], [0.0085, 0.112]], c, [0, 0, 1], { seg: 32, chiudi: true })), estruso(cerchio(c[0], c[1], 0.0065, 24), [G.poligono(c[0], c[1], 0.0052, 6)], 0.1165, 0.1212, { spl: false, sm: 0.0002 }));
  for (const s of [1, -1]) { pezzo('cuscinetti_ruota_ant', 'acciaio', anello(0.0086, 0.0125, 0.0115, [c[0], c[1], 0.029 * s - (s < 0 ? 0 : 0)], [0, 0, s]), anello(0.0175, 0.0212, 0.0115, [c[0], c[1], 0.029 * s], [0, 0, s])); pezzo('cuscinetti_ruota_ant', 'gomma', anello(0.0122, 0.0178, 0.002, [c[0], c[1], 0.0385 * s], [0, 0, s]), anello(0.0135, 0.0214, 0.004, [c[0], c[1], 0.0412 * s], [0, 0, s])); pezzo('cuscinetti_ruota_ant', 'alluminio', G.verso(tornito([[0.0087, 0.0405], [0.0132, 0.0405], [0.0132, 0.047], [0.016, 0.047], [0.016, 0.0755], [0.0087, 0.0755]].map(([r, z]) => [r, z]), c, [0, 0, s], { chiudi: true }))); }
  pezzo('cuscinetti_ruota_ant', 'alluminio', anello(0.0087, 0.0115, 0.057, [c[0], c[1], -0.0285], [0, 0, 1]));
}

function ruotaPosteriore(ctx) {
  const c = Q.P, { pezzo } = ctx; const spess = tabM([[0.03, 0.034], [0.07, 0.022], [0.12, 0.016], [0.165, 0.0135], [0.2, 0.0135]]);
  pezzo('cerchio_post', 'cerchio', cerchio5({ c, rin: 0.1945, a0: 38.5, svirgola: tabM([[0.03, -27], [0.07, -19], [0.11, -13], [0.145, -6.5], [0.17, 0], [0.21, 1]]),
    flangia: [[0.2299, 0.0731], [0.2286, 0.0755], [0.215, 0.076], [0.2065, 0.0725], [0.1995, 0.061], [0.1955, 0.042], [0.1945, 0.02], [0.1945, 0]], canale: [[0.2299, 0.0731], [0.2272, 0.0705], [0.217, 0.0699], [0.216, 0.052], [0.2015, 0.038], [0.199, 0.02], [0.199, 0]],
    larg: [[0.036, 0.021], [0.055, 0.0165], [0.08, 0.0122], [0.11, 0.0092], [0.135, 0.0084], [0.148, 0.0096], [0.16, 0.0138], [0.172, 0.0205], [0.183, 0.0285], [0.1915, 0.0375], [0.197, 0.047]], spess,
    mozzo: [G.verso(tornito([[0.022, 0.048], [0.034, 0.048], [0.037, 0.045], [0.037, 0.028], [0.045, 0.006], [0.049, -0.016], [0.0665, -0.02], [0.0675, -0.05], [0.0655, -0.052], [0.0605, -0.052], [0.0595, -0.026], [0.03, -0.024], [0.022, -0.024]], c, [0, 0, 1], { seg: 48, chiudi: true })), ...Array.from({ length: 5 }, (_, i) => { const a = rad(20 + 72 * i); return cil([c[0] + 0.045 * Math.cos(a), c[1] + 0.045 * Math.sin(a), 0.005], [c[0] + 0.045 * Math.cos(a), c[1] + 0.045 * Math.sin(a), 0.072], 0.0092, 0.008, 18); }), ...Array.from({ length: 5 }, (_, i) => { const a = rad(56 + 72 * i); return G.scatola([c[0] + 0.045 * Math.cos(a), c[1] + 0.045 * Math.sin(a), -0.037], 0.03, 0.007, 0.028, 0.002, [0, 0, a]); })] }));
  gomma(ctx, 'pneumatico_post', c, [[0.3149, 0], [0.3142, 0.015], [0.3116, 0.03], [0.3066, 0.045], [0.2988, 0.06], [0.2884, 0.073], [0.2755, 0.083], [0.264, 0.0885]], [[0.256, 0.0905], [0.247, 0.089], [0.238, 0.083], [0.2315, 0.0765], [0.227, 0.0718]], -15);
  const av = rad(-69); pezzo('valvola_post', 'gomma', cil([c[0] + 0.2 * Math.cos(av), c[1] + 0.2 * Math.sin(av), 0.01], [c[0] + 0.172 * Math.cos(av), c[1] + 0.172 * Math.sin(av), 0.014], 0.0055, 0.0038, 12)); pezzo('valvola_post', 'zincato', cil([c[0] + 0.172 * Math.cos(av), c[1] + 0.172 * Math.sin(av), 0.014], [c[0] + 0.163 * Math.cos(av), c[1] + 0.163 * Math.sin(av), 0.015], 0.0034, 0.003, 10));
  // perno Ø20, dado, distanziali
  pezzo('perno_ruota_post', 'zincato', cil([c[0], c[1], -0.178], [c[0], c[1], 0.17], 0.01, 0.01, 24), G.verso(tornito([[0.0078, 0.168], [0.0078, 0.1735], [0.0145, 0.1735], [0.016, 0.172], [0.016, 0.1665], [0.01, 0.1665]], c, [0, 0, 1], { seg: 32, chiudi: true })), vite([c[0], c[1], -0.1705], [0, 0, -1], 0.0155, 'f')); pezzo('perno_ruota_post', 'internoScarico', G.disco(0.0077, 0.0006, [c[0], c[1], 0.17], [0, 0, 1], { seg: 24, sm: 0.0001 }));
  for (const [z, s, r] of [[0.036, 1, 0.0235], [-0.036, -1, 0.0235]]) pezzo('cuscinetti_ruota_post', 'acciaio', anello(0.0101, 0.0145, 0.014, [c[0], c[1], z], [0, 0, s]), anello(0.0195, r, 0.014, [c[0], c[1], z], [0, 0, s]));
  pezzo('cuscinetti_ruota_post', 'gomma', anello(0.014, 0.02, 0.002, [c[0], c[1], 0.048], [0, 0, 1]), anello(0.0155, 0.0225, 0.005, [c[0], c[1], 0.0455], [0, 0, 1])); pezzo('cuscinetti_ruota_post', 'alluminio', anello(0.0102, 0.013, 0.07, [c[0], c[1], -0.035], [0, 0, 1]), G.verso(tornito([[0.0102, 0.0505], [0.0152, 0.0505], [0.0152, 0.058], [0.019, 0.058], [0.019, 0.1], [0.0102, 0.1]], c, [0, 0, 1], { chiudi: true })));
  // parastrappi (5 gommini) e portacorona
  for (let i = 0; i < 5; i++) { const a = rad(20 + 72 * i); for (const d of [-14, 14]) { const b = a + rad(d); pezzo('parastrappi', 'gomma', G.scatola([c[0] + 0.0455 * Math.cos(b), c[1] + 0.0455 * Math.sin(b), -0.038], 0.026, 0.0155, 0.025, 0.004, [0, 0, b])); } }
  const zc = Q.zCatena; const razze = []; for (let i = 0; i < 6; i++) { const a = rad(44.5 + 60 * i); razze.push(cil([c[0] + 0.0627 * Math.cos(a), c[1] + 0.0627 * Math.sin(a), -0.075], [c[0] + 0.0627 * Math.cos(a), c[1] + 0.0627 * Math.sin(a), zc + 0.0035], 0.0125, 0.0105, 20)); }
  pezzo('portacorona', 'alluminioGrezzo', G.verso(tornito([[0.0205, -0.054], [0.058, -0.054], [0.0592, -0.056], [0.0592, -0.066], [0.071, -0.07], [0.0725, -0.074], [0.0725, -0.082], [0.05, -0.086], [0.032, -0.104], [0.0205, -0.104]], c, [0, 0, 1], { seg: 56, chiudi: true })), razze, ...Array.from({ length: 5 }, (_, i) => { const a = rad(20 + 72 * i); return G.scatola([c[0] + 0.045 * Math.cos(a), c[1] + 0.045 * Math.sin(a), -0.043], 0.027, 0.009, 0.024, 0.002, [0, 0, a]); }));
  pezzo('portacorona', 'acciaio', anello(0.013, 0.0205, 0.014, [c[0], c[1], -0.098], [0, 0, 1])); pezzo('portacorona', 'alluminio', G.verso(tornito([[0.0102, -0.088], [0.0128, -0.088], [0.0128, -0.106], [0.018, -0.106], [0.018, -0.141], [0.0102, -0.141]], c, [0, 0, 1], { chiudi: true })));
}

function trasmissioneFinale(ctx) {
  const { pezzo } = ctx, c = Q.P, o = Q.uscita, zc = Q.zCatena, p = 0.015875, z1 = 15, z2 = 51, r1 = p / 2 / Math.sin(PI / z1), r2 = p / 2 / Math.sin(PI / z2);
  const denti = (n, R, rot) => { const P = [], d = PI * 2 / n; for (let i = 0; i < n; i++) { const a = rot + i * d; for (const [f, r] of [[-0.3, R - 0.0049], [-0.17, R - 0.0051], [0, R - 0.0053], [0.17, R - 0.0051], [0.3, R - 0.0049], [0.4, R - 0.0005], [0.46, R + 0.0042], [0.54, R + 0.0042], [0.6, R - 0.0005]]) P.push([r * Math.cos(a + (f) * d), r * Math.sin(a + (f) * d)]); } return P; };
  // corona 51 denti: alleggerimenti fra le sei zone di fissaggio
  const f = [cerchio(0, 0, 0.0525, 40)]; for (let i = 0; i < 6; i++) { const a = rad(44.5 + 60 * i); f.push(cerchio(0.0627 * Math.cos(a), 0.0627 * Math.sin(a), 0.0052, 14)); const b = a + rad(30), P = (r, d) => [r * Math.cos(b + rad(d)), r * Math.sin(b + rad(d))]; f.push([P(0.068, -13), P(0.0645, 0), P(0.068, 13), P(0.087, 19), P(0.1065, 17.5), P(0.1095, 0), P(0.1065, -17.5), P(0.087, -19)]); const h = a; f.push(cerchio(0.094 * Math.cos(h), 0.094 * Math.sin(h), 0.0085, 14)); }
  pezzo('corona', 'acciaioScuro', estruso(denti(z2, r2, 0), f.map(q => spline(q, 0.004, { chiusa: true })), zc - 0.003, zc + 0.003, { o: [c[0], c[1], 0], sm: 0.0005, spl: false }));
  for (let i = 0; i < 6; i++) { const a = rad(44.5 + 60 * i); pezzo('corona', 'zincato', vite([c[0] + 0.0627 * Math.cos(a), c[1] + 0.0627 * Math.sin(a), zc - 0.003], [0, 0, -1], 0.0075, 'd')); }
  pezzo('pignone', 'acciaioScuro', estruso(denti(z1, r1, 0.1), [cerchio(0, 0, 0.0125, 24)], zc - 0.0032, zc + 0.0032, { o: [o[0], o[1], 0], sm: 0.0005, spl: false })); pezzo('pignone', 'acciaio', anello(0.0125, 0.0185, 0.004, [o[0], o[1], zc - 0.0075], [0, 0, 1])); pezzo('pignone', 'zincato', vite([o[0], o[1], zc - 0.0075], [0, 0, -1], 0.0148, 'f'));
  // percorso della catena: tangenti esterne fra pignone e corona; il ramo inferiore scende per il gioco (freccia)
  const dx = c[0] - o[0], dy = c[1] - o[1], D = Math.hypot(dx, dy), t = Math.atan2(dy, dx), b = Math.asin((r2 - r1) / D);
  const P = (q, r, a) => [q[0] + r * Math.cos(a), q[1] + r * Math.sin(a)]; const aA = t - PI / 2 - b, aB = t + PI / 2 + b; // normali delle due tangenti
  const A1 = P(o, r1, aA), A2 = P(c, r2, aA), B1 = P(o, r1, aB), B2 = P(c, r2, aB); const sopra = A1[1] > B1[1] ? 'A' : 'B'; const path = []; const arco = (q, r, a, a1, n) => { for (let i = 0; i <= n; i++) path.push(P(q, r, a + (a1 - a) * i / n)); };
  const T1 = sopra === 'A' ? [A1, A2, aA] : [B1, B2, aB], T2 = sopra === 'A' ? [B1, B2, aB] : [A1, A2, aA]; const retta = (u, v, sag) => { const n = 60; for (let i = 1; i < n; i++) { const k = i / n; path.push([u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k - sag * Math.sin(PI * k)]); } };
  let s0 = T1[2], s1 = T2[2]; const giro = (a, bb, via) => { while (bb < a) bb += PI * 2; const mid = a + (bb - a) / 2; return Math.cos(mid - via) > 0 ? [a, bb] : [a, bb - PI * 2]; };
  retta(T1[0], T1[1], 0.004); { const [a, e] = giro(s0, s1, t); arco(c, r2, a, e, 90); } retta(T2[1], T2[0], 0.012); { const [a, e] = giro(s1, s0, t + PI); arco(o, r1, a, e, 40); }
  const L = [0]; for (let i = 1; i <= path.length; i++) { const q = path[i % path.length], w = path[i - 1]; L.push(L[i - 1] + Math.hypot(q[0] - w[0], q[1] - w[1])); } const tot = L[path.length], n = 2 * Math.round(tot / p / 2), passo = tot / n; ctx.scarti.catena_maglie = n; ctx.scarti.catena_lunghezza = +(tot * 1000).toFixed(1);
  const at = d => { d = ((d % tot) + tot) % tot; let lo = 0, hi = path.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; L[m] <= d ? lo = m : hi = m; } const k = (d - L[lo]) / (L[lo + 1] - L[lo] || 1), a = path[lo], q = path[(lo + 1) % path.length]; return [a[0] + (q[0] - a[0]) * k, a[1] + (q[1] - a[1]) * k]; };
  // maglia interna ed esterna: piastrine a "8" + rullo + perno
  const otto = (w) => { const R = 0.0072, k = p / 2, H = []; for (let i = 0; i <= 8; i++) { const a = rad(-110 + 220 * i / 8); H.push([k + R * Math.cos(a), R * Math.sin(a)]); } for (let i = 0; i <= 8; i++) { const a = rad(70 + 220 * i / 8); H.push([-k + R * Math.cos(a), R * Math.sin(a)]); } return estruso(H, [], w[0], w[1], { spl: false, sm: 0.0003, crease: 40 }); };
  const inter = unisci([otto([0.0033, 0.0053]), otto([-0.0053, -0.0033])]), ester = unisci([otto([0.0056, 0.0076]), otto([-0.0076, -0.0056])]), rullo = unisci([cil([0, 0, -0.0032], [0, 0, 0.0032], 0.00508, 0.00508, 12)]), perno = unisci([cil([0, 0, -0.0088], [0, 0, 0.0088], 0.0026, 0.0026, 10)]);
  const Pl = [], Ru = [], Pe = []; const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = at(i * passo), q = at((i + 1) * passo), an = Math.atan2(q[1] - a[1], q[0] - a[0]); M.makeRotationZ(an).setPosition((a[0] + q[0]) / 2, (a[1] + q[1]) / 2, zc); Pl.push((i % 2 ? inter : ester).clone().applyMatrix4(M)); M.makeTranslation(a[0], a[1], zc); Ru.push(rullo.clone().applyMatrix4(M)); Pe.push(perno.clone().applyMatrix4(M)); }
  pezzo('catena', 'catena', Pl); pezzo('catena', 'catenaPerno', Ru, Pe);
}
