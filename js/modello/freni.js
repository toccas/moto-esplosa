// Impianto frenante (tavole 18767-18771).
import * as G from './geo.js';
import { Q, mm } from './misure.js';
import { Man, leva } from './ciclistica.js';
const { pannello, fuso, tornito, anello, cil, vite, viti, estruso, cerchio, tubo, scatola, contorno, spline, specchia, unisci, sfera } = G;
const PI = Math.PI, rad = d => d * PI / 180, pol = (r, a, c = [0, 0]) => [c[0] + r * Math.cos(rad(a)), c[1] + r * Math.sin(rad(a))];

export function freni(ctx) { anteriori(ctx); pompaAnteriore(ctx); posteriore(ctx); abs(ctx); }

// pompa radiale anteriore (T2025940) con serbatoio integrato e coperchio (T2025803), leva (T2021428)
function pompaAnteriore(ctx) {
  const { pezzo } = ctx, { m, d, av, su: u0 } = Man, su = (z, a, b) => { const o = m(z); return [0, 1, 2].map(i => o[i] + av[i] * a + u0[i] * b); };
  leva({ pezzo, m, d, av, u0, id: 'leva_freno', idS: 'pompa_freno_ant', lato: 1, su });
  pezzo('pompa_freno_ant', 'plastica', cil(su(0.129, 0.026, 0.001), su(0.079, 0.033, 0.002), 0.0105, 0.0098, 24), G.trave([su(0.129, 0.022, 0.006), su(0.108, 0.022, 0.012)], 0.03, 0.02, 0.004, { su: u0, passi: 2 }));
  // vaschetta: 63 x 52 mm in pianta, alta 42 mm (rilevata nei fotogrammi 0, 4 e 9)
  const an = 1.1563, c = [0.482, 0.992, 0.117], r = [0, an, 0]; pezzo('pompa_freno_ant', 'plastica', scatola([c[0], c[1] - 0.003, c[2]], 0.052, 0.034, 0.036, 0.005, r), scatola([c[0], c[1] + 0.0165, c[2]], 0.058, 0.008, 0.041, 0.0022, r)); const q = (x, z) => [c[0] + x * Math.cos(an) + z * Math.sin(an), c[1] + 0.0205, c[2] - x * Math.sin(an) + z * Math.cos(an)];
  pezzo('pompa_freno_ant', 'zincato', vite(q(0.0235, 0), [0, 1, 0], 0.0036, 'b'), vite(q(-0.0235, 0), [0, 1, 0], 0.0036, 'b')); for (let i = 0; i < 7; i++) pezzo('pompa_freno_ant', 'gommaScritta', scatola(q(-0.0135 + i * 0.0045, -0.011), 0.0032, 0.0008, 0.0055, 0.0002, r, 1)); for (const z of [-0.003, 0.001, 0.005, 0.009, 0.013]) pezzo('pompa_freno_ant', 'gommaScritta', scatola(q(0, z), 0.036, 0.0005, 0.0012, 0.0001, r, 1));
}

function anteriori(ctx) {
  const { pezzo } = ctx, c = Q.A; const coppia = (id, mat, ...g) => g.flat(9).forEach(q => { pezzo(id + '_dx', mat, q); pezzo(id + '_sx', mat, specchia(q)); });
  // disco 310 mm: pista con sei orecchie per i nottolini, tre file di fori, asole di alleggerimento
  const z0 = 0.0595, z1 = 0.064, aN = i => 43.5 + 60 * i; const dentro = []; for (let i = 0; i < 6; i++) { const a = aN(i); for (const [d, r] of [[-30, 0.1212], [-22, 0.1212], [-15, 0.1212], [-10.5, 0.119], [-8, 0.111], [-6, 0.0985], [0, 0.0952], [6, 0.0985], [8, 0.111], [10.5, 0.119], [15, 0.1212], [22, 0.1212]]) dentro.push(pol(r, a + d)); }
  const fori = [spline(dentro, 0.004, { chiusa: true }), ...Array.from({ length: 6 }, (_, i) => cerchio(...pol(0.1045, aN(i)), 0.0072, 16))]; for (let i = 0; i < 24; i++) for (const [r, d] of [[0.1285, 0], [0.138, 4.2], [0.1478, 8.4]]) if (!(r < 0.13 && i % 4 === 9)) fori.push(cerchio(...pol(r, i * 15 + d + 3), 0.0024, 10));
  coppia('disco_ant', 'disco', estruso(cerchio(0, 0, 0.155, 160), fori, z0, z1, { o: [c[0], c[1], 0], sm: 0.0005, spl: false }));
  // flangia a traliccio
  const est = []; for (let i = 0; i < 6; i++) { const a = aN(i); for (const [d, r] of [[-30, 0.0855], [-17, 0.0925], [-8, 0.1115], [-4, 0.1138], [4, 0.1138], [8, 0.1115], [17, 0.0925]]) est.push(pol(r, a + d)); }
  const fl = [cerchio(0, 0, 0.031, 40), ...Array.from({ length: 6 }, (_, i) => cerchio(...pol(0.1045, aN(i)), 0.0072, 16)), ...Array.from({ length: 5 }, (_, i) => cerchio(...pol(0.049, 12.7 + 72 * i), 0.0043, 12))]; const V = (...p) => p.map(q => [...q, 1]);
  for (let i = 0; i < 6; i++) { const a = aN(i); fl.push(V(pol(0.092, a - 3.5), pol(0.092, a + 3.5), pol(0.067, a + 14), pol(0.064, a + 2), pol(0.064, a - 2), pol(0.067, a - 14))); fl.push(V(pol(0.0795, a + 30 - 11), pol(0.0785, a + 30), pol(0.0795, a + 30 + 11), pol(0.0605, a + 30))); }
  coppia('disco_ant', 'flangia', estruso(spline(est, 0.004, { chiusa: true }), fl, 0.058, 0.0635, { o: [c[0], c[1], 0], sm: 0.0008, spl: false }));
  for (let i = 0; i < 6; i++) { const p = pol(0.1045, aN(i), c); coppia('disco_ant', 'zincato', G.verso(tornito([[0.0038, 0.0565], [0.0092, 0.0565], [0.0092, 0.0578], [0.007, 0.0582], [0.007, 0.0645], [0.0095, 0.065], [0.0095, 0.0665], [0.0038, 0.0665]], [p[0], p[1], 0], [0, 0, 1], { seg: 20, chiudi: true }))); }
  for (let i = 0; i < 5; i++) coppia('disco_ant', 'zincato', vite([...pol(0.049, 12.7 + 72 * i, c), 0.0635], [0, 0, 1], 0.0068, 'b'));
  // ruota fonica ABS
  { const f = [cerchio(0, 0, 0.0315, 40)]; for (let i = 0; i < 48; i++) { const a = i * 7.5; f.push(G.cerchio(...pol(0.0405, a), 0.0014, 6)); } pezzo('ruota_fonica_ant', 'zincato', estruso(cerchio(0, 0, 0.0435, 72), f, -0.0665, -0.0645, { o: [c[0], c[1], 0], sm: 0.0002, spl: false })); }
  // pinza radiale a 4 pistoncini dietro lo stelo: riferimento locale r (dal centro ruota), t (tangenziale), z
  const aP = 163, L = (r, t, z) => { const a = rad(aP); return [c[0] + r * Math.cos(a) - t * Math.sin(a), c[1] + r * Math.sin(a) + t * Math.cos(a), z]; }; const F = { u: [Math.cos(rad(aP)), Math.sin(rad(aP)), 0], v: [-Math.sin(rad(aP)), Math.cos(rad(aP)), 0], w: [0, 0, 1] }; const o = [c[0], c[1], 0];
  const prof = [[0.119, -0.052], [0.128, -0.062], [0.150, -0.066], [0.163, -0.06], [0.168, -0.045], [0.166, -0.022], [0.1655, 0], [0.166, 0.022], [0.168, 0.045], [0.163, 0.06], [0.150, 0.066], [0.128, 0.062], [0.119, 0.052], [0.1175, 0.03], [0.121, 0.008], [0.121, -0.008], [0.1175, -0.03]];
  coppia('pinza_ant', 'pinza', fuso({ bordo: prof, w0: 0.0675, w1: 0.0965, r: 0.0055, F, o, h: 0.006 }), fuso({ bordo: prof, w0: 0.031, w1: 0.056, r: 0.005, F, o, h: 0.007 }), fuso({ bordo: [[0.157, -0.056], [0.168, -0.044], [0.168, 0.044], [0.157, 0.056]], w0: 0.05, w1: 0.074, r: 0.002, F, o, h: 0.008 }));
  for (const t of [-0.031, 0.031]) { coppia('pinza_ant', 'pinza', G.verso(tornito([[0, 0.0955], [0.0175, 0.0955], [0.0175, 0.0985], [0.0155, 0.1005], [0, 0.1005]], [...L(0.142, t, 0).slice(0, 2), 0], [0, 0, 1], { seg: 32, chiudi: true }))); for (const s of [1, -1]) coppia('pinza_ant', 'acciaio', cil(L(0.139, t, s > 0 ? 0.0705 : 0.05), L(0.139, t, s > 0 ? 0.0685 : 0.055), 0.0165, 0.0165, 28)); }
  const Tl = (r, t) => L(r, t, 0.1006).map((v, i) => i === 2 ? 0.0975 : v); // targhetta triangolare
  coppia('pinza_ant', 'argento', estruso([[0.150, 0.0085, 1], [0.150, -0.0085, 1], [0.1355, 0, 1]].map(([r, t]) => [r, t, 1]), [[[0.1478, 0.0052, 1], [0.1478, -0.0052, 1], [0.139, 0, 1]]], 0.0968, 0.0982, { F, o, spl: false, sm: 0.0002 }));
  // viti di unione, perno pastiglie, spurgo, viti radiali
  for (const t of [-0.057, 0.057]) coppia('pinza_ant', 'viteNera', vite(L(0.146, t, 0.0962), [0, 0, 1], 0.0062, 'c')); coppia('pinza_ant', 'zincato', cil(L(0.127, 0, 0.034), L(0.127, 0, 0.094), 0.0028, 0.0028, 12), vite(L(0.127, 0, 0.094), [0, 0, 1], 0.0045, 'c'));
  { const p = L(0.158, 0.062, 0.082), d = [F.v[0] * 0.8 + F.u[0] * 0.5, F.v[1] * 0.8 + F.u[1] * 0.5, 0]; coppia('pinza_ant', 'zincato', cil(p, [p[0] + d[0] * 0.018, p[1] + d[1] * 0.018, p[2]], 0.0042, 0.003, 10)); coppia('pinza_ant', 'gomma', cil([p[0] + d[0] * 0.013, p[1] + d[1] * 0.013, p[2]], [p[0] + d[0] * 0.022, p[1] + d[1] * 0.022, p[2]], 0.0052, 0.004, 12)); }
  for (const t of [-0.0505, 0.0505]) coppia('pinza_ant', 'zincato', cil(L(0.112, t, 0.0815), L(0.17, t, 0.0815), 0.0048, 0.0048, 14), vite(L(0.1685, t, 0.0815), F.u, 0.0072, 'c')), coppia('pinza_ant', 'pinza', cil(L(0.1125, t, 0.0815), L(0.135, t, 0.0815), 0.0115, 0.0115, 24));
  // pastiglie
  for (const s of [1, -1]) { const P = [[0.1215, -0.043], [0.1245, -0.048], [0.152, -0.048], [0.1545, -0.044], [0.1545, 0.044], [0.152, 0.048], [0.1245, 0.048], [0.1215, 0.043], [0.1235, 0.01], [0.1235, -0.01]].map(p => [...p]); const a = s > 0 ? [0.0645, 0.0675] : [0.056, 0.059]; coppia('pastiglie_ant', 'pastiglia', fuso({ bordo: P.map(([r, t]) => [r + 0.001, t * 0.93]), w0: a[0], w1: a[1], r: 0.0006, F, o, h: 0.012 })); const b = s > 0 ? [0.0675, 0.0705] : [0.053, 0.056]; coppia('pastiglie_ant', 'acciaioScuro', fuso({ bordo: P.map(([r, t]) => [r === 0.1235 ? 0.1235 : r, t]), fori: [cerchio(0.1272, 0, 0.0032, 10)], w0: b[0], w1: b[1], r: 0.0005, F, o, h: 0.012 })); }
}

function posteriore(ctx) {
  const { pezzo } = ctx, c = Q.P, z0 = 0.0765, z1 = 0.0815, o = [c[0], c[1], 0];
  const fori = [spline(Array.from({ length: 5 }, (_, i) => { const a = 20 + 72 * i; return [[-36, 0.0665], [-22, 0.0665], [-12, 0.063], [-7, 0.0525], [0, 0.0498], [7, 0.0525], [12, 0.063], [22, 0.0665]].map(([d, r]) => pol(r, a + d)); }).flat(), 0.004, { chiusa: true })];
  const orecchie = Array.from({ length: 5 }, (_, i) => cerchio(...pol(0.0575, 20 + 72 * i), 0.0043, 12)); for (let i = 0; i < 20; i++) for (const [r, d] of [[0.0775, 0], [0.0885, 6], [0.1, 12]]) fori.push(cerchio(...pol(r, i * 18 + d), 0.0026, 10));
  pezzo('disco_post', 'disco', estruso(cerchio(0, 0, 0.11, 120), [...fori, ...orecchie], z0, z1, { o, sm: 0.0005, spl: false })); for (let i = 0; i < 5; i++) pezzo('disco_post', 'zincato', vite([...pol(0.0575, 20 + 72 * i, c), z1], [0, 0, 1], 0.0068, 'b'));
  { const f = [cerchio(0, 0, 0.0345, 40)]; for (let i = 0; i < 48; i++) f.push(cerchio(...pol(0.0465, i * 7.5), 0.0016, 6)); pezzo('ruota_fonica_post', 'zincato', estruso(cerchio(0, 0, 0.0498, 72), f, 0.0845, 0.0865, { o, sm: 0.0002, spl: false })); }
  // pinza flottante a un pistoncino sopra il perno, su staffa
  const aP = 86, F = { u: [Math.cos(rad(aP)), Math.sin(rad(aP)), 0], v: [-Math.sin(rad(aP)), Math.cos(rad(aP)), 0], w: [0, 0, 1] }; const L = (r, t, z) => [c[0] + F.u[0] * r + F.v[0] * t, c[1] + F.u[1] * r + F.v[1] * t, z];
  const st = P => P.map(([r, t, ...q]) => [0.1 + (r - 0.1) * 0.94, t * 0.85, ...q]);
  pezzo('pinza_post', 'pinza', fuso({ bordo: st([[0.071, -0.024], [0.078, -0.033], [0.104, -0.035], [0.121, -0.03], [0.126, -0.014], [0.127, 0.01], [0.122, 0.03], [0.104, 0.036], [0.078, 0.034], [0.071, 0.024]]), w0: 0.0865, w1: 0.108, r: 0.005, F, o, h: 0.006 }), fuso({ bordo: st([[0.076, -0.03], [0.104, -0.034], [0.119, -0.029], [0.124, 0], [0.119, 0.029], [0.104, 0.034], [0.076, 0.03]]), w0: 0.056, w1: 0.0715, r: 0.004, F, o, h: 0.008 }), fuso({ bordo: st([[0.114, -0.026], [0.124, -0.02], [0.125, 0.02], [0.114, 0.026]]), w0: 0.066, w1: 0.092, r: 0.002, F, o, h: 0.008 }), G.verso(tornito([[0, 0.106], [0.0205, 0.106], [0.0205, 0.119], [0.018, 0.1225], [0, 0.1235]], [...L(0.092, 0, 0).slice(0, 2), 0], [0, 0, 1], { seg: 40, chiudi: true })));
  pezzo('pinza_post', 'argento', estruso([[0.1005, 0.0085, 1], [0.1005, -0.0085, 1], [0.0865, 0, 1]], [[[0.0983, 0.0052, 1], [0.0983, -0.0052, 1], [0.0898, 0, 1]]], 0.1228, 0.1242, { F, o, spl: false, sm: 0.0002 }));
  for (const t of [-0.034, 0.034]) pezzo('pinza_post', 'zincato', vite(L(0.111, t * 0.85, 0.108), [0, 0, 1], 0.0058, 'f')); { const p = L(0.127, 0.004, 0.1); pezzo('pinza_post', 'zincato', cil(p, [p[0] + 0.002, p[1] + 0.02, p[2]], 0.004, 0.003, 10)); pezzo('pinza_post', 'gomma', cil([p[0] + 0.0013, p[1] + 0.013, p[2]], [p[0] + 0.0022, p[1] + 0.024, p[2]], 0.005, 0.004, 12)); }
  pezzo('staffa_pinza_post', 'pinza', fuso({ bordo: [[-0.021, -0.02], [0.012, -0.026], [0.05, -0.03], [0.09, -0.047], [0.118, -0.046], [0.118, -0.036], [0.092, -0.034], [0.066, -0.014], [0.066, 0.014], [0.092, 0.034], [0.116, 0.036], [0.116, 0.047], [0.088, 0.047], [0.05, 0.03], [0.012, 0.026], [-0.021, 0.02]], fori: [cerchio(0, 0, 0.0103, 24)], w0: 0.1005, w1: 0.1095, r: 0.002, F, o, h: 0.007 }));
  for (const s of [1, -1]) { const P = [[0.077, -0.026], [0.107, -0.026], [0.107, 0.026], [0.077, 0.026]]; const a = s > 0 ? [0.0815, 0.0845] : [0.0735, 0.0765], b = s > 0 ? [0.0845, 0.087] : [0.071, 0.0735]; pezzo('pastiglie_post', 'pastiglia', fuso({ bordo: P.map(q => [...q, 1]), w0: a[0], w1: a[1], r: 0.0006, F, o, h: 0.012 })); pezzo('pastiglie_post', 'acciaioScuro', fuso({ bordo: [[0.074, -0.028, 1], [0.118, -0.028, 1], [0.118, 0.028, 1], [0.074, 0.028, 1]], w0: b[0], w1: b[1], r: 0.0005, F, o, h: 0.012 })); }
  // serbatoio posteriore traslucido con tappo nero (T2024070) e pompa (T2022693): posizioni rilevate dalla foto laterale
  const s = [-0.2906, 0.5273, 0.1475]; pezzo('serbatoio_freno_post', 'traslucido', G.verso(tornito([[0, 0], [0.012, 0], [0.0165, 0.004], [0.0175, 0.012], [0.0175, 0.0345], [0, 0.0345]], s, [0, 1, 0], { seg: 32, chiudi: true }))); pezzo('serbatoio_freno_post', 'olioFreni', cil([s[0], s[1] + 0.003, s[2]], [s[0], s[1] + 0.024, s[2]], 0.0155, 0.0163, 28));
  pezzo('serbatoio_freno_post', 'plastica', G.verso(tornito([[0, 0.0345], [0.0198, 0.0345], [0.0198, 0.0495], [0.018, 0.0514], [0, 0.0514]], s, [0, 1, 0], { seg: 36, chiudi: true })), ...Array.from({ length: 18 }, (_, i) => { const a = i / 18 * PI * 2; return scatola([s[0] + 0.0198 * Math.cos(a), s[1] + 0.0422, s[2] + 0.0198 * Math.sin(a)], 0.0016, 0.012, 0.0022, 0.0004, [0, -a, 0], 1); }), scatola([s[0] + 0.004, s[1] + 0.016, s[2] - 0.02], 0.02, 0.014, 0.008, 0.002));
  const pm = [-0.281, 0.41, 0.1525], pu = [-0.2685, 0.491, 0.1525], M = [(pm[0] + pu[0]) / 2, (pm[1] + pu[1]) / 2, 0.1525], an = Math.atan2(pu[1] - pm[1], pu[0] - pm[0]) - PI / 2;
  pezzo('pompa_freno_post', 'plastica', cil([pm[0], pm[1] + 0.006, pm[2]], pu, 0.0112, 0.0112, 24), scatola([M[0] + 0.012, M[1] + 0.006, M[2] - 0.002], 0.028, 0.046, 0.013, 0.004, [0, 0, an]), cil([pu[0], pu[1] - 0.012, pu[2]], [pu[0] - 0.02, pu[1] - 0.006, pu[2]], 0.0055, 0.005, 14), cil(pm, [pm[0] + 0.0012, pm[1] + 0.009, pm[2]], 0.0098, 0.0118, 20));
  pezzo('pompa_freno_post', 'zincato', cil([pm[0], pm[1] + 0.002, pm[2]], [-0.2905, 0.352, 0.166], 0.0033, 0.0033, 12), cil([-0.2868, 0.374, 0.1615], [-0.289, 0.361, 0.1645], 0.0062, 0.0062, 6), scatola([-0.292, 0.3415, 0.1685], 0.012, 0.022, 0.0125, 0.002, [0, 0, -0.16]), cil([-0.293, 0.335, 0.158], [-0.293, 0.335, 0.19], 0.0036, 0.0036, 12));
  pezzo('serbatoio_freno_post', 'gomma', tubo([[s[0], s[1] + 0.002, s[2]], [s[0], s[1] - 0.012, s[2] + 0.002], [-0.2895, 0.4935, 0.1515], [-0.2855, 0.486, 0.1525]], 0.0045, { rad: 10 }));
}

function abs(ctx) {
  const { pezzo } = ctx; // modulatore (T2024097) sotto il serbatoio, a destra della batteria
  const p = [-0.165, 0.655, 0.02]; pezzo('modulatore_abs', 'alluminio', scatola(p, 0.075, 0.058, 0.045, 0.003)); pezzo('modulatore_abs', 'plastica', scatola([p[0], p[1], p[2] - 0.044], 0.082, 0.07, 0.043, 0.005)); pezzo('modulatore_abs', 'acciaioScuro', cil([p[0] - 0.004, p[1], p[2] + 0.022], [p[0] - 0.004, p[1], p[2] + 0.062], 0.0205, 0.0205, 32)); for (let i = 0; i < 4; i++) pezzo('modulatore_abs', 'zincato', vite([p[0] - 0.026 + i * 0.0175, p[1] + 0.029, p[2] + (i % 2 ? 0.01 : -0.008)], [0, 1, 0], 0.0062, 'f'));
  pezzo('staffa_abs', 'telaio', scatola([p[0], p[1] - 0.035, p[2] - 0.01], 0.09, 0.003, 0.1, 0.001), scatola([p[0] - 0.045, p[1] - 0.01, p[2] - 0.01], 0.003, 0.05, 0.1, 0.001));
}
