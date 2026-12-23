// Assembla il modello completo: ogni pezzo è un gruppo con userData.partId uguale all'id in parts.js.
import * as THREE from 'three';
import { unisci, separa, suddividi } from './geo.js';
import { VERNICIATI } from './materiali.js';
import { carrozzeria } from './carrozzeria.js';
import { ruote } from './ruote.js';
import { freni } from './freni.js';
import { ciclistica } from './ciclistica.js';
import { motore } from './motore.js';
import { alimentazione } from './alimentazione.js';
import { elettrico } from './elettrico.js';

const LAVORI = [['Carrozzeria', carrozzeria], ['Ruote', ruote], ['Telaio e sospensioni', ciclistica], ['Freni', freni], ['Motore', motore], ['Alimentazione e scarico', alimentazione], ['Impianto elettrico', elettrico]];

// passo(nome, frazione) viene chiamata prima di ogni parte del lavoro: serve a mostrare l'avanzamento
export async function costruisci(mats, passo = async () => {}) {
  const root = new THREE.Group(); root.name = 'Daytona660'; const parts = new Map(), anim = [], raccolte = [];
  const gruppo = id => { let g = parts.get(id); if (!g) { g = new THREE.Group(); g.name = id; g.userData.partId = id; parts.set(id, g); root.add(g); } return g; };
  const raccogli = padre => { const m = new Map(); raccolte.push({ padre, m }); return (mat, ...geo) => { if (!mats[mat]) throw new Error('materiale sconosciuto: ' + mat); const l = m.get(mat) || []; l.push(...geo.flat(9).filter(Boolean)); m.set(mat, l); }; };
  const fissi = new Map();
  const ctx = { THREE, mats, root, parts, anim, gruppo, scarti: {},
    // aggiunge geometrie fisse a un pezzo, fuse per materiale
    pezzo(id, mat, ...geo) { if (!fissi.has(id)) fissi.set(id, raccogli(gruppo(id))); const r = fissi.get(id); if (!VERNICIATI[mat]) return r(mat, ...geo); for (const g of geo.flat(9)) if (g.userData.nf) { const [a, b] = separa(g); r(mat, a); r('plasticaOpaca', b); } else r(mat, g); }, // il retro delle carene non è verniciato
    // geometrie che conservano le coordinate di trama
    pezzoUV(id, mat, ...geo) { for (const g of geo.flat(9)) { const m = new THREE.Mesh(g, mats[mat]); gruppo(id).add(m); } },
    // sottogruppo mobile (per l'animazione): restituisce { g, add(mat, ...geo) }
    mobile(id, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); gruppo(id).add(g); return { g, add: raccogli(g) }; } };
  const n = LAVORI.length + 2; for (const [i, [nome, f]] of LAVORI.entries()) { await passo(nome, i / n); f(ctx); }
  await passo('Unione delle superfici', LAVORI.length / n);
  for (const { padre, m } of raccolte) for (const [mat, l] of m) if (l.length) padre.add(new THREE.Mesh(suddividi(unisci(l)), mats[mat]));
  const animate = w => { for (const f of anim) f(w); }; animate(30);
  return { root, parts, animate, scarti: ctx.scarti, campi: ctx.campi };
}
