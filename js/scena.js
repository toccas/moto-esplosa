// Scena: luce da studio, camera, pavimento, disegno e scelta del pezzo sotto il cursore.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ambiente, tono, GIRO, SCHERMO, MISTO } from './model.js';

// Strati di disegno: 0 = pezzi normali, 1 = gusci trasparenti interni, 2 = gusci trasparenti esterni.
export const STRATO = { normale: 0, interno: 1, esterno: 2, scelta: 3 };

/* ---------- sfondo e pavimento ---------- */
function sfondo() {
  const c = document.createElement('canvas'); c.width = 960; c.height = 600;
  const g = c.getContext('2d'), q = g.createRadialGradient(480, 270, 30, 480, 300, 620);
  q.addColorStop(0, '#8d9298'); q.addColorStop(0.5, '#6d7278'); q.addColorStop(1, '#41454a');
  g.fillStyle = q; g.fillRect(0, 0, 960, 600);
  const d = g.getImageData(0, 0, 960, 600); // un filo di grana, altrimenti la sfumatura si vede a fasce
  for (let i = 0; i < d.data.length; i += 4) { const r = (Math.random() - 0.5) * 3; for (let k = 0; k < 3; k++) d.data[i + k] += r; }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Il pavimento riceve solo l'ombra dei pezzi, calcolata insieme alla luce schermata.
function pavimento() {
  const g = new THREE.PlaneGeometry(7.5, 5.4, 190, 136).rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, opacity: 0.5, uniforms: { uSchermo: SCHERMO, uMisto: MISTO, forza: { value: 1 } },
    vertexShader: 'attribute vec2 ao; uniform float uMisto; varying float vAo; varying vec2 vP; void main() { vAo = mix(ao.x, ao.y, uMisto); vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uSchermo, forza; varying float vAo; varying vec2 vP; void main() { float b = (1.0 - smoothstep(2.4, 3.7, abs(vP.x))) * (1.0 - smoothstep(1.6, 2.65, abs(vP.y))), o = clamp(1.0 - vAo, 0.0, 1.0); gl_FragColor = vec4(vec3(0.012, 0.013, 0.015), min(0.86, o * sqrt(sqrt(o)) * 1.05) * b * uSchermo * forza); }',
  });
  const o = new THREE.Mesh(g, m); o.name = 'pavimento'; o.position.y = -0.001; o.renderOrder = -1; o.userData.sfuma = 7; return o;
}

/* ---------- gusci trasparenti ---------- */
// Si vede solo la superficie più vicina, più chiara verso i bordi: il pezzo resta riconoscibile ma lascia vedere dentro.
export function guscio(minimo, massimo) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { minimo: { value: minimo }, massimo: { value: massimo }, forza: { value: 1 } },
    vertexShader: 'varying vec3 vN, vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float minimo, massimo, forza; varying vec3 vN, vV; void main() { float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(0.90, 0.94, 0.98, mix(minimo, massimo, f * f) * forza); }',
  });
}
const SOLO_PROFONDITA = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });

/* ---------- scena ---------- */
export function creaScena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  tono(renderer);
  const scene = new THREE.Scene(); scene.background = sfondo(); scene.environment = ambiente(renderer);
  const suolo = pavimento(); scene.add(suolo);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.02, 60);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.1, minDistance: 0.12, maxDistance: 16, maxPolarAngle: Math.PI * 0.94, zoomToCursor: true, autoRotateSpeed: 1.1, zoomSpeed: 1.1 });

  const S = { renderer, scene, camera, controls, suolo, margini: { sx: 0, dx: 0, su: 0, giu: 0 }, gusci: false, scala: 1, w: 1, h: 1 };

  /* dimensioni e margini: la moto sta al centro della parte di schermo lasciata libera dai pannelli */
  const vista = { x: 0, y: 0 };
  S.ridimensiona = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, pr = Math.min(window.devicePixelRatio || 1, 2) * S.scala;
    if (w !== S.w || h !== S.h || Math.abs(renderer.getPixelRatio() - pr) > 1e-3) { S.w = w; S.h = h; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; }
    camera.setViewOffset(w, h, vista.x, vista.y, w, h);
  };
  S.avvicinaVista = k => { // porta il centro della vista verso quello voluto; true se si è mosso
    const m = S.margini, x = -(m.sx - m.dx) / 2, y = -(m.su - m.giu) / 2; if (Math.abs(vista.x - x) < 0.4 && Math.abs(vista.y - y) < 0.4) { if (vista.x === x && vista.y === y) return false; vista.x = x; vista.y = y; return true; }
    vista.x += (x - vista.x) * k; vista.y += (y - vista.y) * k; return true;
  };

  /* inquadratura: centro e distanza che fanno stare tutte le scatole nello spazio libero, guardando dalla direzione dir */
  const v = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3();
  S.inquadra = (scatole, dir, agio = 1.06) => {
    const Z = dir.clone().normalize(), m = S.margini, w = S.w, h = S.h, U = []; X.set(0, 1, 0).cross(Z); if (X.lengthSq() < 1e-6) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X);
    for (const b of scatole) for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z); U.push([v.dot(X), v.dot(Y), v.dot(Z)]); }
    const tv = Math.tan(camera.fov * Math.PI / 360), a = [tv * w / h * Math.max(0.3, (w - m.sx - m.dx) / w) / agio, tv * Math.max(0.3, (h - m.su - m.giu) / h) / agio];
    const estremi = f => { let p = Infinity, q = -Infinity; for (const u of U) { const t = f(u); if (t < p) p = t; if (t > q) q = t; } return [p, q]; }, c = [0, 1, 2].map(k => { const [p, q] = estremi(u => u[k]); return (p + q) / 2; }); let D = 0.1;
    for (let giro = 0; giro < 7; giro++) { D = 0.1; for (const u of U) D = Math.max(D, u[2] - c[2] + Math.abs(u[0] - c[0]) / a[0], u[2] - c[2] + Math.abs(u[1] - c[1]) / a[1]); for (const k of [0, 1]) { const [p, q] = estremi(u => (u[k] - c[k]) / (D - u[2] + c[2])); c[k] += (p + q) / 2 * D * 0.8; } } // si ricentra sull'immagine, non sullo spazio
    return { centro: new THREE.Vector3().addScaledVector(X, c[0]).addScaledVector(Y, c[1]).addScaledVector(Z, c[2]), dir: Z, distanza: D };
  };

  /* volo della camera attorno al centro, senza attraversare la moto */
  let volo = null, sospeso = null; const a = new THREE.Spherical(), b = new THREE.Spherical();
  S.vola = (meta, durata = 0.8) => {
    const { centro, dir, distanza } = meta; sospeso = null;
    a.setFromVector3(camera.position.clone().sub(controls.target)); b.setFromVector3(dir); b.radius = distanza; let dt = b.theta - a.theta; dt = Math.atan2(Math.sin(dt), Math.cos(dt)); if (b.phi < 0.02) dt = Math.atan2(Math.sin(-a.theta), Math.cos(-a.theta));
    volo = { meta, t: 0, durata: Math.max(durata, 1e-3), da: controls.target.clone(), a: centro.clone(), r0: Math.log(a.radius), r1: Math.log(b.radius), p0: a.phi, p1: b.phi, t0: a.theta, dt };
  };
  S.ferma = () => { sospeso = volo && volo.meta; volo = null; };
  S.riprendi = () => { if (sospeso) S.vola(sospeso, 0.45); }; // un clic senza trascinare non interrompe il volo
  S.inVolo = () => !!volo;
  S.avanza = dt => {
    if (!volo) return false; volo.t = Math.min(1, volo.t + dt / volo.durata); const t = volo.t, k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    controls.target.lerpVectors(volo.da, volo.a, k); a.set(Math.exp(volo.r0 + (volo.r1 - volo.r0) * k), THREE.MathUtils.clamp(volo.p0 + (volo.p1 - volo.p0) * k, 0.001, Math.PI - 0.001), volo.t0 + volo.dt * k); camera.position.setFromSpherical(a).add(controls.target); if (t >= 1) volo = null; return true;
  };
  controls.addEventListener('start', S.ferma);

  /* disegno: prima i pezzi pieni, poi i gusci trasparenti strato per strato */
  S.disegna = () => {
    S.ridimensiona(); GIRO.y = controls.getAzimuthalAngle(); camera.layers.set(STRATO.normale); renderer.autoClear = true; renderer.render(scene, camera); if (!S.gusci) return; // lo studio gira con chi guarda
    const sf = scene.background; scene.background = null; renderer.autoClear = false;
    for (const l of [STRATO.interno, STRATO.esterno]) { camera.layers.set(l); scene.overrideMaterial = SOLO_PROFONDITA; renderer.render(scene, camera); scene.overrideMaterial = null; renderer.render(scene, camera); }
    scene.background = sf; renderer.autoClear = true; camera.layers.set(STRATO.normale);
  };

  /* pezzo sotto il cursore: si disegna un solo pixel in cui ogni pezzo ha un colore diverso */
  const bersaglio = new THREE.WebGLRenderTarget(1, 1), px = new Uint8Array(4), colori = [];
  const ident = n => colori[n] || (colori[n] = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false, color: new THREE.Color().setRGB(((n + 1) >> 8) / 255, ((n + 1) & 255) / 255, 0) }));
  S.tocca = (x, y, maglie, numero) => {
    const r = canvas.getBoundingClientRect(); S.ridimensiona(); camera.setViewOffset(S.w, S.h, vista.x + x - r.left, vista.y + y - r.top, 1, 1);
    const prima = maglie.map(o => o.material), sf = scene.background; for (const o of maglie) { o.material = ident(numero(o)); o.layers.enable(STRATO.scelta); }
    scene.background = null; camera.layers.set(STRATO.scelta); renderer.setRenderTarget(bersaglio); renderer.render(scene, camera); renderer.readRenderTargetPixels(bersaglio, 0, 0, 1, 1, px); renderer.setRenderTarget(null);
    maglie.forEach((o, i) => { o.material = prima[i]; o.layers.disable(STRATO.scelta); }); scene.background = sf; camera.layers.set(STRATO.normale); camera.setViewOffset(S.w, S.h, vista.x, vista.y, S.w, S.h);
    return px[0] * 256 + px[1] - 1;
  };
  S.ridimensiona();
  return S;
}
