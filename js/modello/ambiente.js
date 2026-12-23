// Studio fotografico virtuale. Le luminanze (pareti, pavimento, luce dall'alto) sono ricavate dalle foto ufficiali:
// la vernice bianca va da 234 (superfici rivolte in alto) a 161 (rivolte in basso) su 255.
import * as THREE from 'three';

// curva di tono neutra: lineare fino a metà scala, poi spalla lunga e morbida (non schiaccia i neri e non brucia i bianchi)
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,
  'vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; vec3 x = max( color - 0.5, vec3( 0.0 ) ) / 0.5; return min( color, vec3( 0.5 ) ) + 0.5 * x / ( 1.0 + x ); }');

const STUDIO = { pavimento: 0.27, pareti: 0.4, soffitto: 0.32, pannello: 3.2, lati: 0.6, fronte: 0.4 };
const FRAG = `
varying vec3 vD; uniform float G, W, T, P, B, A;
float s(float a, float b, float x) { return smoothstep(a, b, x); }
void main() {
  vec3 d = normalize(vD); float y = d.y, k = 1.0 / max(abs(y), 1e-3), px = abs(d.x * k), pz = abs(d.z * k);
  float el = degrees(asin(clamp(y, -1.0, 1.0))), az = degrees(atan(abs(d.z), d.x));
  float L = mix(G, W, s(-0.62, -0.02, y)); L = mix(L, T, s(0.52, 0.84, y));                          // fondale curvo: chiaro fin sotto l'orizzonte
  if (y > 0.0) L += P * (1.0 - s(1.05, 1.2, px)) * (1.0 - s(0.24, 0.32, pz));                     // pannello dall'alto, lungo la moto
  float v = s(-13.0, -8.0, el) * (1.0 - s(28.0, 33.0, el)), vl = s(-13.0, -8.0, el) * (1.0 - s(40.0, 54.0, el));
  L += B * vl * (1.0 - s(52.0, 58.0, abs(az - 90.0)));                                              // pannelli laterali
  L += A * v * ((1.0 - s(17.0, 21.0, az)) + (1.0 - s(17.0, 21.0, 180.0 - az)));                    // pannelli davanti e dietro
  gl_FragColor = vec4(L * vec3(0.992, 1.0, 1.012), 1.0);
}`;

// stessa distribuzione di luce vista da JavaScript: luminanza nella direzione (x, y, z)
const s = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, GR = 180 / Math.PI;
export function luminanza(x, y, z) {
  const k = 1 / Math.max(Math.abs(y), 1e-3), px = Math.abs(x * k), pz = Math.abs(z * k), el = Math.asin(y) * GR, az = Math.atan2(Math.abs(z), x) * GR, m = (a, b, t) => a + (b - a) * t, O = STUDIO;
  let L = m(m(O.pavimento, O.pareti, s(-0.62, -0.02, y)), O.soffitto, s(0.52, 0.84, y)); if (y > 0) L += O.pannello * (1 - s(1.05, 1.2, px)) * (1 - s(0.24, 0.32, pz));
  const b = s(-13, -8, el), v = b * (1 - s(28, 33, el)); return L + O.lati * b * (1 - s(40, 54, el)) * (1 - s(52, 58, Math.abs(az - 90))) + O.fronte * v * (2 - s(17, 21, az) - s(17, 21, 180 - az));
}

// Le vernici usano due mappe ricavate dalle 36 foto ufficiali del giro a 360°, ferme davanti a chi guarda come se la moto girasse su una pedana.
export const GIRO = new THREE.Euler(), RIFLESSI = { vernice: { value: null }, nera: { value: null } }, LUCI = {};

// 1. Luce che arriva sul colore, una per livrea: soluzione ai minimi quadrati che riproduce la luminosità di ogni pannello in ogni foto.
// Quattro valori per ogni fascia di altezza, dal basso in alto: dalla parte di chi guarda, di lato, di lato dietro, dietro. L'ultimo valore è lo zenit.
const FASCE = [-99, -52, -37, -12, 8, 26, 42, 54, 66, 78], SETTORI = [-99, 50, 90, 130, 299];
const LUCE = {
  bianco: [0.07, 0.08, 0.06, 0.05,  0.26, 0.24, 0.13, 0.11,  0.45, 0.42, 0.25, 0.24,  0.45, 0.51, 0.41, 0.42,  0.54, 0.69, 0.69, 0.73,  1.01, 1.11, 1.13, 1.15,  1.59, 1.6, 1.6, 1.59,  2.01, 1.99, 1.97, 1.96,  2.22, 2.2, 2.19, 2.19,  2.23],
  rosso: [0.15, 0.2, 0.15, 0.12,  0.22, 0.24, 0.18, 0.15,  1.05, 0.78, 0.4, 0.17,  0.68, 0.86, 0.62, 0.7,  0.28, 0.48, 1.6, 2.06,  0.68, 1.14, 1.83, 2.25,  0.86, 1.19, 1.73, 2.18,  0.93, 1.29, 1.86, 2.29,  1.4, 1.64, 1.9, 2.11,  1.78],
  granito: [0.12, 0.12, 0.12, 0.12,  0.15, 0.15, 0.15, 0.2,  0.38, 0.39, 1.22, 1.25,  0.45, 0.68, 1.48, 1.56,  0.09, 0.27, 1.33, 1.63,  0.82, 0.73, 1.02, 1.31,  1.21, 0.81, 0.59, 1.08,  1.59, 1.21, 1.11, 1.77,  2.14, 2.02, 2.1, 2.51,  2.36],
};
const ZONE = `
varying vec3 vD; uniform float w[37], fasce[10], settori[5];
float z(float x, float a, float b, float s) { return clamp((x - a) / s + 0.5, 0.0, 1.0) * clamp((b - x) / s + 0.5, 0.0, 1.0); }
void main() {
  vec3 d = normalize(vD); float el = degrees(asin(clamp(d.y, -1.0, 1.0))), az = abs(degrees(atan(d.x, d.z))), L = w[36] * clamp((el - 78.0) / 6.0 + 0.5, 0.0, 1.0);
  for (int i = 0; i < 9; i++) for (int j = 0; j < 4; j++) L += w[i * 4 + j] * z(el, fasce[i], fasce[i + 1], 6.0) * z(az, settori[j], settori[j + 1], 12.0);
  gl_FragColor = vec4(vec3(L), 1.0);
}`;

// 2. Studio che si specchia nel trasparente, ricavato dai riflessi chiari sulla vernice rossa: pannello a riquadri in alto davanti,
// due pannelli bassi ai lati, pavimento chiaro, buio dalla parte di chi guarda (+z).
const SPECCHIO = `
varying vec3 vD; uniform float nera; float s(float a, float b, float x) { return smoothstep(a, b, x); } float caso(vec2 c) { return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 d = normalize(vD); float el = degrees(asin(clamp(d.y, -1.0, 1.0))), az = abs(degrees(atan(d.x, d.z)));
  float L = mix(0.12, 0.03, s(-8.0, 8.0, el)); L = mix(L, 0.3 + 0.12 * nera, 1.0 - s(-40.0, -14.0, el)); L = mix(L, 0.5 + 0.3 * nera, 1.0 - s(-68.0, -46.0, el)); // buio e pavimento
  L += (1.0 - s(-13.0, -5.0, el)) * s(-42.0, -20.0, el) * (0.12 * s(50.0, 78.0, az) + 0.6 * s(88.0, 128.0, az));                      // pavimento illuminato ai lati e dietro
  L += mix(1.3, 1.9, nera) * s(94.0 - 16.0 * nera, 106.0 - 16.0 * nera, az) * (1.0 - s(118.0, 130.0, az)) * s(-15.0, -9.0, el) * (1.0 - s(9.0, 17.0, el)); // pannelli laterali: sui pannelli neri si vedono di più
  L += 0.4 * s(122.0, 142.0, az) * s(-18.0, -8.0, el) * (1.0 - s(4.0, 16.0, el));                                                      // fondale
  float b = mix(mix(mix(40.0, 58.0, s(30.0, 70.0, az)), 70.0, s(75.0, 115.0, az)), 76.0, s(115.0, 155.0, az));                         // bordo basso del pannello in alto
  vec2 g = d.xz / max(d.y, 0.05) / vec2(0.85, 1.05), q = fract(g), c = floor(g), v = 1.0 - smoothstep(0.26, 0.31, q) + smoothstep(0.96, 1.0, q);
  float f = 1.0 - max(v.x * mix(0.35, 0.95, caso(c)), v.y * mix(0.35, 0.95, caso(c + 7.0)));                                           // riquadri
  L += 3.4 * s(b, b + 5.0, el) * mix(f, 0.8, s(56.0, 64.0, el));
  gl_FragColor = vec4(vec3(L), 1.0);
}`;

// mappa d'ambiente per riflessi e luce diffusa
function mappa(renderer, fragmentShader, uniforms = {}) {
  const S = new THREE.Scene(), g = new THREE.SphereGeometry(5, 64, 48), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms, fragmentShader, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }' });
  S.add(new THREE.Mesh(g, m)); const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(S, 0.008).texture; p.dispose(); g.dispose(); m.dispose(); return t;
}
export const ambiente = renderer => mappa(renderer, FRAG, { G: { value: STUDIO.pavimento }, W: { value: STUDIO.pareti }, T: { value: STUDIO.soffitto }, P: { value: STUDIO.pannello }, B: { value: STUDIO.lati }, A: { value: STUDIO.fronte } });
// metalli che nelle foto brillano più di quanto dia lo studio: ricevono la stessa luce, più forte
const BRILLANTI = { disco: 1.35, paracalore: 1.35, stelo: 2.2, collettore: 2.4 };
// prepara le mappe delle vernici; il riflesso del trasparente lo legge lo shader (vedi schermaLuce)
export function lucida(renderer, mats, studio) {
  for (const n in BRILLANTI) { mats[n].envMap = studio; mats[n].envMapIntensity = BRILLANTI[n]; }
  for (const k in LUCE) LUCI[k] = mappa(renderer, ZONE, { w: { value: LUCE[k] }, fasce: { value: FASCE }, settori: { value: SETTORI } });
  for (const n in RIFLESSI) { RIFLESSI[n].value = mappa(renderer, SPECCHIO, { nera: { value: +(n === 'nera') } }); mats[n].envMap = LUCI.bianco; mats[n].needsUpdate = true; }
}
export function tono(renderer) { renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1; }
