// Misure: confronto fra le quote ufficiali e quelle rilevate sulla geometria del modello, e linee di quota nella scena.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { UFF, Q } from './model.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Tutto ciò che segue si misura sui triangoli del modello, non sulle costanti con cui è stato costruito.
export function misura(moto) {
  moto.root.updateMatrixWorld(true);
  const scatola = (...id) => { const b = new THREE.Box3(); for (const i of id) b.expandByObject(moto.parts.get(i), true); return b; };
  const punti = (id, mat, f) => { const p = V(); moto.parts.get(id).traverse(o => { if (!o.isMesh || (mat && o.userData.base.name !== mat)) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) f(p.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)); }); };
  const m = {}, ant = scatola('perno_ruota_ant').getCenter(V()), post = scatola('perno_ruota_post').getCenter(V());
  m.assi = { ant, post }; m.interasse = (ant.x - post.x) * 1000;
  const tutti = [...moto.parts.keys()].filter(i => !/specchio/.test(i)), T = new THREE.Box3(); for (const i of tutti) T.union(scatola(i)); m.altezza = T.max.y * 1000; m.lunghezza = (T.max.x - T.min.x) * 1000; m.estremi = T;
  { const w = scatola('parabrezza'); let c = V(0, -1, 0); punti('parabrezza', null, p => { if (p.y > c.y) c = p.clone(); }); m.cima = c; m.vetro = w; }
  { // altezza sella: il punto più basso del piano di seduta, lungo la mezzeria
    const r = new THREE.Raycaster(), s = moto.parts.get('sella_pilota'), b = scatola('sella_pilota'); let y = 9, x = 0; for (let i = 0; i <= 60; i++) { const xx = b.min.x + (b.max.x - b.min.x) * (0.12 + 0.62 * i / 60); r.set(V(xx, 2, 0), V(0, -1, 0)); const h = r.intersectObject(s, true)[0]; if (h && h.point.y < y) { y = h.point.y; x = xx; } } m.sella = y * 1000; m.puntoSella = V(x, y, 0); }
  { const b = scatola('contrappeso_dx', 'contrappeso_sx', 'leva_freno', 'leva_frizione'); m.manubrio = (b.max.z - b.min.z) * 1000; m.estremiManubrio = b; } // ingombro massimo con le leve, senza specchi
  { // asse di sterzo: retta fra i centri dei due cuscinetti del cannotto
    const b = scatola('cuscinetti_sterzo'), mezzo = (b.min.y + b.max.y) / 2, S = [[V(), 0], [V(), 0]], t = new THREE.Triangle(), q = V(); moto.parts.get('cuscinetti_sterzo').traverse(o => { if (!o.isMesh) return; const g = o.geometry, i = g.index.array, p = g.attributes.position; for (let j = 0; j < i.length; j += 3) { t.setFromAttributeAndIndices(p, i[j], i[j + 1], i[j + 2]); for (const v of [t.a, t.b, t.c]) v.applyMatrix4(o.matrixWorld); t.getMidpoint(q); const s = S[q.y > mezzo ? 1 : 0], w = t.getArea(); s[0].addScaledVector(q, w); s[1] += w; } });
    const [a, c] = S.map(([v, w]) => v.divideScalar(w)), k = (a.x - c.x) / (c.y - a.y); m.inclinazione = Math.atan(k) * 180 / Math.PI; m.piedeSterzo = a.x + a.y * k; m.avancorsa = (m.piedeSterzo - ant.x) * 1000; m.sterzo = [a, c]; }
  const alto = id => { const b = scatola(id); return (b.max.y - b.min.y) * 1000; }; m.discoAnt = alto('disco_ant_dx'); m.discoPost = alto('disco_post'); m.gommaAnt = alto('pneumatico_ant'); m.gommaPost = alto('pneumatico_post');
  { const b = new THREE.Box3(); punti('stelo_dx', 'stelo', p => b.expandByPoint(p)); m.stelo = (b.max.z - b.min.z) * 1000; }
  { // alesaggio: distanza fra l'asse del cilindro centrale e la parete della canna; corsa: escursione del pistone in un giro
    const n = [Math.cos(Q.cil), -Math.sin(Q.cil)]; const b = scatola('canne'), z0 = (b.min.z + b.max.z) / 2, q = [9, -9]; punti('canne', null, p => { if (Math.abs(p.z - z0) < 0.041) { q[0] = Math.min(q[0], p.z); q[1] = Math.max(q[1], p.z); } }); const zc = (q[0] + q[1]) / 2, d = []; punti('canne', null, p => { if (Math.abs(p.z - zc) < 0.038) d.push(Math.hypot((p.x - Q.albero[0]) * n[0] + (p.y - Q.albero[1]) * n[1], p.z - zc)); }); const dm = d.reduce((a, b) => Math.min(a, b), 9); m.alesaggio = 2000 * d.reduce((a, b) => (b < dm + 0.0005 ? Math.max(a, b) : a), 0); // la parete è a facce piane: il cerchio passa per gli spigoli
    const g = moto.parts.get('pistoni').children.find(o => !o.isMesh); let a = null, c = null; for (let w = 0; w <= 720; w += 2) { moto.animate(w); const h = g.position.x * Math.sin(Q.cil) + g.position.y * Math.cos(Q.cil); a = a === null ? h : Math.min(a, h); c = c === null ? h : Math.max(c, h); } moto.animate(30); m.corsa = (c - a) * 1000; }
  m.litri = moto.scarti.serbatoio_litri; return m;
}

// righe della tabella: nome, valore ufficiale, valore del modello, unità, decimali
export const tabella = m => [
  ['Interasse', UFF.interasse * 1000, m.interasse, 'mm', 1], ['Altezza senza specchi', UFF.altezza * 1000, m.altezza, 'mm', 1], ['Altezza sella', UFF.sella * 1000, m.sella, 'mm', 1], ['Larghezza manubrio', UFF.larghezzaManubrio * 1000, m.manubrio, 'mm', 1],
  ['Inclinazione sterzo', UFF.inclinazione, m.inclinazione, '°', 1], ['Avancorsa', UFF.avancorsa * 1000, m.avancorsa, 'mm', 1], ['Steli forcella', UFF.stelo * 1000, m.stelo, 'mm', 1], ['Dischi anteriori', UFF.discoAnt * 1000, m.discoAnt, 'mm', 1], ['Disco posteriore', UFF.discoPost * 1000, m.discoPost, 'mm', 1],
  ['Alesaggio', UFF.alesaggio * 1000, m.alesaggio, 'mm', 2], ['Corsa', UFF.corsa * 1000, m.corsa, 'mm', 2], ['Serbatoio', 14, m.litri, 'l', 1],
];

/* ---------- linee di quota ---------- */
export function creaQuote(scene, contenitore, m) {
  const P = [], etichette = [], linea = (a, b) => P.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const testo = (t, sotto, dove) => { const e = document.createElement('div'); e.className = 'quota'; const b = document.createElement('b'); b.textContent = t; e.append(b, sotto); contenitore.append(e); etichette.push({ e, dove }); };
  // quota fra due punti spostata lungo "fuori": richiami, linea e frecce
  const quota = (a, b, fuori, t, sotto) => { const A = a.clone().add(fuori), B = b.clone().add(fuori), d = B.clone().sub(A).normalize(), n = fuori.clone().normalize(), e = fuori.clone().add(n.clone().multiplyScalar(0.025)); linea(a, a.clone().add(e)); linea(b, b.clone().add(e)); linea(A, B); for (const [p, s] of [[A, 1], [B, -1]]) for (const k of [1, -1]) linea(p, p.clone().addScaledVector(d, 0.032 * s).addScaledVector(n, 0.011 * k)); testo(t, sotto, A.clone().lerp(B, 0.5)); };
  const f = (v, u = 'mm', d = 1) => v.toLocaleString('it-IT', { maximumFractionDigits: d, useGrouping: false }) + ' ' + u, { ant, post } = m.assi, O = UFF;
  quota(V(post.x, 0, 0), V(ant.x, 0, 0), V(0, 0, 0.62), f(O.interasse * 1000), 'interasse');
  quota(V(m.cima.x, 0, 0), V(m.cima.x, m.cima.y, 0), V(0.72, 0, 0), f(O.altezza * 1000), 'altezza senza specchi');
  quota(V(m.puntoSella.x, 0, 0), V(m.puntoSella.x, m.puntoSella.y, 0), V(0, 0, 0.5), f(O.sella * 1000), 'altezza sella');
  { const b = m.estremiManubrio, x = (b.min.x + b.max.x) / 2, y = (b.min.y + b.max.y) / 2; quota(V(x, y, b.min.z), V(x, y, b.max.z), V(0, 0.34, 0), f(O.larghezzaManubrio * 1000), 'larghezza manubrio'); }
  { // asse di sterzo, verticale del mozzo e avancorsa, sul lato destro della ruota
    const z = 0.2, piede = V(m.piedeSterzo, 0, z), k = Math.tan(m.inclinazione * Math.PI / 180), su = 1.02; linea(piede, V(piede.x - k * su, su, z)); linea(V(ant.x, 0, z), V(ant.x, ant.y + 0.03, z)); linea(V(ant.x, 0, z), piede);
    const r = 0.66; let prima = null; linea(piede, V(piede.x, r + 0.05, z)); for (let i = 0; i <= 12; i++) { const a = m.inclinazione * Math.PI / 180 * i / 12, q = V(piede.x - Math.sin(a) * r, Math.cos(a) * r, z); if (prima) linea(prima, q); prima = q; } // angolo fra asse di sterzo e verticale
    testo(f(O.inclinazione, '°'), 'inclinazione sterzo', V(piede.x + 0.02, r + 0.1, z)); testo(f(O.avancorsa * 1000), 'avancorsa', V((ant.x + piede.x) / 2, -0.035, z)); }
  const g = new LineSegmentsGeometry().setPositions(P), gruppo = new THREE.Group(); gruppo.visible = false;
  const vicine = new LineMaterial({ color: 0xffffff, linewidth: 1.7, transparent: true, opacity: 0.95, toneMapped: false }), dietro = new LineMaterial({ color: 0xffffff, linewidth: 1.3, transparent: true, opacity: 0.3, toneMapped: false, depthWrite: false, depthFunc: THREE.GreaterDepth });
  for (const mt of [vicine, dietro]) { const l = new LineSegments2(g, mt); l.renderOrder = 5; l.frustumCulled = false; gruppo.add(l); } scene.add(gruppo);
  const v = V(), punti = []; for (let i = 0; i < P.length; i += 3) punti.push(V(P[i], P[i + 1], P[i + 2]));
  return { scatole: punti.map(p => new THREE.Box3(p, p)), get accese() { return gruppo.visible; }, mostra(si) { gruppo.visible = si; contenitore.hidden = !si; },
    aggiorna(camera, w, h, margini) { if (!gruppo.visible) return; for (const mt of [vicine, dietro]) mt.resolution.set(w, h); for (const { e, dove } of etichette) { v.copy(dove).project(camera); const si = v.z < 1; e.style.display = si ? '' : 'none'; if (!si) continue; const l = e.offsetWidth / 2 + 6, x = Math.max(margini.sx + l, Math.min(w - margini.dx - l, (v.x + 1) / 2 * w)); // mai sotto i pannelli
      e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`; } } };
}
