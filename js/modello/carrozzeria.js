// Carrozzeria: carene, cupolino, coperture serbatoio, codone, selle, parafango (tavole 18703-18706, 18720, 18722, 18778).
import * as THREE from 'three';
import * as G from './geo.js';
import { C, Q, mm } from './misure.js';
const { pannello, campo, piano2, specchia, dividi, nastro, distSegno, contorno, linea, scarto, parallela, inVista, loft, verso, guscio, tab, tabM, tubo, cil, vite, viti, scatola, tornito, estruso, cilindrico, cerchio, LATO_DX, ALTO, DIETRO, FRONTE } = G;
const PI = Math.PI, P2 = (s) => mm(s).map(p => p[3] === 1 ? [p[0], p[1], 1] : [p[0], p[1]]);
const dolce = t => (t = Math.max(0, Math.min(1, t))) * t * (3 - 2 * t); // gradino morbido fra 0 e 1

export function carrozzeria(ctx) {
  const { pezzo } = ctx;
  // pezzo destro + gemello sinistro specchiato
  const coppia = (id, mat, ...geo) => { for (const g of geo.flat(9)) { pezzo(id + '_dx', mat, g); pezzo(id + '_sx', mat, specchia(g)); } };
  ctx.coppia = coppia;
  // pannello da contorno 3D misurato: campo liscio + pieghe; restituisce { g, f }
  const daMisura = (nome, bordo, { punti = [], pieghe = [], lisc = 4e-3, L = 0.07, F = LATO_DX, fori = [], righe = [], filtro = null, ...o } = {}) => {
    const pg = pieghe.map(p => ({ ...p, linea: linea(piano2(p.linea, F), p.L || 0.12) })); const f0 = campo([...bordo, ...fori.flat(), ...punti, ...pieghe.flatMap(p => p.linea)], { lisc, pieghe: pg, F }), f = filtro ? filtro(f0) : f0;
    ctx.scarti[nome] = +scarto(f, bordo, F).toFixed(2);
    return { f, g: pannello({ bordo: contorno(piano2(bordo, F), L), fori: fori.map(q => contorno(piano2(q, F), L * 0.7)), campo: f, F, t: 0.0026, h: 0.009, r: 0.0014, crease: 26, passoBordo: 0.006, ...o, pieghe: [...pg.map(p => p.linea), ...righe] }) };
  };
  const K = { ...ctx, coppia, daMisura };
  const campi = K.campi = ctx.campi = {};
  carenaEsterna(K); careneInterne(K); carenaInferiore(K); codone(K); cupolino(K); serbatoioCoperture(K); selle(K); parafangoAnteriore(K); specchi(K); portatarga(K); grafiche(K);
}

/* ---------------- carena esterna (T2310867/68) ---------------- */
function carenaEsterna({ coppia, scarti, campi, pezzo }) {
  const c = C.carenaEst; const alta = linea(piano2(c.piegaAlta), 0.2), media = linea(piano2([...c.piegaBraccio, ...mm('546,692,231 592,690,214 645,687,193 700,683,164')]), 0.12);
  const pieno = c.corpo.map(p => p[1] > 0.71 ? p : [p[0], p[1], p[2], 0, 0.12]); // il fianco conta meno dei bordi: così resta liscio
  // la striscia in tinta lungo la lama è uno smusso che piega verso l'interno (foto della moto dell'utente)
  const lama = campi.lama = linea(piano2(c.lama).reverse(), 0.045, 0.002), S = campi.striscia = 0.0105, smusso = y => 0.009 * (1 - 0.4 * dolce((y - 0.23) / 0.07)) * (1 - dolce((y - 0.44) / 0.06));
  const piano = c.bordo.map(p => c.lama.includes(p) ? [p[0], p[1], p[2] + smusso(p[1])] : p);
  const sopra = campo([...piano, ...c.piegaAlta, ...c.piegaBraccio, ...c.confine, ...pieno], { lisc: 4e-3, pieghe: [{ linea: alta, k: [0.12, 0.34, 0.4, 0.36, 0.24], R: 0.0015 }, { linea: media, k: [-0.12, -0.16, -0.26, -0.28, -0.12], R: 0.002 }] });
  const sotto = campo([...piano, ...c.confine, ...pieno.filter(p => p[1] < 0.62)], { lisc: 4e-3 }), f0 = (x, y) => { const k = dolce((y - 0.36) / 0.06); return k === 1 ? sopra(x, y) : k ? sotto(x, y) * (1 - k) + sopra(x, y) * k : sotto(x, y); }; // in basso le due pieghe sono lontane e la loro distanza farebbe uno scalino
  const f = campi.est = (x, y) => { let z = f0(x, y); if (x < 0.4 && y < 0.51) { const q = 1 - Math.max(0, distSegno(lama, x, y)) / S; if (q > 0) z -= smusso(y) * (q + q * q) / 2; } return z; };
  scarti.carena_est = +scarto(f, [...c.bordo, ...c.corpo, ...c.piegaAlta]).toFixed(2);
  const P0 = piano2(c.bordo), teso = contorno(P0, 0.045), bordo = contorno(P0, 0.09).map((p, i) => { const q = teso[i]; return q[1] < 0.5 && q[0] < 0.372 && Math.abs(distSegno(lama, q[0], q[1])) < 0.003 ? q : p; }), conf = linea(piano2(c.confine), 0.2);
  const fitta = (P, passo) => Object.assign(P, { passo }), filoP = fitta(parallela(lama, S), 0.0036), filoM = [0.4, 0.7].map(k => fitta(parallela(lama, S * k), 0.0036)), filoA = parallela(linea(P2('386,392,0 382,374,0 381,327,0 377,272,0 373,218,0 371,176,0'), 0.1), -0.003);
  const g = pannello({ bordo, campo: f, t: 0.0028, h: 0.0085, r: 0.0016, pieghe: [alta, media, conf, filoP, ...filoM, filoA], crease: 17, passoBordo: 0.0045, liscio: (x, y) => x < 0.4 && y < 0.51 && distSegno(lama, x, y) < S - 0.0004 });
  const nero = (x, y) => distSegno(conf, x, y) < 0 && distSegno(filoP, x, y) > 0 && distSegno(filoA, x, y) < 0;
  const [scuro, chiaro] = dividi(g, nero); coppia('carena_est', 'vernice', chiaro); coppia('carena_est', 'nera', scuro);
  // nervature e attacchi interni
  for (const [x, y] of [[0.60, 0.84], [0.42, 0.80], [0.40, 0.56], [0.30, 0.50]]) { const z = Math.min(...Array.from({ length: 9 }, (_, i) => f(x + (i && 0.0095 * Math.cos(i * 0.785)), y + (i && 0.0095 * Math.sin(i * 0.785))))) - 0.0035; coppia('carena_est', 'plasticaOpaca', cil([x, y, z], [x, y, z - 0.022], 0.009, 0.007, 16)); } // perni di fissaggio, sotto il punto più interno della superficie
  // staffe di fissaggio (T2311160/61/62/63, T2317705)
  coppia('staffe_carena', 'telaio', estruso([[0.29, 0.475, 1], [0.32, 0.475, 1], [0.335, 0.525, 1], [0.315, 0.535, 1]], [cerchio(0.305, 0.49, 0.004)], 0.186, 0.189, { spl: false }), scatola([0.322, 0.53, 0.165], 0.022, 0.003, 0.05, 0.001));
  coppia('staffe_carena', 'telaio', estruso([[0.585, 0.835, 1], [0.615, 0.84, 1], [0.61, 0.865, 1], [0.59, 0.862, 1]], [cerchio(0.6, 0.85, 0.004)], 0.186, 0.189, { spl: false }), tubo([[0.6, 0.845, 0.186], [0.6, 0.835, 0.15], [0.6, 0.83, 0.1]], 0.005, { rad: 8 }));
}

/* ---------------- carene interne, deflettori, inserti, riempimenti ---------------- */
function careneInterne({ coppia, daMisura, campi }) {
  { // carena interna (T2310859/60) con cornice della presa
    const { g, f } = daMisura('carena_int', C.carenaInt.bordo, { fori: [C.carenaInt.presa], punti: C.carenaInt.punti, lisc: 6e-3, L: 0.05 }); campi.int = f; coppia('carena_int', 'nera', g); }
  { // deflettore (T2310916/17)
    const { g, f } = daMisura('deflettore', C.deflettore.bordo, { pieghe: [{ linea: C.deflettore.piega, k: [-0.12, -0.3, -0.38, -0.36, -0.22], R: 0.004, L: 0.14 }], lisc: 5e-3, L: 0.045, r: 0.002, t: 0.003, h: 0.0075 }); campi.defl = f; coppia('deflettore', 'vernice', g); }
  { // modanatura con filetto argento: nel catalogo fa parte della carena interna
    const s = C.inserto; const n = daMisura('inserto_nero', s.nero, { lisc: 8e-3, L: 0.1, t: 0.004, h: 0.008 }); coppia('carena_int', 'plastica', n.g);
    const f = (x, y) => n.f(x, y) + 0.0022; const a = pannello({ bordo: contorno(piano2(s.argento), 0.08), campo: f, t: 0.003, h: 0.008, r: 0.0012, passoBordo: 0.006 }); coppia('carena_int', 'argento', a); }
  { // pannello interno verso la ruota (T2314263/64)
    const s = C.latoInterno; const { g, f } = daMisura('lato_interno', s.bordo, { punti: s.punti, lisc: 6e-3, L: 0.05 }); coppia('lato_interno', 'plastica', g);
    for (const [x, y] of s.viti) { const e = 0.004, n = [(f(x + e, y) - f(x - e, y)) / (2 * e), (f(x, y + e) - f(x, y - e)) / (2 * e), -1]; coppia('lato_interno', 'acciaio', vite([x, y, f(x, y) - 0.003], n, 0.0062, 'b')); } }
  { // fascia sotto il serbatoio (T2314280/81)
    const s = C.infillSerb; const { g } = daMisura('infill_serb', s.bordo, { punti: s.punti, pieghe: [{ linea: s.piega, k: [-0.1, -0.35, -0.3], R: 0.003 }], lisc: 8e-3, L: 0.06 }); coppia('infill_serb', 'plastica', g); coppia('infill_serb', 'viteNera', vite([0.308, 0.829, 0.176], [0.2, 0.2, 1], 0.0065, 'b')); }
  { // riempimento sotto la sella (T2310932/42)
    const s = C.fianchetto; const { g } = daMisura('fianchetto', s.bordo, { pieghe: [{ linea: s.piega, k: [0, -0.18, -0.2, -0.05], R: 0.004 }], lisc: 8e-3, L: 0.06 }); coppia('fianchetto', 'plastica', g); }
}

/* ---------------- carene inferiori (T2310864/65), cornice dei collettori, pannello sotto i fari ---------------- */
function carenaInferiore({ pezzo, campi, daMisura, scarti }) {
  const s = C.carenaInf, dol = (a, b, v, e = 0.0005) => (a + b) / 2 + v * Math.hypot((a - b) / 2, e); // massimo (v = 1) o minimo (v = -1) fra due facce, con lo spigolo raggiato
  const sottoLama = (f, w) => (x, y) => { const z = f(x, y), k = dolce((distSegno(campi.lama, x, y) + w) / (w - 0.002)); return k ? z - k * Math.max(0, z - campi.est(x, y) + 0.0032) : z; }; // passa sotto la lama della carena esterna
  { // destra: fianco, fascia ripiegata sopra la finestra dello scarico, montante davanti e labbro sotto
    const orlo = linea(piano2(s.basso.filter(p => p[0] > -0.07)), 0.03), giro = x => 0.0085 * dolce((x + 0.072) / 0.016), tagli = [s.piegaSu, s.piegaGiu].map(P => P.map(p => [p[0], p[1]])), bordo = [...s.alto, ...s.fronte, ...s.labbro, ...s.finestra, ...s.basso];
    const fianco = campo([...s.alto, ...s.faccia, ...s.piegaSu, ...s.gradino, ...s.spigolo, ...s.basso.map(p => [p[0], p[1], p[2] + giro(p[0])])], { lisc: 6e-3, pieghe: [{ linea: linea(piano2(s.gradino), 0.02), k: [0.15, 0.15, 0.2, 0.2], R: 0.002, D: 0.014 }, { linea: linea(piano2(s.spigolo), 0.02), k: [-0.26, -0.26, -0.32, -0.3], R: 0.002, D: 0.014 }] });
    const fascia = campo([...s.piegaSu, ...s.piegaGiu], { lisc: 2e-3 }), risvolto = campo([...s.piegaGiu, ...s.finestra, ...s.labbro, ...s.fronte.slice(1), ...s.basso.slice(0, 3)], { lisc: 2e-3 });
    const f = campi.inf = sottoLama((x, y) => { const d = G.distBordo(orlo, x, y, false), R = giro(x), k = dolce((x - 0.146) / 0.014), k2 = dolce((x - 0.287) / 0.02); let z = fianco(x, y) - (d < R ? R - Math.sqrt(R * R - (R - d) ** 2) : 0);
      if (k) { let q = z; const a = G.tab(tagli[0], x); if (y < a + 0.012) { const w = fascia(x, y); q = dol(q, w, 1); q += (w - q) * k2; } if (y < G.tab(tagli[1], x) + 0.014) q = dol(q, risvolto(x, y), -1); z += (q - z) * k; } return z; }, 0.005);
    scarti.carena_inf = +scarto(f, [...s.finestra, ...s.labbro, ...s.basso, ...s.piegaGiu, ...s.faccia]).toFixed(2);
    const [su, giu] = tagli.map(P => linea(P, 0.03)); pezzo('carena_inf_dx', 'nera', pannello({ bordo: contorno(piano2(bordo), 0.02), campo: f, t: 0.0026, h: 0.006, r: 0.0012, crease: 26, passoBordo: 0.0036, pieghe: [linea(piano2(s.gradino), 0.02), linea(piano2(s.spigolo), 0.02), parallela(campi.lama, -0.001), parallela(campi.lama, -0.006), su, parallela(su, 0.0016), parallela(su, -0.0016), giu, parallela(giu, 0.0016), parallela(giu, -0.0016), parallela(orlo, 0.003), parallela(orlo, 0.0065), parallela(orlo, -0.003), parallela(orlo, -0.0065)] }));
    { const x = -0.09, y = 0.254, e = 0.006, n = [(f(x - e, y) - f(x + e, y)) / (2 * e), (f(x, y - e) - f(x, y + e)) / (2 * e), 1].map((v, i, N) => v / Math.hypot(...N)), p = d => [x, y, f(x, y)].map((v, i) => v + n[i] * d); pezzo('carena_inf_dx', 'acciaio', vite(p(0.0018), n, 0.0078, 'b'), G.anello(0.004, 0.0098, 0.0018, p(0), n, { seg: 32, sm: 0.0004 })); }
    { // bordo alto ripiegato verso il motore: sale verso l'interno e copre la fessura con il basamento
      const R = s.risvolto, dentro = [1, 2].map(k => tabM(R.map(p => [p[0], p[k]]))), alto = s.alto.map(p => [p[0], p[1]]), S = [], sp = 0.0024;
      for (let x = R[0][0]; x < R[R.length - 1][0] + 1e-4; x += 0.0028) { const y = tab(alto, x), a = [y - 0.001, f(x, y - 0.001) - 0.0013], b = dentro.map(g => g(x)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [d[1], -d[0]], r = Math.min(0.0008, l * 0.2), P = (u, h) => [x, a[0] + d[0] * u + n[0] * h, a[1] + d[1] * u + n[1] * h], c = u => -0.028 * u * (l - u) / Math.max(l, 0.012);
        S.push([P(0, 0), P(l * 0.25, c(l * 0.25)), P(l * 0.5, c(l * 0.5)), P(l * 0.75, c(l * 0.75)), P(l - r, 0), P(l - r * 0.3, r * 0.3), P(l, r), P(l, sp - r), P(l - r, sp), P(l * 0.5, sp + c(l * 0.5)), P(0, sp)]); }
      pezzo('carena_inf_dx', 'nera', verso(loft(S, { passi: 1, crease: 50 }))); }
    const q = daMisura('fondo_dx', s.fondo, { F: G.BASSO, lisc: 4e-3, L: 0.02, h: 0.0065, r: 0.0012, passoBordo: 0.005 }); pezzo('carena_inf_dx', 'nera', q.g); // risvolto inferiore, con due viti da sotto e i loro dadi a clip
    for (const [x, z] of s.vitiFondo) { const y = -q.f(x, z); pezzo('carena_inf_dx', 'nera', G.anello(0.0066, 0.0102, 0.0016, [x, y - 0.0002, z], [0, -1, 0], { seg: 36, sm: 0.0006 })); pezzo('carena_inf_dx', 'zincato', vite([x, y - 0.0004, z], [0, -1, 0], 0.006, 'b'), cil([x, y, z], [x, y + 0.016, z], 0.0028, 0.0028, 14), G.scatola([x, y + 0.0042, z], 0.013, 0.0024, 0.022, 0.0006), G.anello(0.003, 0.0052, 0.005, [x, y + 0.0052, z], [0, 1, 0], { seg: 20 })); }
  }
  // la sinistra scende di più e copre il lato del silenziatore
  const bs = mm(`-77,206.5,137! -58,217.5,138 -41,228.5,139! -10,230,139 17.5,230.5,138 32,241,138! 27,256,140 23,273.5,142! 37,283,146 60,288.5,153 84,295,160 112,304,167 138.5,316,172 170,337,176 204,369,184 236,399,195 252,424,205 268,428,202! 300,330,166 332,240,112 368,184,58! 368,141,33!
    320,138.5,42 250,137,52 180,136,58 131,135.5,60! 128,158,80 126,179,96! 80,185,108 30,191.5,118 -20,198,128 -55,203,135`);
  const Sx = daMisura('carena_inf_sx', bs, { punti: [...s.faccia, ...mm('40,226,139 100,225,132 200,215,114 293.7,226.8,104 316.9,216,93 344.2,199,76.5 362.8,186.1,62 200,170,72 260,165,66')], pieghe: [{ linea: mm('-70,212,137 -20,222,141 30,232,144 100,232,138 180,212,115 250,192,92 330,165,62'), k: [-0.2, -0.35, -0.4, -0.3, -0.2], R: 0.004, L: 0.15 }], lisc: 6e-3, L: 0.06, h: 0.0085, filtro: f => sottoLama(f, 0.012) }); campi.infSx = Sx.f;
  pezzo('carena_inf_sx', 'nera', specchia(Sx.g)); { const z = Sx.f(0.0159, 0.2168); pezzo('carena_inf_sx', 'acciaio', vite([0.0159, 0.2168, -z - 0.0012], [0, 0, -1], 0.0078, 'b'), G.anello(0.004, 0.0098, 0.0016, [0.0159, 0.2168, -z - 0.0014], [0, 0, 1], { seg: 32 })); }
  { const q = daMisura('fondo_sx', s.fondoSx, { F: G.BASSO, pieghe: [{ linea: s.piegaSx, k: [-0.4, -0.43, -0.4, -0.35, -0.2, -0.05], R: 0.003, L: 0.1 }], lisc: 4e-3, L: 0.02, h: 0.0075, r: 0.0012, passoBordo: 0.006 }); pezzo('carena_inf_sx', 'nera', q.g); } // il fondo passa sotto lo scarico e arriva alla giunzione
  const meta = P => [...P, ...P.slice(1, -1).reverse().map(p => [p[0], p[1], -p[2], ...(p[3] ? [1] : [])])]; // completa il lato sinistro
  { // cornice attorno ai collettori (T2314265)
    const c = C.cornice, q = daMisura('cornice', meta(c.bordo), { fori: [meta(c.foro)], F: FRONTE, lisc: 4e-3, L: 0.035, h: 0.012, r: 0.002, passoBordo: 0.005 }); pezzo('cornice_inferiore', 'plastica', q.g);
    for (const [y, z] of c.rivetti) { const p = [q.f(-z, y) + 0.0002, y, z]; pezzo('cornice_inferiore', 'viteNera', G.anello(0.0065, 0.0105, 0.0016, p, [1, 0, 0], { seg: 32 }), vite([p[0] + 0.0004, y, z], [1, 0, 0], 0.0055, 'b')); } }
  { // pannello sotto i fari (T2310866)
    const c = C.sottoFari, q = daMisura('sotto_fari', meta(c.bordo), { punti: [...c.punti, ...c.punti.filter(p => p[2]).map(p => [p[0], p[1], -p[2]])], F: G.BASSO, lisc: 4e-3, L: 0.03, h: 0.008, r: 0.002, passoBordo: 0.005 }); pezzo('pannello_sotto_fari', 'plastica', q.g);
    for (const s of [1, -1]) { const x = 0.66, z = 0.084 * s, y = -q.f(x, z); pezzo('pannello_sotto_fari', 'viteNera', G.anello(0.0085, 0.0135, 0.0016, [x, y, z], [-0.35, -1, 0], { seg: 36 }), vite([x, y - 0.0004, z], [-0.35, -1, 0], 0.0065, 'b')); } }
}

/* ---------------- codone (T2310934/44), sottocoda (T2310840) ---------------- */
function codone({ coppia, daMisura, pezzo, campi, mats }) {
  const s = C.coda; const { g, f } = daMisura('coda', s.bordo, { pieghe: [{ linea: s.cresta, k: [-0.5, -0.8, -0.95, -0.9, -0.5], R: 0.003, L: 0.28 }], lisc: 6e-2, L: 0.1, h: 0.0075, crease: 24 }); campi.coda = f; coppia('coda', 'nera', g);
  { // falda superiore: dallo spigolo rientra sotto le selle e chiude il fianco
    const R = mm('-726,904,83 -698,897,110 -670,886,130 -640,874,141 -610,861.5,154 -580,849,163 -550,836,170.5 -519,823,175 -487,804.5,165.5 -455,786,155.5 -423,767.5,146 -400,754,139'), alto = [908, 902, 892.5, 883, 876, 870, 865, 852, 822, 790, 772, 758].map(v => v / 1000);
    coppia('coda', 'plasticaOpaca', guscio(loft(R.map(([x, y, z], i) => [[x, y - 0.0015, z - 0.002], [x, y + (alto[i] - y) * 0.35, z - 0.013], [x, alto[i], z - 0.042], [x, alto[i] - 0.003, z - (i < 2 ? 0.05 : 0.085)]]), { chiuso: false, passi: 3 }), 0.002)); }
  // sottocoda: vassoio grigio che abbraccia il fanale e scende fino al telaietto; visto da dietro-sotto a 45°
  const F = { u: [0, 0, 1], v: [-Math.SQRT1_2, Math.SQRT1_2, 0], w: [-Math.SQRT1_2, -Math.SQRT1_2, 0] };
  const lato = mm('-742,902,60! -728,884,58 -713,860,53 -690,838,51 -655,824,46 -623,815,42 -578,801,40 -534,777,48 -493,747,62 -437,712,68 -363,657,69 -330,632,68 -292,604,66 -268,586,60!'), luce = mm('0,838,686 20,842,688 34,858,718 46,888,740 55,905,744!').map(p => [-p[2], p[1], p[0], ...(p[3] ? [1] : [])]);
  const meta = [...lato, ...lato.slice(0, -1).map(() => null).filter(Boolean)]; const spec = P => P.map(p => [p[0], p[1], -p[2], ...(p[3] ? [1] : [])]).reverse();
  const bordo = [...lato, ...spec(lato), ...spec(luce).slice(0, -1), ...luce]; const punti = mm('-522,736,20 -522,736,-20 -460,697,14 -460,697,-14 -585,764,20 -585,764,-20 -640,799,18 -640,799,-18 -662,816,0 -400,655,20 -400,655,-20 -345,618,0 -300,585,0 -278,568,0');
  const v = daMisura('sottocoda', bordo, { punti, F, lisc: 5e-3, L: 0.05 }); pezzo('sottocoda', 'plasticaGrigia', v.g); pezzo('sottocoda', 'plasticaOpaca', G.trave([[-0.715, 0.878, 0], [-0.62, 0.852, 0], [-0.53, 0.818, 0], [-0.47, 0.785, 0]], 0.112, 0.034, 0.008, { su: [0, 1, 0], passi: 4 })); // vano sotto la sella posteriore
  // fianco interno fra telaietto e vassoio (nasconde la centralina)
  for (const z of [1, -1]) pezzo('sottocoda', 'plasticaOpaca', pannello({ bordo: contorno(P2('-500,752,0! -470,752,0 -420,722,0 -360,688,0 -318,664,0! -322,640,0! -366,656,0 -436,705,0 -494,744,0!'), 0.02), campo: () => 0.0655 * z, t: 0.002, h: 0.012, r: 0.0005, F: LATO_DX }));
  // pareti interne scure fra pannello e vassoio
  const a = linea(mm('-735,896,60 -700,877,66 -650,848,75 -600,820,86 -560,795,98 -520,770,112 -487,744,122 -462,732,118').map(p => p), 0.1, 0.012), n = 24; const su = G.spline(mm('-735,896,60 -700,877,66 -650,848,75 -600,820,86 -560,795,98 -520,770,112 -487,744,122 -455,733,118'), 0.012, { dim: 3 }), giu = G.spline(mm('-733,890,56 -712,860,52 -690,839,50 -655,821,45 -623,808,41 -578,791,39 -534,766,47 -480,730,64'), 0.012, { dim: 3 });
  const camp = (P, t) => { const x = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), k = x - i; return [0, 1, 2].map(c => P[i][c] + (P[i + 1][c] - P[i][c]) * k); };
  const S = Array.from({ length: n + 1 }, (_, i) => { const p = camp(su, i / n), q = camp(giu, i / n); return [0, 0.33, 0.66, 1].map(t => [p[0] + (q[0] - p[0]) * t + 0.012 * Math.sin(PI * t), p[1] + (q[1] - p[1]) * t + 0.012 * Math.sin(PI * t), p[2] + (q[2] - p[2]) * t]); });
  coppia('incavo_coda', 'plasticaOpaca', guscio(loft(S, { chiuso: false }), 0.002));
}

/* ---------------- cupolino (T2311660), griglia, contorni faro, parabrezza ---------------- */
function cupolino({ pezzo, coppia, daMisura, campi, scarti }) {
  const F = campi.Fmuso = cilindrico([0.55, 0, 0], [0, 1, 0], [1, 0, 0], 0.27); const c = C.cupolino; const sim = P => P.map(p => [p[0], p[1], -p[2], ...(p[3] ? [1] : [])]);
  const N = c.bordo.length, iAlto = c.bordo.findIndex(p => p[0] === 0.823 && p[2] === 0), iBasso = c.bordo.findIndex(p => p[0] === 0.830 && p[2] === 0);
  // contorno simmetrico: metà destra dal vertice della griglia, lungo il parabrezza, il fianco e il faro, fino al centro basso
  const dx = []; for (let i = iAlto; ; i = (i + N - 1) % N) { dx.push(c.bordo[i]); if (i === iBasso) break; }
  const tutto = [...dx, ...sim(dx).reverse().slice(1, -1)]; const punti = [...c.interno, ...sim(c.interno), ...mm('833,779,0 839,770,0 842,751,0 840,733,0')];
  const m = daMisura('cupolino', tutto, { punti, F, lisc: 3e-3, L: 0.035, h: 0.0075, r: 0.0014, passoBordo: 0.005 }); campi.muso = m.f; pezzo('cupolino', 'vernice', m.g);
  // contorno faro (T2316270/71): cornice scura incassata
  const e = C.faro.esterno, l = C.faro.lente; const ff = campo([...e, ...l.map(p => p)], { F, lisc: 4e-3 }); campi.faro = ff; scarti.faro = +scarto(ff, e, F).toFixed(2);
  const lente = contorno(piano2(l, F), 0.03), est = contorno(piano2(e, F), 0.03); const inc = (x, y) => ff(x, y) - 0.0012 - 0.006 * Math.min(1, G.distBordo(est, x, y) / 0.012);
  coppia('contorno_faro', 'plastica', pannello({ bordo: est, fori: [lente], campo: inc, F, t: 0.012, h: 0.006, r: 0.001, passoBordo: 0.005 }));
  campi.lente = { lente, campo: (x, y) => ff(x, y) - 0.0045, F };
  // griglia a triangoli (T2311488): cornice + barrette
  const go = C.griglia.esterno, gi = C.griglia.interno; const simm = P => [...P, ...sim(P).reverse().slice(1)]; const Go = simm(go.map((p, i) => i === 0 || i === go.length - 1 ? [...p, 1] : p)), Gi = simm(gi.map((p, i) => i === 0 || i === gi.length - 1 ? [...p, 1] : p));
  const go2 = piano2(Go, F), gi2 = piano2(Gi, F); const gf = (x, y) => m.f(x, y) - 0.004; pezzo('griglia_ant', 'plastica', pannello({ bordo: go2, fori: [gi2], campo: gf, F, t: 0.012, h: 0.005, r: 0.001, passoBordo: 0.004 }));
  { let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const p of gi2) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const passo = 0.011, B = []; const seg = (a, b) => { const n = 60; let cur = null; for (let i = 0; i <= n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], d = G.dentro(gi2, p[0], p[1]); if (d && !cur) cur = [p]; if (cur && (!d || i === n)) { cur.push(p); if (Math.hypot(cur[1][0] - cur[0][0], cur[1][1] - cur[0][1]) > 0.004) B.push(cur); cur = null; } } };
    const H = y1 - y0; for (let k = -12; k < 24; k++) { const X = x0 + k * passo; seg([X, y0], [X + H * 0.577, y1]); seg([X, y1], [X + H * 0.577, y0]); } for (let y = y0 + passo * 0.43; y < y1; y += passo * 0.866) seg([x0, y], [x1, y]);
    pezzo('griglia_ant', 'plastica', B.map(b => pannello({ bordo: (([p, q]) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = -dy / L * 0.0007, ny = dx / L * 0.0007; return [[p[0] + nx, p[1] + ny, 1], [p[0] - nx, p[1] - ny, 1], [q[0] - nx, q[1] - ny, 1], [q[0] + nx, q[1] + ny, 1]]; })(b), campo: (x, y) => gf(x, y) - 0.007, F, t: 0.004, h: 0.012, r: 0.0002, passoBordo: 0.012 }))); }
  // presa d'aria (T2311475): condotto dal musetto verso l'airbox
  pezzo('condotto_aria', 'plasticaOpaca', guscio(verso(loft([[0.762, 0.838, 0.036, 0.066], [0.72, 0.83, 0.045, 0.062], [0.65, 0.822, 0.055, 0.056], [0.57, 0.82, 0.06, 0.05], [0.52, 0.822, 0.055, 0.045]].map(([x, y, w, h]) => G.sezione(2 * w, h, 0.02, 5).map(([a, b]) => [x, y + b, a])), { passi: 4, tappoI: false, tappoF: false })), 0.002));
  // parabrezza (T2314259)
  const cl = tabM([[0.8725, 0.781], [0.881, 0.774], [0.923, 0.732], [0.958, 0.693], [1.007, 0.655], [1.05, 0.617], [1.092, 0.578], [1.1455, 0.525]].map(p => p)), kz = tabM([[0.87, 4.2], [0.915, 3.6], [0.96, 2.6], [1.0, 2.9], [1.058, 3.9], [1.11, 4.8], [1.15, 5.0]]);
  const vf = campi.vetro = (u, y) => cl(y) - kz(y) * u * u; const mezzo = P2('0,1145.2,0 52,1139.5,0 95,1126,0 121,1114,0 138,1102,0 145.4,1088,0 145.4,1064,0 140.6,1054.6,0! 114.4,1046,0! 113.5,1010,0 114.5,975,0 116,958,0! 104,944,0 92,931,0 76,917,0! 66,900,0 55,887,0 34,878,0 0,872,0'); const bordo = [...mezzo, ...mezzo.slice(1, -1).map(p => [-p[0], ...p.slice(1)]).reverse()];
  pezzo('parabrezza', 'vetro', pannello({ bordo: contorno(bordo, 0.02), campo: vf, F: FRONTE, t: 0.003, h: 0.012, r: 0.0012, passoBordo: 0.006 }));
  for (const s of [1, -1]) for (const [u, y] of [[0.106, 0.968], [0.088, 0.937]]) pezzo('parabrezza', 'viteNera', vite([vf(u, y) + 0.001, y, u * s], [0.62, 0.7, 0.3 * s], 0.0065, 'b'));
  // supporto parabrezza (T2310955): cornice nera sotto il vetro, raccordo con il cruscotto
  const sb = P2('0,1002,0 60,1000,0 100,992,0 111,975,0! 112,958,0 100,943,0 88,930,0 72,915,0! 60,898,0 48,886,0 0,874,0'), sB = [...sb, ...sb.slice(1, -1).map(p => [-p[0], ...p.slice(1)]).reverse()], sf = P2('0,986,0 52,984,0 84,975,0! 80,955,0 66,935,0 50,915,0! 0,900,0'), sF = [...sf, ...sf.slice(1, -1).map(p => [-p[0], ...p.slice(1)]).reverse()];
  pezzo('supporto_vetro', 'plasticaOpaca', pannello({ bordo: contorno(sB, 0.02), fori: [contorno(sF, 0.02)], campo: (u, y) => vf(u, y) - 0.006, F: FRONTE, t: 0.003, h: 0.01, passoBordo: 0.006 }));
  // pannelli interni ai lati del cruscotto (T2311336/37) e centrale (T2311338)
  { const b = mm('648,900,205! 651,917,193 650,936,178 643,958,160 632,975,146! 624,966,130 610,951,115 588,926,100! 556,888,100 552,850,112! 585,848,150 620,872,185'); const q = daMisura('pannello_int', b, { F: DIETRO_LATO, lisc: 8e-3, L: 0.05 }); coppia('pannello_interno', 'plasticaOpaca', q.g); }
  { const x = (u, y) => 0.5695 + Math.pow(Math.max(0, 0.896 - y) / 0.1, 1.3) * 0.022 + 2.2 * u * u; pezzo('pannello_centrale', 'plasticaOpaca', pannello({ bordo: contorno([[-0.046, 0.8985, 1], [0.046, 0.8985, 1], [0.085, 0.926, 1], [0.112, 0.915], [0.118, 0.87], [0.105, 0.815], [0.08, 0.79, 1], [-0.08, 0.79, 1], [-0.105, 0.815], [-0.118, 0.87], [-0.112, 0.915], [-0.085, 0.926, 1]], 0.03, 0.006), campo: (u, y) => -x(u, y), F: DIETRO, t: 0.003, h: 0.01, pieghe: [[[-0.05, 0.894], [-0.062, 0.795]], [[0.05, 0.894], [0.062, 0.795]]] })); }
  // telaietto anteriore (T2319266): tubi dal cannotto, piastra specchi, supporto faro
  for (const s of [1, -1]) { pezzo('telaietto_ant', 'telaio', tubo([[0.448, 0.812, 0.03 * s], [0.53, 0.818, 0.052 * s], [0.612, 0.846, 0.078 * s], [0.655, 0.895, 0.094 * s], [0.675, 0.945, 0.09 * s]], 0.0075, { rad: 12 }), tubo([[0.448, 0.775, 0.03 * s], [0.53, 0.768, 0.055 * s], [0.63, 0.775, 0.09 * s], [0.70, 0.80, 0.1 * s]], 0.0075, { rad: 12 }), tubo([[0.618, 0.85, 0.08 * s], [0.648, 0.82, 0.092 * s], [0.665, 0.785, 0.096 * s]], 0.006, { rad: 10 }), estruso([[0.655, 0.975, 1], [0.682, 0.976, 1], [0.704, 0.932, 1], [0.69, 0.922, 1], [0.662, 0.94, 1]], [cerchio(0.671, 0.962, 0.0045), cerchio(0.688, 0.94, 0.0045)], 0.084 * s - 0.002, 0.084 * s + 0.002, { spl: false })); }
  pezzo('telaietto_ant', 'telaio', tubo([[0.665, 0.785, -0.096], [0.7, 0.775, -0.05], [0.71, 0.772, 0], [0.7, 0.775, 0.05], [0.665, 0.785, 0.096]], 0.006, { rad: 10 }), tubo([[0.655, 0.897, -0.094], [0.656, 0.9, 0], [0.655, 0.897, 0.094]], 0.006, { rad: 10 }), scatola([0.449, 0.81, 0], 0.008, 0.1, 0.085, 0.002));
  // carenini del cannotto (T2312277/78): superficie rigata fra serbatoio, piastra e cruscotto
  { const int = G.spline(mm('358,866,40 385,872,52 430,868,64 480,862,78 535,872,96'), 0.012, { dim: 3 }), est = G.spline(mm('352,846,100 385,842,140 430,842,170 480,848,188 540,860,196'), 0.012, { dim: 3 }); const at = (P, t) => { const x = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), k = x - i; return [0, 1, 2].map(c => P[i][c] + (P[i + 1][c] - P[i][c]) * k); }; const S = Array.from({ length: 19 }, (_, i) => { const p = at(int, i / 18), q = at(est, i / 18); return Array.from({ length: 9 }, (_, j) => { const t = j / 8; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 0.004 * Math.sin(PI * t), p[2] + (q[2] - p[2]) * t]; }); }); let g = loft(S, { chiuso: false }); { const n = g.attributes.normal; let k = 0; for (let i = 0; i < n.count; i++) k += n.getY(i); if (k < 0) g = G.inverti(g); } coppia('carenino_cannotto', 'plasticaOpaca', guscio(g, 0.0025)); }
}
const DIETRO_LATO = { u: [0.5, 0, 0.866], v: [0, 1, 0], w: [-0.866, 0, 0.5] };

/* ---------------- coperture serbatoio (T2310879/80 laterali, T2310882 centrale) ---------------- */
export const Serb = (() => { // superficie esterna: colmo(x), spigolo(x), bordo basso(x)
  const top = tabM(C.serbatoio.colmo), T = (k, i) => tabM(C.serbatoio[k].map(p => [p[0], p[i]]));
  const sy = T('spigolo', 1), sz = T('spigolo', 2), by = T('basso', 1), bz = T('basso', 2), n = tabM([[-0.17, 2], [-0.08, 1.7], [0, 1.6], [0.08, 1.95], [0.13, 1.75], [0.19, 1.45], [0.36, 1.5]]), inc = tabM([[-0.17, 0], [-0.1, 0.001], [-0.06, 0.007], [0, 0.012], [0.09, 0.012], [0.13, 0.006], [0.155, 0], [0.36, 0]]);
  const arco = (x, z) => { const a = Math.min(1, Math.abs(z) / sz(x)), e = n(x); return sy(x) + (top(x) - sy(x)) * Math.pow(Math.max(0, 1 - Math.pow(a, e)), 1 / e); };
  const lato = (x, t) => [sz(x) + (bz(x) - sz(x)) * t - inc(x) * Math.sin(PI * Math.pow(t, 0.62)), sy(x) + (by(x) - sy(x)) * t];
  return { top, sy, sz, by, bz, arco, lato };
})();
function serbatoioCoperture({ pezzo, coppia, campi }) {
  const S = Serb, xf = 0.135, R = 0.062; // tappo carburante
  const lingua = tabM([[-0.175, 0.02], [-0.12, 0.0235], [-0.04, 0.0285], [0.03, 0.033], [0.09, 0.036]]); const w = x => { const d = Math.abs(x - xf), r = d < R ? Math.sqrt(R * R - d * d) : 0; return Math.max(0.0004, r, x < xf ? lingua(x) : 0); };
  const X = []; for (let x = -0.1715; x < 0.3555; x += x < -0.14 || x > 0.33 ? 0.004 : x > xf + R - 0.012 && x < xf + R + 0.004 ? 0.002 : 0.0085) X.push(x); X.push(0.3555);
  const nA = 22, nL = 12; const sez = X.map(x => { const P = [], z0 = Math.min(w(x), S.sz(x) * 0.92), zs = S.sz(x); for (let i = 0; i <= nA; i++) { const u = i / nA, z = z0 + (zs - z0) * Math.sin(u * PI / 2); P.push([x, S.arco(x, z), z]); } for (let i = 1; i <= nL; i++) { const [z, y] = S.lato(x, i / nL); P.push([x, y, z]); } return P; });
  let g = loft(sez, { chiuso: false, crease: 24 }); // normali verso l'esterno
  { const p = g.attributes.normal, q = g.attributes.position; let s = 0; for (let i = 0; i < p.count; i++) s += p.getY(i) * (q.getY(i) - 0.88) + p.getZ(i) * q.getZ(i); if (s < 0) g = G.inverti(g); }
  coppia('cop_serb', 'vernice', guscio(g, 0.0028, 24));
  // centrale: anello attorno al tappo + lingua fino alla sella
  const bl = []; for (let i = 0; i <= 34; i++) { const x = -0.171 + (xf - R * 0.82 + 0.171) * i / 34; bl.push([x, lingua(x) - 0.0012]); } const a0 = Math.atan2(lingua(0.08), -0.05); const an = []; for (let i = 0; i <= 24; i++) { const a = PI - Math.asin(0.0355 / R) - i / 24 * (PI - Math.asin(0.0355 / R)); an.push([xf + (R - 0.0012) * Math.cos(a), (R - 0.0012) * Math.sin(a)]); }
  const mez = [...bl.slice(0, -1).map((p, i) => i === 0 ? [...p, 1] : p), ...an]; const bordo = [...mez.map(p => [p[0], -p[1], ...(p[2] ? [1] : [])]), ...mez.slice(0, -1).reverse()].map(p => p);
  // in vista dall'alto la parte posteriore è ripida: si usa un riferimento cilindrico lungo x
  const cx = cilindrico([0.06, 0.70, 0], [0, 0, 1], [0, 1, 0], 0.3), top3 = (x, z) => [x, S.arco(x, z) + 0.0004, z]; const B = bordo.map(p => { const q = inVista(cx, top3(p[0], p[1])); return p[2] ? [q[0], q[1], 1] : [q[0], q[1]]; });
  const cp = (a, b) => { let r = 0.3; for (let k = 0; k < 24; k++) { const [x, y] = cx.a(a, b, r); const xx = Math.max(-0.1725, Math.min(0.356, x)); const d = S.arco(xx, b) + 0.0004 - y; const c = Math.cos(a / 0.3); r += d * Math.max(0.35, Math.abs(c)) * 0.6; } return r; };
  const foro = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * PI * 2; return inVista(cx, top3(xf + 0.0445 * Math.cos(a), 0.0445 * Math.sin(a))).slice(0, 2); });
  pezzo('cop_serb_centro', 'nera', pannello({ bordo: B, fori: [foro], campo: cp, F: cx, t: 0.0028, h: 0.009, r: 0.0012, passoBordo: 0.006 }));
  campi.tappo = { x: xf, y: S.top(xf), n: [0.105, 1, 0] };
}

/* ---------------- selle (T2312388/89) ---------------- */
function selle({ pezzo }) {
  // pilota: x, centro, (z,y) cresta, (z,y) fianco, (z,y) bordo basso
  const st = [[-0.0865, 0.809, 40, 0.8105, 62, 0.808, 56, 0.802], [-0.098, 0.816, 58, 0.817, 84, 0.808, 86, 0.794], [-0.13, 0.822, 72, 0.826, 100, 0.798, 96, 0.773], [-0.17, 0.829, 80, 0.8385, 110, 0.786, 101, 0.754], [-0.21, 0.818, 84, 0.829, 113, 0.774, 102, 0.7415], [-0.25, 0.8115, 87, 0.8232, 116, 0.765, 105, 0.7345], [-0.29, 0.81, 90, 0.8215, 121, 0.763, 108, 0.732], [-0.33, 0.8135, 97, 0.8265, 132, 0.776, 122, 0.738], [-0.37, 0.8225, 108, 0.835, 145, 0.7945, 142, 0.7525], [-0.41, 0.836, 118, 0.848, 153, 0.815, 152, 0.77], [-0.45, 0.8535, 120, 0.866, 157, 0.835, 158, 0.797], [-0.485, 0.868, 112, 0.884, 154, 0.858, 159, 0.829], [-0.515, 0.876, 100, 0.892, 138, 0.874, 140, 0.857], [-0.532, 0.878, 88, 0.888, 122, 0.878, 126, 0.872]];
  const sez = st.map(([x, yc, zr, yr, zw, yw, zb, yb]) => { const mezza = G.spline([[0, yc], [zr * 0.45, yc + (yr - yc) * 0.42], [zr * 0.8, yr - (yr - yc) * 0.14], [zr, yr - 0.002], [zr + (zw - zr) * 0.55, yr + (yw - yr) * 0.36], [zw, yw], [zb, yb]].map(p => [p[0] / (p[0] > 1 ? 1000 : 1), p[1]]), 0.5); return { x, zr: zr / 1000, yr, zw: zw / 1000, yw, zb: zb / 1000, yb, yc }; });
  const prof = s => { const P = G.spline([[0, s.yc], [s.zr * 0.45, s.yc + (s.yr - s.yc) * 0.42], [s.zr * 0.82, s.yr - (s.yr - s.yc) * 0.12], [s.zr * 1.02, s.yr - 0.003], [s.zr + (s.zw - s.zr) * 0.6, s.yr + (s.yw - s.yr) * 0.4], [s.zw, s.yw], [s.zb, s.yb, 1], [s.zb * 0.55, s.yb - 0.004], [0, s.yb - 0.006]], 0.0035); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const iv = P.findIndex(p => p.vivo && p[1] === s.yb); const Lb = L[iv], n1 = 26, n2 = 8, out = []; const at = d => { let i = 0; while (i < L.length - 2 && L[i + 1] < d) i++; const k = (d - L[i]) / ((L[i + 1] - L[i]) || 1); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; }; for (let i = 0; i <= n1; i++) out.push(at(Lb * i / n1)); for (let i = 1; i <= n2; i++) out.push(at(Lb + (L[L.length - 1] - Lb) * i / n2)); return out; };
  const anello = s => { const m = prof(s); return [...m.map(([z, y]) => [s.x, y, z]), ...m.slice(1, -1).reverse().map(([z, y]) => [s.x, y, -z])]; };
  pezzo('sella_pilota', 'sella', verso(loft(sez.map(anello), { passi: 5, crease: 50 })));
  // base in plastica e cuciture
  pezzo('sella_pilota', 'plasticaOpaca', scatola([-0.3, 0.729, 0], 0.3, 0.012, 0.17, 0.004));
  const cuc = (z, y) => tubo(sez.slice(2, -1).map(s => [s.x, y(s), z(s)]), 0.0009, { rad: 6 }); for (const k of [1, -1]) pezzo('sella_pilota', 'cucitura', cuc(s => k * (s.zr + (s.zw - s.zr) * 0.6 + 0.0002), s => s.yr + (s.yw - s.yr) * 0.4 + 0.0006));
  // passeggero: x, colmo, mezza larghezza in alto, mezza larghezza bordo, bordo basso
  const pp = [[-0.7925, 0.945, 40, 48, 0.929], [-0.786, 0.956, 50, 57, 0.926], [-0.774, 0.9635, 58, 67, 0.9245], [-0.733, 0.9615, 72, 85, 0.9205], [-0.66, 0.9545, 88, 107, 0.9075], [-0.59, 0.9485, 98, 124, 0.894], [-0.55, 0.946, 102, 133, 0.887], [-0.522, 0.9415, 102, 138, 0.882], [-0.503, 0.935, 98, 137, 0.878], [-0.488, 0.908, 92, 130, 0.872], [-0.478, 0.884, 86, 118, 0.868]];
  const sp = ([x, yt, z1, z2, yb], k = 0) => { const a = z1 / 1000 + k, b = z2 / 1000 + k, t = yt + k; const m = [[0, t + 0.001], [a * 0.5, t + 0.0005], [a * 0.82, t - 0.0008], [a * 0.95, t - 0.004], [a + (b - a) * 0.22, t - (t - yb) * 0.22], [a + (b - a) * 0.6, t - (t - yb) * 0.55], [b, yb + 0.006], [b - 0.002, yb], [b * 0.6, yb - 0.002], [0, yb - 0.002]]; return [...m.map(([z, y]) => [x, y, z]), ...m.slice(1, -1).reverse().map(([z, y]) => [x, y, -z])]; };
  pezzo('sella_passeggero', 'sella', verso(loft(pp.map(p => sp(p)), { passi: 4, crease: 34 })));
  const inter = x => { let i = 0; while (i < pp.length - 2 && pp[i + 1][0] < x) i++; const k = (x - pp[i][0]) / (pp[i + 1][0] - pp[i][0]); return [x, ...[1, 2, 3, 4].map(c => pp[i][c] + (pp[i + 1][c] - pp[i][c]) * k)]; };
  pezzo('sella_passeggero', 'sellaLiscia', verso(loft([-0.5865, -0.5855, -0.57, -0.5535, -0.5525].map((x, i) => sp(inter(x), i % 4 ? 0.0032 : 0.0002)), { crease: 34 })));
  pezzo('sella_passeggero', 'plasticaOpaca', scatola([-0.64, 0.892, 0], 0.22, 0.01, 0.12, 0.004, [0, 0, -0.17]));
}

/* ---------------- parafango anteriore (T2310214) e protezioni forcella (T2311702/03) ---------------- */
function parafangoAnteriore({ pezzo, coppia, daMisura, campi }) {
  const due = (mat, ...geo) => { for (const g of geo) pezzo('parafango_ant', mat, g, specchia(g)); }; // le gambe fanno parte del parafango (un solo ricambio)
  const s = C.parafango, F = cilindrico([Q.A[0], Q.A[1], 0], [0, 0, 1], [1, 0, 0], 0.3); const sim = P => P.map(p => [p[0], p[1], -p[2], ...(p[3] ? [1] : [])]);
  const B = [...s.bordo, ...sim(s.bordo).reverse().slice(1, -1)]; const punti = [...s.centro, ...mm('712,602,60 712,602,-60 760,592,48 760,592,-48 660,600,58 660,600,-58 690,583,88 690,583,-88 735,585,72 735,585,-72')];
  const { g, f } = daMisura('parafango', B, { punti, F, lisc: 1.5e-3, L: 0.045, h: 0.0085, r: 0.0014, t: 0.0024 }); pezzo('parafango_ant', 'neraBassa', g);
  // gambe: faccia esterna + faccia anteriore, unite da uno spigolo
  const zg = tabM([[0.36, 0.1105], [0.44, 0.111], [0.5, 0.1115], [0.545, 0.1105]]); const est = P2('645,554,0! 711,543,0! 721,518,0 730.5,471,0 741,436,0 752,404,0 760,386,0! 748,378,0! 727,392,0 712,420,0! 717,452,0! 706,462,0 698,488,0 690,511,0 677,527,0 662,541,0');
  due('nera', pannello({ bordo: contorno(est, 0.03), campo: (x, y) => zg(y) + 0.0002, t: 0.003, h: 0.008, r: 0.0012 }));
  const spig = G.spline(P2('711,543,0 721,518,0 730.5,471,0 741,436,0 752,404,0 760,386,0').map(p => p), 0.01), fr = tabM([[0.386, 0.01], [0.43, 0.014], [0.47, 0.017], [0.51, 0.022], [0.53, 0.04], [0.543, 0.052]]);
  const S = spig.map(([x, y]) => { const d = fr(y), z = zg(y); return [0, 0.35, 0.7, 1].map(t => { const zz = z - d * t; const xx = y > 0.5 ? x + (y - 0.5) / 0.043 * 0.05 * Math.sqrt(t) * (1 - 0.1 * t) : x + 0.004 * t; return [xx, y + (y > 0.5 ? (y - 0.5) / 0.043 * 0.012 * t : 0), zz]; }); }); let q = loft(S, { chiuso: false, crease: 30 }); { const n = q.attributes.normal; let sx = 0; for (let i = 0; i < n.count; i++) sx += n.getX(i); if (sx < 0) q = G.inverti(q); } due('nera', guscio(q, 0.0024));
  for (const q of [[0.7345, 0.4345, 0.111], [0.7445, 0.397, 0.1105]]) due('acciaio', vite([q[0], q[1], q[2] + 0.0012], [0, 0, 1], 0.0062, 'b'), G.anello(0.004, 0.0088, 0.0014, q, [0, 0, 1], { seg: 32 }));
  // protezioni degli steli: guscio davanti allo stelo, parallelo alla forcella (sezione rilevata: 18-42 mm davanti all'asse)
  const pf = [[0.268, 0.012, 0.0335], [0.25, 0.0145, 0.0385], [0.2, 0.0165, 0.0415], [0.14, 0.018, 0.0425], [0.095, 0.02, 0.0415], [0.0745, 0.026, 0.038]].map(([k, n0, n1]) => { const c = Q.forca(k, Q.zForca), zE = 0.0085, zI = -0.027, P = [[n0, zE - 0.001], [n0 + 0.006, zE + 0.0004], [n1 - 0.008, zE], [n1 - 0.0035, zE - 0.0018], [n1 - 0.0008, zE - 0.006], [n1, -0.008], [n1 - 0.0008, zI + 0.006], [n1 - 0.0035, zI + 0.0018], [n1 - 0.009, zI], [n0 + 0.004, zI]]; return P.map(([n, z]) => [c[0] + Q.nor[0] * n, c[1] + Q.nor[1] * n, c[2] + z]); });
  let pr = loft(pf, { chiuso: false, passi: 4, crease: 45 }); { const n = pr.attributes.normal; let sx = 0; for (let i = 0; i < n.count; i++) sx += n.getX(i); if (sx < 0) pr = G.inverti(pr); } coppia('protezione_forcella', 'plastica', guscio(pr, 0.0025));
}

/* ---------------- specchi (T2060153/54) ---------------- */
function specchi({ pezzo, coppia }) {
  const F = { u: [-0.404, 0, 0.9148], v: [0, 1, 0], w: [-0.9148, 0, -0.404] }; // faccia dello specchio, girata verso il pilota
  const B = mm('596,1063,423! 606,1084,411 619,1094,398 640,1101.5,364 650,1102.5,330 653,1099,304 654,1086,289 657,1062,283 660,1041,287 655,1028.5,299 636,1022,329 612,1019.5,374! 602,1035,404'); const b2 = contorno(piano2(B, F), 0.022), m = B.reduce((s, p) => s + inVista(F, p)[2], 0) / B.length;
  const c = b2.reduce((s, p) => [s[0] + p[0] / b2.length, s[1] + p[1] / b2.length], [0, 0]);
  const guscioS = pannello({ bordo: b2, campo: () => m, F, h: 0.009, r: 0.002, passoBordo: 0.006, dietro: (x, y) => m - 0.012 - 0.036 * Math.pow(Math.min(1, G.distBordo(b2, x, y) / 0.04), 0.55) });
  coppia('specchio', 'plastica', guscioS); const vetro = b2.map(p => [c[0] + (p[0] - c[0]) * 0.945, c[1] + (p[1] - c[1]) * 0.93]); coppia('specchio', 'specchio', pannello({ bordo: vetro, campo: () => m + 0.0006, F, t: 0.001, h: 0.02, r: 0.0003 }));
  coppia('specchio', 'plastica', tubo([[0.683, 1.047, 0.318], [0.6845, 1.035, 0.285], [0.681, 1.018, 0.228], [0.676, 0.998, 0.165], [0.674, 0.984, 0.122], [0.678, 0.972, 0.107]], t => 0.0085 + 0.004 * Math.abs(t - 0.45), { rad: 14 }));
  // piastra triangolare di attacco (T2065556/57)
  coppia('attacco_specchio', 'plastica', pannello({ bordo: contorno(P2('664,978,0! 684,979,0! 700,945,0 706,927,0! 696,922,0! 676,934,0 664,952,0'), 0.02), campo: (x, y) => 0.1115 - (0.978 - y) * 0.62, t: 0.007, h: 0.007, r: 0.0015 }), vite([0.689, 0.943, 0.0905], [0.2, 0.1, 1], 0.005, 'b'));
}

/* ---------------- portatarga (T2315501/03) ---------------- */
function portatarga({ pezzo, pezzoUV, coppia }) {
  // braccio: x, y alto, y basso, mezza larghezza
  const st = [[-0.612, 0.788, 0.774, 40], [-0.65, 0.806, 0.783, 40], [-0.69, 0.822, 0.786, 36], [-0.727, 0.823, 0.787, 31], [-0.763, 0.812, 0.782, 29], [-0.812, 0.803, 0.774, 29], [-0.872, 0.789, 0.764, 31], [-0.92, 0.777, 0.749, 36], [-0.963, 0.77, 0.744, 37], [-1.0, 0.757, 0.737, 32], [-1.026, 0.747, 0.734, 26]];
  const sez = st.map(([x, a, b, w]) => { const hw = w / 1000, c = (a + b) / 2, h = (a - b) / 2; return [[1, 0.1], [0.92, 0.7], [0.6, 1], [0, 1.02], [-0.6, 1], [-0.92, 0.7], [-1, 0.1], [-0.96, -0.6], [-0.7, -1], [0, -1], [0.7, -1], [0.96, -0.6]].map(([u, v]) => [x, c + v * h, u * hw]); });
  pezzo('portatarga', 'plastica', verso(loft(sez, { passi: 4, crease: 38 })));
  { const ala = [[0.02, -0.885, -1.0, 0.768, 0.743], [0.034, -0.9, -1.002, 0.766, 0.742], [0.052, -0.925, -0.998, 0.76, 0.7425], [0.075, -0.944, -0.992, 0.7555, 0.743], [0.1, -0.956, -0.984, 0.7525, 0.7435]].map(([z, a, b, su, giu]) => { const m = (a + b) / 2, l = (a - b) / 2, c = (su + giu) / 2, h = (su - giu) / 2; return [[1, 0], [0.8, 0.7], [0.3, 1], [-0.4, 0.95], [-0.9, 0.5], [-1, 0], [-0.85, -0.7], [-0.3, -1], [0.4, -0.95], [0.85, -0.6]].map(([u, v]) => [m + u * l, c + v * h, z]); }), g = verso(loft(ala, { passi: 3, crease: 40 })); pezzo('portatarga', 'plastica', g, specchia(g)); } // ali che portano gli indicatori
  for (const s of [1, -1]) pezzo('portatarga', 'acciaio', vite([-0.605, 0.7745, 0.028 * s], [-0.5, -0.86, 0], 0.0055, 'b'));
  // staffa targa e targa (tipo europeo 200 x 200)
  const n = [Math.cos(0.41), 0, 0]; const inc = 23.5 * PI / 180, F = { u: [0, 0, 1], v: [Math.sin(inc), Math.cos(inc), 0], w: [-Math.cos(inc), Math.sin(inc), 0] }; const o = [-1.036, 0.622, 0];
  pezzo('piastra_targa', 'plastica', estruso([[-0.045, 0.118, 1], [0.045, 0.118, 1], [0.095, 0.06, 1], [0.095, -0.05, 1], [0.07, -0.078, 1], [-0.07, -0.078, 1], [-0.095, -0.05, 1], [-0.095, 0.06, 1]], [cerchio(0.06, 0.03, 0.0035), cerchio(-0.06, 0.03, 0.0035)], -0.004, 0, { F, o, spl: false, sm: 0.0008 }), scatola([-1.0, 0.735, 0], 0.05, 0.03, 0.05, 0.004, [0, 0, 0.2]));
  const TL = 0.116, TH = 0.0865, oT = [o[0], o[1] - 0.004, 0]; pezzo('targa', 'targa', estruso([[-TL, TH - 0.006], [-TL + 0.006, TH], [TL - 0.006, TH], [TL, TH - 0.006], [TL, -TH + 0.006], [TL - 0.006, -TH], [-TL + 0.006, -TH], [-TL, -TH + 0.006]].map(p => [...p, 1]), [], 0.0005, 0.0022, { F, o: oT, spl: false, sm: 0.0003 })); for (const s of [1, -1]) pezzo('targa', 'viteNera', vite([oT[0] + F.v[0] * 0.066 + F.w[0] * 0.0024, oT[1] + F.v[1] * 0.066 + F.w[1] * 0.0024, 0.05 * s], F.w, 0.004, 'b'));
  { const g = new THREE.PlaneGeometry(2 * TL - 0.004, 2 * TH - 0.004); g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(...F.u), new THREE.Vector3(...F.v), new THREE.Vector3(...F.w)).setPosition(oT[0] + F.w[0] * 0.0024, oT[1] + F.w[1] * 0.0024, 0)); pezzoUV('targa', 'targaFronte', g); }
}

/* ---------------- grafiche: DAYTONA, 660, contorno 660 sulla carena bassa, stemma ---------------- */
function grafiche({ coppia, pezzo, campi }) {
  const LET = { D: [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], 'c']], a: [[[0.12, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1], [0, 0.5, 1], [1, 0.5, 1]]], y: [[[0, 1, 1], [0, 0.5, 1], [1, 0.5, 1]], [[1, 1, 1], [1, 0, 1], [0.05, 0, 1]]], T: [[[-0.1, 1, 1], [1.1, 1, 1]], [[0.5, 1, 1], [0.5, 0, 1]]], O: [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], 'c']], n: [[[0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 0, 1]]], 6: [[[1, 1, 1], [0, 1, 1], [0, 0, 1], [1, 0, 1], [1, 0.52, 1], [0, 0.52, 1]]], 0: [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], 'c']] };
  // testo a tratti: o = origine in basso a sinistra, b = verso della base, s = verso dell'altezza (inclinato), l = larghezza lettera, p = passo
  const testo = (t, o, b, s, l, p, larg, f, lato) => { const g = []; [...t].forEach((ch, i) => { for (const tr of LET[ch]) { const ch2 = tr[tr.length - 1] === 'c', P = (ch2 ? tr.slice(0, -1) : tr).map(([a, c]) => { const k = i * p + a * l; const x = o[0] + b[0] * k + s[0] * c, y = o[1] + b[1] * k + s[1] * c; return [lato * x, y, 1]; }); g.push(nastro(P, larg, f, { chiuso: ch2, passo: 0.006 })); } }); return g; };
  const f = campi.est; const n = Math.hypot(0.1706, 0.0297), b = [0.1706 / n, -0.0297 / n];
  // sul lato sinistro la scritta non va specchiata: si legge da sinistra a destra anche lì
  const D = 0.0262, o1 = [0.4697, 0.7562], u1 = [0.0040, 0.0100], o2 = [0.5652, 0.7276], u2 = [0.0040, 0.0084];
  pezzo('carena_est_dx', 'scritta', testo('DaYTOna'.replace('Y', 'y'), o1, b, u1, 0.0205, D, 0.0027, f, 1)); pezzo('carena_est_dx', 'cifra', testo('660', o2, b, u2, 0.0185, 0.0236, 0.0026, f, 1));
  { const F = G.LATO_SX, fs = (x, y) => f(-x, y); const sx = (t, ox, oy, b, u, l, p, w) => { const g = []; [...t].forEach((ch, i) => { for (const tr of LET[ch]) { const c = tr[tr.length - 1] === 'c', P = (c ? tr.slice(0, -1) : tr).map(([a, h]) => { const k = i * p + a * l; return [ox + b[0] * k + u[0] * h, oy + b[1] * k + u[1] * h, 1]; }); g.push(nastro(P, w, fs, { F, chiuso: c, passo: 0.006 })); } }); return g; };
    const bs = [b[0], -b[1]]; pezzo('carena_est_sx', 'scritta', sx('DaYTOna'.replace('Y', 'y'), -0.6455, 0.7262, bs, [0.0040, 0.0100], 0.0205, D, 0.0027)); pezzo('carena_est_sx', 'cifra', sx('660', -0.6335, 0.7135, bs, [0.0040, 0.0084], 0.0185, 0.0236, 0.0026)); }
  // contorno "660" a filo bianco, ricalcato dalla foto laterale ufficiale (fotogramma 0)
  const px = s => s.trim().split(/\s+/).map(t => { const v = t.endsWith('!'), [X, Y] = t.replace('!', '').split(',').map(Number); return [545 + X / 10.24, 470 + Y / 10.24, v]; });
  const TR = [['92,108! 68,140 68,158 95,178 370,220 410,214 440,194 466,152 460,135 436,124 255,95!'], ['305,88! 480,114 502,104 530,75! 482,68!'], ['150,123! 395,158! 378,177! 140,140!', 1], ['527,240! 472,232 453,212 460,190 528,107 552,90 588,85 918,133! 892,166 868,172 590,128! 571,146! 820,182 848,193 855,208 848,226 812,265!'], ['545,182! 782,217! 768,235! 530,198!', 1], ['842,267! 922,162 948,146 985,142 1050,150 1115,158.5 1170,165.5 1200,171 1218,183 1221,199 1212,214 1160,288 1132,308 1096,317 1055,312!'], ['978,188! 1147,210! 1098,277! 918,255!', 1]];
  const zI = campi.inf, zE = campi.est; const M = 13.30704 + 0.0008, conv = ([u, v, w], z) => { const k = (M - z) / 4071.343; return [(u - 549.823) * k - 0.00806, 0.8068954 - (v - 321.4457) * k, w]; };
  for (const [s, ch] of TR) { const P = px(s); // divide il tracciato fra carena inferiore e lama della carena esterna
    const Q3 = P.map(p => { let q = conv(p, 0.15); const est = distSegno(campi.lama, q[0], q[1]) > 0; for (let i = 0; i < 4; i++) q = conv(p, (est ? zE : zI)(q[0], q[1])); return q; }); const R = G.spline(Q3.map(q => q[2] ? [q[0], q[1], 1] : [q[0], q[1]]), 0.003, { chiusa: !!ch }); if (ch) R.push(R[0]); const pezzi = []; let cur = null, lato0 = null;
    for (const r of R) { const d = distSegno(campi.lama, r[0], r[1]), l = d > campi.striscia + 0.0008 ? 'e' : d < -0.0015 ? 'i' : null; if (l !== lato0) { if (cur && cur.p.length > 1) pezzi.push(cur); cur = l ? { l, p: [] } : null; lato0 = l; } if (cur) cur.p.push(r.vivo ? [r[0], r[1], 1] : [r[0], r[1]]); } if (cur && cur.p.length > 1) pezzi.push(cur);
    for (const { l, p } of pezzi) pezzo((l === 'e' ? 'carena_est' : 'carena_inf') + '_dx', 'contorno', nastro(p, 0.0024, l === 'e' ? zE : zI, { passo: 0.004, alza: 0.0011 })); }
  contornoSinistro({ pezzo, campi });
  // stemma sul serbatoio (triangolo con cornice)
  const S = Serb, tri = (k) => [[0.1315, 0.9478], [0.193, 0.9305], [0.1605, 0.9165]].map(([x, y]) => [0.1617 + (x - 0.1617) * k, 0.9316 + (y - 0.9316) * k, 1]); const zs = (x, y) => { let a = 0.02, b = S.sz(x); for (let i = 0; i < 26; i++) { const m = (a + b) / 2; S.arco(x, m) > y ? a = m : b = m; } return (a + b) / 2; };
  const st = pannello({ bordo: tri(1), fori: [tri(0.74)], campo: (x, y) => zs(x, y) + 0.0016, t: 0.0016, h: 0.006, r: 0.0004 }), st2 = pannello({ bordo: tri(0.7), campo: (x, y) => zs(x, y) + 0.0008, t: 0.001, h: 0.006, r: 0.0003 }); coppia('cop_serb', 'stemma', st); coppia('cop_serb', 'argento', st2);
  const T = [[[0.1475, 0.9385, 1], [0.1755, 0.9307, 1]], [[0.1612, 0.9346, 1], [0.1607, 0.9225, 1]]]; coppia('cop_serb', 'stemma', T.map(p => nastro(p, 0.0042, (x, y) => zs(x, y) + 0.0009, { passo: 0.004 })));
}
function contornoSinistro({ pezzo, campi }) {
  // ricalco del fotogramma 18 (lato sinistro): [origine u, v, scala, tracciato, chiuso, larghezza]; coordinate a = -x
  const F = G.LATO_SX, zI = (x, y) => campi.infSx(-x, y), zE = (x, y) => campi.est(-x, y), lama = campi.lama.map(p => [-p[0], p[1]]).reverse();
  const TR = [[429, 483, 24.96, '1008,84! 870,104 750,120 600,135 450,158 290,180 200,190 145,220 112,280 104,360 102,450 108,540 130,590 170,602 280,585 400,570 520,550 620,550 760,525 850,508 925,460 953,400 958,340 938,288 890,250 800,240! 960,190 1000,140!', 1, 2.6], [429, 483, 24.96, '236,325! 440,290 600,265 760,248 868,238!', 0, 4.6], [429, 483, 24.96, '214,472! 400,437 560,424 640,411 802,386!', 0, 4.6],
    [466, 476, 24.96, '1042,118! 930,135 760,158 590,185 410,210 265,235 200,258 150,300 120,360 105,420 90,500 86,560 96,610 122,645 170,658 250,652 390,628 540,605 730,578 870,550 940,518 985,460 1000,385 985,335 935,288 880,262! 1000,235 1036,180!', 1, 2.6], [466, 476, 24.96, '275,368! 440,335 600,305 760,284 905,266!', 0, 4.6], [466, 476, 24.96, '238,522! 420,485 600,462 760,436 842,416!', 0, 4.6],
    [502, 474, 22.024, '252,136! 200,166 170,215 150,290 133,370 127,430 150,480 205,508 300,495 440,465 600,440 728,421!', 0, 2.6], [502, 474, 22.024, '455,206! 370,215 314,235 292,280 278,350 274,390! 390,380 520,360 640,335 752,314!', 0, 2.6]];
  for (const [u0, v0, k, s, ch, larg] of TR) {
    const P = s.trim().split(/\s+/).map(t => { const v = t.endsWith('!'), [X, Y] = t.replace('!', '').split(',').map(Number), u = u0 + X / k, w = v0 + Y / k; let q = [0, 0], z = 0.15; for (let i = 0; i < 4; i++) { const m = (13.30704 + 0.0008 - z) / 4071.343; q = [0.00806 + (u - 549.823) * m, 0.8068954 - (w - 321.4457) * m]; z = (distSegno(lama, q[0], q[1]) > 0 ? zE : zI)(q[0], q[1]); } return v ? [...q, 1] : q; });
    const Rr = G.spline(P, 0.003, { chiusa: !!ch }); if (ch) Rr.push(Rr[0]); const pezzi = []; let cur = null, l0 = null; for (const r of Rr) { const d = distSegno(lama, r[0], r[1]), l = d > campi.striscia + 0.0008 ? 'e' : d < -0.0015 ? 'i' : null; if (l !== l0) { if (cur && cur.p.length > 1) pezzi.push(cur); cur = l ? { l, p: [] } : null; l0 = l; } if (cur) cur.p.push(r.vivo ? [r[0], r[1], 1] : [r[0], r[1]]); } if (cur && cur.p.length > 1) pezzi.push(cur);
    for (const { l, p } of pezzi) pezzo((l === 'e' ? 'carena_est' : 'carena_inf') + '_sx', 'contorno', nastro(p, larg / 1000, l === 'e' ? zE : zI, { F, passo: 0.004, alza: 0.0011 }));
  }
}
