// Elenco dei pezzi, schede e tabella delle misure.
import { SEZIONI, GRUPPI, TAVOLE, tavolaUrl, codice } from './parts.js';

export const $ = s => document.querySelector(s);
export function el(tag, attr = {}, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) { if (v == null) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  e.append(...figli.flat().filter(f => f != null && f !== false)); return e;
}
const piano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' '); // senza accenti né maiuscole

let timer = 0;
export function avviso(t, durata = 2600) { const a = $('#avviso'); a.textContent = t; a.hidden = !t; clearTimeout(timer); if (t && durata) timer = setTimeout(() => { a.hidden = true; }, durata); }

async function copia(t, b) {
  try { await navigator.clipboard.writeText(t); } catch { const a = el('textarea', { value: t }); document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  b.textContent = 'Copiato'; setTimeout(() => { b.textContent = 'Copia'; }, 1400);
}

/* ---------- elenco ad albero: sezione > gruppo > pezzo ---------- */
export function creaElenco(P, azioni) {
  const lista = $('#lista'), voci = new Map(), blocchi = [];
  const spunta = (id, nome) => el('input', { type: 'checkbox', checked: true, title: 'Montato', 'aria-label': `${nome}: montato`, onclick: e => e.stopPropagation(), onchange: e => azioni.togli(id, !e.target.checked) });
  const bottone = (id, nome) => el('button', { type: 'button', class: 'nome', onclick: e => { e.preventDefault(); e.stopPropagation(); azioni.scegli(id, true); }, onmouseenter: () => azioni.sorvola(id), onmouseleave: () => azioni.sorvola(null) }, nome);
  for (const s of SEZIONI) {
    const gruppi = GRUPPI.filter(g => g.sezione === s.id), tot = gruppi.reduce((a, g) => a + g.pezzi.length, 0), scegli = e => { e.preventDefault(); e.stopPropagation(); azioni.isolaCategoria(s.id); for (const b of blocchi) b.D.open = P.ambito === b.sezione; },
      isola = el('button', { type: 'button', class: 'isola', 'aria-label': `Isola ${s.nome}`, title: 'Mostra solo questa categoria', onclick: scegli }, 'Isola');
    const D = el('details', { class: 'sezione' }, el('summary', {}, el('button', { type: 'button', class: 'nome titolo', title: 'Mostra solo questa categoria', onclick: scegli }, s.nome), isola, el('span', { class: 'quanti' }, String(tot)))), figli = [];
    for (const g of gruppi) {
      const c = spunta(g.id, g.nome), q = el('span', { class: 'quanti' }), testa = el('summary', {}, c, bottone(g.id, g.nome), q), d = el('details', { class: 'gruppo' }, testa); voci.set(g.id, { riga: testa, c, q, gruppo: d, sezione: D }); const righe = [];
      for (const p of g.pezzi) { const k = spunta(p.id, p.nome), r = el('div', { class: 'voce' }, k, bottone(p.id, p.nome)); d.append(r); voci.set(p.id, { riga: r, c: k, gruppo: d, sezione: D }); righe.push([r, p]); }
      D.append(d); figli.push({ d, g, righe });
    }
    lista.append(D); blocchi.push({ D, figli, isola, sezione: s.id });
  }
  const vuoto = el('p', { class: 'vuoto', hidden: true }, 'Nessun pezzo trovato. Prova con un’altra parola o con le prime cifre del codice.'); lista.append(vuoto);
  const testo = p => piano([p.nome, ...p.ricambi.flatMap(r => [codice(r[0], P.livrea), r[4]])].join(' '));
  const cerca = $('#cerca'), filtra = () => {
    const parole = piano(cerca.value).split(/\s+/).filter(Boolean); let trovati = 0;
    for (const { D, figli } of blocchi) { let ns = 0; for (const { d, g, righe } of figli) { const tutto = parole.length && parole.every(w => piano(g.nome).includes(w)); let n = 0; for (const [r, p] of righe) { const t = !parole.length || tutto || parole.every(w => testo(p).includes(w)); r.hidden = !t; if (t) n++; } d.hidden = !n; if (parole.length) d.open = n > 0; ns += n; } D.hidden = !ns; if (parole.length) D.open = ns > 0; trovati += ns; }
    if (!parole.length) for (const { D, figli } of blocchi) { D.open = false; for (const { d } of figli) d.open = false; } vuoto.hidden = trovati > 0;
  };
  cerca.addEventListener('input', filtra);
  let ultimo = null;
  return {
    filtra,
    aggiorna() { // spunte, conteggi e riga scelta
      let su = 0; for (const p of P.elenco) { const v = voci.get(p.id); v.c.checked = !p.tolto; v.riga.classList.toggle('tolto', p.tolto); if (!p.tolto) su++; }
      for (const g of P.gruppi.values()) { const v = voci.get(g.id), n = g.pezzi.length, k = g.pezzi.filter(p => !p.tolto).length; v.c.checked = k === n; v.c.indeterminate = k > 0 && k < n; v.riga.classList.toggle('tolto', !k); v.q.textContent = k === n ? String(n) : `${k} di ${n}`; }
      for (const b of blocchi) { const si = P.ambito === b.sezione; b.isola.setAttribute('aria-pressed', String(si)); b.D.firstElementChild.classList.toggle('scelto', si); }
      if (ultimo !== P.scelto) { voci.get(ultimo)?.riga.classList.remove('scelto'); voci.get(P.scelto)?.riga.classList.add('scelto'); ultimo = P.scelto; }
      $('#conto').textContent = su === P.elenco.length ? `${su} pezzi, tutti montati` : `${su} pezzi montati su ${P.elenco.length}`;
    },
    mostra(id) { const v = voci.get(id); if (!v || v.riga.hidden) return; v.sezione.open = true; if (!P.gruppi.has(id)) v.gruppo.open = true; v.riga.scrollIntoView({ block: 'nearest' }); },
  };
}

/* ---------- scheda del pezzo o del gruppo ---------- */
export function mostraScheda(P, azioni) {
  const S = $('#scheda'), id = P.scelto; if (!id) { S.hidden = true; S.replaceChildren(); return; }
  const g = P.gruppi.get(id), p = P.pezzi.get(id), d = P.dato(id), G = g || p.gruppo, tutti = P.di(id), via = tutti.every(q => q.tolto), sez = SEZIONI.find(s => s.id === d.sezione).nome;
  const testa = [el('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi la scheda', onclick: () => azioni.scegli(null) }, '×'),
    el('div', { class: 'briciole' }, sez, p && [', ', el('button', { type: 'button', onclick: () => azioni.scegli(G.id) }, G.dato.nome)]), el('h2', {}, d.nome), p && d.ricambi.length ? el('p', { class: 'inglese', lang: 'en' }, d.ricambi[0][4]) : null, el('p', { class: 'desc' }, d.desc)];
  const tavole = [...new Set(p ? [d.tavola, ...d.ricambi.map(r => r[1])] : d.tavole)];
  const corpo = p
    ? [d.ricambi.length ? el('ul', { class: 'codici' }, d.ricambi.map(([c, t, pos, n, nome]) => { const k = codice(c, P.livrea); return el('li', {}, el('code', {}, k), el('button', { type: 'button', 'aria-label': `Copia il codice ${k}`, onclick: e => copia(k, e.currentTarget) }, 'Copia'), el('small', {}, `${d.ricambi.length > 1 ? nome + ', ' : ''}posizione ${pos}${tavole.length > 1 ? ` nella tavola ${t}` : ''}${n > 1 ? `, ${n} pezzi` : ''}`)); })) : null,
      d.ricambi.some(r => r[0].includes('@')) ? el('p', { class: 'nota' }, `Codice per il colore ${P.livrea.nome}. Cambia con il colore scelto a sinistra.`) : null]
    : [el('ul', { class: 'contenuto' }, G.pezzi.map(q => el('li', {}, el('button', { type: 'button', class: q.tolto ? 'tolto' : '', onclick: () => azioni.scegli(q.id), onmouseenter: () => azioni.sorvola(q.id), onmouseleave: () => azioni.sorvola(null) }, el('span', {}, q.dato.nome), q.dato.ricambi.length ? el('code', {}, codice(q.dato.ricambi[0][0], P.livrea)) : null))))];
  const link = el('div', { class: 'tavole' }, tavole.map(t => el('a', { href: tavolaUrl(t), target: '_blank', rel: 'noopener noreferrer' }, `Apri la tavola ${t}: ${TAVOLE[t][1]} ↗`)));
  const A = el('div', { class: 'azioni' }, G.pezzi.length > 1 ? el('button', { type: 'button', class: 'larga', onclick: () => azioni.apri(G.id) }, G.aperto ? 'Ricomponi il gruppo' : 'Scomponi il gruppo') : null,
    el('div', { class: 'larga coppia' }, el('button', { type: 'button', 'aria-pressed': String(P.solo && P.isolato === G.id), title: 'Mostra solo questo gruppo e nasconde il resto (tasto G)', onclick: () => azioni.isolaGruppo(G.id) }, 'Isola gruppo'),
      el('button', { type: 'button', 'aria-pressed': String(P.ambito === d.sezione && !P.solo), title: `Mostra solo la categoria ${sez} (tasto C)`, onclick: () => azioni.isolaCategoria(d.sezione) }, 'Isola categoria')),
    el('button', { type: 'button', onclick: () => azioni.togli(id, !via) }, via ? 'Rimonta' : 'Smonta'), el('button', { type: 'button', 'aria-pressed': String(P.isolato === id && !P.solo), title: 'Rende trasparente tutto il resto (tasto I)', onclick: () => azioni.isola(P.isolato === id && !P.solo ? null : id) }, 'Isola'), el('button', { type: 'button', onclick: () => azioni.centra(id) }, 'Centra'));
  const y = S.dataset.id === id ? S.scrollTop : 0; S.dataset.id = id; S.replaceChildren(...testa.filter(Boolean), A, ...corpo.filter(Boolean), link, p && d.ricambi.length ? el('p', { class: 'nota' }, 'Prima di ordinare, controlla il codice con il numero di telaio della tua moto.') : ''); S.hidden = false; S.scrollTop = y;
}

/* ---------- tabella delle misure ---------- */
export function mostraMisure(righe, si, chiudi) {
  const C = $('#cartaMisure'); if (!si) { C.hidden = true; return; } if (!C.childElementCount) {
    const n = (v, k) => v.toLocaleString('it-IT', { minimumFractionDigits: k, maximumFractionDigits: k, useGrouping: false }), scarto = (a, b, k) => { const s = n(Math.abs(b - a), k); return +s.replace(',', '.') === 0 ? '0' : (b > a ? '+' : '−') + s; };
    C.append(el('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi le misure', onclick: chiudi }, '×'), el('h2', {}, 'Misure'), el('table', {}, el('thead', {}, el('tr', {}, ['', 'Ufficiale', 'Modello', 'Scarto'].map(t => el('th', { scope: 'col' }, t)))), el('tbody', {}, righe.map(([nome, a, b, u, k]) => el('tr', {}, el('td', {}, nome), el('td', {}, `${n(a, k)} ${u}`), el('td', {}, n(b, k)), el('td', {}, scarto(a, b, k)))))),
      el('p', { class: 'nota' }, 'I valori del modello sono misurati adesso sulla geometria 3D. Quelli ufficiali vengono dalla ', el('a', { href: 'https://www.triumphmotorcycles.com/motorcycles/sport/daytona-660/specification', target: '_blank', rel: 'noopener noreferrer' }, 'scheda tecnica Triumph 2025 ↗'), '.'));
  } C.hidden = false;
}
