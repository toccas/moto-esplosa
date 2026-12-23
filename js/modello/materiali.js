// Materiali e colori ufficiali 2025.
import * as THREE from 'three';
import { LUCI } from './ambiente.js';

// Ogni livrea: tinta principale (cupolino, carene esterne, deflettori, coperture serbatoio), tinta secondaria
// (carene interne e inferiori, codone, parafango, copertura centrale) e colori delle grafiche. Le tinte sono tarate sulle foto
// ufficiali insieme alla luce di ambiente.js; "campione" è il colore dei bottoni.
export const LIVREE = [
  { id: 'bianco', campione: ['#e6e8ec', '#26272a'], nome: 'Snowdonia White / Sapphire Black', codici: ['NM', 'PM'],
    prima: { color: 0xe8eaf2, metalness: 0, roughness: 0.5, specularIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.04 },
    seconda: { color: 0x37383b, metalness: 0, roughness: 0.5, specularIntensity: 0, clearcoat: 0.9, clearcoatRoughness: 0.05 },
    scritta: 0x15171a, cifra: 0xb01822, contorno: 0xe9ebee, stemma: 0x22252a },
  { id: 'rosso', campione: ['#b01420', '#26272a'], nome: 'Carnival Red / Sapphire Black', codici: ['CU', 'PM'],
    prima: { color: 0xa5030a, metalness: 0.85, roughness: 0.38, specularIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.04 },
    seconda: { color: 0x37383b, metalness: 0, roughness: 0.5, specularIntensity: 0, clearcoat: 0.9, clearcoatRoughness: 0.05 },
    scritta: 0xf0f1f2, cifra: 0x15171a, contorno: 0xe4e6e9, stemma: 0xf0f1f2 },
  { id: 'granito', campione: ['#6e6e6f', '#29292a'], nome: 'Satin Granite / Satin Jet Black', codici: ['LO', 'QB'],
    prima: { color: 0x959595, metalness: 1, roughness: 0.45, specularIntensity: 1, clearcoat: 0, clearcoatRoughness: 0.5 },
    seconda: { color: 0x2f2f2f, metalness: 0, roughness: 0.9, specularIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.22 },
    scritta: 0xdfe1e4, cifra: 0xc9d400, contorno: 0xc9d400, stemma: 0xd9dbde },
];

/* ---------- trame generate al volo ---------- */
function tela(w, h, disegna) { const c = document.createElement('canvas'); c.width = w; c.height = h; disegna(c.getContext('2d'), w, h); return c; }
function trama(c, { srgb = true, rip = [1, 1], aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rip); t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
// disegno battistrada tipo Michelin Power 6: pochi intagli curvi e lunghi, spalla liscia. u = giro, v = larghezza
function battistrada(rilievo) { // un modulo = 12 cm di giro x tutta la larghezza: intaglio lungo a "J", trattino spezzato e riquadri poco profondi
  return tela(512, 1024, (g, w, h) => {
    g.fillStyle = rilievo ? '#ffffff' : '#303031'; g.fillRect(0, 0, w, h);
    if (!rilievo) for (let i = 0; i < 5200; i++) { const v = 42 + Math.random() * 16; g.fillStyle = `rgba(${v},${v},${v},.4)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    const tratto = (P, l, col) => { g.strokeStyle = col; for (const dx of [-w, 0, w]) { g.lineWidth = l; g.beginPath(); P.forEach(([x, y], i) => i ? (P[i].length > 2 ? g.quadraticCurveTo(P[i][2] + dx, P[i][3], x + dx, y) : g.lineTo(x + dx, y)) : g.moveTo(x + dx, y)); g.stroke(); } };
    const nero = rilievo ? '#101010' : '#040404', lieve = rilievo ? '#c4c4c4' : '#212122';
    for (const [s, o] of [[1, 0], [-1, w / 2]]) { const Y = v => h / 2 + s * v * h;
      tratto([[o + 30, Y(0.285)], [o + 118, Y(0.205)], [o + 480, Y(0.028), o + 250, Y(0.125)]], 24, nero); // intaglio principale
      tratto([[o + 300, Y(0.375)], [o + 352, Y(0.325)], [o + 432, Y(0.292)]], 17, nero);
      for (const k of [0, 1, 2]) tratto([[o + 96 + k * 34, Y(0.352 - k * 0.012)], [o + 60 + k * 34, Y(0.41 - k * 0.012)], [o + 80 + k * 34, Y(0.41 - k * 0.012)], [o + 116 + k * 34, Y(0.352 - k * 0.012)], [o + 96 + k * 34, Y(0.352 - k * 0.012)]], 5, lieve);
    }
  });
}
function massaRadiante(rilievo) { // pacco radiante: file di alette sottili separate dai tubi piatti
  return tela(256, 128, (g, w, h) => {
    g.fillStyle = rilievo ? '#222' : '#3b3d41'; g.fillRect(0, 0, w, h);
    g.strokeStyle = rilievo ? '#aaa' : '#a1a5aa'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 32; i++) { const x = i * w / 32; i ? g.lineTo(x, i % 2 ? 18 : h - 2) : g.moveTo(x, h - 2); } g.stroke();
    g.fillStyle = rilievo ? '#fff' : '#676c72'; g.fillRect(0, 0, w, 17);
  });
}
function nidoApe(rilievo) { // griglia a triangoli/rombi del musetto
  return tela(256, 222, (g, w, h) => { g.fillStyle = rilievo ? '#000' : '#050506'; g.fillRect(0, 0, w, h); g.strokeStyle = rilievo ? '#fff' : '#2b2d30'; g.lineWidth = 26; for (const k of [-1, 0, 1, 2]) { g.beginPath(); g.moveTo(k * w, 0); g.lineTo(k * w + w / 2, h); g.lineTo(k * w + w, 0); g.stroke(); } g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.moveTo(0, h); g.lineTo(w, h); g.stroke(); });
}
function grana(chiaro = 118, amp = 40, n = 256) { return tela(n, n, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = chiaro + (Math.random() - 0.5) * amp; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }); }
export function cruscottoTFT() { // schermo: TFT rotondo a colori dentro il pannello LCD
  return tela(1024, 560, (g, w, h) => {
    g.fillStyle = '#06080b'; g.fillRect(0, 0, w, h);
    const c = [w * 0.5, h * 0.52]; const T = (t, x, y, s, col = '#e9eef4', a = 'center', p = 600) => { g.fillStyle = col; g.font = `${p} ${s}px "Segoe UI",Arial,sans-serif`; g.textAlign = a; g.fillText(t, x, y); };
    // contagiri a segmenti
    g.lineWidth = 30; for (let i = 0; i < 60; i++) { const a0 = Math.PI * (0.80 + i / 60 * 1.40), a1 = a0 + Math.PI * 1.40 / 60 * 0.72, k = i / 60 * 14; g.strokeStyle = k > 12.65 ? '#c81e27' : i < 6 ? '#7fd4ff' : '#26313c'; g.beginPath(); g.arc(c[0], c[1], 232, a0, a1); g.stroke(); }
    for (let k = 0; k <= 14; k += 2) { const a = Math.PI * (0.80 + k / 14 * 1.40); T(String(k), c[0] + Math.cos(a) * 190, c[1] + Math.sin(a) * 190 + 12, 32, k > 12 ? '#ff5a60' : '#cfd8e2'); }
    T('N', c[0], c[1] + 34, 150, '#5df08c', 'center', 700); T('x1000 giri/min', c[0], c[1] + 92, 22, '#8fa0b1');
    T('0', 120, 250, 118, '#f3f6fa'); T('km/h', 120, 296, 28, '#8fa0b1'); T('SPORT', 120, 420, 40, '#ffb02e'); T('10:24', 900, 190, 54); T('24 °C', 900, 250, 34, '#b7c3cf'); T('TRIP 1', 900, 380, 28, '#8fa0b1'); T('128.4', 900, 430, 50);
    g.strokeStyle = '#3a4754'; g.lineWidth = 5; g.strokeRect(70, 470, 100, 22); g.fillStyle = '#5df08c'; g.fillRect(74, 474, 66, 14); T('C', 850, 492, 26, '#8fa0b1'); g.strokeRect(870, 470, 90, 22); g.fillStyle = '#7fd4ff'; g.fillRect(874, 474, 44, 14);
  });
}

function quadrante() { // corona del blocchetto di accensione
  return tela(512, 512, (g, w, h) => { g.fillStyle = '#101113'; g.fillRect(0, 0, w, h); g.fillStyle = '#eef1f4'; g.textAlign = 'center'; g.textBaseline = 'middle'; const testo = (t, a0, s, r = 188) => { g.font = `700 ${s}px "Segoe UI",Arial,sans-serif`; const l = [...t].map(c => g.measureText(c).width + 3), tot = l.reduce((a, b) => a + b, 0); let a = a0 - tot / 2 / r; [...t].forEach((c, i) => { a += l[i] / 2 / r; g.save(); g.translate(w / 2, h / 2); g.rotate(a); g.translate(0, -r); g.fillText(c, 0, 0); g.restore(); a += l[i] / 2 / r; }); }; testo('IGNITION', 1.35, 52); testo('OFF', -1.2, 46); testo('PUSH', -1.95, 32); testo('ON', -0.35, 46); g.strokeStyle = '#eef1f4'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 148, Math.PI * 0.62, Math.PI * 0.95); g.stroke(); for (const a of [2.45, 3.0]) { g.save(); g.translate(w / 2, h / 2); g.rotate(a); g.strokeRect(-14, -204, 28, 24); g.beginPath(); g.arc(0, -160, 6, 0, 7); g.fill(); g.restore(); } });
}

function targaUfficiale() { // targa espositiva delle foto ufficiali: fondo grigio scuro, triangolo e motto
  return tela(1024, 690, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3a3c3f'); q.addColorStop(1, '#4a4c50'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f3f4'; const t = (k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(w / 2 - 165 * k, 300 - 125 * k); g.lineTo(w / 2 + 165 * k, 300 - 125 * k); g.lineTo(w / 2, 300 + 150 * k); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 26 * k; g.strokeStyle = c; g.stroke(); g.fill(); }; t(1, '#f2f3f4'); t(0.74, '#404246'); g.fillStyle = '#f2f3f4'; g.fillRect(w / 2 - 84, 212, 168, 34); g.fillRect(w / 2 - 20, 212, 40, 132); g.font = '800 58px "Segoe UI",Arial,sans-serif'; g.textAlign = 'center'; g.fillText('FOR THE RIDE', w / 2, 535); });
}

export function creaMateriali() {
  const S = o => new THREE.MeshStandardMaterial(o), F = o => new THREE.MeshPhysicalMaterial(o), D = THREE.DoubleSide;
  const L = LIVREE[0]; const gr = trama(grana(), { srgb: false, rip: [40, 40] });
  const bt = trama(battistrada(false)), br = trama(battistrada(true), { srgb: false }), mr = trama(massaRadiante(false)), mb = trama(massaRadiante(true), { srgb: false }), na = trama(nidoApe(false)), nb = trama(nidoApe(true), { srgb: false });
  const tft = trama(cruscottoTFT());
  const m = {
    // carrozzeria
    vernice: F({ ...L.prima }), nera: F({ ...L.seconda }), neraBassa: F({ ...L.seconda }), scritta: S({ color: L.scritta, roughness: 0.4 }), cifra: S({ color: L.cifra, roughness: 0.4 }), contorno: S({ color: L.contorno, roughness: 0.4 }), stemma: S({ color: L.stemma, roughness: 0.35, metalness: 0.3 }),
    plastica: S({ color: 0x3e3f41, roughness: 0.52, metalness: 0.05 }), plasticaOpaca: S({ color: 0x2c2d2e, roughness: 0.78 }), plasticaGrigia: S({ color: 0x5f6062, roughness: 0.62 }), argento: S({ color: 0xa9adb2, metalness: 0.7, roughness: 0.34 }),
    griglia: S({ color: 0xffffff, map: na, bumpMap: nb, bumpScale: 3, roughness: 0.6 }), vetro: F({ color: 0xdfe8ec, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.22, side: D, clearcoat: 1, specularIntensity: 1, depthWrite: false }),
    sella: S({ color: 0x444547, roughness: 0.85, bumpMap: gr, bumpScale: 0.4 }), sellaLiscia: S({ color: 0x454649, roughness: 0.72 }), cucitura: S({ color: 0x3b3e43, roughness: 0.8 }),
    // ciclistica
    telaio: S({ color: 0x303134, metalness: 0.4, roughness: 0.46 }), copTelaio: S({ color: 0xaeaca8, metalness: 0.55, roughness: 0.43 }), forcellone: S({ color: 0x4c4d4e, metalness: 0.35, roughness: 0.48 }),
    cerchio: S({ color: 0x1d1e20, metalness: 0.45, roughness: 0.36 }), gomma: S({ color: 0x303031, roughness: 0.86 }), battistrada: S({ color: 0xffffff, map: bt, bumpMap: br, bumpScale: 5, roughness: 0.9 }), gommaScritta: S({ color: 0x333436, roughness: 0.8 }),
    foderi: S({ color: 0x1f2023, metalness: 0.6, roughness: 0.28 }), stelo: S({ color: 0xf4f4f4, metalness: 1, roughness: 0.13 }), piastra: S({ color: 0xd0d2d5, metalness: 0.85, roughness: 0.36 }), piedino: S({ color: 0x454647, metalness: 0.5, roughness: 0.4 }),
    mollaRossa: S({ color: 0x9a141c, metalness: 0.3, roughness: 0.35 }), molla: S({ color: 0x6f747a, metalness: 0.9, roughness: 0.34 }),
    manopola: S({ color: 0x4c4c4e, roughness: 0.92 }), leva: S({ color: 0x1a1c1f, metalness: 0.6, roughness: 0.35 }), pedana: S({ color: 0xb9bcc0, metalness: 0.9, roughness: 0.4 }),
    // metalli
    alluminio: S({ color: 0xcdced1, metalness: 0.95, roughness: 0.34 }), alluminioGrezzo: S({ color: 0x7b7f84, metalness: 0.8, roughness: 0.55 }), acciaio: S({ color: 0xc4c8cc, metalness: 1, roughness: 0.26 }), acciaioScuro: S({ color: 0x43454a, metalness: 0.95, roughness: 0.38 }), cromo: S({ color: 0xeef0f2, metalness: 1, roughness: 0.07 }), zincato: S({ color: 0xc6c7c4, metalness: 0.9, roughness: 0.32 }), viteNera: S({ color: 0x1d1f22, metalness: 0.8, roughness: 0.4 }), oro: S({ color: 0xb58d3d, metalness: 0.95, roughness: 0.3 }), bronzo: S({ color: 0x9a7440, metalness: 0.9, roughness: 0.4 }), rame: S({ color: 0xb4622b, metalness: 0.95, roughness: 0.36 }),
    // motore
    carter: S({ color: 0x303135, metalness: 0.58, roughness: 0.5 }), carterScuro: S({ color: 0x202125, metalness: 0.55, roughness: 0.48 }), coperchio: S({ color: 0x8a8b8d, metalness: 0.62, roughness: 0.43 }), testa: S({ color: 0x44454a, metalness: 0.65, roughness: 0.48 }), guarnizione: S({ color: 0x8c8f87, metalness: 0.6, roughness: 0.5 }), sughero: S({ color: 0x35302a, roughness: 0.95 }), pistone: S({ color: 0xc0c4c8, metalness: 0.9, roughness: 0.32 }), attrito: S({ color: 0x4e3a27, roughness: 0.92 }), tappoOlio: S({ color: 0x8b8b88, metalness: 0.3, roughness: 0.5 }), filtroOlio: S({ color: 0x1b1d20, metalness: 0.3, roughness: 0.4 }), pattino: S({ color: 0x23211f, roughness: 0.6 }),
    // freni
    disco: S({ color: 0xf6f6f7, metalness: 0.38, roughness: 0.36 }), flangia: S({ color: 0x222428, metalness: 0.6, roughness: 0.4 }), pinza: S({ color: 0x2a2b2d, metalness: 0.5, roughness: 0.36 }), pastiglia: S({ color: 0x4c443b, metalness: 0.2, roughness: 0.9 }), tuboFreno: S({ color: 0x17181a, roughness: 0.6 }), traslucido: F({ color: 0xe4e2da, roughness: 0.4, transparent: true, opacity: 0.85 }), olioFreni: S({ color: 0xd9cfae, roughness: 0.35 }),
    // alimentazione, scarico, raffreddamento
    serbatoio: S({ color: 0x1c1e21, metalness: 0.3, roughness: 0.5 }), collettore: S({ color: 0xdcd6ca, metalness: 0.65, roughness: 0.3 }), silenziatore: S({ color: 0xece8df, metalness: 0.5, roughness: 0.44 }), paracalore: S({ color: 0xf6f7f8, metalness: 0.1, roughness: 0.48 }), terminale: S({ color: 0xecedee, metalness: 0.55, roughness: 0.38 }), internoScarico: S({ color: 0x0c0c0d, roughness: 0.9, side: D }),
    radiatore: S({ color: 0xffffff, map: mr, bumpMap: mb, bumpScale: 3, metalness: 0.5, roughness: 0.6 }), radTelaio: S({ color: 0x26272a, metalness: 0.4, roughness: 0.5 }), manicotto: S({ color: 0x0e0e10, roughness: 0.72 }), carta: S({ color: 0xb9ab86, roughness: 0.95 }),
    // luci ed elettrico
    lente: F({ color: 0xdfe7ec, roughness: 0.03, transparent: true, opacity: 0.13, clearcoat: 1, side: D, depthWrite: false }), led: S({ color: 0xffffff, emissive: 0xeaf4ff, emissiveIntensity: 2.6, roughness: 0.2 }), riflettore: S({ color: 0xb9bec4, metalness: 1, roughness: 0.18 }), rossoLuce: F({ color: 0x4c0509, emissive: 0xa00810, emissiveIntensity: 0.1, roughness: 0.3, clearcoat: 0.35, specularIntensity: 0.5 }), ambra: F({ color: 0xd9791b, emissive: 0xb85a08, emissiveIntensity: 0.35, roughness: 0.18, clearcoat: 1 }), catarifrangente: S({ color: 0xb3131a, roughness: 0.25 }),
    schermo: S({ color: 0x000000, emissive: 0xffffff, emissiveMap: tft, emissiveIntensity: 1.7, roughness: 0.15 }), quadrante: S({ color: 0xffffff, map: trama(quadrante()), roughness: 0.45 }), vetroNero: F({ color: 0x07080a, roughness: 0.12, clearcoat: 0.6, specularIntensity: 0.6 }), specchio: S({ color: 0xdfe5ea, metalness: 1, roughness: 0.02 }), batteria: S({ color: 0x1b1c1f, roughness: 0.6 }), etichetta: S({ color: 0xd8dadd, roughness: 0.6 }), cavo: S({ color: 0x101113, roughness: 0.7 }), cavoRosso: S({ color: 0xa3151b, roughness: 0.6 }), rosso: S({ color: 0xb8151d, roughness: 0.42 }), targa: S({ color: 0x6a6b6e, roughness: 0.5 }), targaFronte: S({ color: 0xffffff, map: trama(targaUfficiale()), roughness: 0.5 }), catena: S({ color: 0xcfd0cb, metalness: 0.95, roughness: 0.36 }), catenaPerno: S({ color: 0x55585c, metalness: 0.95, roughness: 0.4 }),
  };
  for (const [k, v] of Object.entries(m)) v.name = k;
  return m;
}
export const VERNICIATI = { vernice: 'prima', nera: 'seconda', neraBassa: 'seconda' }; // materiali che cambiano con la livrea (neraBassa: sotto il muso, dove il pannello in alto non si specchia)
export const GRAFICHE = ['scritta', 'cifra', 'contorno', 'stemma'];
export function applicaLivrea(mat, L) { // mat.name identifica il ruolo (anche nelle copie per pezzo)
  const k = VERNICIATI[mat.name]; if (k) { const p = L[k]; mat.color.setHex(p.color); mat.metalness = p.metalness; mat.roughness = p.roughness; mat.clearcoat = p.clearcoat; mat.clearcoatRoughness = p.clearcoatRoughness; mat.specularIntensity = p.specularIntensity; if (k === 'prima' && LUCI[L.id]) mat.envMap = LUCI[L.id]; return true; }
  if (GRAFICHE.includes(mat.name)) { mat.color.setHex(L[mat.name]); return true; } return false;
}
