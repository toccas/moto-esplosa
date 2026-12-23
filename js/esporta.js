// Esporta il modello in un file .glb (glTF binario), apribile con Blender, Windows 3D e molti altri programmi.
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GRUPPI, codice } from './parts.js';

// Struttura: Daytona 660 > gruppo > pezzo, con nomi italiani. Codici e tavole finiscono nelle proprietà di ogni pezzo.
export async function creaGLB({ moto, mats, livrea }) {
  const scena = new THREE.Scene(), radice = new THREE.Group(); scena.name = 'Triumph Daytona 660 2025'; radice.name = 'Triumph Daytona 660 (2025)'; radice.rotation.y = -Math.PI / 2; scena.add(radice); // nel formato glTF il davanti è +z
  const pulite = new Map(), nuda = g => { if (!pulite.has(g)) { const c = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) if (g.attributes[k]) c.setAttribute(k, g.attributes[k]); c.setIndex(g.index); pulite.set(g, c); } return pulite.get(g); };
  const copia = (o, base) => { const n = o.isMesh ? new THREE.Mesh(nuda(o.geometry), o.userData.base) : new THREE.Group(); if (!base) { n.position.copy(o.position); n.quaternion.copy(o.quaternion); n.scale.copy(o.scale); } for (const c of o.children) n.add(copia(c)); return n; };
  for (const g of GRUPPI) { const G = new THREE.Group(); G.name = g.nome; radice.add(G); for (const p of g.pezzi) { const n = copia(moto.parts.get(p.id), true); n.name = p.nome; n.userData = { id: p.id, codici: p.ricambi.map(r => codice(r[0], livrea)).join(' '), catalogo: p.ricambi.map(r => r[4]).join(' / '), tavola: p.tavola }; G.add(n); } }
  return new GLTFExporter().parseAsync(scena, { binary: true, onlyVisible: false, maxTextureSize: 1024 });
}
export function scarica(dati, nome) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([dati], { type: 'model/gltf-binary' })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
