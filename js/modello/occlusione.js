// Luce schermata fra i pezzi: per ogni vertice si calcola quanta luce dello studio arriva davvero,
// guardando la moto da molte direzioni con la scheda grafica. È ciò che rende scure le zone fra un pezzo e l'altro.
// Il calcolo è diviso in passi: quando i pezzi cambiano posto si rifà senza bloccare la pagina.
import * as THREE from 'three';
import { luminanza, GIRO, RIFLESSI } from './ambiente.js';

export const SCHERMO = { value: 1 }; // quanto conta la schermatura: 1 = tutta, 0 = niente
export const MISTO = { value: 1 };   // passaggio dal calcolo precedente (0) a quello nuovo (1)

// sulle vernici il trasparente riflette la sua mappa, diversa da quella che illumina il colore
const LUCI = THREE.ShaderChunk.lights_fragment_maps.replace('clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );', 'clearcoatRadiance += textureCubeUV( tRiflessi, envMapRotation * inverseTransformDirection( reflect( - geometryViewDir, geometryClearcoatNormal ), viewMatrix ), material.clearcoatRoughness ).rgb;');
// aggiunge ai materiali l'uso dell'attributo "ao" (x = calcolo precedente, y = calcolo nuovo)
export function schermaLuce(m) {
  const lucido = RIFLESSI[m.name]; if (lucido) m.envMapRotation = GIRO;
  m.onBeforeCompile = s => {
    if (lucido) { s.uniforms.tRiflessi = lucido; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRiflessi;').replace('#include <lights_fragment_maps>', LUCI)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90 = specularIntensity;'); } // sotto il trasparente la luce arriva sempre quasi di fronte: il metallo non sbianca a luce radente
    s.uniforms.uSchermo = SCHERMO; s.uniforms.uMisto = MISTO;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ao; uniform float uMisto; varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo = mix( ao.x, ao.y, uMisto );');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo; uniform float uSchermo;').replace('#include <aomap_fragment>', `{
      float a = mix( 1.0, vAo, uSchermo ), nv = saturate( dot( geometryNormal, geometryViewDir ) ); vec3 c = material.diffuseColor;
      reflectedLight.indirectDiffuse *= max( vec3( a ), ( ( a * ( 2.0404 * c - 0.3324 ) + ( -4.7951 * c + 0.6417 ) ) * a + ( 2.7552 * c + 0.6903 ) ) * a ); // con i rimbalzi sulle superfici chiare
      reflectedLight.indirectSpecular *= computeSpecularOcclusion( nv, a, material.roughness );
      #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect *= computeSpecularOcclusion( nv, a, material.clearcoatRoughness );
      #endif
    }`);
  };
  m.customProgramCacheKey = () => (lucido ? 'schermo lucido' : 'schermo'); return m;
}

export const trasparente = m => m.transparent && m.opacity < 0.9;
const direzioni = n => { const D = []; for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) * 2 / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; D.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); } return D; };

// media con i vertici vicini: toglie macchie e scalettature
function sfuma(v, ix, giri = 2) { if (!ix) return; const n = v.length, s = new Float32Array(n), q = new Uint16Array(n); for (let g = 0; g < giri; g++) { s.fill(0); q.fill(0); for (let i = 0; i < ix.length; i += 3) { const a = ix[i], b = ix[i + 1], c = ix[i + 2], t = v[a] + v[b] + v[c]; s[a] += t; s[b] += t; s[c] += t; q[a] += 3; q[b] += 3; q[c] += 3; } for (let i = 0; i < n; i++) if (q[i]) v[i] = v[i] * 0.4 + s[i] / q[i] * 0.6; } }

export class Schermatura {
  // radici: oggetti che ricevono la luce. Fanno ombra solo i pezzi indicati da fa(maglia) al momento del calcolo.
  constructor(renderer, radici, { n = 96, lato = 1536 } = {}) {
    this.r = renderer; this.D = direzioni(n); this.lato = lato; this.radici = radici; const M = this.M = [], visti = new Set(); let nv = 0, ni = 0;
    for (const x of radici) x.traverse(o => { if (!o.isMesh) return; let g = o.geometry;
      if (visti.has(g)) { const c = new THREE.BufferGeometry(); for (const k in g.attributes) if (k !== 'ao') c.setAttribute(k, g.attributes[k]); c.setIndex(g.index); o.geometry = g = c; } visti.add(g); // ogni maglia ha i suoi valori
      if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.attributes.position.count, k = g.index ? g.index.count : c; M.push({ o, g, v0: nv, c, k, e: null }); nv += c; ni += k; });
    const W = this.W = 1024, H = this.H = Math.ceil(nv / W); this.P = new Float32Array(W * H * 4); this.N = new Float32Array(W * H * 4); this.I = new Uint32Array(ni);
    const G = this.G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(this.P, 4)); G.setIndex(new THREE.BufferAttribute(this.I, 1)); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);
    this.S = new THREE.Scene(); const corpo = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false })); corpo.frustumCulled = false; this.S.add(corpo);
    this.prof = new THREE.WebGLRenderTarget(lato, lato, { depthTexture: new THREE.DepthTexture(lato, lato, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const dati = a => new THREE.DataTexture(a, W, H, THREE.RGBAFormat, THREE.FloatType); this.tP = dati(this.P); this.tN = dati(this.N);
    this.somma = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.fine = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
    const pieno = (fragmentShader, uniforms, extra = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, fragmentShader, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', depthTest: false, depthWrite: false, toneMapped: false, ...extra })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return s; };
    this.u = { tP: { value: this.tP }, tN: { value: this.tN }, tD: { value: this.prof.depthTexture }, V: { value: new THREE.Matrix4() }, d: { value: null }, L: { value: 1 }, sc: { value: 0 }, sn: { value: 0 } };
    this.A = pieno('precision highp float; uniform sampler2D tP, tN; uniform highp sampler2D tD; uniform mat4 V; uniform vec3 d; uniform float L, sc, sn; out vec4 o; void main() { ivec2 c = ivec2(gl_FragCoord.xy); vec3 n = texelFetch(tN, c, 0).xyz; float k = dot(n, d); if (k <= 0.0) discard; vec3 s = (V * vec4(texelFetch(tP, c, 0).xyz + n * sn, 1.0)).xyz * 0.5 + 0.5; float v = any(greaterThan(abs(s.xy - 0.5), vec2(0.5))) ? 1.0 : step(min(s.z - sc, 1.0), texture(tD, s.xy).r); o = vec4(k * L * v, k * L, 0.0, 0.0); }', this.u, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.B = pieno('precision highp float; uniform sampler2D t; out vec4 o; void main() { vec4 s = texelFetch(t, ivec2(gl_FragCoord.xy), 0); o = vec4(vec3(s.g > 0.0 ? s.r / s.g : 1.0), 1.0); }', { t: { value: this.somma.texture } });
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2); this.piatta = new THREE.Camera(); this.px = new Uint8Array(W * H * 4);
  }

  // posizioni e normali nel mondo: si ricalcola solo ciò che si è mosso
  #posizioni() {
    const { P, N } = this, nm = new THREE.Matrix3(); let sp = false, sn = false; for (const x of this.radici) x.updateWorldMatrix(true, true);
    for (const m of this.M) { const e = m.o.matrixWorld.elements, w = m.e; if (w && e.every((v, i) => Math.abs(v - w[i]) < 1e-7)) continue; const giro = !w || [0, 1, 2, 4, 5, 6, 8, 9, 10].some(i => Math.abs(e[i] - w[i]) > 1e-7); m.e = e.slice(); sp = true; const p = m.g.attributes.position.array;
      for (let i = 0, k = m.v0 * 4, j = 0; i < m.c; i++, k += 4, j += 3) { const x = p[j], y = p[j + 1], z = p[j + 2]; P[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; P[k + 3] = 1; }
      if (giro) { sn = true; const q = m.g.attributes.normal.array, f = nm.getNormalMatrix(m.o.matrixWorld).elements; for (let i = 0, k = m.v0 * 4, j = 0; i < m.c; i++, k += 4, j += 3) { const a = q[j], b = q[j + 1], d = q[j + 2]; N[k] = f[0] * a + f[3] * b + f[6] * d; N[k + 1] = f[1] * a + f[4] * b + f[7] * d; N[k + 2] = f[2] * a + f[5] * b + f[8] * d; } } }
    if (sp) { this.tP.needsUpdate = true; this.G.attributes.position.needsUpdate = true; } if (sn) this.tN.needsUpdate = true;
  }

  // calcolo a passi: ogni next() fa "passo" direzioni o circa "ms" millisecondi di conti
  *calcola({ fa = o => o.visible && !trasparente(o.material), passo = 6, ms = 9 } = {}) {
    const { r, M, I, u, cam } = this, su = new THREE.Vector3(0, 1, 0), avanti = new THREE.Vector3(1, 0, 0); this.#posizioni();
    let k = 0; const box = new THREE.Box3(), sf = new THREE.Sphere(); for (const m of M) { if (!fa(m.o)) continue; sf.copy(m.g.boundingSphere).applyMatrix4(m.o.matrixWorld); box.expandByPoint({ x: sf.center.x - sf.radius, y: sf.center.y - sf.radius, z: sf.center.z - sf.radius }); box.expandByPoint({ x: sf.center.x + sf.radius, y: sf.center.y + sf.radius, z: sf.center.z + sf.radius }); if (m.g.index) { const s = m.g.index.array, v0 = m.v0; for (let i = 0; i < s.length; i++) I[k++] = s[i] + v0; } else for (let i = 0; i < m.c; i++) I[k++] = m.v0 + i; }
    this.G.index.needsUpdate = true; this.G.setDrawRange(0, k); if (box.isEmpty()) box.set(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1, 1)); box.getBoundingSphere(sf); const R = sf.radius, texel = 2 * R / this.lato; Object.assign(cam, { left: -R, right: R, top: R, bottom: -R, far: 2 * R }); cam.updateProjectionMatrix(); u.sn.value = Math.max(0.0022, texel * 1.3); u.sc.value = Math.max(0.0016, texel * 0.95) / (2 * R);
    yield;
    const con = f => { const s = { t: r.getRenderTarget(), a: r.autoClear, c: r.getClearAlpha(), k: r.getClearColor(new THREE.Color()) }; r.setClearColor(0, 0); f(); r.setRenderTarget(s.t); r.autoClear = s.a; r.setClearColor(s.k, s.c); };
    con(() => { r.setRenderTarget(this.somma); r.clear(); });
    for (let i = 0; i < this.D.length; i += passo) { con(() => { for (const d of this.D.slice(i, i + passo)) { cam.position.copy(sf.center).addScaledVector(d, R); cam.up.copy(Math.abs(d.y) > 0.95 ? avanti : su); cam.lookAt(sf.center); cam.updateMatrixWorld(true); r.autoClear = true; r.setRenderTarget(this.prof); r.render(this.S, cam); u.V.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.d.value = d; u.L.value = luminanza(d.x, d.y, d.z); r.autoClear = false; r.setRenderTarget(this.somma); r.render(this.A, this.piatta); } }); if (i + passo < this.D.length) yield; }
    con(() => { r.setRenderTarget(this.fine); r.render(this.B, this.piatta); }); yield;
    r.readRenderTargetPixels(this.fine, 0, 0, this.W, this.H, this.px); let t = performance.now(); const { px } = this, nuovi = [];
    for (const m of M) { const v = new Float32Array(m.c); let mx = 0; for (let i = 0, j = m.v0 * 4; i < m.c; i++, j += 4) { const x = px[j]; v[i] = x; if (x > mx) mx = x; } sfuma(v, m.g.index && m.g.index.array, m.o.userData.sfuma); nuovi.push([m, v, mx]); if (performance.now() - t > ms) { yield; t = performance.now(); } }
    const q = MISTO.value; for (const [m, v, mx] of nuovi) { let a = m.g.attributes.ao; if (!a) { m.g.setAttribute('ao', a = new THREE.BufferAttribute(new Uint8Array(m.c * 2), 2, true)); for (let i = 0; i < m.c; i++) a.array[i * 2] = a.array[i * 2 + 1] = v[i]; } else { const w = a.array; for (let i = 0, j = 0; i < m.c; i++, j += 2) { w[j] = w[j] + (w[j + 1] - w[j]) * q; w[j + 1] = v[i]; } } a.needsUpdate = true; m.o.userData.coperta = mx < 2; } // coperta = non si vede da nessuna direzione
    MISTO.value = 0;
  }
  subito(o) { const t = performance.now(); for (const _ of this.calcola({ passo: 24, ms: 1e9, ...o })); MISTO.value = 1; return performance.now() - t; }
}
