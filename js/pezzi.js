// Stato dei pezzi: vista esplosa, smontaggio, isolamento, raggi X, evidenziazione e colori.
import * as THREE from 'three';
import { schermaLuce, trasparente, applicaLivrea, LIVREE, SCHERMO, MISTO } from './model.js';
import { PEZZI, GRUPPI, RAGGI_X } from './parts.js';
import { STRATO, guscio } from './scena.js';

const BLU = new THREE.Color(0x2f7bff);
const ALZATA = 1.02;                       // quanto sale la moto quando è esplosa, per restare sopra il pavimento
const morbido = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const verso = (v, meta, passo) => (meta > v ? Math.min(meta, v + passo) : Math.max(meta, v - passo));

export function creaPezzi({ moto, mats, suolo }) {
  const pezzi = new Map(), gruppi = new Map(), elenco = [];
  const S = { pezzi, gruppi, elenco, esploso: 0, meta: 0, veloce: false, scelto: null, sopra: null, isolato: null, isolatoDaSolo: false, solo: false, ambito: null, raggiX: false, livrea: LIVREE[0], valido: true, daRifare: false, camera: null };

  for (const d of GRUPPI) gruppi.set(d.id, { id: d.id, dato: d, pezzi: [], aperto: false, t: 0 });
  for (const d of PEZZI) {
    const g = moto.parts.get(d.id); if (!g) { console.warn('Pezzo senza forma:', d.id); continue; }
    const p = { id: d.id, n: elenco.length, dato: d, gruppo: gruppi.get(d.gruppo), forma: g, maglie: [], dir: new THREE.Vector3(...d.dir), sub: new THREE.Vector3(...d.sub), tolto: false, t: 0, velo: null, scatola: null };
    g.traverse(o => { if (o.isMesh) { o.userData.pezzo = p; o.userData.base = o.material; p.maglie.push(o); } });
    const via = p.dir.clone().add(p.sub); if (via.length() < 0.2) via.y += 0.6; p.via = via.normalize().multiplyScalar(0.75); // direzione in cui si sfila quando lo smonti
    p.scatola = new THREE.Box3().setFromObject(g); pezzi.set(d.id, p); p.gruppo.pezzi.push(p); elenco.push(p);
  }
  for (const id of moto.parts.keys()) if (!pezzi.has(id)) console.warn('Pezzo senza dati:', id);

  /* ---------- selezioni ---------- */
  S.di = id => (gruppi.has(id) ? gruppi.get(id).pezzi : pezzi.has(id) ? [pezzi.get(id)] : []);
  S.dato = id => (gruppi.get(id) || pezzi.get(id)).dato;

  /* ---------- materiali secondo lo stato ---------- */
  const copie = new Map(), GUSCI = { [STRATO.interno]: guscio(0.05, 0.4), [STRATO.esterno]: guscio(0.035, 0.32) };
  const tingi = (m, base, k) => { m.copy(base); m.color.lerp(BLU, k); if ('metalness' in m) m.metalness *= 1 - 0.6 * k; if (m.emissive && !m.emissiveMap) { m.emissive.lerp(BLU, 0.6); m.emissiveIntensity = Math.max(m.emissiveIntensity * (1 - k), 0.16 * k); } if (trasparente(m)) m.opacity = Math.max(m.opacity, 0.5 * k + 0.12); };
  const FORZA = { sopra: 0.34, scelto: 0.66 };
  const materiale = (base, stato) => { if (!stato) return base; const k = base.uuid + stato; let c = copie.get(k); if (!c) { c = { m: schermaLuce(base.clone()), base, stato }; tingi(c.m, base, FORZA[stato]); copie.set(k, c); } return c.m; };

  /* ---------- aspetto: chi si vede, con quale materiale, in quale strato ---------- */
  const tenuti = new Set(), scelti = new Set(), sorvolati = new Set();
  const strato = p => (S.isolato && !tenuti.has(p) ? STRATO.esterno : S.raggiX && RAGGI_X.has(p.id) && !scelti.has(p) ? STRATO.interno : S.raggiX && p.dato.sezione === 'carrozzeria' && !scelti.has(p) ? STRATO.esterno : STRATO.normale);
  // S.ambito: si vede solo quella categoria; S.solo: si vede solo il gruppo isolato. Del resto non rimane nemmeno la sagoma trasparente.
  const fuori = p => (S.ambito && p.dato.sezione !== S.ambito) || (S.solo && p.gruppo.id !== S.isolato);
  S.inVista = () => elenco.filter(p => !p.tolto && !fuori(p));
  S.aspetto = () => {
    tenuti.clear(); scelti.clear(); sorvolati.clear(); S.di(S.isolato).forEach(p => tenuti.add(p)); S.di(S.scelto).forEach(p => scelti.add(p)); S.di(S.sopra).forEach(p => sorvolati.add(p));
    const nascondi = S.valido && !S.cameraDentro, fermi = S.esploso < 1e-3, tinta = S.solo && S.scelto === S.isolato ? null : 'scelto'; let gusci = false; // il gruppo visto da solo tiene i suoi colori
    for (const p of elenco) {
      const altro = fuori(p), via = p.t >= 1 || altro; p.forma.visible = !via; if (altro) p.strato = STRATO.esterno; if (via) continue;
      if (p.velo) { for (const o of p.maglie) { o.material = p.velo; o.layers.set(STRATO.normale); o.visible = true; } continue; }
      const l = p.strato = strato(p); if (l) gusci = true;
      for (const o of p.maglie) { const u = o.userData; o.layers.set(l); o.material = l ? GUSCI[l] : materiale(u.base, scelti.has(p) && tinta ? tinta : sorvolati.has(p) ? 'sopra' : null); o.visible = l ? !(fermi && u.interna && !S.ambito) : !(nascondi && u.coperta); }
    }
    return gusci;
  };
  S.toccabili = () => { const l = []; for (const p of elenco) if (!p.tolto && p.t < 0.3 && !p.strato) l.push(...p.maglie.filter(o => o.visible)); return l; };
  S.faOmbra = o => { const p = o.userData.pezzo; return !!p && !p.tolto && p.t < 1 && !p.strato && !trasparente(o.userData.base); };
  // un pezzo è nascosto se in media gli arriva meno del 6,5% della luce; finché il calcolo non è aggiornato vale quello della moto intera
  const alBuio = p => { let s = 0, n = 0; for (const o of p.maglie) { const a = o.geometry.attributes.ao, v = a.array; for (let i = 1; i < v.length; i += 2) s += v[i]; n += a.count; } return s < n * 255 * 0.065; };
  S.nascosto = id => { const l = S.di(id).filter(p => !p.tolto); return l.length > 0 && l.every(p => (S.valido && !S.isolato ? alBuio(p) : p.interno)); };
  S.segnaInterne = () => { for (const p of elenco) { p.interno = alBuio(p); for (const o of p.maglie) o.userData.interna = o.userData.coperta; } };

  /* ---------- posizioni ---------- */
  const f1 = e => morbido(e / 0.5), f2 = e => morbido((e - 0.5) / 0.5);
  const sposta = (p, e, v, aperto = p.gruppo.t) => v.copy(p.dir).multiplyScalar(f1(e)).addScaledVector(p.sub, Math.max(f2(e), morbido(aperto)));
  const tmp = new THREE.Vector3();
  S.posiziona = () => { const e = S.esploso; moto.root.position.y = ALZATA * f1(e); suolo.material.uniforms.forza.value = 1 - 0.55 * f1(e); for (const p of elenco) { sposta(p, e, p.forma.position); if (p.t > 0) p.forma.position.addScaledVector(p.via, morbido(p.t)); } };
  // scatole dei pezzi indicati, come saranno a fine movimento
  S.scatole = (lista, e = S.meta) => lista.filter(p => !p.tolto).map(p => { sposta(p, e, tmp, p.gruppo.aperto ? 1 : 0); tmp.y += ALZATA * f1(e); return p.scatola.clone().translate(tmp); });

  /* ---------- superfici appena scoperte ---------- */
  // Dove non arrivava luce si alza subito il valore: così un pezzo scoperto non resta nero in attesa del nuovo calcolo.
  const MINIMO = 72, b1 = new THREE.Box3(), v1 = new THREE.Vector3();
  function rischiara(lista, zona = null) {
    for (const p of lista) if (!p.tolto) for (const o of p.maglie) {
      const g = o.geometry, a = g.attributes.ao, w = a.array, q = g.attributes.position; let toccata = false;
      if (zona) { o.updateWorldMatrix(true, false); if (!g.boundingBox) g.computeBoundingBox(); if (!b1.copy(g.boundingBox).applyMatrix4(o.matrixWorld).intersectsBox(zona)) continue; }
      for (let i = 0, j = 0; i < a.count; i++, j += 2) { if (w[j + 1] >= MINIMO || (zona && !zona.containsPoint(v1.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld)))) continue; w[j + 1] = MINIMO; if (w[j] < MINIMO) w[j] = MINIMO; toccata = true; }
      if (toccata) a.needsUpdate = true;
    }
  }

  /* ---------- comandi ---------- */
  S.cambiato = () => { S.valido = false; S.daRifare = true; };
  S.esplodi = (e, veloce = false) => { S.meta = e; S.veloce = veloce; };
  S.togli = (id, si) => {
    const l = S.di(id).filter(p => p.tolto !== si); if (!l.length) return; for (const p of l) p.tolto = si; S.cambiato();
    if (si) { const zona = new THREE.Box3(); for (const p of l) zona.union(b1.setFromObject(p.forma)); rischiara(elenco, zona.expandByScalar(0.012)); }
  };
  S.apri = (id, si) => { const g = gruppi.get(id); if (si && !g.aperto) rischiara(g.pezzi); g.aperto = si; };
  S.isola = (id, daSolo = false, solo = false) => { S.isolato = id; S.isolatoDaSolo = !!id && daSolo; S.solo = !!id && solo; if (id) { if (!daSolo) for (const p of S.di(id)) p.tolto = false; rischiara(S.di(id)); } S.cambiato(); };
  S.limita = sezione => { S.ambito = sezione; S.isola(null); if (!sezione) return; const l = elenco.filter(p => p.dato.sezione === sezione); if (l.every(p => p.tolto)) for (const p of l) p.tolto = false; rischiara(l); };
  S.metteRaggiX = si => { if (S.raggiX === si) return; S.raggiX = si; if (si) rischiara(elenco.filter(p => !strato(p))); S.cambiato(); };
  S.colora = L => { S.livrea = L; for (const m of Object.values(mats)) applicaLivrea(m, L); for (const { m, base, stato } of copie.values()) tingi(m, base, FORZA[stato]); };
  S.rimonta = () => { for (const p of elenco) p.tolto = false; for (const g of gruppi.values()) g.aperto = false; S.isolato = S.ambito = null; S.isolatoDaSolo = S.solo = false; S.esplodi(0); S.cambiato(); };

  /* ---------- avanzamento nel tempo: true se qualcosa si è mosso ---------- */
  S.avanza = dt => {
    let mosso = false;
    if (S.esploso !== S.meta) { mosso = true; S.esploso = S.veloce ? (Math.abs(S.meta - S.esploso) < 0.002 ? S.meta : S.esploso + (S.meta - S.esploso) * Math.min(1, dt * 14)) : verso(S.esploso, S.meta, dt * 0.62); S.cambiato(); }
    for (const g of gruppi.values()) { const m = g.aperto ? 1 : 0; if (g.t !== m) { g.t = verso(g.t, m, dt * 1.7); mosso = true; S.cambiato(); } }
    for (const p of elenco) { const m = p.tolto ? 1 : 0; if (p.t === m) continue; mosso = true; p.t = verso(p.t, m, dt * 2.1); if (p.t > 0.5 && p.t < 1) { if (!p.velo) p.velo = guscio(0.25, 0.7); p.velo.uniforms.forza.value = 1 - (p.t - 0.5) * 2; } else if (p.velo) { p.velo.dispose(); p.velo = null; } if (p.t === m) S.cambiato(); }
    if (mosso) S.posiziona(); return mosso;
  };
  // quanto conta la luce schermata mentre i pezzi si muovono, e passaggio dolce al calcolo nuovo
  let base = 0; S.calcolata = () => { base = S.esploso; };
  S.avanzaLuce = (dt, mosso) => { const prima = [SCHERMO.value, MISTO.value]; const fuori = Math.min(1, Math.abs(S.esploso - base) * 3.5); SCHERMO.value = verso(SCHERMO.value, 1 - 0.75 * fuori, dt * (mosso ? 4 : 2.6)); MISTO.value = verso(MISTO.value, 1, dt * 2.8); return SCHERMO.value !== prima[0] || MISTO.value !== prima[1]; };
  return S;
}
