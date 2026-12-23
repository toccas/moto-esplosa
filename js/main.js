// Avvio del sito: costruisce la moto, collega comandi e scena, e disegna solo quando qualcosa cambia.
import * as THREE from 'three';
import { costruisci, creaMateriali, lucida, LIVREE, Schermatura, schermaLuce } from './model.js';
import { creaScena } from './scena.js';
import { creaPezzi } from './pezzi.js';
import { creaElenco, mostraScheda, mostraMisure, avviso, el, $ } from './interfaccia.js';
import { misura, tabella, creaQuote } from './quote.js';
import { SMONTAGGIO } from './parts.js';

window.__avviato = true;
const attesa = () => new Promise(r => { const t = setTimeout(r, 90); requestAnimationFrame(() => { clearTimeout(t); setTimeout(r); }); }); // lascia il tempo di mostrare l'avanzamento, anche se la scheda è in secondo piano
const passo = async (testo, k) => { $('#caricamentoTesto').textContent = `Costruisco la moto: ${testo.toLowerCase()}`; $('#caricamentoBarra').value = k; await attesa(); };

async function avvia() {
  /* ---------- costruzione ---------- */
  const canvas = $('#scena'), scena = creaScena(canvas), mats = creaMateriali(); lucida(scena.renderer, mats, scena.scene.environment);
  const moto = await costruisci(mats, passo); scena.scene.add(moto.root);
  const P = creaPezzi({ moto, mats, suolo: scena.suolo }); for (const m of Object.values(mats)) schermaLuce(m);
  await passo('Luci e ombre', 0.93);
  const luce = new Schermatura(scena.renderer, [moto.root, scena.suolo]); luce.subito({ fa: P.faOmbra }); P.segnaInterne();
  await passo('Misure', 0.98);
  const M = misura(moto), quote = creaQuote(scena.scene, $('#quote'), M), righe = tabella(M);

  /* ---------- camera ---------- */
  const d = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
  const VISTE = { intera: d(0.66, 0.2, 0.72), destra: d(0, 0.045, 1), sinistra: d(0, 0.045, -1), davanti: d(1, 0.07, 0), dietro: d(-1, 0.09, 0), alto: d(0, 1, 0.0008) };
  const direzione = () => scena.camera.position.clone().sub(scena.controls.target).normalize();
  const montati = () => P.inVista();
  const quadro = (dir, lista = montati(), agio) => scena.inquadra(P.scatole(lista.length ? lista : P.elenco), dir, agio);
  const margini = () => { // parti di schermo coperte dai pannelli; se si vede la moto intera, resta intera anche quando lo spazio cambia
    const stretto = innerWidth <= 860, telefono = innerWidth < 620, carta = [...document.querySelectorAll('#destra aside')].some(a => !a.hidden);
    const aperto = !telefono && !carta && $('#pannello').classList.contains('aperto'), m = { sx: !stretto ? 328 : aperto ? $('#pannello').offsetWidth : 0, dx: carta && !telefono ? $('#destra').offsetWidth + 12 : 0, su: telefono ? 40 : 0, giu: telefono && carta ? innerHeight * 0.44 + 40 : 56 };
    if (canvas.clientWidth === scena.w && canvas.clientHeight === scena.h && Object.keys(m).every(k => Math.abs(m[k] - scena.margini[k]) < 1)) return;
    const { camera, controls } = scena, r = camera.position.distanceTo(controls.target), dir = r > 0.01 ? direzione() : VISTE.intera, q = quadro(dir), k = r / q.distanza, intera = k > 0.93 && k < 1.35 && q.centro.distanceTo(controls.target) < 0.12 * q.distanza;
    Object.assign(scena.margini, m); scena.ridimensiona(); if (intera) { const n = quadro(dir); n.distanza *= k; scena.vola(n, 0.45); chiedi(); }
  };
  const guarda = (nome, durata) => { margini(); scena.vola(quadro(VISTE[nome]), durata); chiedi(); };

  /* ---------- azioni ---------- */
  let elenco = null, guida = null, daVedere = 0; // daVedere: momento in cui rifare luci e ombre
  const rinfresca = () => { elenco.aggiorna(); $('#tutta').hidden = !P.ambito && !P.solo; mostraScheda(P, azioni); margini(); aspetto(); chiedi(); };
  const aspetto = () => { scena.gusci = P.aspetto(); };
  // gruppo scomposto sulla moto montata: il resto diventa trasparente, altrimenti i pezzi attraverserebbero quelli vicini
  const esame = () => (P.isolatoDaSolo && P.gruppi.get(P.isolato)?.aperto ? P.isolato : null);
  const esci = () => { if (esame()) P.apri(P.isolato, false); P.isola(null); };
  const chiudiGruppi = () => { for (const g of P.gruppi.values()) P.apri(g.id, false); if (P.isolatoDaSolo) P.isola(null); };
  const azioni = {
    scegli(id, vola = false, cliccato = false) { // cliccato: scelto sulla moto, quindi già in vista
      if (id && P.ambito && P.dato(id).sezione !== P.ambito) { esci(); P.limita(null); }
      if (P.solo && (!id || P.di(id)[0].gruppo.id !== P.isolato)) { P.apri(P.isolato, false); P.isola(null); }
      const g = esame(); if (P.isolatoDaSolo && (g ? !id || P.di(id).some(p => p.gruppo.id !== g) : id !== P.isolato)) esci(); P.scelto = id;
      if (id && !cliccato && !P.isolato && P.meta < 0.01 && !P.raggiX && P.nascosto(id)) { P.isola(id, true); vola = true; } // un pezzo interno non si vede: gli altri diventano trasparenti
      rinfresca(); if (id) { elenco.mostra(id); pannello(false); if (vola) azioni.centra(id); }
    },
    indietro() { const g = P.solo ? P.isolato : esame(); azioni.scegli(g && P.scelto && P.scelto !== g ? g : null); }, // dal pezzo al suo gruppo scomposto, poi alla moto intera
    sorvola(id) { if (P.sopra === id) return; P.sopra = id; aspetto(); chiedi(); },
    togli(id, si) { P.togli(id, si); if (si && P.isolato && P.di(P.isolato).every(p => p.tolto)) esci(); if (si && P.ambito && !P.inVista().length) P.limita(null); rinfresca(); },
    isola(id) { const g = P.gruppi.get(P.isolato) || P.pezzi.get(P.isolato)?.gruppo; P.isola(id); if (!id && g?.aperto && P.meta < 0.01) P.isola(g.id, true); rinfresca(); if (id) azioni.centra(id); },
    isolaGruppo(id) { if (P.solo && P.isolato === id) { azioni.isola(null); return; } P.isola(id, false, true); rinfresca(); azioni.centra(id); }, // solo il gruppo: il resto sparisce
    isolaCategoria(sezione) { // solo la categoria: dentro si può ancora scegliere, scomporre e isolare
      if (P.ambito === sezione && !P.solo) { azioni.tutta(); return; } if (quote.accese) misure(false);
      azioni.liberaGruppo(); P.limita(sezione); if (P.scelto && P.dato(P.scelto).sezione !== sezione) P.scelto = null; rinfresca(); pannello(false); allarga();
    },
    tutta() { azioni.liberaGruppo(); P.limita(null); rinfresca(); pannello(false); allarga(); },
    liberaGruppo() { if (P.solo) P.apri(P.isolato, false); esci(); },
    apri(id) {
      const si = !P.gruppi.get(id).aperto; P.apri(id, si); if (!si && P.isolatoDaSolo && P.isolato === id) P.isola(null); if (si && P.meta < 0.01 && P.isolato !== id) P.isola(id, true);
      rinfresca(); if (si) azioni.centra(id);
    },
    centra(id) { const l = P.di(id).filter(p => !p.tolto); if (!l.length) return; margini(); const q = quadro(direzione(), l, l.length > 1 ? 1.2 : 1.6); q.distanza = Math.max(q.distanza, P.isolatoDaSolo ? 2.3 : 0.45); scena.vola(q, 0.75); chiedi(); }, // un pezzo interno si mostra da più lontano, per capire dove sta
  };
  const allarga = () => { margini(); scena.vola(quadro(direzione()), 0.8); chiedi(); };
  $('#tutta').addEventListener('click', () => azioni.tutta());
  elenco = creaElenco(P, azioni);

  // La camera segue l'esplosione mantenendo lo stesso ingrandimento relativo; se guardava da vicino, con tasti e pulsanti si allarga a tutta la moto.
  let ultimo = 0;
  function esplodi(e, veloce = false) {
    if (e > 0 && quote.accese) misure(false); if (e === 0) chiudiGruppi(); else if (P.isolatoDaSolo) P.isola(null); const dir = direzione(), prima = quadro(dir), k = THREE.MathUtils.clamp(scena.camera.position.distanceTo(scena.controls.target) / prima.distanza, 0.2, 1.15);
    P.esplodi(e, veloce); const dopo = quadro(dir); if (k > 0.75 || !veloce) { dopo.distanza *= Math.max(k, 0.98); scena.vola(dopo, veloce ? 0.25 : 0.35 + Math.abs(e - P.esploso) * 1.5); } ultimo = e; statoEsploso(); chiedi();
  }
  function statoEsploso() { const v = Math.round(P.meta * 100); $('#esploso').value = v; $('#esplosoVal').textContent = v + '%'; for (const b of document.querySelectorAll('#tappe button')) b.classList.toggle('attivo', +b.dataset.e === v); }
  $('#esploso').addEventListener('input', e => esplodi(e.target.value / 100, true));
  $('#tappe').addEventListener('click', e => { const b = e.target.closest('button'); if (b) esplodi(b.dataset.e / 100); });

  const premi = (id, si) => $(id).setAttribute('aria-pressed', String(si));
  function raggiX(si) { P.metteRaggiX(si); premi('#raggix', si); rinfresca(); }
  function misure(si) { if (si) { pannello(false); chiudiGruppi(); if (P.meta > 0) esplodi(0); P.limita(null); } quote.mostra(si); premi('#misure', si); mostraMisure(righe, si, () => misure(false)); margini(); if (si) scena.vola(quadroMisure(), 0.8); rinfresca(); }
  const quadroMisure = () => scena.inquadra([...P.scatole(P.elenco), ...quote.scatole], VISTE.intera.clone().setY(0.28));
  let gira = false, angolo = 30; const giri = () => { $('#giriOut').textContent = `${$('#giriVal').value} giri/min`; };
  function motore(si) { gira = si; if (si && P.ambito && P.ambito !== 'motore') azioni.tutta(); premi('#motore', si); $('#giri').hidden = !si; giri(); if (si && !P.raggiX && P.meta < 0.5) raggiX(true); chiedi(); }
  $('#raggix').addEventListener('click', () => raggiX(!P.raggiX)); $('#misure').addEventListener('click', () => misure(!quote.accese)); $('#motore').addEventListener('click', () => motore(!gira)); $('#giriVal').addEventListener('input', giri);
  $('#ruota').addEventListener('click', () => { scena.controls.autoRotate = !scena.controls.autoRotate; premi('#ruota', scena.controls.autoRotate); chiedi(); });

  // colori ufficiali
  const colora = L => { P.colora(L); $('#coloreNome').textContent = L.nome; for (const b of $('#colori').children) b.setAttribute('aria-checked', String(b.dataset.id === L.id)); if (elenco) rinfresca(); };
  for (const L of LIVREE) $('#colori').append(el('button', { type: 'button', class: 'campione', role: 'radio', title: L.nome, 'aria-label': L.nome, style: `background:linear-gradient(115deg, ${L.campione[0]} 0 62%, ${L.campione[1]} 62%)`, 'data-id': L.id, onclick: () => colora(L) }));

  function rimonta() { fermaGuida(); P.rimonta(); raggiX(false); if (gira) motore(false); esplodi(0); guarda('intera', 0.9); rinfresca(); }
  $('#rimonta').addEventListener('click', rimonta);

  // smontaggio guidato: un gruppo alla volta, dall'esterno verso l'interno
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  function fermaGuida() { if (guida) guida.ferma = true; guida = null; $('#guidato').textContent = 'Smontaggio guidato'; }
  async function avviaGuida() {
    const io = guida = { ferma: false }; $('#guidato').textContent = 'Ferma lo smontaggio'; if (quote.accese) misure(false); chiudiGruppi(); if (P.isolato || P.ambito) P.limita(null); if (P.raggiX) raggiX(false); if (P.meta > 0) { esplodi(0); await pausa(1800); }
    for (const id of SMONTAGGIO) { const l = P.di(id).filter(p => !p.tolto); if (!l.length) continue; if (io.ferma) return; azioni.scegli(id); const q = quadro(direzione(), montati()); scena.vola(q, 0.9); chiedi(); await pausa(800); for (const p of l) { if (io.ferma) return; P.togli(p.id, true); chiedi(); await pausa(Math.min(130, 900 / l.length)); } rinfresca(); await pausa(1250); }
    if (!io.ferma) { azioni.scegli(null); avviso('Smontaggio finito: è rimasto il telaio. Premi «Rimonta tutto» per ricominciare.', 6000); fermaGuida(); }
  }
  $('#guidato').addEventListener('click', () => (guida ? (fermaGuida(), rinfresca()) : avviaGuida()));

  async function scaricaFile() { const b = $('#glb'); b.disabled = true; avviso('Preparo il file, ci vuole qualche secondo…', 0); await attesa(); try { const { creaGLB, scarica } = await import('./esporta.js'), f = await creaGLB({ moto, mats, livrea: P.livrea }); scarica(f, `daytona-660-${P.livrea.id}.glb`); avviso(`File pronto: ${(f.byteLength / 1e6).toLocaleString('it-IT', { maximumFractionDigits: 0 })} MB.`); } catch (x) { console.error(x); avviso('Non sono riuscito a creare il file. Ricarica la pagina e riprova.', 6000); } b.disabled = false; }
  $('#glb').addEventListener('click', scaricaFile);

  $('#viste').addEventListener('click', e => { const v = e.target.closest('button')?.dataset.vista; if (v) guarda(v); });
  $('#apriAiuto').addEventListener('click', () => $('#aiuto').showModal());
  // schermi piccoli: il pannello si apre a richiesta e si chiude quando si sceglie un pezzo o si tocca la moto
  const pannello = si => { if (si === $('#pannello').classList.contains('aperto')) return; $('#pannello').classList.toggle('aperto', si); $('#apriPannello').setAttribute('aria-expanded', String(si)); if (innerWidth <= 860) (si ? $('#chiudiPannello') : $('#apriPannello')).focus({ preventScroll: true }); margini(); chiedi(); };
  $('#apriPannello').addEventListener('click', () => pannello(true)); $('#chiudiPannello').addEventListener('click', () => pannello(false));

  /* ---------- mouse e tastiera ---------- */
  const etichetta = $('#etichetta'); let giu = null, punta = null;
  const sotto = e => { const n = scena.tocca(e.clientX, e.clientY, P.toccabili(), o => o.userData.pezzo.n); return n >= 0 ? P.elenco[n] : null; };
  const nascondi = () => { etichetta.hidden = true; canvas.classList.remove('sopra'); azioni.sorvola(null); };
  function esamina() { const e = punta; punta = null; if (!e) return; const p = sotto(e); canvas.classList.toggle('sopra', !!p); azioni.sorvola(p ? p.id : null); if (!p) { etichetta.hidden = true; return; } etichetta.replaceChildren(p.dato.nome, el('small', {}, p.gruppo.dato.nome)); etichetta.hidden = false; const x = Math.min(e.clientX + 16, innerWidth - etichetta.offsetWidth - 8), y = Math.min(e.clientY + 18, innerHeight - etichetta.offsetHeight - 8); etichetta.style.transform = `translate(${x}px,${y}px)`; }
  canvas.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') { if (!etichetta.hidden) nascondi(); return; } punta = e; chiedi(); });
  canvas.addEventListener('pointerleave', () => { punta = null; nascondi(); });
  canvas.addEventListener('pointerdown', e => { giu = [e.clientX, e.clientY]; pannello(false); });
  let clic = { t: -1e4, x: 0, y: 0, p: null }; // il secondo clic di un doppio clic vale per lo stesso pezzo, anche se intanto la vista si sposta
  canvas.addEventListener('pointerup', e => {
    if (!giu || e.button !== 0) return; const m = Math.hypot(e.clientX - giu[0], e.clientY - giu[1]), t = performance.now(); giu = null; if (m > 5) return; scena.riprendi(); chiedi(); if (guida) fermaGuida();
    if (t - clic.t < 500 && Math.hypot(e.clientX - clic.x, e.clientY - clic.y) < 8) { clic.t = t; return; } const p = sotto(e); clic = { t, x: e.clientX, y: e.clientY, p }; nascondi(); if (p) azioni.scegli(p.id, false, true); else azioni.indietro();
  });
  canvas.addEventListener('dblclick', () => { if (clic.p) azioni.togli(clic.p.id, true); });
  canvas.addEventListener('webglcontextlost', () => avviso('La scheda grafica si è interrotta. Ricarica la pagina.', 0));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) chiedi(); });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox' || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase(), s = P.scelto;
    if (k === 'escape') { if ($('#pannello').classList.contains('aperto')) pannello(false); else if (guida) { fermaGuida(); rinfresca(); } else if (P.isolato && !P.isolatoDaSolo) azioni.isola(null); else if (s || P.isolato) azioni.indietro(); else if (P.ambito) azioni.tutta(); else if (quote.accese) misure(false); }
    else if (k === 'e') esplodi(P.meta > 0.5 ? 0 : 1); else if (k === 'x') raggiX(!P.raggiX); else if (k === 'm') misure(!quote.accese); else if (k === 'r') rimonta();
    else if (s && k === 's') azioni.apri(P.gruppi.has(s) ? s : P.pezzi.get(s).gruppo.id); else if (s && k === 'i') azioni.isola(P.isolato === s && !P.solo ? null : s); else if (s && k === 'g') azioni.isolaGruppo(P.gruppi.has(s) ? s : P.pezzi.get(s).gruppo.id); else if ((s || P.ambito) && k === 'c') azioni.isolaCategoria(s ? P.dato(s).sezione : P.ambito); else if (s && k === 'f') azioni.centra(s); else if (s && (k === 'h' || k === 'delete')) azioni.togli(s, !P.di(s).every(p => p.tolto));
  });

  /* ---------- ciclo di disegno: gira solo finché serve ---------- */
  let richiesta = 0, prima = 0, calcolo = null, media = 0, fermo = 0; const corpo = new THREE.Box3(new THREE.Vector3(-1.15, 0, -0.45), new THREE.Vector3(1.1, 1.2, 0.45));
  function chiedi() { if (!richiesta) richiesta = requestAnimationFrame(giro); }
  scena.controls.addEventListener('change', chiedi);
  function giro(t) {
    richiesta = 0; const reale = t - prima, dt = Math.min(0.12, reale / 1000 || 0.016); prima = t; let mosso = P.avanza(dt);
    if (scena.avanza(dt)) mosso = true; if (scena.avvicinaVista(1 - Math.exp(-dt * 9))) mosso = true; if (scena.controls.update(dt)) mosso = true; if (scena.controls.autoRotate) mosso = true;
    const vivo = mosso || gira; if (gira) { angolo = (angolo + dt * $('#giriVal').value * 6) % 1440; moto.animate(angolo); }
    if (P.avanzaLuce(dt, mosso)) mosso = true;
    // luci e ombre: si rifanno quando i pezzi sono fermi, un po' per volta
    if (P.daRifare) { P.daRifare = false; calcolo = null; daVedere = t + 140; aspetto(); }
    if (daVedere && t > daVedere && P.esploso === P.meta && !scena.inVolo()) { daVedere = 0; calcolo = luce.calcola({ fa: P.faOmbra }); }
    if (calcolo && calcolo.next().done) { calcolo = null; P.valido = true; P.calcolata(); aspetto(); mosso = true; }
    const dentro = corpo.containsPoint(scena.camera.position); if (dentro !== P.cameraDentro) { P.cameraDentro = dentro; aspetto(); }
    if (punta && !vivo && !calcolo) esamina();
    // risoluzione ridotta durante i movimenti se il computer fatica, piena quando tutto è fermo
    if (vivo && reale < 250) { media = media ? media * 0.85 + reale * 0.15 : reale; if (media > 42 && scena.scala > 0.55) { scena.scala = Math.max(0.55, scena.scala * 0.85); media = 0; } else if (media < 22 && scena.scala < 1) { scena.scala = Math.min(1, scena.scala * 1.12); media = 0; } fermo = t; lenta = scena.scala; } else if (scena.scala < 1 && t - fermo > 160) scena.scala = 1; else if (!vivo && scena.scala < 1) chiedi();
    scena.disegna(); quote.aggiorna(scena.camera, scena.w, scena.h, scena.margini);
    if (mosso || gira || calcolo || daVedere || punta) chiedi();
  }
  let lenta = 1; scena.controls.addEventListener('start', () => { scena.scala = lenta; media = 0; chiedi(); });
  const misuraFinestra = () => { margini(); chiedi(); }; addEventListener('resize', misuraFinestra); new ResizeObserver(misuraFinestra).observe(canvas);

  /* ---------- via ---------- */
  colora(LIVREE[0]); statoEsploso(); margini(); while (scena.avvicinaVista(1)); scena.ridimensiona(); { const q = quadro(VISTE.intera); scena.controls.target.copy(q.centro); scena.camera.position.copy(q.centro).addScaledVector(q.dir, q.distanza * 1.12); scena.controls.update(); scena.vola(q, 1.1); }
  rinfresca(); await attesa(); $('#caricamento').classList.add('via'); setTimeout(() => $('#caricamento').remove(), 500);
  const fine = () => { P.avanza(20); P.avanza(20); P.posiziona(); scena.avanza(20); while (scena.avvicinaVista(1)); scena.controls.update(); if (P.daRifare || daVedere) { P.daRifare = false; daVedere = 0; calcolo = null; aspetto(); luce.subito({ fa: P.faOmbra }); P.valido = true; P.calcolata(); } P.avanzaLuce(20, false); aspetto(); scena.disegna(); quote.aggiorna(scena.camera, scena.w, scena.h, scena.margini); chiedi(); }; // porta subito a termine ogni animazione
  window.moto = { THREE, scena, fine, moto, mats, P, M, righe, luce, azioni, esplodi, misure, raggiX, motore, guarda, rimonta, chiedi, quote, get scala() { return scena.scala; } }; // per le prove dalla console
}
avvia().catch(e => { console.error(e); $('#caricamento div').replaceChildren(el('p', {}, 'Non sono riuscito a costruire il modello.'), el('p', { class: 'tenue' }, /webgl/i.test(e.message) ? 'Il browser non riesce a usare la scheda grafica: attiva l’accelerazione hardware nelle impostazioni e riprova.' : `Errore: ${e.message}`)); });
