// Modello 3D procedurale della Triumph Daytona 660.
// Unita': metri. Assi: x = avanti, y = su, z = destra del pilota.
// Ogni pezzo e' un THREE.Group con userData.partId uguale all'id in parts.js.
// buildBike() restituisce anche animate(gradi) che fa girare il motore (manovellismo, camme, valvole, frizione).

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const V3 = THREE.Vector3;
const deg = THREE.MathUtils.degToRad;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const RIGHT = 1;
const LEFT = -1;

// ---------------------------------------------------------------- materiali

export const PAINTS = [
  { id: 'yellow', name: 'Cosmic Yellow', color: 0xeab90f, metalness: 0.25, roughness: 0.3, clearcoat: 1 },
  { id: 'sapphire', name: 'Sapphire Black', color: 0x15171b, metalness: 0.35, roughness: 0.4, clearcoat: 0.7 },
  { id: 'red', name: 'Carnival Red', color: 0xa50f17, metalness: 0.35, roughness: 0.3, clearcoat: 1 },
  { id: 'white', name: 'Snowdonia White', color: 0xe6e7e8, metalness: 0.1, roughness: 0.3, clearcoat: 1 },
  { id: 'granite', name: 'Satin Granite', color: 0x4a4e54, metalness: 0.45, roughness: 0.62, clearcoat: 0.15 },
];

export function createMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const p = PAINTS[0];
  return {
    paint: new THREE.MeshPhysicalMaterial({ color: p.color, metalness: p.metalness, roughness: p.roughness, clearcoat: p.clearcoat, clearcoatRoughness: 0.08 }),
    accent: new THREE.MeshPhysicalMaterial({ color: 0x0b0c0e, metalness: 0.2, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    frame: std({ color: 0x1b1c1f, metalness: 0.55, roughness: 0.42 }),
    engine: std({ color: 0x2d3035, metalness: 0.75, roughness: 0.4 }),
    engineDark: std({ color: 0x15171a, metalness: 0.6, roughness: 0.48 }),
    engineCover: std({ color: 0x3a3d42, metalness: 0.85, roughness: 0.28 }),
    head: std({ color: 0x8e9196, metalness: 0.9, roughness: 0.42 }),
    alu: std({ color: 0xb7bbc1, metalness: 1, roughness: 0.3 }),
    steel: std({ color: 0xcfd2d6, metalness: 1, roughness: 0.22 }),
    darkSteel: std({ color: 0x5a5e63, metalness: 1, roughness: 0.35 }),
    disc: std({ color: 0xb9bcc0, metalness: 1, roughness: 0.38, side: THREE.DoubleSide }),
    chrome: std({ color: 0xf0f0f0, metalness: 1, roughness: 0.06 }),
    rubber: std({ color: 0x141414, metalness: 0, roughness: 0.86 }),
    plastic: std({ color: 0x111213, metalness: 0.05, roughness: 0.6 }),
    seat: std({ color: 0x1d1d20, metalness: 0, roughness: 0.95 }),
    wheel: std({ color: 0x1e2024, metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }),
    gold: std({ color: 0xc9a046, metalness: 1, roughness: 0.28 }),
    forkOuter: std({ color: 0x24262a, metalness: 0.8, roughness: 0.3 }),
    spring: std({ color: 0xc4161c, metalness: 0.4, roughness: 0.35 }),
    springSteel: std({ color: 0x3b3f45, metalness: 0.9, roughness: 0.35 }),
    radiator: std({ color: 0x1a1b1c, metalness: 0.7, roughness: 0.65 }),
    hose: std({ color: 0x151515, metalness: 0, roughness: 0.75 }),
    header: std({ color: 0xa89a8a, metalness: 1, roughness: 0.32 }),
    gasket: std({ color: 0x8a7a5c, metalness: 0.7, roughness: 0.4 }),
    friction: std({ color: 0x5a3b24, metalness: 0.1, roughness: 0.9 }),
    copper: std({ color: 0xb8692e, metalness: 1, roughness: 0.35 }),
    piston: std({ color: 0xc3c6ca, metalness: 1, roughness: 0.25 }),
    valve: std({ color: 0x9da2a8, metalness: 1, roughness: 0.25 }),
    oilFilter: std({ color: 0x1d3a6b, metalness: 0.4, roughness: 0.4 }),
    coil: std({ color: 0x202226, metalness: 0.2, roughness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1c2a33, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
    lensWhite: std({ color: 0xffffff, emissive: 0xeaf3ff, emissiveIntensity: 2.2, roughness: 0.2 }),
    lensRed: std({ color: 0xff2a2a, emissive: 0xff1010, emissiveIntensity: 1.8, roughness: 0.2 }),
    lensAmber: std({ color: 0xffa31a, emissive: 0xff8a00, emissiveIntensity: 1.2, roughness: 0.2 }),
    screen: std({ color: 0x0a1018, emissive: 0x2a6bb3, emissiveIntensity: 0.55, roughness: 0.3 }),
    mirror: std({ color: 0xdde6ee, metalness: 1, roughness: 0.02 }),
    trim: std({ color: 0x6d675d, metalness: 0.7, roughness: 0.42 }),
    stripe: std({ color: 0xc8141c, metalness: 0.3, roughness: 0.35 }),
    battery: std({ color: 0x2a2a2d, metalness: 0.1, roughness: 0.7 }),
  };
}

// ---------------------------------------------------------------- utilita' geometriche

function mesh(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function rbox(w, h, d, r, mat, pos, rot) {
  const rr = Math.max(0.0005, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
  return mesh(new RoundedBoxGeometry(w, h, d, 3, rr), mat, pos, rot);
}

// Cilindro con asse lungo z.
function cylZ(r, len, mat, pos, segs = 32) {
  const g = new THREE.CylinderGeometry(r, r, len, segs);
  g.rotateX(Math.PI / 2);
  return mesh(g, mat, pos);
}

// Cilindro tra due punti (rTop e' il raggio in b).
function cylBetween(a, b, r, mat, segs = 20, rTop = r, open = false) {
  const A = new V3(...a);
  const B = new V3(...b);
  const dir = B.clone().sub(A);
  const len = dir.length();
  const m = mesh(new THREE.CylinderGeometry(rTop, r, len, segs, 1, open), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir.normalize());
  return m;
}

// Piastra (scatola) che va da a a b nel piano xy.
function plateBetween(a, b, w, d, mat) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  return rbox(len, w, d, Math.min(w, d) * 0.3, mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [0, 0, Math.atan2(dy, dx)]);
}

function tube(points, r, mat, { closed = false, segs = 64, radial = 12 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new V3(...p)), closed, 'catmullrom', 0.5);
  return mesh(new THREE.TubeGeometry(curve, segs, r, radial, closed), mat);
}

function makeShape(pts, smooth) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  if (smooth) {
    s.splineThru([...pts.slice(1), pts[0]].map((p) => new THREE.Vector2(p[0], p[1])));
  } else {
    pts.slice(1).forEach((p) => s.lineTo(p[0], p[1]));
    s.closePath();
  }
  return s;
}

// Solido estruso da un profilo (piano xy), centrato in z, con spigoli arrotondati.
function solidGeo(shapeOrPts, width, { bevel = 0.02, smooth = true, bevelSegments = 4, curveSegments = 48 } = {}) {
  const shape = Array.isArray(shapeOrPts) ? makeShape(shapeOrPts, smooth) : shapeOrPts;
  const depth = Math.max(0.0005, width - 2 * bevel);
  let g = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.85, bevelSegments, curveSegments,
  });
  g.translate(0, 0, -depth / 2);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-5);
  g.computeVertexNormals();
  return g;
}

// Estrusione semplice con spigoli vivi (ingranaggi, dischi, camme). Asse z.
function flatGeo(shape, thick, curveSegments = 12) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments });
  g.translate(0, 0, -thick / 2);
  return g;
}

// Corpo "bombato" da un profilo laterale: la sezione e' piena al centro e si chiude sul bordo.
// hwFn(x, y) = mezza larghezza; p = forma della sezione (2 = ovale, 6+ = squadrata);
// offset(x, y) sposta tutto lateralmente (per pannelli sui fianchi).
function pillowGeo(pts, hwFn, { p = 2.4, smooth = true, N = 128, K = 16, offset } = {}) {
  const shape = makeShape(pts, smooth);
  const outline = shape.getSpacedPoints(N).slice(0, N);
  if (THREE.ShapeUtils.isClockWise(outline)) outline.reverse();
  let cx = 0;
  let cy = 0;
  outline.forEach((v) => { cx += v.x; cy += v.y; });
  cx /= N;
  cy /= N;
  const pos = [];
  const index = [];
  outline.forEach((v) => pos.push(v.x, v.y, 0));
  const start = {};
  for (const s of [1, -1]) {
    start[s] = pos.length / 3;
    pos.push(cx, cy, s * hwFn(cx, cy));
    for (let k = 1; k < K; k++) {
      const f = k / K;
      const zf = Math.pow(1 - Math.pow(f, p), 1 / p);
      for (let i = 0; i < N; i++) {
        const x = cx + (outline[i].x - cx) * f;
        const y = cy + (outline[i].y - cy) * f;
        pos.push(x, y, s * hwFn(x, y) * zf);
      }
    }
  }
  const ri = (s, k, i) => (k === K ? i % N : start[s] + 1 + (k - 1) * N + (i % N));
  for (const s of [1, -1]) {
    const c = start[s];
    for (let i = 0; i < N; i++) {
      const a = ri(s, 1, i);
      const b = ri(s, 1, i + 1);
      if (s > 0) index.push(c, a, b); else index.push(c, b, a);
    }
    for (let k = 1; k < K; k++) {
      for (let i = 0; i < N; i++) {
        const a = ri(s, k, i);
        const b = ri(s, k, i + 1);
        const c2 = ri(s, k + 1, i);
        const d = ri(s, k + 1, i + 1);
        if (s > 0) index.push(a, c2, d, a, d, b); else index.push(a, d, c2, a, b, d);
      }
    }
  }
  if (offset) {
    for (let i = 0; i < pos.length; i += 3) pos[i + 2] += offset(pos[i], pos[i + 1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// Interpolazione lineare in una tabella [[x, v], ...] ordinata per x.
function lerpTable(tab, x) {
  if (x <= tab[0][0]) return tab[0][1];
  for (let i = 1; i < tab.length; i++) {
    if (x <= tab[i][0]) {
      const [x0, v0] = tab[i - 1];
      const [x1, v1] = tab[i];
      const t = (x - x0) / (x1 - x0);
      const k = t * t * (3 - 2 * t) * 0.5 + t * 0.5;
      return v0 + (v1 - v0) * k;
    }
  }
  return tab[tab.length - 1][1];
}

// Solido "a sezioni" lungo x: ogni sezione e' una superellisse con alto/basso/mezza larghezza.
function loftGeo(x0, x1, nX, sec, M = 56) {
  const pos = [];
  const index = [];
  for (let i = 0; i <= nX; i++) {
    const x = x0 + (x1 - x0) * (i / nX);
    const { top, bot, hw, p } = sec(x);
    const yc = (top + bot) / 2;
    const hy = (top - bot) / 2;
    for (let j = 0; j < M; j++) {
      const a = (j / M) * Math.PI * 2;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      pos.push(x, yc + hy * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / p), hw * Math.sign(c) * Math.pow(Math.abs(c), 2 / p));
    }
  }
  for (let i = 0; i < nX; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * M + j;
      const b = i * M + ((j + 1) % M);
      const c2 = a + M;
      const d = b + M;
      index.push(a, b, d, a, d, c2);
    }
  }
  for (const [ring, flip] of [[0, true], [nX, false]]) {
    const x = x0 + (x1 - x0) * (ring / nX);
    const { top, bot } = sec(x);
    const ci = pos.length / 3;
    pos.push(x, (top + bot) / 2, 0);
    for (let j = 0; j < M; j++) {
      const a = ring * M + j;
      const b = ring * M + ((j + 1) % M);
      if (flip) index.push(ci, b, a); else index.push(ci, a, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// Toppa sottile appoggiata su una superficie: outline in (z, y), surfX(y, z) da' la x della superficie.
function surfacePatch(outline, surfX, lift, thick = 0.003, n = 6) {
  const shape = makeShape(outline, false);
  const g = new THREE.ShapeGeometry(shape, 1);
  // suddivide i triangoli per seguire la curvatura
  let geo = g.toNonIndexed();
  for (let it = 0; it < 2; it++) {
    const src = geo.attributes.position.array;
    const out = [];
    for (let i = 0; i < src.length; i += 9) {
      const A = [src[i], src[i + 1]];
      const B = [src[i + 3], src[i + 4]];
      const C = [src[i + 6], src[i + 7]];
      const m = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      const ab = m(A, B);
      const bc = m(B, C);
      const ca = m(C, A);
      for (const [P, Q, R] of [[A, ab, ca], [ab, B, bc], [ca, bc, C], [ab, bc, ca]]) out.push(P[0], P[1], 0, Q[0], Q[1], 0, R[0], R[1], 0);
    }
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  }
  const src = geo.attributes.position.array;
  const pos = [];
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < src.length; i += 9) {
      const tri = [0, 3, 6].map((o) => {
        const z = src[i + o];
        const y = src[i + o + 1];
        return [surfX(y, z) + lift + (k ? 0 : -thick), y, z];
      });
      const order = (k ? [0, 1, 2] : [0, 2, 1]);
      for (const o of order) pos.push(...tri[o]);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}

// Ritaglia un guscio: tiene i triangoli il cui baricentro soddisfa keep(x, y, z),
// li spinge fuori lungo la normale di "push" e da' uno spessore "thick" (due facce).
function cutGeo(geo, keep, push = 0, thick = 0.003) {
  // normali lisce calcolate sul solido intero, poi copiate sui triangoli
  const src = geo.index ? geo.clone() : mergeVertices(geo.clone(), 1e-5);
  src.computeVertexNormals();
  const g = src.toNonIndexed();
  const P = g.attributes.position.array;
  const N = g.attributes.normal.array;
  // normali sempre verso l'esterno (rispetto al centro del solido)
  g.computeBoundingBox();
  const C = g.boundingBox.getCenter(new THREE.Vector3());
  for (let i = 0; i < N.length; i += 3) {
    if (N[i] * (P[i] - C.x) + N[i + 1] * (P[i + 1] - C.y) + N[i + 2] * (P[i + 2] - C.z) < 0) {
      N[i] = -N[i]; N[i + 1] = -N[i + 1]; N[i + 2] = -N[i + 2];
    }
  }
  const out = [];
  for (let i = 0; i < P.length; i += 9) {
    const cx = (P[i] + P[i + 3] + P[i + 6]) / 3;
    const cy = (P[i + 1] + P[i + 4] + P[i + 7]) / 3;
    const cz = (P[i + 2] + P[i + 5] + P[i + 8]) / 3;
    if (!keep(cx, cy, cz)) continue;
    const v = (o, d) => [P[i + o] + N[i + o] * d, P[i + o + 1] + N[i + o + 1] * d, P[i + o + 2] + N[i + o + 2] * d];
    out.push(...v(0, push), ...v(3, push), ...v(6, push));
    if (thick > 0) out.push(...v(0, push - thick), ...v(6, push - thick), ...v(3, push - thick));
  }
  const res = new THREE.BufferGeometry();
  res.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  const m = mergeVertices(res, 1e-5);
  m.computeVertexNormals();
  return m;
}

// Pannello sottile e curvo sul fianco: zFn(x, y) = distanza dal centro moto.
function sidePanel(pts, thick, side, zFn, opts = {}) {
  return pillowGeo(pts, () => thick / 2, { p: 6, K: 10, ...opts, offset: (x, y) => side * zFn(x, y) });
}

// Arco (fascia curva) attorno a un centro: usato per parafanghi.
function arcBand(c, r1, r2, a0, a1, width, mat, z = 0) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r2, a0, a1, false);
  s.absarc(0, 0, r1, a1, a0, true);
  return mesh(solidGeo(s, width, { bevel: 0.004, bevelSegments: 2 }), mat, [c[0], c[1], z]);
}

// Anello o manicotto con asse lungo z (rIn = foro, thick = lunghezza lungo z).
function ringZ(rOut, rIn, thick, mat, pos, segs = 64) {
  const pts = [
    new THREE.Vector2(rIn, -thick / 2), new THREE.Vector2(rOut, -thick / 2),
    new THREE.Vector2(rOut, thick / 2), new THREE.Vector2(rIn, thick / 2), new THREE.Vector2(rIn, -thick / 2),
  ];
  const g = new THREE.LatheGeometry(pts, segs);
  g.rotateX(Math.PI / 2);
  return mesh(g, mat, pos);
}

// Ingranaggio con denti, asse z.
function gearGeo(r, teeth, thick, toothH = 0.004, hole = 0) {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = (i % 4 === 1 || i % 4 === 2) ? r + toothH : r;
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  if (hole > 0) {
    const h = new THREE.Path();
    h.absarc(0, 0, hole, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  return flatGeo(s, thick, 16);
}

// Disco freno forato, asse z.
function brakeDiscGeo(rOut, rIn, thick, rings) {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const inner = new THREE.Path();
  inner.absarc(0, 0, rIn, 0, Math.PI * 2, true);
  s.holes.push(inner);
  for (const [rad, count, hr, off] of rings) {
    for (let i = 0; i < count; i++) {
      const a = ((i + off) / count) * Math.PI * 2;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * rad, Math.sin(a) * rad, hr, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
  }
  return flatGeo(s, thick, 10);
}

// Pneumatico: sezione "superellittica" fatta ruotare attorno all'asse z.
function tireGeo(rimR, h, w) {
  const pts = [];
  const n = 3.2;
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = rimR + h / 2 + (h / 2) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const y = (w / 2) * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    pts.push(new THREE.Vector2(x, y));
  }
  const g = new THREE.LatheGeometry(pts, 96);
  g.rotateX(Math.PI / 2);
  return g;
}

// Molla elicoidale tra due punti.
function spring(a, b, radius, wire, turns, mat, radial = 8) {
  const A = new V3(...a);
  const B = new V3(...b);
  const axis = B.clone().sub(A);
  const n = axis.clone().normalize();
  const u = new V3(0, 0, 1).cross(n);
  if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
  u.normalize();
  const w = n.clone().cross(u).normalize();
  const pts = [];
  const N = Math.round(turns * 20);
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const ang = t * turns * Math.PI * 2;
    const p = A.clone().addScaledVector(axis, t)
      .addScaledVector(u, Math.cos(ang) * radius)
      .addScaledVector(w, Math.sin(ang) * radius);
    pts.push([p.x, p.y, p.z]);
  }
  return tube(pts, wire, mat, { segs: N * 2, radial });
}

// Profilo di una camma (naso verso +x), asse z.
function camLobeGeo(base, lift, width) {
  const s = new THREE.Shape();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const phi = Math.atan2(Math.sin(a), Math.cos(a));
    const d = Math.abs(THREE.MathUtils.radToDeg(phi));
    const r = base + (d < 60 ? lift * Math.cos(deg(1.5 * d)) ** 2 : 0);
    if (i === 0) s.moveTo(r * Math.cos(a), r * Math.sin(a)); else s.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  return flatGeo(s, width, 8);
}

// ---------------------------------------------------------------- geometria della moto

// Punti di riferimento della ciclistica.
const RA = [-0.71, 0.315]; // asse ruota posteriore
const FA = [0.715, 0.3]; // asse ruota anteriore
const RAKE = deg(23.6);
const FD = [-Math.sin(RAKE), Math.cos(RAKE)]; // asse di sterzo (verso l'alto)
const fp = (t, z = 0) => [FA[0] + FD[0] * t, FA[1] + FD[1] * t, z];
const PIVOT = [-0.17, 0.43]; // perno forcellone

// Motore: tre cilindri in linea inclinati in avanti di 15 gradi.
const CRANK = [0.1, 0.44];
const CYL_TILT = deg(15);
const U = [Math.sin(CYL_TILT), Math.cos(CYL_TILT)]; // lungo il cilindro (verso la testa)
const W = [Math.cos(CYL_TILT), -Math.sin(CYL_TILT)]; // perpendicolare, verso avanti (scarico)
const E = (t, s = 0, z = 0) => [CRANK[0] + U[0] * t + W[0] * s, CRANK[1] + U[1] * t + W[1] * s, z];
const BORES = [-0.11, 0, 0.11]; // cilindro 1 (sinistra), 2, 3 (destra)
const THROW = 0.0256; // meta' della corsa (51,1 mm)
const ROD = 0.105; // interasse biella
const PHASE = [0, 240, 480]; // fasi dei cilindri nel ciclo di 720 gradi
const CL = [-0.03, 0.48]; // asse frizione e albero primario
const OUT = [-0.1, 0.4]; // albero secondario e pignone
const BAL = [0.205, 0.375]; // contralbero

export function buildBike(mats) {
  const root = new THREE.Group();
  root.name = 'Daytona660';
  const parts = new Map();
  const P = (id) => {
    if (!parts.has(id)) {
      const g = new THREE.Group();
      g.name = id;
      g.userData.partId = id;
      parts.set(id, g);
      root.add(g);
    }
    return parts.get(id);
  };
  const add = (id, ...objs) => objs.forEach((o) => P(id).add(o));
  const pivot = (id, x, y, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    P(id).add(g);
    return g;
  };
  const anim = []; // funzioni chiamate da animate()

  // ===================== RUOTE (tavole 18682 e 18681)
  // cerchi 17" a 5 razze sdoppiate a "Y"; 3,5" davanti e 5,5" dietro
  function wheel(k, c, tireH, tireW, rimW) {
    const rimR = 0.216;
    const cer = new THREE.Group();
    cer.position.set(c[0], c[1], 0);
    const barrel = new THREE.CylinderGeometry(rimR, rimR, rimW, 96, 1, true);
    barrel.rotateX(Math.PI / 2);
    cer.add(mesh(barrel, mats.wheel));
    for (const s of [-1, 1]) {
      cer.add(mesh(new THREE.TorusGeometry(rimR + 0.004, 0.008, 10, 96), mats.wheel, [0, 0, s * rimW / 2]));
      cer.add(ringZ(rimR - 0.004, rimR - 0.02, 0.006, mats.wheel, [0, 0, s * (rimW / 2 - 0.012)], 96));
    }
    cer.add(cylZ(0.048, rimW * 0.75, mats.wheel, [0, 0, 0], 32));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const P = (r, aa) => [Math.cos(aa) * r, Math.sin(aa) * r, 0];
      // tronco della razza e due bracci verso il canale
      const trunk = plateBetween(P(0.04, a), P(0.115, a), 0.026, 0.03, mats.wheel);
      cer.add(trunk);
      for (const off of [-0.13, 0.13]) {
        const arm = plateBetween(P(0.11, a), P(rimR - 0.012, a + off), 0.016, 0.022, mats.wheel);
        cer.add(arm);
      }
    }
    cer.add(cylBetween([0, rimR - 0.005, 0.02], [0, rimR - 0.028, 0.03], 0.0035, mats.engineDark, 8));
    cer.add(cylBetween([0, rimR - 0.005, 0.02], [0, rimR + 0.004, 0.02], 0.004, mats.alu, 8));
    add('cerchio_' + k, cer);
    add('pneumatico_' + k, mesh(tireGeo(rimR - 0.004, tireH + 0.004, tireW), mats.rubber, [c[0], c[1], 0]));
    // perno, cuscinetti e distanziali
    const half = rimW / 2 + 0.07;
    add('perno_ruota_' + k, cylZ(0.01, rimW + 0.2, mats.steel, [c[0], c[1], 0], 16));
    add('perno_ruota_' + k, cylZ(0.019, 0.01, mats.steel, [c[0], c[1], half + 0.03], 6));
    for (const s of [-1, 1]) {
      add('perno_ruota_' + k, ringZ(0.021, 0.0105, 0.012, mats.darkSteel, [c[0], c[1], s * (rimW * 0.375 - 0.006)], 24));
      add('perno_ruota_' + k, ringZ(0.015, 0.0105, half - rimW * 0.375, mats.alu, [c[0], c[1], s * (rimW * 0.375 + half) / 2], 24));
    }
  }
  wheel('ant', FA, 0.084, 0.12, 0.09);
  wheel('post', RA, 0.099, 0.18, 0.135);
  // portacorona con gommini e corona 51 denti (lato sinistro)
  {
    const z = LEFT * 0.105;
    add('portacorona', cylZ(0.06, 0.03, mats.alu, [RA[0], RA[1], LEFT * 0.083], 40));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      add('portacorona', cylZ(0.006, 0.03, mats.steel, [RA[0] + Math.cos(a) * 0.072, RA[1] + Math.sin(a) * 0.072, LEFT * 0.095], 10));
      add('portacorona', rbox(0.02, 0.02, 0.025, 0.005, mats.rubber, [RA[0] + Math.cos(a + 0.6) * 0.045, RA[1] + Math.sin(a + 0.6) * 0.045, LEFT * 0.06]));
    }
    const sp = new THREE.Shape();
    const n = 51;
    const rRoot = 0.1235;
    for (let i = 0; i <= n * 6; i++) {
      const a = (i / (n * 6)) * Math.PI * 2;
      const ph = i % 6;
      const r = ph === 2 || ph === 3 ? rRoot + 0.0065 : ph === 1 || ph === 4 ? rRoot + 0.004 : rRoot;
      if (i === 0) sp.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sp.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const hub = new THREE.Path();
    hub.absarc(0, 0, 0.058, 0, Math.PI * 2, true);
    sp.holes.push(hub);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.63;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * 0.092, Math.sin(a) * 0.092, 0.02, 0, Math.PI * 2, true);
      sp.holes.push(h);
    }
    add('corona', mesh(flatGeo(sp, 0.006, 8), mats.alu, [RA[0], RA[1], z]));
  }

  // ===================== FRENI (tavole 18771, 18767, 18768)
  // dischi flottanti da 310 mm (pista forata + flangia in alluminio + nottolini)
  const frontDisc = brakeDiscGeo(0.155, 0.112, 0.005, [[0.126, 18, 0.0035, 0], [0.142, 18, 0.0035, 0.5]]);
  function frontBrake(side) {
    const k = side === LEFT ? 'sx' : 'dx';
    const z = side * 0.066;
    add('disco_ant_' + k, mesh(frontDisc, mats.disc, [FA[0], FA[1], z]));
    const carrier = new THREE.Shape();
    carrier.absarc(0, 0, 0.114, 0, Math.PI * 2, false);
    const hub = new THREE.Path();
    hub.absarc(0, 0, 0.032, 0, Math.PI * 2, true);
    carrier.holes.push(hub);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * 0.078, Math.sin(a) * 0.078, 0.02, 0, Math.PI * 2, true);
      carrier.holes.push(h);
    }
    add('disco_ant_' + k, mesh(flatGeo(carrier, 0.004, 24), mats.alu, [FA[0], FA[1], z]));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      add('disco_ant_' + k, cylZ(0.006, 0.009, mats.chrome, [FA[0] + Math.cos(a) * 0.113, FA[1] + Math.sin(a) * 0.113, z], 10));
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      add('disco_ant_' + k, cylZ(0.005, 0.008, mats.steel, [FA[0] + Math.cos(a) * 0.04, FA[1] + Math.sin(a) * 0.04, z + side * 0.004], 6));
    }
    // pinza radiale monoblocco a 4 pistoncini, fissata dietro al piedino con due viti radiali
    const a = deg(152);
    const pc = [FA[0] + Math.cos(a) * 0.133, FA[1] + Math.sin(a) * 0.133];
    const rot = [0, 0, a - Math.PI / 2];
    const P = 'pinza_ant_' + k;
    for (const zz of [0.017, -0.017]) {
      add(P, rbox(0.125, 0.052, 0.018, 0.008, mats.gold, [pc[0], pc[1], z + zz], rot));
      for (const t of [-0.03, 0.03]) {
        add(P, cylZ(0.011, 0.004, mats.goldDark || mats.gold, [pc[0] + Math.cos(a - Math.PI / 2) * t, pc[1] + Math.sin(a - Math.PI / 2) * t, z + zz * 1.53], 16));
      }
    }
    add(P, rbox(0.125, 0.02, 0.052, 0.006, mats.gold, [pc[0] + Math.cos(a) * 0.024, pc[1] + Math.sin(a) * 0.024, z], rot));
    add(P, cylBetween([pc[0] - 0.02, pc[1] + 0.03, z], [pc[0] + 0.03, pc[1] + 0.05, z + side * 0.04], 0.006, mats.steel, 8));
    for (const t of [-0.045, 0.045]) {
      const bp = [pc[0] + Math.cos(a - Math.PI / 2) * t + Math.cos(a) * 0.04, pc[1] + Math.sin(a - Math.PI / 2) * t + Math.sin(a) * 0.04, z];
      add(P, cylBetween(bp, [bp[0] + Math.cos(a) * 0.03, bp[1] + Math.sin(a) * 0.03, z], 0.006, mats.steel, 6));
    }
    // pastiglie dentro la pinza, ai lati del disco
    for (const zz of [0.0055, -0.0055]) {
      add('pastiglie_ant_' + k, rbox(0.085, 0.034, 0.005, 0.002, mats.friction, [pc[0] - Math.cos(a) * 0.006, pc[1] - Math.sin(a) * 0.006, z + zz], rot));
    }
  }
  frontBrake(LEFT);
  frontBrake(RIGHT);

  // posteriore: disco da 220 mm, pinza flottante a un pistoncino sotto il forcellone
  {
    const z = RIGHT * 0.086;
    add('disco_post', mesh(brakeDiscGeo(0.11, 0.072, 0.005, [[0.092, 12, 0.003, 0]]), mats.disc, [RA[0], RA[1], z]));
    add('disco_post', ringZ(0.074, 0.04, 0.004, mats.alu, [RA[0], RA[1], z], 32));
    for (let i = 0; i < 5; i++) {
      const aa = (i / 5) * Math.PI * 2;
      add('disco_post', cylZ(0.005, 0.009, mats.steel, [RA[0] + Math.cos(aa) * 0.055, RA[1] + Math.sin(aa) * 0.055, z], 6));
    }
    const a = deg(235);
    const pc = [RA[0] + Math.cos(a) * 0.09, RA[1] + Math.sin(a) * 0.09];
    add('pinza_post', rbox(0.075, 0.042, 0.036, 0.01, mats.engineDark, [pc[0], pc[1], z + 0.014], [0, 0, a - Math.PI / 2]));
    add('pinza_post', rbox(0.06, 0.03, 0.012, 0.005, mats.engineDark, [pc[0], pc[1], z - 0.012], [0, 0, a - Math.PI / 2]));
    add('pinza_post', cylZ(0.016, 0.01, mats.alu, [pc[0], pc[1], z + 0.032], 20));
    add('pinza_post', plateBetween([pc[0] + 0.03, pc[1] + 0.02, z + 0.03], [RA[0] + 0.05, RA[1] - 0.01, z + 0.03], 0.03, 0.008, mats.alu));
    add('pinza_post', cylBetween([pc[0] + 0.02, pc[1] + 0.02, z + 0.03], [PIVOT[0] - 0.05, PIVOT[1] - 0.04, 0.14], 0.004, mats.hose, 8));
    for (const zz of [0.0055, -0.0055]) add('pastiglie_post', rbox(0.05, 0.028, 0.005, 0.002, mats.friction, [pc[0], pc[1], z + zz], [0, 0, a - Math.PI / 2]));
  }

  // ===================== FORCELLA (con interni)
  for (const s of [LEFT, RIGHT]) {
    const z = s * 0.105;
    const sfx = s === LEFT ? '_sx' : '_dx';
    // fodero (tubo esterno)
    const F = 'fodero' + sfx;
    add(F, cylBetween(fp(0.335, z), fp(0.775, z), 0.029, mats.forkOuter, 32));
    add(F, cylBetween(fp(0.322, z), fp(0.338, z), 0.031, mats.rubber, 28));
    add(F, cylBetween(fp(0.335, z), fp(0.36, z), 0.0305, mats.alu, 28));
    // tubo portante (stelo) e piedino
    const T = 'tubo' + sfx;
    add(T, cylBetween(fp(0.035, z), fp(0.48, z), 0.0205, mats.gold, 28));
    add(T, rbox(0.075, 0.12, 0.054, 0.012, mats.forkOuter, fp(0.035, z), [0, 0, RAKE]));
    add(T, cylZ(0.011, 0.01, mats.chrome, [FA[0] + 0.02, FA[1] - 0.03, z + s * 0.029], 12));
    add(T, rbox(0.03, 0.045, 0.02, 0.005, mats.forkOuter, [FA[0] - 0.05, FA[1] + 0.07, z - s * 0.012], [0, 0, RAKE]));
    // tappo
    const C = 'tappo' + sfx;
    add(C, cylBetween(fp(0.775, z), fp(0.795, z), 0.025, mats.alu, 6));
    add(C, cylBetween(fp(0.795, z), fp(0.805, z), 0.009, s === LEFT ? mats.gold : mats.spring, 12));
  }
  // gamba sinistra: molla + distanziale
  {
    const z = LEFT * 0.105;
    add('molla_forcella', spring(fp(0.08, z), fp(0.56, z), 0.0155, 0.0027, 26, mats.springSteel, 6));
    add('molla_forcella', cylBetween(fp(0.56, z), fp(0.765, z), 0.012, mats.alu, 16));
    add('molla_forcella', cylBetween(fp(0.558, z), fp(0.565, z), 0.017, mats.steel, 20));
    add('molla_forcella', cylBetween(fp(0.07, z), fp(0.6, z), 0.004, mats.steel, 8));
  }
  // gamba destra: cartuccia idraulica Big Piston
  {
    const z = RIGHT * 0.105;
    add('cartuccia', cylBetween(fp(0.09, z), fp(0.48, z), 0.0165, mats.darkSteel, 20));
    add('cartuccia', cylBetween(fp(0.44, z), fp(0.455, z), 0.0192, mats.gold, 24));
    add('cartuccia', cylBetween(fp(0.48, z), fp(0.765, z), 0.0055, mats.chrome, 12));
    add('cartuccia', spring(fp(0.49, z), fp(0.56, z), 0.009, 0.0016, 7, mats.springSteel, 6));
    add('cartuccia', cylBetween(fp(0.05, z), fp(0.09, z), 0.012, mats.alu, 16));
  }
  // piastra inferiore e cannotto
  add('piastra_inf', rbox(0.085, 0.032, 0.21, 0.01, mats.alu, fp(0.58), [0, 0, RAKE]));
  for (const s of [LEFT, RIGHT]) add('piastra_inf', cylBetween(fp(0.563, s * 0.105), fp(0.598, s * 0.105), 0.037, mats.alu, 24));
  add('piastra_inf', cylBetween(fp(0.56), fp(0.76), 0.017, mats.steel, 16));

  // ===================== PIASTRA SUPERIORE, SEMIMANUBRI E COMANDI
  add('piastra_sup', rbox(0.1, 0.024, 0.21, 0.008, mats.alu, fp(0.752), [0, 0, RAKE]));
  for (const s of [LEFT, RIGHT]) {
    add('piastra_sup', cylBetween(fp(0.74, s * 0.105), fp(0.765, s * 0.105), 0.036, mats.alu, 24));
    add('piastra_sup', cylBetween(fp(0.765, s * 0.105), fp(0.772, s * 0.105), 0.022, mats.gold, 6));
  }
  const gripInfo = {};
  for (const s of [LEFT, RIGHT]) {
    const idBar = s === LEFT ? 'semimanubrio_sx' : 'semimanubrio_dx';
    const a = fp(0.705, s * 0.105);
    const b = [a[0] - 0.105, a[1] - 0.035, s * 0.33];
    const d = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const off = (p, dx, dy, dz) => [p[0] + dx, p[1] + dy, p[2] + dz];
    add(idBar, cylBetween(fp(0.685, s * 0.105), fp(0.722, s * 0.105), 0.034, mats.forkOuter, 20));
    add(idBar, cylBetween(fp(0.7, s * 0.105), a, 0.012, mats.forkOuter, 12));
    add(idBar, cylBetween(a, b, 0.011, mats.forkOuter, 14));
    for (const t of [0.68, 0.72]) add(idBar, cylBetween(fp(t, s * 0.105 - s * 0.034), fp(t, s * 0.105 - s * 0.038), 0.005, mats.steel, 6));
    const g0 = at(0.5);
    const g1 = at(0.98);
    // blocchetto elettrico
    const bk = s === LEFT ? 'blocchetto_sx' : 'blocchetto_dx';
    const bc = at(0.42);
    const box = rbox(0.05, 0.045, 0.04, 0.012, mats.plastic, bc);
    box.quaternion.setFromUnitVectors(new V3(0, 0, 1), d);
    add(bk, box);
    if (s === LEFT) {
      add(bk, rbox(0.012, 0.016, 0.022, 0.004, mats.darkSteel, off(bc, -0.026, 0.004, 0)));
      add(bk, rbox(0.012, 0.01, 0.016, 0.003, mats.lensAmber, off(bc, -0.026, -0.014, 0)));
      add(bk, cylBetween(off(bc, 0.0, 0.022, 0), off(bc, 0.0, 0.03, 0), 0.007, mats.darkSteel, 12));
      add(bk, rbox(0.014, 0.012, 0.012, 0.003, mats.alu, off(bc, 0.026, 0.008, 0)));
    } else {
      add(bk, rbox(0.012, 0.02, 0.02, 0.004, mats.spring, off(bc, -0.024, 0.01, 0)));
      add(bk, rbox(0.012, 0.012, 0.016, 0.003, mats.darkSteel, off(bc, -0.024, -0.012, 0)));
    }
    // manopole
    if (s === LEFT) {
      add('manopola_sx', cylBetween(g0, g1, 0.0165, mats.rubber, 20));
      for (let k = 1; k < 8; k++) add('manopola_sx', cylBetween(at(0.5 + k * 0.06), at(0.51 + k * 0.06), 0.0172, mats.seat, 20));
    } else {
      add('comando_gas', cylBetween(g0, g1, 0.0165, mats.rubber, 20));
      for (let k = 1; k < 8; k++) add('comando_gas', cylBetween(at(0.5 + k * 0.06), at(0.51 + k * 0.06), 0.0172, mats.seat, 20));
      add('comando_gas', cylBetween(at(0.47), at(0.51), 0.02, mats.plastic, 20));
      add('comando_gas', tube([off(at(0.48), 0.01, -0.012, 0), off(at(0.4), 0.04, -0.06, -0.03), [0.32, 0.86, 0.08], [0.1, 0.8, 0.05]], 0.003, mats.hose, { segs: 24, radial: 6 }));
    }
    // contrappesi
    add('contrappesi', cylBetween(at(0.985), off(b, d.x * 0.03, d.y * 0.03, d.z * 0.03), 0.017, mats.alu, 20));
    add('contrappesi', cylBetween(off(b, d.x * 0.03, d.y * 0.03, d.z * 0.03), off(b, d.x * 0.034, d.y * 0.034, d.z * 0.034), 0.01, mats.darkSteel, 16));
    // leve: davanti alla manopola, parallele
    const lv = s === LEFT ? 'leva_frizione' : 'leva_freno';
    const p0 = off(at(0.5), 0.035, 0.0, 0);
    const p1 = off(at(1.0), 0.05, -0.01, 0);
    add(lv, cylBetween(off(at(0.5), 0.0, 0, 0), p0, 0.008, mats.alu, 10));
    add(lv, plateBetween(p0, p1, 0.012, 0.006, mats.alu));
    add(lv, cylBetween(p1, off(p1, d.x * 0.015, d.y * 0.015, d.z * 0.015), 0.006, mats.alu, 8));
    if (s === LEFT) {
      add(lv, rbox(0.035, 0.028, 0.035, 0.008, mats.forkOuter, off(at(0.47), 0.015, 0.01, 0)));
      add(lv, tube([off(at(0.47), 0.03, 0.01, 0), [0.48, 0.86, -0.1], [0.36, 0.76, -0.13], [0.15, 0.6, -0.16], [-0.03, 0.55, -0.2]], 0.003, mats.hose, { segs: 40, radial: 6 }));
    }
    gripInfo[s] = { at, off, d };
  }
  {
    const { at, off } = gripInfo[RIGHT];
    const mc = off(at(0.46), 0.03, 0.005, 0);
    add('pompa_freno_ant', cylBetween(off(mc, -0.01, 0, 0), off(mc, 0.06, -0.01, 0), 0.012, mats.forkOuter, 16));
    add('pompa_freno_ant', rbox(0.03, 0.03, 0.035, 0.008, mats.forkOuter, mc));
    add('pompa_freno_ant', cylBetween(off(mc, 0.01, 0.03, 0.0), off(mc, 0.012, 0.075, -0.008), 0.016, mats.plastic, 18));
    add('pompa_freno_ant', cylBetween(off(mc, 0.012, 0.075, -0.008), off(mc, 0.012, 0.083, -0.009), 0.018, mats.engineDark, 18));
    add('pompa_freno_ant', tube([off(mc, 0.0, 0.015, 0), off(mc, 0.005, 0.03, -0.005), off(mc, 0.01, 0.035, 0)], 0.003, mats.hose, { segs: 8, radial: 6 }));
    const start = off(mc, 0.06, -0.01, 0);
    const a = deg(152);
    for (const s of [LEFT, RIGHT]) {
      const pc = [FA[0] + Math.cos(a) * 0.135, FA[1] + Math.sin(a) * 0.135];
      add('tubi_freno_ant', tube([
        start, [0.47, 0.86, 0.05 * s + 0.08], [0.5, 0.74, s * 0.13], fp(0.4, s * 0.14), fp(0.33, s * 0.14), [pc[0] + 0.03, pc[1] + 0.06, s * 0.1],
      ], 0.0045, mats.hose, { segs: 48, radial: 6 }));
    }
  }
  add('neiman', cylBetween(fp(0.762), fp(0.79), 0.022, mats.plastic, 24));
  add('neiman', cylBetween(fp(0.79), fp(0.795), 0.012, mats.chrome, 16));

  // ===================== TELAIO (tavola 18721)
  // traliccio in tubi d'acciaio: due travi dal cannotto attorno al motore fino alle piastre del perno,
  // telaietto posteriore saldato con anello in coda; il motore e' portante.
  {
    const T = 'telaio_struttura';
    add(T, cylBetween(fp(0.565), fp(0.75), 0.033, mats.frame, 24));
    for (const s of [LEFT, RIGHT]) {
      // trave superiore
      add(T, tube([
        [0.44, 0.93, s * 0.03], [0.36, 0.875, s * 0.12], [0.2, 0.8, s * 0.19], [0.0, 0.745, s * 0.19],
        [-0.12, 0.7, s * 0.168], [-0.165, 0.62, s * 0.158],
      ], 0.018, mats.frame, { segs: 64 }));
      // trave inferiore verso l'attacco motore anteriore
      add(T, tube([[0.465, 0.86, s * 0.03], [0.41, 0.76, s * 0.11], [0.33, 0.66, s * 0.17], [0.27, 0.6, s * 0.175]], 0.016, mats.frame, { segs: 24 }));
      // triangolazioni tra le due travi
      add(T, tube([[0.36, 0.875, s * 0.12], [0.36, 0.73, s * 0.15]], 0.012, mats.frame, { segs: 8 }));
      add(T, tube([[0.2, 0.8, s * 0.19], [0.3, 0.64, s * 0.175]], 0.012, mats.frame, { segs: 8 }));
      add(T, tube([[0.05, 0.76, s * 0.19], [0.12, 0.62, s * 0.18]], 0.011, mats.frame, { segs: 8 }));
      // piastre del perno forcellone
      add(T, mesh(solidGeo([[-0.12, 0.66], [-0.2, 0.64], [-0.228, 0.43], [-0.17, 0.355], [-0.115, 0.41], [-0.1, 0.55]], 0.018, { bevel: 0.005, smooth: false }), mats.frame, [0, 0, s * 0.158]));
      add(T, cylZ(0.03, 0.02, mats.frame, [PIVOT[0], PIVOT[1], s * 0.17], 24));
      // attacchi motore
      add(T, cylBetween([0.27, 0.6, s * 0.175], [0.25, 0.57, s * 0.16], 0.016, mats.frame, 12));
      add(T, cylBetween([-0.12, 0.52, s * 0.16], [-0.06, 0.5, s * 0.14], 0.014, mats.frame, 12));
      // telaietto posteriore: binario superiore e puntone inferiore
      add(T, tube([[-0.12, 0.72, s * 0.165], [-0.3, 0.775, s * 0.11], [-0.55, 0.82, s * 0.085], [-0.73, 0.86, s * 0.05]], 0.012, mats.frame, { segs: 32 }));
      add(T, tube([[-0.17, 0.6, s * 0.158], [-0.32, 0.68, s * 0.125], [-0.5, 0.79, s * 0.09]], 0.011, mats.frame, { segs: 24 }));
      add(T, tube([[-0.3, 0.775, s * 0.11], [-0.32, 0.68, s * 0.125]], 0.009, mats.frame, { segs: 6 }));
      // attacchi pedane passeggero
      add(T, cylBetween([-0.42, 0.735, s * 0.105], [-0.44, 0.72, s * 0.125], 0.01, mats.frame, 10));
    }
    add(T, tube([[-0.73, 0.86, LEFT * 0.05], [-0.765, 0.87, 0], [-0.73, 0.86, RIGHT * 0.05]], 0.011, mats.frame, { segs: 16 }));
    add(T, cylBetween([-0.17, 0.62, -0.16], [-0.17, 0.62, 0.16], 0.015, mats.frame));
    add(T, cylBetween([-0.6, 0.835, -0.07], [-0.6, 0.835, 0.07], 0.009, mats.frame));
    add(T, cylBetween([-0.35, 0.785, -0.1], [-0.35, 0.785, 0.1], 0.009, mats.frame));
    add(T, cylBetween([0.2, 0.8, -0.19], [0.2, 0.8, 0.19], 0.011, mats.frame));
    for (const s of [LEFT, RIGHT]) {
      // coperture laterali (grigie) sul telaio, sotto il serbatoio fino al perno
      add('coperture_telaio', mesh(sidePanel(
        [[0.07, 0.775], [-0.08, 0.78], [-0.19, 0.7], [-0.23, 0.5], [-0.17, 0.43], [-0.11, 0.48], [-0.08, 0.56], [0.0, 0.58], [0.09, 0.66]],
        0.008, s, (x, y) => 0.172 + 0.02 * clamp01((y - 0.55) / 0.2) + 0.012 * clamp01((x + 0.1) / 0.2),
      ), mats.trim));
      add('tappi_perno', cylZ(0.026, 0.01, mats.plastic, [PIVOT[0], PIVOT[1], s * 0.186], 32));
      add('tappi_perno', cylZ(0.012, 0.004, mats.alu, [PIVOT[0], PIVOT[1], s * 0.192], 16));
    }
    add('staffa_testa', plateBetween([-0.05, 0.7, LEFT * 0.15], E(0.25, -0.1, LEFT * 0.12), 0.04, 0.008, mats.frame));
    add('staffa_testa', cylBetween(E(0.25, -0.1, LEFT * 0.14), E(0.25, -0.1, LEFT * 0.1), 0.008, mats.steel, 6));
    add('coperchio_vaso', rbox(0.09, 0.08, 0.012, 0.006, mats.plastic, [0.2, 0.55, RIGHT * 0.19], [0, 0, deg(-10)]));
  }

  // ===================== FORCELLONE (tavola 18688)
  {
    const F = 'forcellone_braccio';
    const prof = [
      [PIVOT[0] + 0.03, PIVOT[1] + 0.055], [-0.42, 0.40], [RA[0] + 0.07, RA[1] + 0.03], [RA[0] - 0.035, RA[1] + 0.024],
      [RA[0] - 0.035, RA[1] - 0.024], [RA[0] + 0.07, RA[1] - 0.03], [-0.42, 0.33], [PIVOT[0] + 0.02, PIVOT[1] - 0.06],
      [PIVOT[0] - 0.035, PIVOT[1] - 0.005],
    ];
    for (const s of [LEFT, RIGHT]) {
      add(F, mesh(solidGeo(prof, 0.04, { bevel: 0.01, smooth: false, bevelSegments: 3 }), mats.engineDark, [0, 0, s * 0.134]));
      // feritoia per il registro
      add(F, rbox(0.06, 0.012, 0.044, 0.004, mats.darkSteel, [RA[0] + 0.01, RA[1], s * 0.134]));
    }
    add(F, cylZ(0.032, 0.3, mats.engineDark, [PIVOT[0], PIVOT[1], 0], 24));
    add(F, rbox(0.06, 0.05, 0.25, 0.012, mats.engineDark, [-0.33, 0.405, 0], [0, 0, -0.2]));
    add(F, rbox(0.1, 0.03, 0.05, 0.01, mats.engineDark, [-0.27, 0.37, 0], [0, 0, 0.3]));
    add(F, plateBetween([-0.27, 0.42, 0], [-0.2, 0.37, 0], 0.025, 0.04, mats.alu));
    add('perno_forcellone', cylZ(0.0125, 0.39, mats.steel, [PIVOT[0], PIVOT[1], 0], 16));
    add('perno_forcellone', cylZ(0.019, 0.012, mats.steel, [PIVOT[0], PIVOT[1], RIGHT * 0.2], 6));
    for (const s of [LEFT, RIGHT]) add('perno_forcellone', ringZ(0.021, 0.0125, 0.026, mats.darkSteel, [PIVOT[0], PIVOT[1], s * 0.13], 24));
    for (const s of [LEFT, RIGHT]) {
      add('tendicatena', rbox(0.04, 0.03, 0.006, 0.004, mats.alu, [RA[0] - 0.005, RA[1], s * 0.158]));
      add('tendicatena', cylBetween([RA[0] - 0.03, RA[1], s * 0.134], [RA[0] - 0.05, RA[1], s * 0.134], 0.006, mats.steel, 6));
      add('tendicatena', rbox(0.018, 0.032, 0.044, 0.004, mats.plastic, [RA[0] - 0.045, RA[1], s * 0.134]));
    }
    // parafango/copricatena: segue la ruota sopra il forcellone
    add('parafango_catena', arcBand(RA, 0.333, 0.341, deg(48), deg(118), 0.15, mats.plastic));
    add('parafango_catena', mesh(sidePanel(
      [[-0.43, 0.43], [-0.57, 0.5], [-0.66, 0.55], [-0.62, 0.5], [-0.48, 0.42]], 0.004, LEFT, () => 0.125, { smooth: false },
    ), mats.plastic));
    add('pattino_catena', plateBetween([-0.2, 0.425, LEFT * 0.105], [-0.36, 0.415, LEFT * 0.105], 0.022, 0.02, mats.plastic));
    add('protezione_leveraggio', rbox(0.07, 0.05, 0.08, 0.01, mats.plastic, [-0.27, 0.33, 0], [0, 0, 0.2]));
  }

  // ===================== AMMORTIZZATORE (con molla e ghiera separate)
  {
    const A = [-0.27, 0.42];
    const B = [-0.13, 0.68];
    const at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0];
    add('corpo_amm', cylBetween(at(0.58), at(0.97), 0.024, mats.alu, 24));
    add('corpo_amm', cylBetween(at(0.03), at(0.6), 0.008, mats.chrome, 14));
    add('corpo_amm', cylZ(0.016, 0.05, mats.alu, at(0), 16));
    add('corpo_amm', cylZ(0.016, 0.05, mats.alu, at(1), 16));
    add('corpo_amm', cylBetween(at(0.1), at(0.13), 0.034, mats.alu, 24));
    add('corpo_amm', cylBetween(at(0.03), at(0.1), 0.014, mats.alu, 16));
    add('molla_amm', spring(at(0.135), at(0.575), 0.031, 0.0065, 7, mats.spring));
    add('ghiera_amm', cylBetween(at(0.578), at(0.61), 0.037, mats.alu, 6));
    add('ghiera_amm', cylBetween(at(0.61), at(0.63), 0.03, mats.engineDark, 24));
  }

  // ===================== MOTORE
  const tilt = [0, 0, -CYL_TILT];
  // --- carter: due semicarter divisi all'altezza dell'albero motore
  const carterHalf = (x) => 0.095 + 0.085 * clamp01((x + 0.07) / 0.06);
  add('carter_sup', mesh(pillowGeo(
    [[0.29, 0.44], [0.285, 0.53], [0.22, 0.575], [0.0, 0.582], [-0.12, 0.568], [-0.2, 0.53], [-0.215, 0.44]],
    carterHalf, { p: 8, smooth: false, N: 160, K: 12 },
  ), mats.engine));
  add('carter_inf', mesh(pillowGeo(
    [[0.29, 0.44], [-0.215, 0.44], [-0.21, 0.36], [-0.14, 0.305], [0.25, 0.33], [0.29, 0.38]],
    carterHalf, { p: 8, smooth: false, N: 160, K: 12 },
  ), mats.engine));
  for (const x of [0.2, 0.0, -0.13]) {
    for (const s of [LEFT, RIGHT]) {
      add('carter_inf', cylZ(0.006, 0.012, mats.alu, [x, 0.43, s * (carterHalf(x) + 0.001)], 6));
    }
  }
  add('coppa', mesh(pillowGeo(
    [[0.24, 0.336], [0.24, 0.29], [0.2, 0.272], [-0.04, 0.272], [-0.09, 0.3], [-0.09, 0.33]],
    () => 0.125, { p: 6, smooth: false, K: 10 },
  ), mats.engineDark));
  for (let i = 0; i < 5; i++) add('coppa', rbox(0.25, 0.006, 0.004, 0.001, mats.engineDark, [0.08, 0.29, -0.1 + i * 0.05]));
  add('coppa', cylBetween([0.05, 0.272, 0.06], [0.05, 0.262, 0.06], 0.008, mats.alu, 6));

  // --- blocco cilindri con canne
  add('blocco', rbox(0.17, 0.085, 0.35, 0.018, mats.engine, E(0.125), tilt));
  for (const t of [0.11, 0.14]) add('blocco', rbox(0.174, 0.004, 0.352, 0.0015, mats.engineCover, E(t), tilt));
  for (const z of BORES) add('blocco', cylBetween(E(0.084, 0, z), E(0.166, 0, z), 0.0385, mats.steel, 32, 0.0385, true));
  // uscita acqua sul davanti del blocco
  add('blocco', cylBetween(E(0.13, 0.085, 0.13), E(0.13, 0.11, 0.13), 0.012, mats.engineCover, 16));

  // --- testa
  {
    // guarnizione: lastra sottile con i tre fori dei cilindri, nel piano perpendicolare ai cilindri
    const g = new THREE.Shape();
    g.moveTo(-0.088, -0.177); g.lineTo(0.088, -0.177); g.lineTo(0.088, 0.177); g.lineTo(-0.088, 0.177); g.closePath();
    for (const z of BORES) {
      const h = new THREE.Path();
      h.absarc(0, -z, 0.0375, 0, Math.PI * 2, true);
      g.holes.push(h);
    }
    for (const [a, b] of [[-0.07, -0.165], [0.07, -0.165], [-0.07, 0.165], [0.07, 0.165], [-0.07, -0.055], [0.07, 0.055]]) {
      const h = new THREE.Path();
      h.absarc(a, b, 0.006, 0, Math.PI * 2, true);
      g.holes.push(h);
    }
    const geo = flatGeo(g, 0.003, 32);
    geo.applyMatrix4(new THREE.Matrix4().makeBasis(new V3(W[0], W[1], 0), new V3(0, 0, -1), new V3(U[0], U[1], 0)));
    add('guarnizione_testa', mesh(geo, mats.gasket, E(0.1675)));
  }
  add('testa_fusione', rbox(0.19, 0.116, 0.36, 0.02, mats.head, E(0.227), tilt));
  for (const z of BORES) {
    add('testa_fusione', cylBetween(E(0.21, 0.09, z), E(0.205, 0.115, z), 0.022, mats.head, 18));
    add('testa_fusione', cylBetween(E(0.235, -0.09, z), E(0.24, -0.11, z), 0.025, mats.head, 18));
  }
  add('testa_fusione', cylBetween(E(0.25, 0.09, 0.14), E(0.25, 0.11, 0.14), 0.012, mats.head, 16));

  // --- valvole, molle, punterie e alberi a camme (animati)
  const VALVE_ANGLE = deg(11);
  const vDir = (side) => new V3(
    U[0] * Math.cos(VALVE_ANGLE) + side * W[0] * Math.sin(VALVE_ANGLE),
    U[1] * Math.cos(VALVE_ANGLE) + side * W[1] * Math.sin(VALVE_ANGLE), 0,
  );
  const BASE_R = 0.0115;
  const LIFT = 0.008;
  const camInfo = {};
  for (const [side, vId, camId, center] of [[-1, 'valvole_asp', 'albero_camme_asp', 110], [1, 'valvole_sca', 'albero_camme_sca', 610]]) {
    const dir = vDir(side);
    const seat = new V3(...E(0.172, side * 0.016));
    const tip = seat.clone().addScaledVector(dir, 0.085);
    const camC = tip.clone().addScaledVector(dir, 0.006 + BASE_R);
    camInfo[side] = { dir, camC };
    const beta = Math.atan2(-dir.y, -dir.x);
    // albero a camme
    const cam = pivot(camId, camC.x, camC.y);
    cam.add(cylZ(0.0095, 0.35, mats.steel, [0, 0, 0], 14));
    const lobeGeo = camLobeGeo(BASE_R, LIFT, 0.011);
    for (let i = 0; i < 3; i++) {
      const ws = (center - PHASE[i]) / 2;
      for (const dz of [-0.015, 0.015]) {
        cam.add(mesh(lobeGeo, mats.steel, [0, 0, BORES[i] + dz], [0, 0, beta + deg(ws)]));
      }
      cam.add(cylZ(0.013, 0.012, mats.steel, [0, 0, BORES[i] + 0.042], 16));
    }
    cam.add(mesh(gearGeo(0.03, 34, 0.007, 0.003, 0.01), mats.steel, [0, 0, -0.175]));
    anim.push((w) => { cam.rotation.z = -deg(w) / 2; });
    // valvole (si muovono), molle e punterie
    for (let i = 0; i < 3; i++) {
      for (const dz of [-0.015, 0.015]) {
        const z = BORES[i] + dz;
        const s0 = new V3(seat.x, seat.y, z);
        const t0 = new V3(tip.x, tip.y, z);
        const v = new THREE.Group();
        v.add(cylBetween([s0.x, s0.y, z], [t0.x, t0.y, z], 0.0028, mats.valve, 8));
        const headTop = s0.clone().addScaledVector(dir, 0.006);
        v.add(cylBetween([s0.x, s0.y, z], [headTop.x, headTop.y, z], side < 0 ? 0.0145 : 0.0125, mats.valve, 20, 0.004));
        P(vId).add(v);
        const b = new THREE.Group();
        const bTop = t0.clone().addScaledVector(dir, 0.006);
        const bBot = t0.clone().addScaledVector(dir, -0.008);
        b.add(cylBetween([bBot.x, bBot.y, z], [bTop.x, bTop.y, z], 0.0135, mats.steel, 20));
        P('punterie').add(b);
        const sp0 = t0.clone().addScaledVector(dir, -0.045);
        const sp1 = t0.clone().addScaledVector(dir, -0.011);
        add('molle_valvole', spring([sp0.x, sp0.y, z], [sp1.x, sp1.y, z], 0.0105, 0.0014, 6, mats.springSteel, 5));
        const ret = t0.clone().addScaledVector(dir, -0.011);
        add('molle_valvole', cylBetween([ret.x, ret.y, z], [ret.x + dir.x * 0.003, ret.y + dir.y * 0.003, z], 0.012, mats.steel, 16));
        anim.push((w) => {
          const c = (((w + PHASE[i]) % 720) + 720) % 720;
          let d = ((c - center) % 720 + 1080) % 720 - 360;
          const lift = Math.abs(d) < 120 ? LIFT * Math.cos((Math.PI * d) / 240) ** 2 : 0;
          v.position.set(-dir.x * lift, -dir.y * lift, 0);
          b.position.copy(v.position);
        });
      }
    }
  }
  // candele e bobine
  for (const z of BORES) {
    add('candele', cylBetween(E(0.17, 0, z), E(0.2, 0, z), 0.007, mats.steel, 6));
    add('candele', cylBetween(E(0.2, 0, z), E(0.215, 0, z), 0.0085, mats.chrome, 12));
    add('candele', cylBetween(E(0.215, 0, z), E(0.33, 0, z), 0.0095, mats.coil, 14));
    add('candele', rbox(0.04, 0.02, 0.026, 0.005, mats.coil, E(0.34, 0, z), tilt));
  }

  // --- catena di distribuzione e tendicatena (lato sinistro, z = -0.175)
  {
    const z = -0.175;
    const ci = camInfo[-1].camC;
    const ce = camInfo[1].camC;
    const toSt = (p) => {
      const dx = p.x - CRANK[0];
      const dy = p.y - CRANK[1];
      return [dx * U[0] + dy * U[1], dx * W[0] + dy * W[1]];
    };
    const [ti, si] = toSt(ci);
    const [te, se] = toSt(ce);
    const rc = 0.034;
    const loop = [];
    const addArc = (t0, s0, r, a0, a1, n) => {
      for (let k = 0; k <= n; k++) {
        const a = a0 + (a1 - a0) * (k / n);
        loop.push(E(t0 + r * Math.cos(a), s0 + r * Math.sin(a), z));
      }
    };
    // angolo a misurato in (t, s): a=0 -> verso la testa, a=90 -> verso lo scarico
    addArc(0, 0, 0.02, deg(100), deg(260), 5); // albero motore: dal lato scarico, sotto, al lato aspirazione
    addArc(ti, si, rc, deg(-100), deg(-10), 4); // camma aspirazione: lato posteriore e sopra
    addArc(te, se, rc, deg(10), deg(100), 4); // camma scarico: sopra e lato anteriore
    add('catena_distr', tube(loop, 0.0045, mats.darkSteel, { closed: true, segs: 160, radial: 6 }));
    // tendicatena: pattino sul ramo posteriore (aspirazione)
    add('tendicatena', tube([E(0.04, -0.03, z + 0.008), E(0.13, -0.042, z + 0.008), E(0.22, -0.05, z + 0.008)], 0.006, mats.plastic, { segs: 16, radial: 6 }));
    add('tendicatena', tube([E(0.04, 0.03, z + 0.008), E(0.13, 0.04, z + 0.008), E(0.22, 0.048, z + 0.008)], 0.005, mats.plastic, { segs: 16, radial: 6 }));
    add('tendicatena', cylBetween(E(0.12, -0.05, z + 0.008), E(0.12, -0.1, z + 0.008), 0.009, mats.alu, 12));
  }

  // --- coperchio testa
  add('coperchio_testa', rbox(0.17, 0.045, 0.33, 0.02, mats.engineDark, E(0.3075), tilt));
  for (const z of BORES) add('coperchio_testa', cylBetween(E(0.325, 0, z), E(0.336, 0, z), 0.016, mats.engineCover, 16));
  for (const z of [-0.06, 0.06]) add('coperchio_testa', rbox(0.12, 0.006, 0.006, 0.002, mats.engineCover, E(0.331, 0, z), tilt));

  // --- manovellismo (animato)
  {
    const crank = pivot('albero', CRANK[0], CRANK[1]);
    crank.add(cylZ(0.018, 0.4, mats.steel, [0, 0, 0], 20));
    for (let i = 0; i < 3; i++) {
      const th = deg(PHASE[i] % 360);
      const pin = [THROW * (U[0] * Math.cos(th) + W[0] * Math.sin(th)), THROW * (U[1] * Math.cos(th) + W[1] * Math.sin(th))];
      const pa = Math.atan2(pin[1], pin[0]);
      const web = new THREE.Shape();
      web.absarc(0, 0, 0.052, pa + Math.PI * 0.55, pa + Math.PI * 1.45, false);
      web.absarc(pin[0], pin[1], 0.021, pa - Math.PI / 2, pa + Math.PI / 2, false);
      web.closePath();
      const wg = flatGeo(web, 0.012, 24);
      for (const dz of [-0.029, 0.029]) crank.add(mesh(wg, mats.steel, [0, 0, BORES[i] + dz]));
      crank.add(cylZ(0.0135, 0.048, mats.chrome, [pin[0], pin[1], BORES[i]], 16));
    }
    crank.add(mesh(gearGeo(0.045, 36, 0.014, 0.004, 0.018), mats.steel, [0, 0, 0.19]));
    crank.add(mesh(gearGeo(0.018, 17, 0.008, 0.003), mats.steel, [0, 0, -0.175]));
    anim.push((w) => { crank.rotation.z = -deg(w); });

    // bielle e pistoni
    for (let i = 0; i < 3; i++) {
      const z = BORES[i];
      const rod = new THREE.Group();
      rod.add(cylZ(0.021, 0.022, mats.steel, [0, 0, 0], 24));
      rod.add(cylZ(0.012, 0.02, mats.steel, [0, ROD, 0], 16));
      rod.add(rbox(0.016, ROD - 0.02, 0.014, 0.004, mats.steel, [0, ROD / 2, 0]));
      rod.add(rbox(0.05, 0.012, 0.02, 0.004, mats.steel, [0, -0.02, 0]));
      rod.position.z = z;
      P('biella_' + (i + 1)).add(rod);

      const pis = new THREE.Group();
      const u = new V3(U[0], U[1], 0);
      const at = (t) => [u.x * t, u.y * t, 0];
      pis.add(cylBetween(at(-0.013), at(0.028), 0.0365, mats.piston, 32));
      for (const t of [0.017, 0.021, 0.0245]) {
        const ring = mesh(new THREE.TorusGeometry(0.0366, 0.0012, 6, 40), mats.darkSteel, at(t), [Math.PI / 2, 0, 0]);
        ring.rotateOnWorldAxis(new V3(0, 0, 1), -CYL_TILT);
        pis.add(ring);
      }
      pis.add(cylZ(0.0085, 0.056, mats.chrome, [0, 0, 0], 14));
      pis.position.z = z;
      P('pistone_' + (i + 1)).add(pis);

      anim.push((w) => {
        const th = deg(w + PHASE[i]);
        const c = Math.cos(th);
        const s = Math.sin(th);
        const px = CRANK[0] + THROW * (U[0] * c + W[0] * s);
        const py = CRANK[1] + THROW * (U[1] * c + W[1] * s);
        const tPin = THROW * c + Math.sqrt(ROD * ROD - (THROW * s) ** 2);
        const qx = CRANK[0] + U[0] * tPin;
        const qy = CRANK[1] + U[1] * tPin;
        rod.position.set(px, py, z);
        rod.rotation.z = Math.atan2(qy - py, qx - px) - Math.PI / 2;
        pis.position.set(qx, qy, z);
      });
    }
  }

  // --- contralbero (gira al contrario)
  {
    const bal = pivot('contralbero', BAL[0], BAL[1]);
    bal.add(cylZ(0.012, 0.36, mats.steel, [0, 0, 0], 14));
    const half = new THREE.Shape();
    half.absarc(0, 0, 0.032, 0, Math.PI, false);
    half.closePath();
    const hg = flatGeo(half, 0.025, 20);
    for (const z of [-0.1, 0.1]) bal.add(mesh(hg, mats.steel, [0, 0, z]));
    bal.add(mesh(gearGeo(0.045, 36, 0.012, 0.004, 0.012), mats.steel, [0, 0, 0.165]));
    anim.push((w) => { bal.rotation.z = deg(w); });
  }

  // --- cambio
  {
    const prim = pivot('albero_primario', CL[0], CL[1]);
    prim.add(cylZ(0.011, 0.3, mats.steel, [0, 0, 0.055], 14));
    const sec = new THREE.Group();
    sec.position.set(OUT[0], OUT[1], 0);
    P('albero_secondario').add(sec);
    sec.add(cylZ(0.012, 0.2, mats.steel, [0, 0, -0.015], 14));
    const pairs = [[0.028, 0.078], [0.036, 0.07], [0.043, 0.063], [0.048, 0.058], [0.052, 0.054], [0.055, 0.051]];
    pairs.forEach(([r1, r2], k) => {
      const z = -0.075 + k * 0.025;
      prim.add(mesh(gearGeo(r1 - 0.002, Math.round(r1 * 600), 0.013, 0.003, 0.011), mats.steel, [0, 0, z]));
      sec.add(mesh(gearGeo(r2 - 0.002, Math.round(r2 * 600), 0.013, 0.003, 0.012), mats.steel, [0, 0, z]));
    });
    anim.push((w) => { prim.rotation.z = deg(w) / 2; });
    // selettore
    const drum = [-0.17, 0.47];
    add('selettore', cylZ(0.02, 0.17, mats.darkSteel, [drum[0], drum[1], 0], 20));
    for (const [z, tgt] of [[-0.035, OUT], [0.015, CL], [0.04, OUT]]) {
      const tx = tgt[0] + (drum[0] - tgt[0]) * 0.35;
      const ty = tgt[1] + (drum[1] - tgt[1]) * 0.35;
      add('selettore', plateBetween([drum[0], drum[1], z], [tx, ty, z], 0.01, 0.006, mats.alu));
    }
    add('selettore', cylBetween([drum[0], drum[1] - 0.04, -0.09], [drum[0], drum[1] - 0.04, 0.09], 0.006, mats.steel, 10));
  }

  // --- frizione (lato destro, animata)
  {
    const zc = 0.19;
    const spin = [];
    const mk = (id) => { const g = pivot(id, CL[0], CL[1]); spin.push(g); return g; };
    const camp = mk('campana');
    camp.add(mesh(gearGeo(0.089, 72, 0.012, 0.0035, 0.03), mats.steel, [0, 0, zc]));
    camp.add(ringZ(0.075, 0.03, 0.004, mats.alu, [0, 0, zc + 0.008]));
    camp.add(ringZ(0.075, 0.071, 0.034, mats.alu, [0, 0, zc + 0.027], 64));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      camp.add(rbox(0.012, 0.006, 0.03, 0.002, mats.alu, [Math.cos(a) * 0.074, Math.sin(a) * 0.074, zc + 0.027], [0, 0, a + Math.PI / 2]));
    }
    const hub = mk('mozzo_frizione');
    hub.add(mesh(gearGeo(0.044, 40, 0.03, 0.002, 0.011), mats.darkSteel, [0, 0, zc + 0.027]));
    hub.add(cylZ(0.016, 0.04, mats.steel, [0, 0, zc + 0.025], 16));
    const plates = mk('dischi_frizione');
    for (let k = 0; k < 13; k++) {
      const z = zc + 0.012 + k * 0.0023;
      if (k % 2 === 0) plates.add(ringZ(0.0695, 0.048, 0.0017, mats.friction, [0, 0, z], 48));
      else plates.add(ringZ(0.066, 0.0445, 0.0015, mats.steel, [0, 0, z], 48));
    }
    const pp = mk('spingidisco');
    pp.add(ringZ(0.066, 0.014, 0.005, mats.alu, [0, 0, zc + 0.0455], 48));
    pp.add(cylZ(0.014, 0.012, mats.steel, [0, 0, zc + 0.05], 16));
    const sp = mk('molle_frizione');
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const x = Math.cos(a) * 0.032;
      const y = Math.sin(a) * 0.032;
      sp.add(spring([x, y, zc + 0.048], [x, y, zc + 0.064], 0.0065, 0.0012, 5, mats.springSteel, 5));
      sp.add(cylZ(0.0045, 0.005, mats.chrome, [x, y, zc + 0.066], 6));
    }
    anim.push((w) => { for (const g of spin) g.rotation.z = deg(w) / 2; });
  }
  add('coperchio_frizione', cylZ(0.1, 0.03, mats.engineCover, [CL[0], CL[1], 0.271], 48));
  add('coperchio_frizione', ringZ(0.1, 0.09, 0.016, mats.engineCover, [CL[0], CL[1], 0.25], 48));
  add('coperchio_frizione', cylZ(0.04, 0.01, mats.engineDark, [CL[0], CL[1], 0.29], 32));
  add('coperchio_frizione', ringZ(0.05, 0.045, 0.024, mats.engineCover, [0.1, 0.44, 0.2], 32));

  // --- alternatore (sinistra) e motorino
  {
    const rot = pivot('rotore', CRANK[0], CRANK[1]);
    rot.add(ringZ(0.062, 0.058, 0.03, mats.steel, [0, 0, -0.205], 48));
    rot.add(ringZ(0.062, 0.015, 0.004, mats.steel, [0, 0, -0.19], 48));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      rot.add(rbox(0.012, 0.004, 0.026, 0.001, mats.engineDark, [Math.cos(a) * 0.055, Math.sin(a) * 0.055, -0.206], [0, 0, a + Math.PI / 2]));
    }
    anim.push((w) => { rot.rotation.z = -deg(w); });
    add('statore', cylZ(0.022, 0.024, mats.darkSteel, [CRANK[0], CRANK[1], -0.208], 24));
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2;
      add('statore', rbox(0.026, 0.011, 0.02, 0.003, mats.copper, [CRANK[0] + Math.cos(a) * 0.036, CRANK[1] + Math.sin(a) * 0.036, -0.208], [0, 0, a]));
    }
    add('motorino', cylBetween([0.0, 0.598, -0.03], [0.0, 0.598, -0.15], 0.03, mats.engineDark, 24));
    add('motorino', cylBetween([0.0, 0.598, -0.15], [0.0, 0.598, -0.162], 0.026, mats.alu, 24));
    add('motorino', cylBetween([0.0, 0.628, -0.13], [0.0, 0.64, -0.13], 0.006, mats.copper, 8));
  }
  add('coperchio_alternatore', cylZ(0.08, 0.03, mats.engineCover, [CRANK[0], CRANK[1], -0.237], 48));
  add('coperchio_alternatore', ringZ(0.08, 0.07, 0.02, mats.engineCover, [CRANK[0], CRANK[1], -0.215], 48));
  add('coperchio_alternatore', rbox(0.13, 0.11, 0.02, 0.01, mats.engineDark, [OUT[0], OUT[1], -0.127]));

  // --- lubrificazione
  add('filtro_olio', cylBetween([0.275, 0.385, 0.06], [0.345, 0.365, 0.06], 0.036, mats.oilFilter, 28));
  add('filtro_olio', cylBetween([0.34, 0.366, 0.06], [0.35, 0.364, 0.06], 0.03, mats.alu, 28));
  add('pompa_olio', rbox(0.06, 0.045, 0.05, 0.008, mats.engineCover, [0.04, 0.36, 0.07]));
  add('pompa_olio', mesh(gearGeo(0.022, 20, 0.01, 0.003), mats.steel, [0.04, 0.36, 0.1]));
  add('pescante', tube([[0.04, 0.34, 0.07], [0.05, 0.31, 0.05], [0.06, 0.29, 0.02]], 0.007, mats.alu, { segs: 12, radial: 8 }));
  add('pescante', rbox(0.06, 0.008, 0.05, 0.003, mats.darkSteel, [0.06, 0.285, 0.02]));

  // ===================== ALIMENTAZIONE
  add('airbox', rbox(0.25, 0.08, 0.27, 0.025, mats.plastic, [-0.04, 0.765, 0]));
  add('airbox', cylBetween([0.07, 0.77, 0.08], [0.3, 0.8, 0.12], 0.025, mats.plastic, 16));
  for (const z of BORES) {
    const a = E(0.237, -0.105, z);
    add('corpi_farfallati', cylBetween(a, [0.03, 0.765, z], 0.022, mats.alu, 18));
    add('corpi_farfallati', cylBetween([0.05, 0.735, z + 0.03], [0.065, 0.765, z + 0.03], 0.007, mats.plastic, 8));
  }
  add('corpi_farfallati', cylBetween([0.04, 0.73, -0.14], [0.04, 0.73, 0.14], 0.006, mats.alu, 8));

  // ===================== RADIATORE
  {
    const R = 'radiatore';
    const rot = [0, 0, deg(12)];
    add(R, rbox(0.035, 0.3, 0.36, 0.006, mats.radiator, [0.375, 0.665, 0], rot));
    for (let k = 0; k < 22; k++) {
      const y = 0.53 + k * 0.0128;
      const x = 0.375 - (y - 0.665) * Math.tan(deg(12)) + 0.018;
      add(R, rbox(0.004, 0.004, 0.34, 0.001, mats.engineDark, [x, y, 0], rot));
    }
    for (const s of [LEFT, RIGHT]) add(R, rbox(0.045, 0.31, 0.025, 0.006, mats.engineDark, [0.375, 0.665, s * 0.19], rot));
    add(R, cylBetween([0.35, 0.665, 0], [0.33, 0.66, 0], 0.11, mats.plastic, 32));
    add(R, cylBetween([0.33, 0.66, 0], [0.32, 0.658, 0], 0.03, mats.engineDark, 20));
    add(R, tube([[0.39, 0.8, 0.13], [0.34, 0.78, 0.13], E(0.25, 0.115, 0.14)], 0.014, mats.hose, { segs: 16 }));
    add(R, tube([[0.4, 0.53, LEFT * 0.12], [0.34, 0.48, LEFT * 0.14], [0.28, 0.47, LEFT * 0.17]], 0.016, mats.hose, { segs: 16 }));
  }

  // ===================== SCARICO (tavola 18784)
  // 3 collettori che scendono davanti al motore, si uniscono sotto e finiscono in un silenziatore a scatola
  // sotto il motore; uscita corta e inclinata sul lato destro davanti alla ruota.
  {
    BORES.forEach((z, i) => {
      add('collettori', tube([
        E(0.205, 0.11, z), [0.31, 0.58, z * 1.05], [0.335, 0.48, z * 1.0], [0.315, 0.32, z * 0.75],
        [0.24, 0.23, z * 0.4 + 0.02], [0.14, 0.205, 0.03 + i * 0.004], [0.08, 0.2, 0.04],
      ], 0.019, mats.header, { segs: 80, radial: 14 }));
      add('collettori', cylBetween(E(0.205, 0.112, z), E(0.204, 0.122, z), 0.026, mats.alu, 6));
    });
    add('collettori', tube([[0.08, 0.2, 0.04], [0.03, 0.2, 0.045]], 0.03, mats.header, { segs: 6, radial: 16 }));
    // scatola del silenziatore (con catalizzatore) sotto motore e perno forcellone
    const boxHW = (x) => 0.1 * (1 - 0.25 * clamp01((x + 0.2) / 0.12));
    add('silenziatore', mesh(pillowGeo(
      [[0.04, 0.235], [-0.08, 0.25], [-0.24, 0.26], [-0.31, 0.255], [-0.32, 0.18], [-0.26, 0.16], [-0.08, 0.165], [0.04, 0.18]],
      boxHW, { p: 6 },
    ), mats.trim, [0, 0, 0.05]));
    add('silenziatore', cylBetween([0.05, 0.21, 0.045], [0.0, 0.21, 0.05], 0.034, mats.header, 20));
    // copertura dell'uscita: tronco inclinato verso dietro a destra
    add('terminale', cylBetween([-0.29, 0.235, 0.11], [-0.385, 0.27, 0.125], 0.042, mats.steel, 24, 0.036));
    add('terminale', cylBetween([-0.385, 0.27, 0.125], [-0.39, 0.272, 0.126], 0.03, mats.engineDark, 20));
    add('paracalore', mesh(sidePanel(
      [[0.03, 0.17], [-0.3, 0.17], [-0.33, 0.2], [-0.3, 0.165], [0.03, 0.16]],
      0.004, RIGHT, () => 0.16, { smooth: false },
    ), mats.trim));
    add('paracalore', rbox(0.34, 0.006, 0.18, 0.003, mats.trim, [-0.14, 0.155, 0.05], [0, 0, deg(-2)]));
    add('sonde_lambda', cylBetween([0.3, 0.33, 0.0], [0.36, 0.34, 0.0], 0.008, mats.steel, 6));
    add('sonde_lambda', tube([[0.36, 0.34, 0], [0.4, 0.4, 0.05], [0.38, 0.5, 0.1]], 0.003, mats.hose, { segs: 12, radial: 6 }));
    add('sonde_lambda', cylBetween([-0.05, 0.255, 0.05], [-0.05, 0.29, 0.06], 0.008, mats.steel, 6));
    add('sonde_lambda', tube([[-0.05, 0.29, 0.06], [-0.03, 0.36, 0.1], [0.0, 0.45, 0.12]], 0.003, mats.hose, { segs: 12, radial: 6 }));
  }


  // ===================== SERBATOIO, COPERTURE E PANNELLI GINOCCHIA (tavole 18779 e 18778)
  // misure prese dalla foto laterale ufficiale (scala 3,21 mm/pixel, interasse 1425 mm)
  const tankHW = (x, y) => (0.168 - 0.055 * clamp01((0.05 - x) / 0.19)) * (1 - 0.3 * clamp01((y - 0.87) / 0.1));
  const tankGeo = pillowGeo(
    [[0.37, 0.895], [0.33, 0.945], [0.22, 0.968], [0.1, 0.963], [0.0, 0.935], [-0.09, 0.875], [-0.135, 0.81], [-0.08, 0.785],
      [0.08, 0.795], [0.24, 0.83], [0.35, 0.86]],
    tankHW, { p: 2.6 },
  );
  add('serbatoio_corpo', mesh(tankGeo, mats.darkSteel, [0, -0.004, 0], [0, 0, 0], [0.985, 0.99, 0.96]));
  add('serbatoio_corpo', cylBetween([0.175, 0.955, 0], [0.175, 0.981, 0], 0.03, mats.alu, 32));
  add('serbatoio_corpo', cylBetween([0.175, 0.981, 0], [0.175, 0.984, 0], 0.022, mats.engineDark, 32));
  add('pompa_benzina', cylBetween([0.04, 0.79, 0], [0.04, 0.92, 0], 0.04, mats.plastic, 28));
  add('pompa_benzina', cylBetween([0.04, 0.78, 0], [0.04, 0.79, 0], 0.062, mats.alu, 32));
  add('pompa_benzina', plateBetween([0.06, 0.8, 0.03], [0.16, 0.82, 0.07], 0.012, 0.004, mats.alu));
  add('pompa_benzina', tube([[0.04, 0.785, 0.03], [0.1, 0.76, 0.06], [0.12, 0.74, 0.12]], 0.004, mats.hose, { segs: 12, radial: 6 }));
  const coverCut = (keep) => cutGeo(tankGeo, keep, 0.004, 0.003);
  add('copertura_serb_sx', mesh(coverCut((x, y, z) => z < 0 && x < 0.27 && Math.hypot(x - 0.175, z) > 0.034), mats.paint));
  add('copertura_serb_dx', mesh(coverCut((x, y, z) => z >= 0 && x < 0.27 && Math.hypot(x - 0.175, z) > 0.034), mats.paint));
  add('copertura_serb_centrale', mesh(coverCut((x) => x >= 0.27), mats.accent));
  for (const s of [LEFT, RIGHT]) {
    const tz = (x, y) => tankHW(x, y) * Math.pow(1 - Math.pow(clamp01((y - 0.84) / 0.13), 2.6), 1 / 2.6) + 0.012;
    add('paracolpi_serb', mesh(sidePanel(
      [[0.14, 0.925], [0.02, 0.918], [-0.08, 0.875], [-0.125, 0.815], [-0.06, 0.8], [0.06, 0.82], [0.16, 0.87]],
      0.008, s, tz,
    ), mats.seat));
  }

  // ===================== SELLE E CODONE (tavole 18705 e 18703)
  add('sella_pilota', mesh(pillowGeo(
    [[-0.075, 0.79], [-0.15, 0.812], [-0.3, 0.823], [-0.425, 0.836], [-0.455, 0.865], [-0.46, 0.8], [-0.3, 0.765], [-0.12, 0.765]],
    (x) => 0.135 * (0.7 + 0.3 * clamp01((-x - 0.08) / 0.15)), { p: 4 },
  ), mats.seat));
  add('sella_passeggero', mesh(pillowGeo(
    [[-0.46, 0.872], [-0.5, 0.9], [-0.62, 0.925], [-0.735, 0.935], [-0.75, 0.918], [-0.62, 0.895], [-0.48, 0.862]],
    (x) => 0.085 * (1 - 0.4 * clamp01((-x - 0.5) / 0.25)), { p: 4 },
  ), mats.seat));
  const tailHW = (x) => 0.14 * (1 - 0.55 * clamp01((-x - 0.3) / 0.48));
  const tailGeo = pillowGeo(
    [[-0.12, 0.785], [-0.3, 0.795], [-0.45, 0.845], [-0.6, 0.885], [-0.72, 0.912], [-0.785, 0.922], [-0.78, 0.895],
      [-0.63, 0.83], [-0.46, 0.745], [-0.3, 0.71], [-0.15, 0.73]],
    tailHW, { p: 3.2 },
  );
  add('codone_sx', mesh(cutGeo(tailGeo, (x, y, z) => z < 0, 0, 0.003), mats.paint));
  add('codone_dx', mesh(cutGeo(tailGeo, (x, y, z) => z >= 0, 0, 0.003), mats.paint));
  add('sottocodone', mesh(pillowGeo(
    [[-0.15, 0.735], [-0.3, 0.715], [-0.46, 0.75], [-0.63, 0.835], [-0.765, 0.895], [-0.75, 0.87], [-0.6, 0.8], [-0.45, 0.715],
      [-0.3, 0.675], [-0.16, 0.695]],
    (x) => tailHW(x) * 0.85, { p: 4 },
  ), mats.plastic));
  for (const s of [LEFT, RIGHT]) {
    add('riempimenti_sottocodone', mesh(sidePanel(
      [[-0.3, 0.765], [-0.48, 0.81], [-0.66, 0.87], [-0.775, 0.9], [-0.76, 0.885], [-0.63, 0.83], [-0.46, 0.75], [-0.31, 0.715]],
      0.006, s, (x) => tailHW(x) * 0.93 + 0.004, { smooth: false },
    ), mats.accent));
    add('riempimenti_sottocodone', mesh(sidePanel(
      [[-0.33, 0.745], [-0.5, 0.79], [-0.68, 0.855], [-0.68, 0.849], [-0.5, 0.783], [-0.33, 0.738]],
      0.004, s, (x) => tailHW(x) * 0.93 + 0.008, { smooth: false },
    ), mats.stripe));
  }

  // ===================== CUPOLINO (tavola 18706)
  // muso a cuneo: le sezioni si stringono in avanti, vista dall'alto e' una "V" con i fari sulle facce
  const NOSE_TOP = [[0.55, 0.96], [0.62, 0.945], [0.68, 0.915], [0.74, 0.875], [0.79, 0.825], [0.825, 0.77], [0.845, 0.715], [0.852, 0.69]];
  const NOSE_BOT = [[0.55, 0.76], [0.6, 0.705], [0.66, 0.672], [0.72, 0.66], [0.78, 0.662], [0.82, 0.672], [0.845, 0.685], [0.852, 0.69]];
  const NOSE_HW = [[0.55, 0.235], [0.62, 0.222], [0.68, 0.198], [0.73, 0.168], [0.77, 0.14], [0.8, 0.112], [0.825, 0.08], [0.842, 0.045], [0.852, 0.012]];
  const noseSec = (x) => ({ top: lerpTable(NOSE_TOP, x), bot: lerpTable(NOSE_BOT, x), hw: lerpTable(NOSE_HW, x), p: 2.6 - 0.5 * clamp01((x - 0.7) / 0.15) });
  const noseHW = (x, y) => {
    const { top, bot, hw, p } = noseSec(Math.min(0.852, Math.max(0.55, x)));
    const t = clamp01(Math.abs((y - (top + bot) / 2) / ((top - bot) / 2 + 1e-6)));
    return hw * Math.pow(1 - Math.pow(t, p), 1 / p);
  };
  const noseX = (y, z) => {
    let lo = 0.55;
    let hi = 0.852;
    for (let i = 0; i < 30; i++) {
      const m = (lo + hi) / 2;
      if (noseHW(m, y) > Math.abs(z)) lo = m; else hi = m;
    }
    return lo;
  };
  // guscio verniciato: aperto dietro (x < 0.57) e sotto la punta, dove c'e' la finitura nera
  const noseGeo = loftGeo(0.55, 0.852, 40, noseSec);
  add('cupolino_guscio', mesh(cutGeo(noseGeo, (x, y) => x > 0.565 && !(y < 0.676 && x > 0.74), 0, 0.003), mats.paint));
  add('finitura_cupolino', mesh(cutGeo(noseGeo, (x, y) => y < 0.676 && x > 0.74, 0.002, 0.003), mats.plastic));
  add('presa_aria_ant', mesh(surfacePatch([[-0.014, 0.69], [0.014, 0.69], [0.016, 0.755], [-0.016, 0.755]], noseX, 0.002), mats.plastic));
  add('presa_aria_ant', tube([[0.82, 0.722, 0], [0.75, 0.73, 0], [0.62, 0.76, 0], [0.52, 0.78, 0]], 0.022, mats.plastic, { segs: 24, radial: 14 }));
  for (const s of [LEFT, RIGHT]) {
    const zz = (pts) => pts.map(([z, y]) => [s * z, y]);
    add('cornici_fari', mesh(surfacePatch(zz([[0.022, 0.752], [0.08, 0.77], [0.15, 0.8], [0.16, 0.818], [0.08, 0.792], [0.02, 0.768]]), noseX, 0.002), mats.accent));
    add('cornici_fari', mesh(surfacePatch(zz([[0.02, 0.698], [0.06, 0.703], [0.15, 0.748], [0.155, 0.785], [0.1, 0.77], [0.022, 0.735]]), noseX, 0.003), mats.engineDark));
    add('faro', mesh(surfacePatch(zz([[0.03, 0.706], [0.065, 0.71], [0.142, 0.752], [0.146, 0.774], [0.1, 0.76], [0.03, 0.728]]), noseX, 0.0055), mats.lensWhite));
    add('faro', mesh(surfacePatch(zz([[0.035, 0.738], [0.12, 0.768], [0.12, 0.772], [0.035, 0.742]]), noseX, 0.007), mats.lensAmber));
    add('faro', cylBetween([noseX(0.73, s * 0.08) - 0.06, 0.73, s * 0.08], [noseX(0.73, s * 0.08) - 0.005, 0.735, s * 0.085], 0.025, mats.engineDark, 16));
    // pannelli interni laterali (li vede il pilota)
    add('pannelli_interni_cupolino', mesh(sidePanel(
      [[0.64, 0.93], [0.56, 0.945], [0.55, 0.78], [0.6, 0.7], [0.66, 0.68]],
      0.006, s, (x, y) => noseHW(x, y) - 0.012, { smooth: false },
    ), mats.accent));
    add('carenini_cannotto', rbox(0.09, 0.07, 0.012, 0.004, mats.accent, [0.47, 0.89, s * 0.075], [0, s * deg(-12), deg(-24)]));
    // frecce anteriori sui fianchi della carena
    add('frecce_ant', cylBetween([0.66, 0.705, s * 0.2], [0.66, 0.705, s * 0.24], 0.006, mats.plastic, 8));
    add('frecce_ant', rbox(0.035, 0.014, 0.02, 0.006, mats.lensAmber, [0.668, 0.705, s * 0.25]));
  }
  add('pannelli_interni_cupolino', rbox(0.01, 0.19, 0.34, 0.004, mats.accent, [0.565, 0.85, 0], [0, 0, deg(-12)]));
  add('supporto_parabrezza', mesh(pillowGeo(
    [[0.7, 0.905], [0.64, 0.94], [0.58, 0.958], [0.57, 0.945], [0.63, 0.925]],
    () => 0.12, { p: 4, K: 8 },
  ), mats.accent));
  add('parabrezza', mesh(pillowGeo(
    [[0.69, 0.912], [0.62, 0.985], [0.56, 1.035], [0.535, 1.04], [0.545, 1.0], [0.575, 0.958], [0.64, 0.94]],
    (x, y) => 0.15 * (1 - 0.35 * clamp01((y - 0.95) / 0.09)), { p: 3, K: 10 },
  ), mats.glass));
  // telaietto anteriore: tubi dal cannotto al muso, piastra per gli specchi
  for (const s of [LEFT, RIGHT]) {
    add('telaietto_ant', tube([fp(0.72, s * 0.04), [0.5, 0.94, s * 0.06], [0.62, 0.86, s * 0.08], [0.76, 0.76, s * 0.06]], 0.006, mats.frame, { segs: 24, radial: 8 }));
    add('telaietto_ant', tube([[0.5, 0.94, s * 0.06], [0.58, 0.9, s * 0.15], [0.62, 0.9, s * 0.19]], 0.005, mats.frame, { segs: 12, radial: 8 }));
  }
  add('telaietto_ant', plateBetween([0.6, 0.86, -0.08], [0.6, 0.86, 0.08], 0.03, 0.004, mats.frame));

  // ===================== CARENE LATERALI (tavola 18704)
  // la carena "avvolge": si stringe verso il muso, verso il serbatoio in alto e sotto verso il puntale
  const zf = (x, y) => {
    const mid = 0.215 - 0.06 * Math.pow(clamp01((0.5 - y) / 0.33), 1.5) - 0.025 * clamp01((0.2 - x) / 0.13);
    const top = mid - 0.04 * Math.pow(clamp01((y - 0.76) / 0.16), 1.5);
    const f = Math.max(Math.pow(clamp01((x - 0.46) / 0.28), 1.4), clamp01((x - 0.5) / 0.08) * clamp01((y - 0.82) / 0.08));
    return top * (1 - f) + (noseHW(x, y) + 0.01) * f;
  };
  for (const s of [LEFT, RIGHT]) {
    const k = s === LEFT ? 'sx' : 'dx';
    add('carena_est_' + k, mesh(sidePanel(
      [[0.63, 0.93], [0.52, 0.905], [0.4, 0.875], [0.33, 0.8], [0.27, 0.69], [0.31, 0.55], [0.36, 0.4], [0.39, 0.22],
        [0.44, 0.38], [0.52, 0.48], [0.62, 0.565], [0.74, 0.66], [0.7, 0.8]],
      0.012, s, zf, { smooth: false, N: 200 },
    ), mats.paint));
    add('carena_int_' + k, mesh(sidePanel(
      [[0.42, 0.872], [0.25, 0.84], [0.1, 0.765], [0.085, 0.68], [0.17, 0.58], [0.26, 0.47], [0.34, 0.47], [0.31, 0.62], [0.34, 0.78]],
      0.008, s, (x, y) => zf(x, y) - 0.014, { smooth: false },
    ), mats.accent));
    add('carena_inf_' + k, mesh(sidePanel(
      [[0.38, 0.37], [0.25, 0.33], [0.1, 0.275], [-0.05, 0.25], [-0.03, 0.2], [0.2, 0.185], [0.39, 0.17], [0.39, 0.24]],
      0.01, s, (x, y) => zf(x, y) - 0.008, { smooth: false },
    ), mats.accent));
    add('carena_inf_' + k, mesh(sidePanel(
      [[0.37, 0.362], [0.25, 0.326], [0.1, 0.272], [0.1, 0.264], [0.25, 0.318], [0.37, 0.354]],
      0.004, s, (x, y) => zf(x, y) - 0.002, { smooth: false },
    ), mats.stripe));
    add('deflettore_' + k, mesh(sidePanel(
      [[0.38, 0.878], [0.25, 0.852], [0.12, 0.8], [0.075, 0.76], [0.15, 0.775], [0.27, 0.815], [0.35, 0.845]],
      0.01, s, (x, y) => zf(x, y) + 0.004,
    ), mats.paint));
    add('riempimento_' + k, mesh(sidePanel(
      [[0.6, 0.86], [0.5, 0.84], [0.44, 0.8], [0.55, 0.79], [0.62, 0.81]],
      0.006, s, (x, y) => zf(x, y) + 0.006, { smooth: false },
    ), mats.accent));
    add('staffe_carena_' + k, plateBetween([0.38, 0.6, s * 0.2], [0.4, 0.62, s * 0.17], 0.03, 0.004, mats.frame));
    add('staffe_carena_' + k, plateBetween([0.3, 0.32, s * 0.15], [0.3, 0.36, s * 0.13], 0.025, 0.004, mats.frame));
  }
  // puntale: un guscio unico diviso in parte bassa e parte centrale/anteriore
  const bellyHW = (x) => 0.145 * (1 - 0.3 * clamp01((x - 0.2) / 0.2));
  const bellyGeo = pillowGeo(
    [[-0.27, 0.215], [0.0, 0.205], [0.2, 0.21], [0.33, 0.24], [0.4, 0.31], [0.395, 0.17], [0.31, 0.115], [0.0, 0.12], [-0.25, 0.155]],
    bellyHW, { p: 5 },
  );
  add('puntale_inf', mesh(cutGeo(bellyGeo, (x) => x < 0.26, 0, 0.003), mats.accent));
  add('puntale_centrale', mesh(cutGeo(bellyGeo, (x) => x >= 0.26, 0, 0.003), mats.accent));
  for (const s of [LEFT, RIGHT]) {
    add('puntale_inf', mesh(sidePanel(
      [[-0.25, 0.2], [0.05, 0.19], [0.24, 0.2], [0.24, 0.17], [0.05, 0.14], [-0.24, 0.165]],
      0.004, s, (x) => bellyHW(x) * 0.93 + 0.004, { smooth: false },
    ), mats.trim));
  }

  // ===================== SPECCHI (sulla carena)
  for (const s of [LEFT, RIGHT]) {
    add('specchi', cylBetween([0.63, 0.9, s * 0.2], [0.6, 0.985, s * 0.27], 0.008, mats.plastic, 10));
    add('specchi', mesh(new THREE.SphereGeometry(1, 24, 16), mats.plastic, [0.59, 0.995, s * 0.31], [0, s * deg(-8), 0], [0.03, 0.036, 0.068]));
    add('specchi', mesh(new THREE.CircleGeometry(1, 24), mats.mirror, [0.561, 0.995, s * 0.31], [0, -Math.PI / 2 + s * deg(-8), 0], [0.06, 0.03, 1]));
  }

  // ===================== STRUMENTAZIONE (cruscotto)
  {
    const tilt = [0, 0, deg(38)];
    const c = [0.53, 0.975, 0];
    add('display', rbox(0.026, 0.075, 0.13, 0.01, mats.plastic, c, tilt));
    const scr = mesh(new THREE.PlaneGeometry(0.105, 0.058), mats.screen, [c[0] - 0.0135 * Math.cos(deg(38)), c[1] - 0.0135 * Math.sin(deg(38)), 0], [0, -Math.PI / 2, 0]);
    scr.rotateOnWorldAxis(new V3(0, 0, 1), deg(38));
    add('display', scr);
    const bez = new THREE.Shape();
    bez.moveTo(-0.072, -0.044); bez.lineTo(0.072, -0.044); bez.lineTo(0.076, 0.046); bez.lineTo(-0.076, 0.046); bez.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-0.056, -0.031); hole.lineTo(-0.056, 0.031); hole.lineTo(0.056, 0.031); hole.lineTo(0.056, -0.031); hole.closePath();
    bez.holes.push(hole);
    const bm = mesh(flatGeo(bez, 0.008), mats.engineDark);
    bm.position.set(c[0] - 0.016 * Math.cos(deg(38)), c[1] - 0.016 * Math.sin(deg(38)), 0);
    bm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0, 0, 1), new V3(-Math.sin(deg(38)), Math.cos(deg(38)), 0), new V3(-Math.cos(deg(38)), -Math.sin(deg(38)), 0)));
    add('cornice_cruscotto', bm);
    for (const z of [-0.06, -0.045, 0.045, 0.06]) {
      add('cornice_cruscotto', rbox(0.004, 0.006, 0.008, 0.002, z < 0 ? mats.lensAmber : mats.screen, [bm.position.x - 0.004, bm.position.y + 0.035, z], tilt));
    }
    // staffa del cruscotto (i tubi del telaietto sono nel gruppo cupolino)
    add('staffa_cruscotto', plateBetween([0.52, 0.945, 0], [0.55, 0.93, 0], 0.11, 0.004, mats.frame));
    for (const z of [-0.04, 0.04]) add('staffa_cruscotto', cylBetween([0.535, 0.94, z], [0.535, 0.955, z], 0.008, mats.rubber, 10));
  }

  // ===================== PARAFANGHI E PORTATARGA (tavole 18720 e 18722)
  add('parafango_guscio', arcBand(FA, 0.312, 0.322, deg(15), deg(118), 0.125, mats.plastic));
  for (const s of [LEFT, RIGHT]) {
    add('parafango_guscio', cylBetween([FA[0] + 0.02, FA[1] + 0.29, s * 0.065], fp(0.18, s * 0.1), 0.006, mats.plastic, 8));
    add('protezioni_forcella', rbox(0.05, 0.075, 0.012, 0.004, mats.plastic, fp(0.07, s * 0.122), [0, 0, RAKE]));
  }
  add('vaschetta_batteria', mesh(pillowGeo(
    [[-0.22, 0.7], [-0.52, 0.72], [-0.6, 0.78], [-0.5, 0.75], [-0.24, 0.73]], () => 0.08, { p: 6 },
  ), mats.plastic));
  add('vaschetta_batteria', rbox(0.13, 0.02, 0.11, 0.004, mats.plastic, [-0.3, 0.69, 0]));
  add('portatarga_sup', plateBetween([-0.62, 0.81, 0], [-0.84, 0.705, 0], 0.07, 0.014, mats.plastic));
  add('portatarga_inf', plateBetween([-0.84, 0.705, 0], [-0.985, 0.625, 0], 0.06, 0.012, mats.plastic));
  add('targa', rbox(0.006, 0.12, 0.18, 0.003, mats.alu, [-1.0, 0.6, 0], [0, 0, deg(-12)]));
  add('targa', rbox(0.006, 0.02, 0.06, 0.003, mats.lensRed, [-0.99, 0.672, 0], [0, 0, deg(-12)]));

  // ===================== LUCI POSTERIORI
  add('fanale', rbox(0.016, 0.022, 0.1, 0.007, mats.lensRed, [-0.783, 0.903, 0], [0, 0, deg(-25)]));
  add('fanale', rbox(0.01, 0.01, 0.06, 0.004, mats.lensRed, [-0.785, 0.88, 0], [0, 0, deg(-25)]));
  // luce targa a LED e catadiottro (tavola 18690)
  add('fanale', rbox(0.02, 0.012, 0.04, 0.004, mats.plastic, [-0.975, 0.675, 0], [0, 0, deg(-12)]));
  add('fanale', rbox(0.004, 0.006, 0.03, 0.002, mats.lensWhite, [-0.982, 0.669, 0], [0, 0, deg(-12)]));
  for (const s of [LEFT, RIGHT]) {
    add('frecce_post', cylBetween([-0.93, 0.66, s * 0.03], [-0.93, 0.66, s * 0.1], 0.006, mats.plastic, 8));
    add('frecce_post', rbox(0.022, 0.016, 0.035, 0.006, mats.lensAmber, [-0.935, 0.66, s * 0.115]));
  }

  // ===================== IMPIANTO ELETTRICO
  add('batteria', rbox(0.11, 0.1, 0.09, 0.006, mats.battery, [-0.3, 0.745, 0]));
  add('batteria', cylBetween([-0.27, 0.795, 0.025], [-0.27, 0.805, 0.025], 0.008, mats.spring, 10));
  add('batteria', tube([[-0.27, 0.8, 0.025], [-0.1, 0.78, 0.07], [0.15, 0.78, 0.1], [0.4, 0.86, 0.06]], 0.006, mats.hose, { segs: 32, radial: 6 }));
  add('ecu', rbox(0.09, 0.025, 0.07, 0.006, mats.engineDark, [-0.48, 0.785, 0]));
  add('abs', rbox(0.07, 0.06, 0.065, 0.01, mats.alu, [-0.09, 0.62, LEFT * 0.09]));
  add('abs', rbox(0.035, 0.05, 0.035, 0.008, mats.engineDark, [-0.09, 0.62, LEFT * 0.135]));

  // ===================== CATENA (sinistra) con maglie
  {
    const z = LEFT * 0.105;
    const rf = 0.038; // pignone 15 denti, catena 520 (passo 5/8")
    const rr = 0.129; // corona 51 denti
    add('catena', mesh(gearGeo(rf - 0.004, 15, 0.008, 0.007, 0.012), mats.steel, [OUT[0], OUT[1], z]));
    const pts = [];
    for (let a = 90; a <= 270; a += 15) pts.push([RA[0] + Math.cos(deg(a)) * (rr + 0.003), RA[1] + Math.sin(deg(a)) * (rr + 0.003), z]);
    const b0 = pts[pts.length - 1];
    const fBot = [OUT[0], OUT[1] - rf - 0.003];
    for (let t = 0.2; t < 1; t += 0.2) pts.push([b0[0] + (fBot[0] - b0[0]) * t, b0[1] + (fBot[1] - b0[1]) * t, z]);
    for (let a = -90; a <= 90; a += 30) pts.push([OUT[0] + Math.cos(deg(a)) * (rf + 0.003), OUT[1] + Math.sin(deg(a)) * (rf + 0.003), z]);
    const fTop = pts[pts.length - 1];
    const rTop = pts[0];
    for (let t = 0.2; t < 1; t += 0.2) pts.push([fTop[0] + (rTop[0] - fTop[0]) * t, fTop[1] + (rTop[1] - fTop[1]) * t, z]);
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), true, 'catmullrom', 0.5);
    const n = Math.round(curve.getLength() / 0.015875);
    const links = new THREE.InstancedMesh(new RoundedBoxGeometry(0.0175, 0.009, 0.016, 2, 0.003), mats.darkSteel, n);
    links.castShadow = true;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const one = new V3(1, 1, 1);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const p = curve.getPointAt(t);
      const tg = curve.getTangentAt(t);
      q.setFromUnitVectors(new V3(1, 0, 0), tg);
      m.compose(p, q, one);
      links.setMatrixAt(i, m);
    }
    add('catena', links);
  }

  // ===================== PEDANE, LEVE, CAVALLETTO
  for (const s of [LEFT, RIGHT]) {
    const id = s === LEFT ? 'pedane_sx' : 'pedane_dx';
    add(id, mesh(solidGeo([[-0.14, 0.47], [-0.3, 0.405], [-0.32, 0.36], [-0.2, 0.36], [-0.12, 0.42]], 0.01, { bevel: 0.003, smooth: false }), mats.alu, [0, 0, s * 0.172]));
    add(id, cylBetween([-0.285, 0.375, s * 0.178], [-0.285, 0.375, s * 0.27], 0.011, mats.alu, 12));
    add(id, tube([[-0.5, 0.79, s * 0.1], [-0.48, 0.64, s * 0.13], [-0.47, 0.53, s * 0.15]], 0.01, mats.alu, { segs: 12 }));
    add(id, cylBetween([-0.47, 0.525, s * 0.15], [-0.47, 0.525, s * 0.225], 0.01, mats.rubber, 12));
    if (s === LEFT) {
      add(id, cylBetween([-0.27, 0.385, s * 0.195], [-0.12, 0.405, s * 0.205], 0.008, mats.alu, 10));
      add(id, cylBetween([-0.12, 0.405, s * 0.2], [-0.12, 0.405, s * 0.25], 0.008, mats.rubber, 10));
    }
    if (s === LEFT) add(id, cylBetween([-0.1, 0.4, s * 0.13], [-0.11, 0.42, s * 0.2], 0.006, mats.alu, 8));
  }
  add('pompa_post', cylBetween([-0.24, 0.41, RIGHT * 0.185], [-0.25, 0.5, RIGHT * 0.185], 0.012, mats.alu, 14));
  add('pompa_post', cylBetween([-0.245, 0.4, RIGHT * 0.185], [-0.24, 0.385, RIGHT * 0.185], 0.005, mats.steel, 8));
  add('serbatoio_freno_post', cylBetween([-0.29, 0.56, RIGHT * 0.15], [-0.29, 0.61, RIGHT * 0.15], 0.016, mats.plastic, 16));
  add('serbatoio_freno_post', cylBetween([-0.29, 0.61, RIGHT * 0.15], [-0.29, 0.618, RIGHT * 0.15], 0.018, mats.engineDark, 16));
  add('serbatoio_freno_post', tube([[-0.25, 0.5, RIGHT * 0.185], [-0.27, 0.54, RIGHT * 0.17], [-0.29, 0.56, RIGHT * 0.15]], 0.004, mats.hose, { segs: 10, radial: 6 }));
  add('pedale_freno', cylBetween([-0.27, 0.385, RIGHT * 0.195], [-0.12, 0.37, RIGHT * 0.205], 0.008, mats.alu, 10));
  add('pedale_freno', cylBetween([-0.12, 0.37, RIGHT * 0.2], [-0.12, 0.37, RIGHT * 0.25], 0.008, mats.rubber, 10));
  add('pedale_freno', cylZ(0.014, 0.012, mats.alu, [-0.27, 0.385, RIGHT * 0.19], 16));
  add('interruttore_stop', rbox(0.02, 0.03, 0.014, 0.004, mats.plastic, [-0.23, 0.43, RIGHT * 0.18]));
  add('interruttore_stop', spring([-0.23, 0.414, RIGHT * 0.18], [-0.24, 0.39, RIGHT * 0.19], 0.003, 0.0007, 6, mats.steel, 4));
  add('cavalletto', cylBetween([-0.13, 0.33, LEFT * 0.15], [-0.42, 0.29, LEFT * 0.175], 0.012, mats.frame, 12));
  add('cavalletto', rbox(0.05, 0.012, 0.035, 0.004, mats.frame, [-0.43, 0.285, LEFT * 0.176]));

  const animate = (w) => { for (const f of anim) f(w); };
  animate(30);
  return { root, parts, animate };
}
