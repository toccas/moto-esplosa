// Pezzi della Triumph Daytona 660 (2025) e codici ricambio.
// Codici, nomi inglesi e numeri di posizione vengono dalle tavole di ricambi-triumph.it per questo modello.
//
// Un gruppo corrisponde a una o due tavole. dir = spostamento del gruppo nella vista esplosa, in metri
// (x = avanti, y = su, z = destra del pilota). sub = spostamento del pezzo quando il gruppo si scompone.
// Un pezzo può avere un dir suo quando sta lontano dal resto del gruppo.
// Ogni ricambio: [codice, tavola, posizione nel disegno, quantità, nome nel catalogo].
// @A e @B nel codice stanno per la sigla colore: cambia con la livrea scelta (vedi LIVREE in modello/materiali.js).

export const CATALOGO = 'https://www.ricambi-triumph.it/triumph-motocicli/Daytona/Daytona-660/daytona-660/159';
export const TAVOLE = {
  18681: ['ruota-posteriore', 'Ruota posteriore'],
  18682: ['ruota-anteriore', 'Ruota anteriore'],
  18683: ['cambio-di-velocita', 'Cambio di velocità'],
  18684: ['starter-drive-gears', 'Ingranaggi di avviamento'],
  18685: ['frizione', 'Frizione'],
  18686: ['selettore-cambio', 'Selettore cambio (pedale)'],
  18687: ['selettore-cambio', 'Selettore cambio (tamburo)'],
  18688: ['forcellone', 'Forcellone'],
  18689: ['ammortizzatore', 'Ammortizzatore'],
  18690: ['fanale-luce-posteriore', 'Fanale posteriore'],
  18691: ['faro-fanale', 'Faro'],
  18692: ['impianto-elettrico', 'Impianto elettrico'],
  18693: ['strumentazione-tachimetro', 'Strumentazione'],
  18694: ['alternatore-motorino-di-avviamento', 'Alternatore e motorino di avviamento'],
  18695: ['freccia-lampeggiatore', 'Frecce'],
  18696: ['sistema-di-gestione-del-motore', 'Sistema di gestione del motore'],
  18697: ['neiman', 'Blocchetto chiave'],
  18698: ['sistema-di-raffreddamento', 'Sistema di raffreddamento'],
  18699: ['contralbero-di-bilanciamento', 'Contralbero di bilanciamento'],
  18700: ['albero-a-camme-e-catena', 'Alberi a camme e catena'],
  18701: ['albero-motore-biella-e-pistone', 'Albero motore, bielle e pistoni'],
  18702: ['testa-cilindro-e-valvole', 'Testa cilindro e valvole'],
  18703: ['carene-posteriore', 'Carene posteriori'],
  18704: ['pannelli-laterali', 'Pannelli laterali'],
  18705: ['sella', 'Sella'],
  18706: ['cupolino-carena-anteriore', 'Cupolino, carena anteriore'],
  18707: ['forcella-anteriore-piastra-sterzo-inferiore', 'Forcella e piastra inferiore'],
  18708: ['manubrio-piastra-forcella-superiore-e-specchi', 'Manubrio, piastra superiore e specchi'],
  18709: ['leva-frizione', 'Leva frizione'],
  18717: ['pedale', 'Pedane'],
  18718: ['cavalletto-laterale', 'Cavalletto laterale'],
  18720: ['parafango-anteriore', 'Parafango anteriore'],
  18721: ['telaio-e-ricambi', 'Telaio'],
  18722: ['parafango-posteriore', 'Parafango posteriore'],
  18767: ['disco-freno-posteriore-e-pinza', 'Disco e pinza posteriori'],
  18768: ['pompa-freno-posteriore', 'Pompa freno posteriore'],
  18769: ['pompa-freno-anteriore-e-tubi', 'Pompa freno anteriore'],
  18770: ['sistema-abs', 'Sistema ABS'],
  18771: ['pinza-freno-anteriore-e-dischi', 'Pinze e dischi anteriori'],
  18772: ['coperchio-testa-cilindro', 'Coperchio testa cilindro'],
  18773: ['carter-motore-e-ricambi', 'Carter motore'],
  18774: ['sistema-di-lubrificazione', 'Sistema di lubrificazione'],
  18775: ['coperchi-motore', 'Coperchi motore'],
  18776: ['coppa-dellolio', 'Coppa dell’olio'],
  18778: ['carene-serbatoio', 'Carene serbatoio'],
  18779: ['serbatoio-carburante-e-pompa', 'Serbatoio e pompa'],
  18780: ['cassa-filtro-aria', 'Cassa filtro aria'],
  18781: ['evap-system', 'Sistema EVAP'],
  18782: ['sistema-di-controllo-delle-emissioni', 'Controllo delle emissioni'],
  18783: ['corpi-farfallati', 'Corpi farfallati'],
  18784: ['scarico', 'Scarico'],
};
export const tavolaUrl = t => `https://www.ricambi-triumph.it/diagram/${t}-${TAVOLE[t][0]}?machine_id=155`;

export const SEZIONI = [
  { id: 'carrozzeria', nome: 'Carrozzeria' },
  { id: 'motore', nome: 'Motore' },
  { id: 'alimentazione', nome: 'Alimentazione, scarico e raffreddamento' },
  { id: 'ciclistica', nome: 'Ciclistica' },
  { id: 'freni', nome: 'Freni' },
  { id: 'elettrico', nome: 'Impianto elettrico e luci' },
];

export const GRUPPI = [];
export const PEZZI = [];
let G = null;
const g = (id, nome, sezione, tavole, dir, desc) => GRUPPI.push(G = { id, nome, sezione, tavole, dir, desc, pezzi: [] });
const p = (id, nome, sub, ricambi, desc, altro = {}) => { const o = { id, nome, gruppo: G.id, sezione: G.sezione, sub, ricambi, desc, dir: G.dir, tavola: ricambi.length ? ricambi[0][1] : G.tavole[0], ...altro }; PEZZI.push(o); G.pezzi.push(o); };

/* ================ CARROZZERIA ================ */

g('g_cupolino', 'Cupolino e parabrezza', 'carrozzeria', [18706, 18704], [0.8, 0.26, 0], 'Il muso della moto con tutto quello che lo sostiene: telaietto, pannelli interni, griglia e parabrezza.');
p('cupolino', 'Cupolino', [0.14, 0.02, 0], [['T2311660@A', 18706, 5, 1, 'COCKPIT']], 'Guscio verniciato del muso. Accoglie i due fari e la griglia centrale e si unisce alle carene esterne.');
p('contorno_faro_dx', 'Contorno faro destro', [0.04, -0.08, 0.16], [['T2316270', 18706, 9, 1, 'SURROUND, HEADLIGHT, RH, MLDG']], 'Cornice nera fra il faro e il cupolino.');
p('contorno_faro_sx', 'Contorno faro sinistro', [0.04, -0.08, -0.16], [['T2316271', 18706, 8, 1, 'SURROUND, HEADLIGHT, LH, MLDG']], 'Cornice nera fra il faro e il cupolino.');
p('griglia_ant', 'Griglia centrale', [0.26, 0.13, 0], [['T2311488', 18706, 7, 1, 'FINISHER, COCKPIT, MLDG']], 'Finitura a V con rete, fra i due fari: copre la presa d’aria frontale.');
p('condotto_aria', 'Condotto di aspirazione', [-0.04, -0.2, 0], [['T2311475', 18706, 6, 1, 'DUCT, AIR INTAKE']], 'Porta l’aria fresca dal muso alla scatola filtro.');
p('parabrezza', 'Parabrezza', [0.02, 0.24, 0], [['T2314259', 18706, 1, 1, 'SCREEN, MLDG']], 'Schermo trasparente. Il suo bordo superiore è il punto più alto della moto, specchi esclusi: 1145,2 mm.');
p('supporto_vetro', 'Supporto del parabrezza', [-0.02, 0.13, 0], [['T2310955', 18706, 2, 1, 'SCREEN SUPPORT, MLDG']], 'Regge il parabrezza e incornicia la strumentazione.');
p('pannello_interno_dx', 'Pannello interno destro', [-0.1, 0.03, 0.2], [['T2311336', 18706, 11, 1, 'INFILL, COCKPIT, RH, MLDG']], 'Chiude il cupolino dal lato del pilota, accanto alla strumentazione.');
p('pannello_interno_sx', 'Pannello interno sinistro', [-0.1, 0.03, -0.2], [['T2311337', 18706, 10, 1, 'INFILL, COCKPIT, LH, MLDG']], 'Chiude il cupolino dal lato del pilota, accanto alla strumentazione.');
p('pannello_centrale', 'Pannello centrale', [-0.17, 0.05, 0], [['T2311338', 18706, 3, 1, 'INFILL, COCKPIT, CENTRE, MLDG']], 'Unisce i due pannelli interni sotto la strumentazione.');
p('pannello_sotto_fari', 'Pannello sotto i fari', [-0.06, -0.3, 0], [['T2310866', 18704, 2, 1, 'INFILL, FAIRING, MLDG, CENTRE']], 'Chiude il muso da sotto, fra i due fari e la forcella, e copre il regolatore di tensione.');
p('telaietto_ant', 'Telaietto anteriore', [-0.24, -0.04, 0], [['T2319266', 18706, 4, 1, 'SUBFRAME, FRONT, FAB, PAINTED']], 'Struttura in tubo fissata al cannotto di sterzo: regge faro, strumentazione, specchietti e cupolino.');
p('carenino_cannotto_dx', 'Carenino del cannotto destro', [-0.3, -0.1, 0.16], [['T2312278', 18706, 13, 1, 'COCKPIT, HEADSTOCK, RH, MLDG']], 'Copre lo spazio fra il cannotto di sterzo e la carena esterna.');
p('carenino_cannotto_sx', 'Carenino del cannotto sinistro', [-0.3, -0.1, -0.16], [['T2312277', 18706, 12, 1, 'COCKPIT, HEADSTOCK, LH, MLDG']], 'Copre lo spazio fra il cannotto di sterzo e la carena esterna.');

g('g_carene_dx', 'Carena destra', 'carrozzeria', [18704], [0.02, 0, 0.76], 'Tutti i pannelli del fianco, dalle prese laterali alla carena inferiore.');
p('carena_est_dx', 'Carena esterna destra', [0.1, 0.02, 0.2], [['T2310868@A', 18704, 4, 1, 'FAIRING, OUTER, RH']], 'Il pannello più grande, con la scritta DAYTONA 660. La punta nera scende davanti fino alla cornice inferiore.');
p('carena_int_dx', 'Carena interna destra', [0, 0.06, 0.05], [['T2310860@B', 18704, 6, 1, 'FAIRING, INNER, RH']], 'Pannello scuro dietro la carena esterna: forma la cornice dell’apertura laterale, attraversata dalla modanatura con filetto argento.');
p('deflettore_dx', 'Deflettore destro', [-0.08, 0.12, 0.32], [['T2310916@A', 18704, 18, 1, 'DEFLECTOR, RH']], 'Appendice verniciata a C attorno all’apertura laterale.');
p('lato_interno_dx', 'Pannello interno destro', [0.12, -0.02, -0.22], [['T2314264', 18704, 10, 1, 'INFILL, FAIRING, MLDG, RH']], 'Pannello nero rivolto verso la ruota: riveste l’interno della carena, dal faro al fianco del radiatore.');
p('infill_serb_dx', 'Fascia sotto serbatoio destra', [-0.08, 0.2, 0.02], [['T2314281', 18704, 16, 1, 'TANK INFILL, MLDG, RH']], 'Riempimento nero fra serbatoio, telaio e carena.');
p('carena_inf_dx', 'Carena inferiore destra', [0.04, -0.2, 0.1], [['T2310864@B', 18704, 12, 1, 'FAIRING, LOWER, RH']], 'Pannello scuro con il numero 660 a filo. In basso ha un’apertura da cui si vede il tubo di scarico; la carena sinistra è chiusa.');
p('staffe_carena_dx', 'Staffe carena destre', [0, 0.02, -0.12], [['T2311160', 18704, 8, 1, 'BRKT, FAIRING INFILL, RH, UPPER'], ['T2311162', 18704, 14, 1, 'BRKT, FAIRING INFILL, RH, LOWER'], ['T2317705', 18704, 20, 1, 'BRKT, FAIRING, LOWER, RH']], 'Staffe in metallo che fissano le carene al telaio e al motore.');

g('g_carene_sx', 'Carena sinistra', 'carrozzeria', [18704], [0.02, 0, -0.76], 'Tutti i pannelli del fianco, dalle prese laterali alla carena inferiore.');
p('carena_est_sx', 'Carena esterna sinistra', [0.1, 0.02, -0.2], [['T2310867@A', 18704, 3, 1, 'FAIRING, OUTER, LH']], 'Il pannello più grande, con la scritta DAYTONA 660. La punta nera scende davanti fino alla cornice inferiore.');
p('carena_int_sx', 'Carena interna sinistra', [0, 0.06, -0.05], [['T2310859@B', 18704, 5, 1, 'FAIRING, INNER, LH']], 'Pannello scuro dietro la carena esterna: forma la cornice dell’apertura laterale, attraversata dalla modanatura con filetto argento.');
p('deflettore_sx', 'Deflettore sinistro', [-0.08, 0.12, -0.32], [['T2310917@A', 18704, 17, 1, 'DEFLECTOR, LH']], 'Appendice verniciata a C attorno all’apertura laterale.');
p('lato_interno_sx', 'Pannello interno sinistro', [0.12, -0.02, 0.22], [['T2314263', 18704, 9, 1, 'INFILL, FAIRING, MLDG, LH']], 'Pannello nero rivolto verso la ruota: riveste l’interno della carena, dal faro al fianco del radiatore.');
p('infill_serb_sx', 'Fascia sotto serbatoio sinistra', [-0.08, 0.2, -0.02], [['T2314280', 18704, 15, 1, 'TANK INFILL, MLDG, LH']], 'Riempimento nero fra serbatoio, telaio e carena.');
p('carena_inf_sx', 'Carena inferiore sinistra', [0.04, -0.2, -0.1], [['T2310865@B', 18704, 11, 1, 'FAIRING, LOWER, LH']], 'Pannello scuro con il numero 660 a filo. Le due carene inferiori hanno forma diversa: a destra passa lo scarico.');
p('staffe_carena_sx', 'Staffe carena sinistre', [0, 0.02, 0.12], [['T2311161', 18704, 7, 1, 'BRKT, FAIRING INFILL, LH, UPPER'], ['T2311163', 18704, 13, 1, 'BRKT, FAIRING INFILL, LH, LOWER']], 'Staffe in metallo che fissano le carene al telaio e al motore.');

g('g_cornice', 'Cornice inferiore', 'carrozzeria', [18704], [0.72, -0.5, 0], 'La cornice nera davanti ai collettori, che unisce le due carene.');
p('cornice_inferiore', 'Cornice inferiore', [0, 0, 0], [['T2314265', 18704, 1, 1, 'INFILL, FAIRING, MLDG, LOWER']], 'Cornice triangolare nera sotto il radiatore: unisce le due carene davanti e lascia passare i collettori di scarico.');

g('g_coda', 'Codone', 'carrozzeria', [18703], [-0.66, 0.42, 0], 'I pannelli della coda, dalla sella al fanale posteriore.');
p('coda_dx', 'Fianco del codone destro', [0, 0.02, 0.18], [['T2310934@B', 18703, 2, 1, 'BODYWORK, RHR']], 'Pannello verniciato scuro che va dalla sella al fanale posteriore.');
p('coda_sx', 'Fianco del codone sinistro', [0, 0.02, -0.18], [['T2310944@B', 18703, 1, 1, 'BODYWORK, LHR']], 'Pannello verniciato scuro che va dalla sella al fanale posteriore.');
p('incavo_coda_dx', 'Parete interna del codone, lato destro', [0, -0.02, 0.08], [], 'Il lato interno del fianco, visibile da sotto. Fa parte del codone e non ha un codice suo.');
p('incavo_coda_sx', 'Parete interna del codone, lato sinistro', [0, -0.02, -0.08], [], 'Il lato interno del fianco, visibile da sotto. Fa parte del codone e non ha un codice suo.');
p('sottocoda', 'Sottocoda', [0.04, -0.16, 0], [['T2310840', 18703, 3, 1, 'UNDERTRAY, MLDG']], 'Vassoio che chiude la coda dal basso e ripara dagli spruzzi della ruota.');
p('fianchetto_dx', 'Fianchetto sotto sella destro', [0.12, -0.06, 0.22], [['T2310932', 18703, 5, 1, 'INFILL, UNDERTRAY, MLDG, RH']], 'Riempimento laterale fra sella, telaio e copritelaio.');
p('fianchetto_sx', 'Fianchetto sotto sella sinistro', [0.12, -0.06, -0.22], [['T2310942', 18703, 4, 1, 'INFILL, UNDERTRAY, MLDG, LH']], 'Riempimento laterale fra sella, telaio e copritelaio.');

g('g_selle', 'Selle', 'carrozzeria', [18705], [-0.36, 0.78, 0], 'Sella del pilota e sella del passeggero, separate.');
p('sella_pilota', 'Sella pilota', [0.06, 0.02, 0], [['T2312388', 18705, 1, 1, 'SEAT, RIDER, ASSEMBLY']], 'Il piano di seduta è a 810 mm da terra, l’altezza sella ufficiale.');
p('sella_passeggero', 'Sella passeggero', [-0.14, 0.06, 0], [['T2312389', 18705, 3, 1, 'SEAT, PILLION, ASSEMBLY']], 'Sella posteriore separata, con la fascia di presa per il passeggero.');

g('g_copserb', 'Coperture del serbatoio', 'carrozzeria', [18778], [0, 1, 0], 'I gusci verniciati che rivestono il serbatoio.');
p('cop_serb_dx', 'Copertura serbatoio destra', [0, 0, 0.15], [['T2310879@A', 18778, 2, 1, 'TANK COVER, RH']], 'Guscio verniciato con lo stemma triangolare. Il serbatoio vero e proprio sta sotto.');
p('cop_serb_sx', 'Copertura serbatoio sinistra', [0, 0, -0.15], [['T2310880@A', 18778, 1, 1, 'TANK COVER, LH']], 'Guscio verniciato con lo stemma triangolare. Il serbatoio vero e proprio sta sotto.');
p('cop_serb_centro', 'Copertura centrale', [0, 0.1, 0], [['T2310882@B', 18778, 3, 1, 'TANK COVER, CNTR']], 'Fascia scura fra i due gusci, attorno al tappo.');

g('g_parafango', 'Parafango anteriore', 'carrozzeria', [18720], [0.74, 0.3, 0], 'Parafango e protezioni della forcella.');
p('parafango_ant', 'Parafango anteriore', [0.02, 0.08, 0], [['T2310214@B', 18720, 1, 1, 'M/GUARD, FRONT']], 'Parafango verniciato con due gambe avvitate alla forcella.');
p('protezione_forcella_dx', 'Protezione forcella destra', [-0.08, -0.04, 0.14], [['T2311703', 18720, 3, 1, 'Fork Protector, Fork, RH']], 'Riparo in plastica davanti allo stelo: lo difende da sassi e sporco.');
p('protezione_forcella_sx', 'Protezione forcella sinistra', [-0.08, -0.04, -0.14], [['T2311702', 18720, 2, 1, 'Fork Protector, Fork, LH']], 'Riparo in plastica davanti allo stelo: lo difende da sassi e sporco.');

g('g_specchi', 'Specchietti', 'carrozzeria', [18708], [0.42, 0.58, 0], 'I due specchietti con i loro attacchi.');
p('specchio_dx', 'Specchietto destro', [0.02, 0.06, 0.16], [['T2060153', 18708, 24, 1, 'MIRROR, RHS']], 'Specchietto su braccio, fissato al telaietto anteriore attraverso il cupolino.');
p('specchio_sx', 'Specchietto sinistro', [0.02, 0.06, -0.16], [['T2060154', 18708, 23, 1, 'MIRROR, LHS']], 'Specchietto su braccio, fissato al telaietto anteriore attraverso il cupolino.');
p('attacco_specchio_dx', 'Attacco specchietto destro', [0, -0.08, 0.06], [['T2065557', 18708, 26, 1, 'MIRROR MOUNT, RH']], 'Basetta triangolare fra lo specchietto e il telaietto.');
p('attacco_specchio_sx', 'Attacco specchietto sinistro', [0, -0.08, -0.06], [['T2065556', 18708, 25, 1, 'MIRROR MOUNT, LH']], 'Basetta triangolare fra lo specchietto e il telaietto.');

g('g_portatarga', 'Portatarga', 'carrozzeria', [18722], [-1.02, 0.1, 0], 'Il braccio che porta targa, luce targa e indicatori posteriori.');
p('portatarga', 'Braccio portatarga', [0.05, 0.1, 0], [['T2315501', 18722, 5, 1, 'NO PLATE HANGER, UPPER, MLDG'], ['T2315503', 18722, 3, 1, 'NO PLATE HANGER, LOWER, MLDG'], ['T2315506', 18722, 4, 1, 'FIXING PLATE, NPLATE, HANGER'], ['T2315505', 18722, 6, 1, 'SPACER, RUBBER, NPLATE HANGER']], 'Braccio in due parti fissato sotto il codone.');
p('piastra_targa', 'Piastra della targa', [-0.03, -0.04, 0], [['T2308676', 18722, 7, 1, 'Number Plate, Moulding']], 'Piastra in plastica su cui si avvita la targa.');
p('targa', 'Targa espositiva', [-0.16, -0.1, 0], [], 'La targhetta che si vede nelle foto ufficiali. Non è un ricambio.');

/* ================ MOTORE ================ */

g('g_carter', 'Carter, cilindri e coppa', 'motore', [18773, 18776], [0, -0.62, 0], 'Il basamento diviso in due metà, con le canne dei cilindri e la coppa dell’olio.');
p('carter_sup', 'Semicarter superiore', [0, 0.12, 0], [['T1161689', 18773, 1, 1, 'CRANKCASE ASSY, SPARES KIT']], 'Metà superiore del basamento, con le sedi delle tre canne. Il catalogo vende i due semicarter insieme.');
p('carter_inf', 'Semicarter inferiore', [0, -0.1, 0], [['T1161689', 18773, 1, 1, 'CRANKCASE ASSY, SPARES KIT']], 'Metà inferiore del basamento: chiude dal basso i supporti dell’albero motore.');
p('canne', 'Canne dei cilindri', [0.1, 0.3, 0], [['T1166622', 18701, 16, 3, 'LINER, CYL, IRON, DIA 74MM']], 'Tre canne in ghisa in cui scorrono i pistoni. Alesaggio 74,04 mm.');
p('bronzine_banco', 'Bronzine di banco', [-0.02, 0, 0.4], [['T1160322', 18773, 16, 1, 'SHELL, MAIN BRG'], ['T1160323', 18773, 16, 1, 'SHELL, MAIN BRG'], ['T1160324', 18773, 16, 1, 'SHELL, MAIN BRG']], 'Gusci su cui ruota l’albero motore. Il colore (rosso, blu, verde) indica la classe di spessore.');
p('coppa_olio', 'Coppa dell’olio', [0, -0.28, 0], [['T1235454', 18776, 1, 1, 'SUMP, MACHINED']], 'Raccoglie l’olio sotto il motore. In basso ha il tappo di scarico.');
p('guarnizione_coppa', 'Guarnizione della coppa', [0, -0.2, 0], [['T1230660', 18776, 2, 1, 'GASKET, BAFFLE, SUMP']], 'Fa tenuta fra coppa e semicarter inferiore.');

g('g_albero', 'Albero motore, bielle e pistoni', 'motore', [18701, 18699], [0.42, -0.68, 0], 'Le parti che trasformano la spinta dei gas in rotazione. Tre cilindri in linea, scoppi ogni 240°.');
p('albero_motore', 'Albero motore', [0, -0.04, 0], [['T1101212', 18701, 1, 1, 'CRANKSHAFT, ASSY, SPARES'], ['T1140511', 18701, 4, 1, 'SPROCKET, CAM DRIVE, 17T']], 'Tre manovelle, corsa di 51,1 mm. All’estremità destra c’è l’ingranaggio da 17 denti della catena di distribuzione.');
p('bielle', 'Bielle', [0.06, 0.05, 0], [['T1110950', 18701, 12, 3, 'CONNECTING ROD, ASSY']], 'Collegano i pistoni all’albero motore.');
p('pistoni', 'Pistoni', [0.13, 0.17, 0], [['T1121370', 18701, 7, 3, 'PISTON, ASSY, DIA 74'], ['T1122502', 18701, 9, 3, 'GUDGEON PIN, DIA 17, NITRIDED'], ['T1121175', 18701, 11, 3, 'PISTON RING SET, DIA 74.0']], 'Tre pistoni da 74 mm, ognuno con spinotto da 17 mm e serie di fasce. Rapporto di compressione 12,05:1.');
p('contralbero', 'Contralbero di equilibratura', [0.12, -0.14, 0], [['T1200504', 18699, 1, 1, 'BALANCER SHAFT, ASSY, SPARES']], 'Gira insieme all’albero motore e ne riduce le vibrazioni.');

g('g_testa', 'Testata e valvole', 'motore', [18702, 18772], [0.06, -0.42, 0], 'Quattro valvole per cilindro, dodici in tutto, sotto un coperchio unico.');
p('testa', 'Testata', [0, 0, 0], [['T1155030', 18702, 1, 1, 'CYL HEAD, 3 CYL, M/C, SAI, BLACK']], 'Chiude in alto i cilindri: contiene condotti, camere di scoppio e valvole.');
p('guarnizione_testa', 'Guarnizione della testata', [-0.03, -0.08, 0], [['T1150929', 18702, 6, 1, 'CYL HEAD GASKET, DIA. 74.0']], 'Fa tenuta fra testata e cilindri.');
p('castelletto_camme', 'Cappelli degli alberi a camme', [0.025, 0.06, 0], [], 'Bloccano gli alberi a camme sulla testata. Sono lavorati insieme a lei e non hanno un codice separato.');
p('valvole_asp', 'Valvole di aspirazione', [0, 0.13, 0], [['T1130780', 18702, 16, 6, 'VALVE, INLET, NITRIDED']], 'Sei valvole: fanno entrare aria e benzina.');
p('valvole_scar', 'Valvole di scarico', [0.09, 0.1, 0], [['T1130781', 18702, 17, 6, 'VALVE, EXHAUST']], 'Sei valvole: fanno uscire i gas combusti.');
p('molle_valvole', 'Molle delle valvole', [0.07, 0.19, 0], [['T1130999', 18702, 21, 12, 'SPRING, VALVE']], 'Richiudono le valvole dopo il passaggio della camma.');
p('punterie', 'Punterie a bicchiere', [0.09, 0.24, 0], [['T1130494', 18702, 18, 12, 'TAPPET, BUCKET, DIA 25.4']], 'Bicchierini da 25,4 mm fra la camma e la valvola.');
p('viti_testa', 'Viti della testata', [-0.12, 0.24, 0], [['T1151039', 18702, 8, 1, 'BOLT, CYL HEAD, M9X1.25X92.0']], 'Serrano la testata sul basamento.');
p('guarnizione_coperchio', 'Guarnizione del coperchio', [0.11, 0.29, 0], [['T1261765', 18772, 2, 1, 'SEAL, CAM COVER']], 'Fa tenuta fra coperchio e testata.');
p('coperchio_testa', 'Coperchio della testata', [0.13, 0.35, 0], [['T1260848', 18772, 1, 1, 'COVER, CAM, MCD, SAI, CRINKLE BLK']], 'Coperchio nero sopra gli alberi a camme. Da qui si raggiungono bobine e candele.');

g('g_distribuzione', 'Distribuzione', 'motore', [18700], [0.06, -0.42, 0.36], 'Alberi a camme e catena: aprono e chiudono le valvole al momento giusto.');
p('camma_asp', 'Albero a camme di aspirazione', [-0.05, 0.14, 0], [['T1146300', 18700, 1, 1, 'CAMSHAFT, INLET, ASSY, OTL'], ['T1140888', 18700, 3, 1, 'SPROCKET, CAMSHAFT, 34T, OTL']], 'Comanda le sei valvole di aspirazione. L’ingranaggio ha 34 denti, il doppio di quello dell’albero motore: fa mezzo giro per ogni giro.');
p('camma_scar', 'Albero a camme di scarico', [0.07, 0.1, 0], [['T1146350', 18700, 2, 1, 'CAMSHAFT, EXHAUST, ASSY, OTL'], ['T1140888', 18700, 3, 1, 'SPROCKET, CAMSHAFT, 34T, OTL']], 'Comanda le sei valvole di scarico, con lo stesso ingranaggio da 34 denti.');
p('catena_distribuzione', 'Catena di distribuzione', [0, 0, 0.08], [['T1142126', 18700, 15, 1, 'CHAIN, CAM, 126 LINKS']], 'Catena da 126 maglie fra albero motore e alberi a camme.');
p('pattini_distribuzione', 'Pattini della catena', [0.02, -0.02, 0.18], [['T1143199', 18700, 10, 1, 'BLADE, ALUMINIUM, TENSIONER'], ['T1140196', 18700, 11, 1, 'FACING, BLADE, TENSIONER'], ['T1143510', 18700, 12, 1, 'BLADE, RUBBING, CAMCHAIN, NYLON'], ['T1141124', 18700, 5, 1, 'TOP PAD, CAM CHAIN']], 'Guidano la catena e la tengono in linea.');
p('tenditore', 'Tenditore idraulico', [-0.14, 0, 0.08], [['T1140114', 18700, 6, 1, 'TENSIONER, HYDRAULIC, BLACK']], 'Spinge sul pattino con la pressione dell’olio e tiene tesa la catena.');

g('g_frizione', 'Frizione', 'motore', [18685], [-0.1, -0.6, 0.36], 'Frizione in bagno d’olio, antisaltellamento e assistita.');
p('campana_frizione', 'Campana della frizione', [0, 0, 0], [['T1176444', 18685, 16, 1, 'CLUTCH OUTER ASSY, SPARES']], 'Riceve il moto dall’albero motore e trascina i dischi con materiale d’attrito.');
p('mozzo_frizione', 'Mozzo della frizione', [0, 0, 0.09], [['T1176202', 18685, 14, 1, 'CLUTCH CENTRE']], 'Trascinato dai dischi lisci, porta il moto all’albero primario del cambio.');
p('dischi_frizione', 'Dischi della frizione', [0, 0, 0.17], [['T1176205', 18685, 7, 1, 'CLUTCH PLATE'], ['T1176206', 18685, 8, 1, 'CLUTCH PLATE'], ['T1176203', 18685, 10, 1, 'FRICTION DISK']], 'Pacco di dischi lisci e dischi con materiale d’attrito, alternati.');
p('spingidisco', 'Piatto spingidisco', [0, 0, 0.25], [['T1176208', 18685, 6, 1, 'CLUTCH PRESSURE PLATE']], 'Preme il pacco dischi; quando tiri la leva si stacca.');
p('molle_frizione', 'Molle della frizione', [0, 0, 0.33], [['T1176225', 18685, 4, 3, 'SPRING, CLUTCH']], 'Tre molle che tengono premuti i dischi.');
p('leva_disinnesto', 'Leva di disinnesto', [-0.12, -0.12, 0.2], [['T1176199', 18685, 30, 1, 'LIFTER ARM ASSY']], 'Sta in basso, sotto il coperchio frizione: il cavo la tira e l’alberino dentato stacca la frizione.');

g('g_cambio', 'Cambio', 'motore', [18683, 18687], [-0.42, -0.64, 0], 'Sei marce sempre in presa, scelte da tamburo e forchette.');
p('albero_primario', 'Albero primario', [0.02, 0.09, 0], [['T1185522', 18683, 4, 1, 'GEARBOX, INPUT, ASSY']], 'Riceve il moto dalla frizione. Porta gli ingranaggi conduttori delle sei marce.');
p('albero_secondario', 'Albero secondario', [-0.06, 0, 0], [['T1185533', 18683, 19, 1, 'GEARBOX, OUTPUT, ASSY']], 'Porta gli ingranaggi condotti e, all’esterno, il pignone della catena.');
p('tamburo_cambio', 'Tamburo del cambio', [0.02, -0.12, 0], [['T1192019', 18687, 1, 1, 'DRUM, SELECTOR']], 'Ruotando, le sue cave spostano le forchette e cambiano marcia.');
p('forchette_cambio', 'Forchette', [-0.13, -0.07, 0], [['T1192355', 18687, 8, 1, 'FORK, SELECTOR, INPUT, MOLY'], ['T1192350', 18687, 9, 1, 'FORK, SELECTOR, OUTPUT']], 'Fanno scorrere gli ingranaggi sugli alberi per innestare la marcia.');
p('albero_cambio', 'Albero di selezione', [-0.12, -0.18, 0], [['T1199660', 18687, 12, 1, 'ASSY. GEARCHANGE MECHANISM']], 'Trasmette al tamburo il movimento del pedale.');

g('g_lubrificazione', 'Lubrificazione', 'motore', [18774], [0.02, -0.82, 0.4], 'Il circuito dell’olio: pescante, pompa, filtro e scambiatore.');
p('pompa_olio_acqua', 'Pompa olio e acqua', [-0.06, 0, 0.02], [['T1211395', 18774, 1, 1, 'PUMP ASSEMBLY, OIL & WATER']], 'Un solo gruppo fa girare olio e liquido di raffreddamento.');
p('catena_pompa', 'Catena della pompa', [-0.06, 0.06, 0.16], [['T1210121', 18774, 16, 1, 'CHAIN, 6.35 PITCH, 74 LINK']], 'Catena da 74 maglie che trascina la pompa.');
p('pescante_olio', 'Pescante', [-0.04, -0.1, 0], [['T1210247', 18774, 30, 1, 'PICK-UP, OIL']], 'Aspira l’olio dal fondo della coppa.');
p('filtro_olio', 'Filtro dell’olio', [0.12, -0.02, 0.06], [['T1218001', 18774, 13, 1, 'FILTER, OIL, OES']], 'Cartuccia a vite davanti al motore. Si cambia a ogni tagliando.');
p('scambiatore', 'Scambiatore olio-acqua', [0.14, 0.1, 0.1], [['T1216504', 18774, 23, 1, 'HEAT EXCHANGER, OIL/WATER, ALU']], 'Usa il liquido di raffreddamento per togliere calore all’olio.');
p('asta_olio', 'Asta di livello olio', [-0.02, -0.04, 0.14], [['T1210304', 18774, 33, 1, 'DIPSTICK, OIL LEVEL']], 'Tappo con asta sotto il coperchio frizione: si svita per controllare il livello dell’olio.');
p('sensore_olio', 'Pressostato olio', [0.16, 0.05, -0.02], [['T1210091', 18774, 14, 1, 'PRESSURE SWITCH, OIL']], 'Accende la spia quando la pressione dell’olio è troppo bassa.');

g('g_coperchi_dx', 'Coperchi motore, lato destro', 'motore', [18775], [0, -0.6, 0.9], 'I coperchi che chiudono frizione, albero motore e contralbero.');
p('cop_frizione', 'Coperchio frizione', [-0.02, 0.02, 0], [['T1266016', 18775, 8, 1, 'COVER, CLUTCH, GREY, ASSY']], 'Coperchio grande sul lato destro, con il triangolo Triumph: tappo dell’olio in alto dietro, leva della frizione in basso.');
p('cop_albero', 'Coperchio albero motore', [0.1, -0.02, 0.04], [['T1267006', 18775, 21, 1, 'COVER, CRANK']], 'Chiude il vano della catena di distribuzione.');
p('cop_contralbero', 'Coperchio contralbero', [0.12, -0.05, 0.14], [['T1260556', 18775, 23, 1, 'COVER, BALANCER, WET PAINT']], 'Coperchio tondo con quattro viti, in basso davanti: chiude l’albero di equilibratura.');
p('tappo_olio', 'Tappo di carico olio', [-0.05, 0.08, 0.06], [['T1260249', 18775, 14, 1, 'OIL FILLER CAP']], 'In alto dietro sul coperchio frizione: da qui si versa l’olio motore.');
p('guarnizioni_carter', 'Guarnizioni dei coperchi', [0, 0, 0], [['T1260258', 18775, 11, 1, 'GASKET, CLUTCH COVER'], ['T1267900', 18775, 17, 1, 'GASKET, ALTERNATOR COVER'], ['T1260264', 18775, 22, 1, 'GASKET, CRANK COVER'], ['T1260267', 18775, 24, 1, 'GASKET, BALANCER COVER']], 'Una guarnizione per coperchio: frizione, alternatore, albero motore e contralbero.', { dir: [0, -0.62, 0] });
p('cop_sfiato', 'Coperchio dello sfiato', [-0.06, 0.04, 0], [['T1262550', 18775, 4, 1, 'ASSEMBLY, COVER, BREATHER']], 'Sopra il cambio: separa l’olio dai vapori che tornano nella scatola filtro.', { dir: [-0.26, -0.46, 0.12] });

g('g_coperchi_sx', 'Coperchi motore, lato sinistro', 'motore', [18775], [0, -0.6, -0.78], 'I coperchi di alternatore e pignone.');
p('cop_alternatore', 'Coperchio alternatore', [0.02, 0, -0.04], [['T1268019', 18775, 16, 1, 'COVER, ALTERNATOR']], 'Coperchio tondo sul lato sinistro: all’interno è fissato lo statore.');
p('cop_pignone', 'Coperchio pignone', [-0.1, 0, -0.06], [['T1260877', 18775, 1, 1, 'Sprocket Cover']], 'Copre il pignone e l’inizio della catena.');

g('g_avviamento', 'Alternatore e avviamento', 'motore', [18694, 18684], [0, -0.6, -0.32], 'Avvia il motore e ricarica la batteria.');
p('ruota_libera', 'Ruota libera', [0, 0, -0.04], [['T1220567', 18684, 3, 1, 'SPRAG CLUTCH'], ['T1220681', 18684, 4, 1, 'HOUSING, SPRAG CLUTCH']], 'Trascina l’albero motore durante l’avviamento e poi si sgancia da sola.');
p('rotore', 'Rotore dell’alternatore', [0, 0, -0.14], [['T1304200', 18694, 4, 1, 'ALTERNATOR, ROTOR']], 'Volano con magneti che gira attorno allo statore.');
p('statore', 'Statore dell’alternatore', [0, 0, -0.26], [['T1304201', 18694, 5, 1, 'ALTERNATOR, STATOR']], 'Bobine fisse che producono la corrente.');
p('ingranaggi_avviamento', 'Ingranaggi di avviamento', [-0.03, 0.14, -0.08], [['T1220550', 18684, 1, 1, 'GEAR, STARTER IDLER'], ['T1220660', 18684, 5, 1, 'GEAR, STARTER DRIVE']], 'Riducono i giri del motorino e ne aumentano la forza.');
p('motorino_avviamento', 'Motorino di avviamento', [-0.12, 0.2, -0.04], [['T1312223', 18694, 10, 1, 'STARTER MOTOR']], 'Motore elettrico che fa partire il tre cilindri.');
p('regolatore', 'Regolatore di tensione', [0, 0, 0], [['T1300679', 18694, 1, 1, 'REGULATOR RECTIFIER, 50A'], ['T2503909', 18694, 3, 1, 'BRACKET, REGULATOR']], 'Trasforma e regola la corrente dell’alternatore (50 A) per la batteria. Sta nel muso, su una staffa, coperto da sotto dal pannello sotto i fari.', { dir: [0.46, 0.22, -0.36] });

/* ================ ALIMENTAZIONE, SCARICO, RAFFREDDAMENTO ================ */

g('g_serbatoio', 'Serbatoio', 'alimentazione', [18779], [0.02, 0.7, 0], 'Il serbatoio da 14 litri, con pompa e sensore di livello.');
p('serbatoio', 'Serbatoio', [0, 0, 0], [['T2409102', 18779, 1, 1, 'FuelTank']], 'Contiene 14 litri. È nascosto sotto le coperture verniciate.');
p('tappo_serbatoio', 'Tappo del serbatoio', [0, 0.08, 0], [['T2401242', 18697, 2, 1, 'FILLER CAP ASSY, FUEL TANK']], 'Tappo con serratura: si apre con la chiave di accensione.', { dir: [0.03, 1.16, 0] });
p('isolanti_serbatoio', 'Isolanti termici', [0.02, -0.1, 0], [['T2409136', 18779, 5, 1, 'HeatPad, FuelTank, Front'], ['T2409138', 18779, 6, 1, 'HeatPad, FuelTank, Rear']], 'Fogli riflettenti sotto il serbatoio, contro il calore del motore.');
p('pompa_benzina', 'Pompa benzina', [-0.04, -0.19, 0], [['T2408552', 18779, 15, 1, 'FUEL PUMP, ASSEMBLY']], 'Pompa immersa nel serbatoio, con filtro e regolatore di pressione.');
p('sensore_livello', 'Sensore di livello', [0.1, -0.17, 0.1], [['T2406177', 18779, 16, 1, 'LEVEL SENDER, FUEL TANK']], 'Galleggiante che misura la benzina rimasta.');
p('tubo_drenaggio', 'Tubo di drenaggio', [-0.2, -0.12, -0.1], [['T2409148', 18779, 17, 1, 'DRAIN HOSE, FUEL TANK']], 'Scarica a terra l’acqua che si raccoglie attorno al tappo.');

g('g_airbox', 'Scatola filtro', 'alimentazione', [18780], [0.06, 0.42, 0], 'Raccoglie e filtra l’aria prima dei corpi farfallati.');
p('airbox_sup', 'Scatola filtro, parte superiore', [0, 0.1, 0], [['T2209467', 18780, 8, 1, 'AIRBOX, UPPER, ASSY']], 'Coperchio della scatola filtro.');
p('guarnizione_airbox', 'Guarnizione della scatola', [0, 0.01, 0], [['T2205704', 18780, 1, 1, 'AIRBOX, ASSEMBLY']], 'Fa tenuta fra le due metà. È compresa nella scatola completa.');
p('filtro_aria', 'Filtro dell’aria', [0.03, 0.05, 0], [['T2209213', 18780, 10, 1, 'FILTER, AIR, ASSEMBLY']], 'Elemento filtrante in carta. Si sostituisce ai tagliandi.');
p('airbox_inf', 'Scatola filtro, parte inferiore', [0, -0.08, 0], [['T2209466', 18780, 2, 1, 'AIRBOX, LOWER, ASSY']], 'Vasca fissata sopra i corpi farfallati.');
p('cornetti', 'Cornetti di aspirazione', [-0.16, -0.02, 0], [['T2205704', 18780, 1, 1, 'AIRBOX, ASSEMBLY']], 'Tre imbuti che accompagnano l’aria verso i cilindri. Compresi nella scatola completa.');
p('presa_aria', 'Presa della scatola filtro', [0.18, 0, 0], [['T2205704', 18780, 1, 1, 'AIRBOX, ASSEMBLY']], 'Bocca anteriore collegata al condotto di aspirazione. Compresa nella scatola completa.');
p('tubo_sfiato', 'Tubo di sfiato motore', [-0.18, -0.08, 0.06], [['T2206989', 18780, 16, 1, 'BREATHER, HOSE, CRANKCASE']], 'Riporta nella scatola filtro i vapori del basamento.');

g('g_corpi', 'Corpi farfallati e iniettori', 'alimentazione', [18783], [0, 0.2, 0], 'Dosano aria e benzina per i tre cilindri.');
p('corpi_farfallati', 'Corpi farfallati', [0, 0, 0], [['T1243400', 18783, 1, 1, 'THROTTLE BODY ASSY, 3 CYL']], 'Tre farfalle a comando elettronico: l’acceleratore non ha cavi.');
p('collettori_asp', 'Collettori di aspirazione', [0.09, -0.07, 0], [['T1240677', 18783, 4, 3, 'TRANSITION PIECE, RUBBER, T/BODY']], 'Manicotti in gomma fra corpi farfallati e testata.');
p('iniettori', 'Iniettori', [-0.08, 0.03, 0], [['T1243401', 18783, 3, 3, 'INJECTOR ASSY, FUEL']], 'Spruzzano la benzina nei condotti di aspirazione.');
p('rampa_iniettori', 'Rampa degli iniettori', [-0.14, 0.05, 0], [['T1243403', 18783, 2, 1, 'PIPE SET, FUEL']], 'Distribuisce la benzina ai tre iniettori.');
p('tubo_benzina', 'Tubo della benzina', [-0.2, 0.1, -0.04], [['T1246520', 18783, 7, 1, 'HOSE, FUEL FEED, ASSEMBLY']], 'Dalla pompa alla rampa degli iniettori.');

g('g_emissioni', 'Canister e aria secondaria', 'alimentazione', [18781, 18782], [-0.24, 0.2, 0], 'I sistemi che riducono vapori di benzina e gas incombusti.');
p('canister', 'Canister', [-0.02, 0, 0], [['T2409017', 18781, 1, 1, 'CARBON CANISTER, 137MM LENGTH']], 'Filtro a carboni che trattiene i vapori del serbatoio.');
p('valvola_spurgo', 'Valvola di spurgo', [-0.02, 0.1, 0.04], [['T1248990', 18781, 3, 1, 'VALVE, PURGE']], 'Manda i vapori raccolti ai corpi farfallati, a motore acceso.');
p('valvole_sai', 'Valvole dell’aria secondaria', [0, 0, 0], [['T1250015', 18782, 1, 1, 'VALVE, DOUBLE, REED']], 'Valvole a lamelle: lasciano passare aria pulita verso lo scarico.', { dir: [0.3, 0.12, 0] });
p('coperchi_sai', 'Coperchi dell’aria secondaria', [0.02, 0.06, 0], [['T1250196', 18782, 3, 1, 'COVER, REED VALVE, DOUBLE'], ['T1250188', 18782, 4, 1, 'COVER, REED VALVE, SINGLE']], 'Coperchi delle lamelle, sopra la testata.', { dir: [0.3, 0.12, 0] });
p('solenoide_sai', 'Elettrovalvola aria secondaria', [0.05, 0.12, 0], [['T1250522', 18782, 5, 1, 'SOLENOID, SAI, MIKUNI']], 'Apre e chiude il passaggio dell’aria verso lo scarico.', { dir: [0.3, 0.12, 0] });

g('g_scarico', 'Scarico', 'alimentazione', [18784], [0.62, -1.02, 0], 'Sistema 3 in 1 in acciaio inox con silenziatore basso sul lato destro.');
p('scarico', 'Collettori e silenziatore', [0, 0, 0], [['T2209821', 18784, 1, 1, 'HEADER AND SILENCER, ASSEMBLY']], 'Tre collettori in acciaio inox che confluiscono nel silenziatore: il catalogo li vende come pezzo unico.');
p('guarn_scarico', 'Guarnizioni dello scarico', [0.02, 0.12, 0], [['T2200854', 18784, 2, 3, 'GASKET, HEADER']], 'Un anello per ogni uscita della testata.');
p('cop_terminale', 'Copertura del terminale', [-0.12, 0.03, 0.16], [['T2207370', 18784, 5, 1, 'EXIT, COVER']], 'Finitura attorno all’uscita del silenziatore.');
p('paracalore_inf', 'Paracalore inferiore', [-0.02, -0.06, 0.14], [['T2206891', 18784, 4, 1, 'HEATSHIELD, EXHAUST, LOWER']], 'Pannello chiaro sotto la carena destra: ripara dal calore dello scarico.');
p('sonde_lambda', 'Sonde lambda', [-0.12, 0.12, -0.04], [['T2204258', 18784, 6, 2, 'SENSOR, OXYGEN, PT, M12, 250MM']], 'Misurano l’ossigeno nei gas di scarico per correggere la miscela.');

g('g_raffreddamento', 'Raffreddamento', 'alimentazione', [18698], [0.44, -0.3, 0], 'Radiatore, ventola, tubi e vaso di espansione.');
p('radiatore', 'Radiatore', [0.08, 0, 0], [['T2106212', 18698, 1, 1, 'RADIATOR ASSY']], 'Raffredda il liquido con l’aria di marcia. È venduto con il tappo.');
p('tappo_radiatore', 'Tappo del radiatore', [0.08, 0.09, 0.03], [['T2106111', 18698, 2, 1, 'CAP ASSY, RADIATOR']], 'Tappo a pressione sul lato destro.');
p('ventola', 'Ventola', [-0.08, 0, 0], [['T2106202', 18698, 4, 1, 'FAN ASSY']], 'Si accende quando l’aria di marcia non basta.');
p('staffa_radiatore', 'Staffe del radiatore', [0.04, -0.12, 0], [['T2100168', 18698, 5, 1, 'BRACKET, RADIATOR, LOWER'], ['T2109099', 18698, 31, 1, 'TIEBAR, RADIATOR']], 'Fissano la parte bassa del radiatore al motore.');
p('deflettore_radiatore', 'Deflettore del radiatore', [0.14, 0.1, 0], [['T2107511', 18698, 3, 1, 'AIR DEFLECTOR']], 'Guida l’aria nella massa radiante.');
p('manicotti', 'Manicotti', [-0.18, -0.02, 0], [['T2106706', 18698, 39, 1, 'HOSE, WATER, HEAD TO RAD'], ['T2105201', 18698, 26, 1, 'HOSE, COOLANT, WATER PUMP OUTLET'], ['T2107508', 18698, 22, 1, 'HOSE, WATER INLET, HEAT EX'], ['T2101689', 18698, 21, 1, 'HOSE, T-PIECE'], ['T2107550', 18698, 28, 1, 'HOSE, RAD TO EXPANSION TANK'], ['T2107567', 18698, 29, 1, 'HOSE, EXPANSION TANK OVERFLOW'], ['T2100408', 18698, 42, 1, 'HOSE, BYPASS, WATER']], 'Tutti i tubi in gomma del circuito: testata, radiatore, pompa, scambiatore e vaso di espansione.');
p('termostato', 'Termostato', [-0.24, 0.06, -0.2], [['T2100675', 18698, 36, 1, 'THERMOSTAT'], ['T2100206', 18698, 35, 1, 'COVER, WATER OUTLET']], 'Tiene chiuso il radiatore finché il motore è freddo.');
p('raccordi_acqua', 'Raccordi dell’acqua', [-0.3, -0.16, -0.2], [['T2100224', 18698, 12, 1, 'COVER, WATER INLET'], ['T2107012', 18698, 25, 1, 'PIPE, INLET, WATER PUMP'], ['T2107013', 18698, 15, 1, 'PIPE, WATER, PUMP OUTLET']], 'Tubi rigidi fra pompa, basamento e manicotti.');
p('vaso_espansione', 'Vaso di espansione', [0, 0, 0], [['T2107575', 18698, 33, 1, 'EXPANSION TANK']], 'Raccoglie il liquido che si dilata con il calore.', { dir: [0.02, -0.04, -0.46] });
p('cop_vaso', 'Copertura del vaso', [0, 0, 0], [['T2074919', 18721, 11, 1, 'EXPANSION TANK COVER, MLDG']], 'Riparo in plastica sul lato sinistro.', { dir: [0.02, -0.04, -0.62] });

/* ================ CICLISTICA ================ */

g('g_telaio', 'Telaio', 'ciclistica', [18721], [0, 0, 0], 'Perimetrale in tubi d’acciaio. Nella vista esplosa resta fermo: è il riferimento per tutto il resto.');
p('telaio', 'Telaio', [0, 0, 0], [['T2076471', 18721, 1, 1, 'FRAME ASSY, SPARES, R.O.W']], 'Telaio perimetrale in tubi d’acciaio con telaietto posteriore. Inclinazione del cannotto 23,8°, avancorsa 82,3 mm.');
p('cop_telaio_dx', 'Copritelaio destro', [-0.02, 0, 0.3], [['T2074917', 18721, 3, 1, 'OUTRIGGER COVER, RH, MLDG']], 'Pannello color alluminio che veste la piastra del forcellone.');
p('cop_telaio_sx', 'Copritelaio sinistro', [-0.02, 0, -0.3], [['T2074916', 18721, 2, 1, 'OUTRIGGER COVER, LH, MLDG']], 'Pannello color alluminio che veste la piastra del forcellone.');
p('tappi_perno', 'Tappi del perno forcellone', [-0.04, -0.1, 0], [['T2076717', 18721, 4, 2, 'COVER, MLDG, S/ARM PIVOT']], 'Due coperchi tondi sulle estremità del perno.');
p('viti_motore', 'Viti del motore', [0, -0.02, 0.42], [['T3151046', 18721, 6, 1, 'BOLT, HHF, M10X1.25X225, SLV'], ['T3151051', 18721, 7, 1, 'BOLT, HHF, M10X1, 25X210, SLV'], ['T3205766', 18721, 8, 1, 'BOLT, HHF, M10X1.25X55, SLV'], ['T3205841', 18721, 9, 1, 'BOLT, HHF, LGHTD, M10X1, 25X40, SLV'], ['T3205781', 18721, 10, 1, 'BOLT, HHF, LGHTD, M8X1.25X25, SLV'], ['T2074255', 18721, 5, 1, 'BRACKET, CYL HD, LHR']], 'Fissano il motore al telaio: il motore contribuisce alla rigidità.');
p('cuscinetti_sterzo', 'Cuscinetti di sterzo', [0.14, 0.12, 0], [['T3800091', 18721, 16, 2, 'BEARING, SAC 30 55 17']], 'Due cuscinetti obliqui nel cannotto: fanno girare lo sterzo senza gioco.');

g('g_forcellone', 'Forcellone', 'ciclistica', [18688], [-0.36, -0.3, 0], 'Forcellone a due bracci in acciaio, con le parti che ci lavorano sopra.');
p('forcellone', 'Forcellone', [0, 0, 0], [['T2050949', 18688, 1, 1, 'SwingarmAssembly']], 'Due bracci scatolati in acciaio che collegano la ruota posteriore al telaio.');
p('perno_forcellone', 'Perno del forcellone', [0.04, 0, 0.42], [['T2054050', 18688, 2, 1, 'SPINDLE, SWINGARM']], 'Asse su cui oscilla il forcellone.');
p('registri_catena', 'Registri della catena', [-0.16, 0, 0], [['T2052068', 18688, 10, 1, 'SLIDER, ADJUSTER, CAPPED'], ['T2010890', 18688, 11, 1, 'CAP, TENSIONER, LHS'], ['T2010891', 18688, 12, 1, 'CAP, TENSIONER, RHS'], ['T2010893', 18688, 13, 1, 'CAP, TENSIONER, END']], 'Spostano la ruota per regolare la tensione della catena.');
p('parafango_post', 'Parafango interno e paracatena', [-0.06, 0.24, 0], [['T2054051', 18688, 16, 1, 'CHAINGUARD, HUGGER, MLDG']], 'Un unico pezzo fissato al forcellone: segue la ruota e copre la catena.');
p('pattino_catena', 'Pattino della catena', [0.1, 0.07, -0.18], [['T2055258', 18688, 17, 1, 'RUBBING STRIP, CHAIN'], ['T2055259', 18688, 18, 1, 'RUBBER, RUBBING STRIP, CHAIN']], 'Striscia in gomma che protegge il forcellone dalla catena.');
p('protezione_leveraggio', 'Protezione del leveraggio', [0.02, -0.16, 0], [['T2051061', 18688, 23, 1, 'GUARD, RSU LINKAGE, MLDG']], 'Paraspruzzi davanti ai leveraggi della sospensione.');

g('g_sospensione', 'Sospensione posteriore', 'ciclistica', [18689], [-0.02, -0.42, 0], 'Monoammortizzatore Showa con leveraggio. Corsa della ruota 130 mm.');
p('ammortizzatore', 'Ammortizzatore', [0, 0.05, 0], [['T2051185', 18689, 1, 1, 'REAR SUSPENSION UNIT']], 'Showa con molla rossa e precarico regolabile.');
p('bilanciere', 'Bilanciere', [-0.1, -0.05, 0], [['T2055101', 18689, 11, 1, 'ROCKER, FABRICATED']], 'Moltiplica il movimento del forcellone verso l’ammortizzatore.');
p('tirante', 'Tirante', [0.04, -0.12, 0], [['T2055102', 18689, 8, 1, 'DRAG LINK, FABRICATED']], 'Collega il bilanciere al telaio.');
p('viti_leveraggio', 'Viti del leveraggio', [0.02, 0, 0.18], [['T3205763', 18689, 10, 1, 'BOLT, HHF, M10X1.25X100, SLV'], ['T3205767', 18689, 12, 1, 'BOLT, HHF, M10 X 1.25 X 80, SLV'], ['T3332650', 18689, 6, 1, 'BOLT, TX, M10X1.25X52.5']], 'Perni di ammortizzatore, bilanciere e tirante.');

g('g_forcella', 'Forcella anteriore', 'ciclistica', [18707], [0.5, 0.04, 0], 'Forcella rovesciata Showa SFF-BP con steli da 41 mm. Corsa 110 mm.');
p('fodero_dx', 'Fodero destro', [-0.05, 0.12, 0.02], [['T2046090', 18707, 3, 1, 'OuterTube']], 'Tubo esterno nero, stretto nelle piastre di sterzo.');
p('fodero_sx', 'Fodero sinistro', [-0.05, 0.12, -0.02], [['T2046090', 18707, 3, 1, 'OuterTube']], 'Tubo esterno nero, stretto nelle piastre di sterzo.');
p('paraoli_forcella_dx', 'Paraolio e boccola destro', [0.01, -0.02, 0.02], [['T2049868', 18707, 6, 1, 'OIL SEAL'], ['T2049866', 18707, 9, 1, 'DUST SEAL']], 'Guarnizioni che trattengono l’olio fra fodero e stelo.');
p('paraoli_forcella_sx', 'Paraolio e boccola sinistro', [0.01, -0.02, -0.02], [['T2049868', 18707, 6, 1, 'OIL SEAL'], ['T2049866', 18707, 9, 1, 'DUST SEAL']], 'Guarnizioni che trattengono l’olio fra fodero e stelo.');
p('stelo_dx', 'Stelo forcella destro', [0.08, -0.18, 0.02], [['T2045891', 18707, 1, 1, 'STANCHION ASSY, RH']], 'Tubo cromato da 41 mm con il piedino che regge ruota e pinza freno.');
p('stelo_sx', 'Stelo forcella sinistro', [0.08, -0.18, -0.02], [['T2045892', 18707, 2, 1, 'STANCHION ASSY, LH']], 'Tubo cromato da 41 mm con il piedino che regge ruota e pinza freno.');
p('piastra_inf', 'Piastra di sterzo inferiore', [-0.13, 0.2, 0], [['T2044105', 18707, 12, 1, 'YOKE ASSY, LOWER']], 'Stringe i foderi in basso e porta il perno di sterzo.');

g('g_manubrio', 'Manubrio e comandi', 'ciclistica', [18708], [0.24, 0.54, 0], 'Semimanubri, comandi elettrici e piastra superiore. Larghezza totale 736 mm.');
p('piastra_sup', 'Piastra di sterzo superiore', [0.02, -0.1, 0], [['T2047322', 18708, 3, 1, 'YOKE ASSY, UPPER, FORGED']], 'Piastra forgiata che stringe i foderi in alto e regge i semimanubri.');
p('dado_sterzo', 'Dado di sterzo', [-0.05, 0.07, 0], [['T2041120', 18708, 4, 1, 'NUT, UPPER YOKE, M25, BLK']], 'Blocca la piastra superiore sul perno di sterzo.');
p('semimanubrio_dx', 'Semimanubrio destro', [0, 0.02, 0.08], [['T2047349', 18708, 2, 1, 'TUBE, HANDLEBAR, RH']], 'Tubo del manubrio con il suo morsetto, sopra la piastra.');
p('semimanubrio_sx', 'Semimanubrio sinistro', [0, 0.02, -0.08], [['T2047348', 18708, 1, 1, 'TUBE, HANDLEBAR, LH']], 'Tubo del manubrio con il suo morsetto, sopra la piastra.');
p('manopola_dx', 'Manopola destra', [-0.02, 0.03, 0.24], [['T2044707', 18708, 7, 1, 'GRIP, RH']], 'Impugnatura in gomma.');
p('manopola_sx', 'Manopola sinistra', [-0.02, 0.03, -0.24], [['T2043789', 18708, 13, 1, 'Grip, Handlebar, LH']], 'Impugnatura in gomma.');
p('contrappeso_dx', 'Contrappeso destro', [-0.04, 0.03, 0.34], [['T2046667', 18708, 16, 1, 'FINISHER, BAR END, BLACK']], 'Finitura in fondo al manubrio: smorza le vibrazioni.');
p('contrappeso_sx', 'Contrappeso sinistro', [-0.04, 0.03, -0.34], [['T2046667', 18708, 16, 1, 'FINISHER, BAR END, BLACK']], 'Finitura in fondo al manubrio: smorza le vibrazioni.');
p('comando_gas', 'Comando del gas', [0.02, 0.07, 0.16], [['T2043055', 18708, 6, 1, 'Sensore, AP, regolatore']], 'Sensore di posizione al posto dei cavi: l’acceleratore è elettronico.');
p('blocchetto_dx', 'Blocchetto elettrico destro', [0.05, 0.13, 0.1], [['T2043616', 18708, 9, 1, 'SWITCHCUBE, RH']], 'Pulsanti e interruttori del semimanubrio.');
p('blocchetto_sx', 'Blocchetto elettrico sinistro', [0.05, 0.13, -0.1], [['T2045644', 18708, 11, 1, 'SWITCHCUBE, LH']], 'Pulsanti e interruttori del semimanubrio.');

g('g_com_frizione', 'Comando della frizione', 'ciclistica', [18709], [0.24, 0.54, -0.02], 'Leva e cavo sul lato sinistro del manubrio.');
p('leva_frizione', 'Leva della frizione', [0.14, 0, -0.18], [['T2043870', 18709, 2, 1, 'LEVER, CLUTCH'], ['T2047835', 18709, 1, 1, 'CLUTCH LEVER ASSY']], 'Tira il cavo e stacca il motore dal cambio.');
p('supporto_frizione', 'Supporto della leva', [0.12, 0.05, -0.1], [['T2046082', 18709, 3, 1, 'BRACKET, LEVER, CLUTCH, NO BOSS']], 'Attacco della leva al semimanubrio.');
p('cavo_frizione', 'Cavo della frizione', [0, 0.04, -0.3], [['T2047811', 18709, 10, 1, 'CABLE, CLUTCH']], 'Dalla leva al manubrio scende davanti al motore e arriva in basso a destra, alla leva di disinnesto.', { dir: [0.1, 0.34, -0.2] });

g('g_ruota_ant', 'Ruota anteriore', 'ciclistica', [18682], [0.84, -0.04, 0], 'Cerchio in alluminio a cinque razze, 17 x 3,5 pollici.');
p('cerchio_ant', 'Cerchio anteriore', [0, 0, 0], [['T2001491', 18682, 1, 1, 'WHEEL ASSY, FR, SPARES, ROW']], 'Alluminio fuso, cinque razze, 17 x 3,5 pollici.');
p('pneumatico_ant', 'Pneumatico anteriore', [0, 0, -0.4], [], 'Michelin Power 6, misura 120/70 ZR17. Il catalogo ricambi non comprende gli pneumatici.');
p('valvola_ant', 'Valvola anteriore', [0, 0, 0.1], [['T2006635', 18682, 2, 1, 'VALVE ASSY, ALUM, 90, BLACK']], 'Valvola in alluminio piegata a 90°.');
p('perno_ruota_ant', 'Perno ruota anteriore', [0, 0, 0.44], [['T2000650', 18682, 3, 1, 'SPINDLE, FRONT WHEEL']], 'Asse cavo della ruota, stretto nei piedini della forcella.');
p('cuscinetti_ruota_ant', 'Cuscinetti ruota anteriore', [0, 0, 0.26], [['T3800702', 18682, 7, 1, 'BEARING, BALL, 20 42 12'], ['T2001422', 18682, 4, 1, 'SPACER, 30 OD, 20, 2 ID'], ['T2003511', 18682, 8, 1, 'Spacer, Wheel, 20 81']], 'Due cuscinetti a sfere con i loro distanziali.');

g('g_ruota_post', 'Ruota posteriore', 'ciclistica', [18681], [-0.98, -0.04, 0], 'Cerchio in alluminio a cinque razze, 17 x 5,5 pollici, con parastrappi e corona.');
p('cerchio_post', 'Cerchio posteriore', [0, 0, 0], [['T2019906', 18681, 1, 1, 'WHEEL ASSY, RR, SPARES, ROW']], 'Alluminio fuso, cinque razze, 17 x 5,5 pollici.');
p('pneumatico_post', 'Pneumatico posteriore', [0, 0, -0.62], [], 'Michelin Power 6, misura 180/55 ZR17. Il catalogo ricambi non comprende gli pneumatici.');
p('valvola_post', 'Valvola posteriore', [0, 0, 0.12], [['T2006635', 18681, 2, 1, 'VALVE ASSY, ALUM, 90, BLACK']], 'Valvola in alluminio piegata a 90°, uguale a quella anteriore.');
p('perno_ruota_post', 'Perno ruota posteriore', [0, 0, 0.56], [['T2015560', 18681, 3, 1, 'SPINDLE, REAR WHEEL'], ['T3350118', 18681, 21, 1, 'LOCKNUT, PLAIN, M18 X 1.5']], 'Asse cavo con dado, regolabile nei registri della catena.');
p('cuscinetti_ruota_post', 'Cuscinetti ruota posteriore', [0, 0, 0.28], [['T3800703', 18681, 7, 1, 'BEARING, BALL, 20 47 14'], ['T2012048', 18681, 4, 1, 'SPACER, TOP HAT, 22.4 LONG'], ['T2003516', 18681, 8, 1, 'Spacer, Wheel, 20 133']], 'Cuscinetti a sfere con i loro distanziali.');
p('parastrappi', 'Parastrappi', [0, 0, -0.14], [['T2010650', 18681, 9, 1, 'RUBBER, CUSH DRIVE']], 'Gommini fra mozzo e portacorona: ammorbidiscono gli strappi della trasmissione.');
p('portacorona', 'Portacorona', [0, 0, -0.22], [['T2010601', 18681, 10, 1, 'SPROCKET CARRIER ASSY, GREY']], 'Mozzo separato che porta la corona e gira su un cuscinetto suo.');
p('corona', 'Corona', [0, 0, -0.32], [['T2010737', 18681, 16, 1, 'SPROCKET, REAR, 51T, 520']], 'Ingranaggio posteriore da 51 denti, passo 520.');

g('g_trasmissione', 'Catena e pignone', 'ciclistica', [18681, 18683], [-0.36, -0.38, -0.5], 'La trasmissione finale fra cambio e ruota posteriore.');
p('catena', 'Catena', [0, 0, 0], [['T2011281', 18681, 23, 1, 'CHAIN, SPARES, 520VM4, 120L']], 'Catena passo 520 da 120 maglie, con anelli di tenuta X-ring.');
p('pignone', 'Pignone', [0.14, 0.02, -0.06], [['T1181943', 18683, 38, 1, 'SPROCKET, OUTPUT, 15T, 520']], 'Ingranaggio da 15 denti sull’albero secondario del cambio.');

g('g_pedane_dx', 'Pedane, lato destro', 'ciclistica', [18717], [-0.18, -0.34, 0.52], 'Piastra, pedane e paratacco.');
p('piastra_pedana_dx', 'Piastra pedana destra', [0, 0, 0], [['T2083184', 18717, 2, 1, 'CONTROL PLATE, RH']], 'Piastra fissata al telaio: regge pedana, paratacco e pedale.');
p('pedana_pilota_dx', 'Pedana pilota destra', [-0.01, -0.04, 0.1], [['T2082831', 18717, 4, 1, 'FOOTREST, FRONT, RH']], 'Poggiapiedi del pilota, con molla di ritorno.');
p('paratacco_dx', 'Paratacco destro', [0, 0.08, 0.06], [['T2083186', 18717, 11, 1, 'HEEL GUARD, RH']], 'Riparo in alluminio per il tallone.');
p('supporto_passeggero_dx', 'Supporto passeggero destro', [-0.1, 0.18, 0.02], [['T2083330', 18717, 14, 1, 'FOOTREST HANGER, RH']], 'Braccio nero avvitato al telaietto posteriore.');
p('pedana_passeggero_dx', 'Pedana passeggero destra', [-0.18, 0.14, 0.08], [['T2088203', 18717, 16, 1, 'FOOTREST, REAR, RH']], 'Poggiapiedi ripiegabile, qui mostrato chiuso come nelle foto ufficiali.');

g('g_pedane_sx', 'Pedane, lato sinistro', 'ciclistica', [18717], [-0.18, -0.34, -0.52], 'Piastra, pedane e paratacco.');
p('piastra_pedana_sx', 'Piastra pedana sinistra', [0, 0, 0], [['T2083183', 18717, 1, 1, 'CONTROL PLATE, LH']], 'Piastra fissata al telaio: regge pedana, paratacco e pedale.');
p('pedana_pilota_sx', 'Pedana pilota sinistra', [-0.01, -0.04, -0.1], [['T2082830', 18717, 3, 1, 'FOOTREST, FRONT, LH']], 'Poggiapiedi del pilota, con molla di ritorno.');
p('paratacco_sx', 'Paratacco sinistro', [0, 0.08, -0.06], [['T2083185', 18717, 10, 1, 'HEEL GUARD, LH']], 'Riparo in alluminio per il tallone.');
p('supporto_passeggero_sx', 'Supporto passeggero sinistro', [-0.1, 0.18, -0.02], [['T2082793', 18717, 13, 1, 'FOOTREST HANGER, LH']], 'Braccio nero avvitato al telaietto posteriore.');
p('pedana_passeggero_sx', 'Pedana passeggero sinistra', [-0.18, 0.14, -0.08], [['T2088202', 18717, 15, 1, 'FOOTREST, REAR, LH']], 'Poggiapiedi ripiegabile, qui mostrato chiuso come nelle foto ufficiali.');

g('g_com_cambio', 'Pedale del cambio', 'ciclistica', [18686], [-0.14, -0.56, -0.52], 'Pedale e asta sul lato sinistro.');
p('pedale_cambio', 'Pedale del cambio', [0, -0.04, -0.08], [['T2083737', 18686, 1, 1, 'SPARE, GEARCHANGE PEDAL ASSY']], 'Si aziona con il piede sinistro.');
p('asta_cambio', 'Asta del cambio', [0.06, 0.05, -0.03], [['T2083219', 18686, 10, 1, 'ROD, GEARCHANGE']], 'Collega il pedale all’albero di selezione. La lunghezza è regolabile.');

g('g_cavalletto', 'Cavalletto laterale', 'ciclistica', [18718], [-0.3, -0.7, -0.3], 'Cavalletto con molla e interruttore di sicurezza.');
p('cavalletto', 'Cavalletto', [-0.06, -0.05, 0], [['T2082824', 18718, 1, 1, 'SIDESTAND']], 'Stampella laterale, mostrata chiusa.');
p('staffa_cavalletto', 'Staffa del cavalletto', [0.06, 0.05, 0.05], [], 'Attacco al motore. In questa tavola non ha un codice proprio.');
p('molla_cavalletto', 'Molla del cavalletto', [0, 0, 0.1], [['T2081389', 18718, 3, 1, 'SPRING, SIDE STAND']], 'Tiene il cavalletto aperto o chiuso.');
p('interruttore_cavalletto', 'Interruttore del cavalletto', [0.06, -0.03, -0.1], [['T2080746', 18718, 2, 1, 'SWITCH, SIDESTAND']], 'Spegne il motore se parti con il cavalletto aperto.');

/* ================ FRENI ================ */

g('g_freno_ant', 'Freno anteriore', 'freni', [18771], [0.84, -0.04, 0], 'Due dischi flottanti da 310 mm con pinze radiali a quattro pistoncini.');
p('disco_ant_dx', 'Disco anteriore destro', [0, 0, 0.16], [['T2022443', 18771, 8, 1, 'BRAKE DISC, FRONT, 310']], 'Disco flottante da 310 mm: la pista frenante può dilatarsi senza deformare la parte centrale.');
p('disco_ant_sx', 'Disco anteriore sinistro', [0, 0, -0.16], [['T2022443', 18771, 8, 1, 'BRAKE DISC, FRONT, 310']], 'Disco flottante da 310 mm: la pista frenante può dilatarsi senza deformare la parte centrale.');
p('pinza_ant_dx', 'Pinza anteriore destra', [-0.24, 0.1, 0.14], [['T2027960', 18771, 2, 1, 'CALIPER ASSY, RH']], 'Pinza radiale a quattro pistoncini.');
p('pinza_ant_sx', 'Pinza anteriore sinistra', [-0.24, 0.1, -0.14], [['T2027950', 18771, 1, 1, 'CALIPER ASSY, LH']], 'Pinza radiale a quattro pistoncini.');
p('pastiglie_ant_dx', 'Pastiglie anteriori, lato destro', [-0.18, 0.03, 0.27], [['T2027735', 18771, 3, 1, 'PAD SET']], 'Premono sul disco e si consumano: vanno controllate spesso.');
p('pastiglie_ant_sx', 'Pastiglie anteriori, lato sinistro', [-0.18, 0.03, -0.27], [['T2027735', 18771, 3, 1, 'PAD SET']], 'Premono sul disco e si consumano: vanno controllate spesso.');

g('g_com_freno_ant', 'Pompa e leva anteriori', 'freni', [18769], [0.24, 0.54, 0.02], 'Il comando del freno anteriore, sul lato destro del manubrio.');
p('pompa_freno_ant', 'Pompa freno anteriore', [0.14, 0.06, 0.05], [['T2025940', 18769, 1, 1, 'BRAKE, M/CYL ASSY, 5/8']], 'Pompa con serbatoio dell’olio freni: trasforma la forza della mano in pressione.');
p('leva_freno', 'Leva del freno', [0.18, -0.01, 0.16], [['T2021428', 18769, 5, 1, 'LEVER, FRONT BRAKE']], 'Leva del freno anteriore.');

g('g_freno_post', 'Freno posteriore', 'freni', [18767], [-0.98, -0.04, 0], 'Disco da 220 mm con pinza flottante a un pistoncino.');
p('disco_post', 'Disco posteriore', [0, 0, 0.17], [['T2022253', 18767, 8, 1, 'DISC, REAR, 220']], 'Disco da 220 mm.');
p('staffa_pinza_post', 'Staffa della pinza', [0, 0.03, 0.27], [['T2022670', 18767, 2, 1, 'BRACKET KIT']], 'Tiene la pinza allineata al disco.');
p('pinza_post', 'Pinza posteriore', [0.02, 0.16, 0.27], [['T2022645', 18767, 1, 1, 'CALIPER, REAR BRAKE']], 'Pinza flottante a un pistoncino.');
p('pastiglie_post', 'Pastiglie posteriori', [0.02, 0.13, 0.4], [['T2022680', 18767, 6, 1, 'PAD SET, TT2802GG']], 'Coppia di pastiglie del freno posteriore.');

g('g_com_freno_post', 'Pompa e pedale posteriori', 'freni', [18768], [-0.16, -0.44, 0.7], 'Il comando del freno posteriore, sul lato destro.');
p('pompa_freno_post', 'Pompa freno posteriore', [0, 0.05, 0.04], [['T2022693', 18768, 1, 1, 'M/CLY & RESERVOIR ASSY, REAR']], 'Pompa verticale dietro la piastra della pedana.');
p('serbatoio_freno_post', 'Serbatoio olio posteriore', [-0.06, 0.17, 0.05], [['T2024070', 18768, 2, 1, 'RESERVOIR, REAR, TANK ASSY']], 'Vaschetta traslucida dell’olio freni: si vede il livello.');
p('pedale_freno', 'Pedale del freno', [0.07, -0.1, 0.06], [['T2028445', 18768, 9, 1, 'SPARE, BRAKE PEDAL ASSY']], 'Si aziona con il piede destro.');

g('g_abs', 'ABS e tubi freno', 'freni', [18770], [-0.12, 0.2, -0.52], 'La centralina ABS, i sensori alle ruote e i tubi in treccia.');
p('modulatore_abs', 'Modulatore ABS', [0, 0.04, 0], [['T2024097', 18770, 1, 1, 'ABS MODULATOR, WET']], 'Riduce la pressione quando una ruota sta per bloccarsi.');
p('staffa_abs', 'Staffa del modulatore', [0, -0.08, 0], [['T2022565', 18770, 2, 1, 'BRACKET, ABS']], 'Fissa il modulatore al telaio.');
p('tubo_freno_leva', 'Tubo pompa anteriore', [0, 0, 0], [['T2024173', 18770, 22, 1, 'BRAKELINE, FRONT, MCYL']], 'Dalla pompa al manubrio fino al modulatore.', { dir: [0.08, 0.36, 0.42] });
p('tubi_freno_ant', 'Tubi delle pinze anteriori', [0, 0, 0], [['T2024171', 18770, 23, 1, 'BRAKE LINE, MOD TO FR CALIPERS']], 'Dal modulatore alle due pinze anteriori.', { dir: [0.24, 0.12, -0.72] });
p('tubo_freno_post', 'Tubi del freno posteriore', [0, 0, 0], [['T2022529', 18770, 21, 1, 'BRAKELINE, REAR MCYL'], ['T2022805', 18770, 20, 1, 'BRAKE LINE, REAR CALIPER']], 'Dalla pompa posteriore al modulatore e da lì alla pinza.', { dir: [-0.44, 0.08, 0.46] });
p('ruota_fonica_ant', 'Ruota fonica anteriore', [0, 0, -0.24], [['T2022022', 18770, 12, 1, 'PULSER RING, ABS']], 'Corona forata letta dal sensore di velocità.', { dir: [0.84, -0.04, 0] });
p('sensore_abs_ant', 'Sensore ruota anteriore', [0, 0, 0], [['T2022799', 18770, 7, 1, 'SENSOR, WHEEL SPEED, CHT, 270']], 'Legge la velocità della ruota anteriore.', { dir: [0.6, 0.04, -0.42] });
p('ruota_fonica_post', 'Ruota fonica posteriore', [0, 0, 0.1], [['T2021492', 18770, 5, 1, 'PULSE RING, 100.5MM PCD']], 'Corona forata letta dal sensore di velocità.', { dir: [-0.98, -0.04, 0] });
p('sensore_abs_post', 'Sensore ruota posteriore', [0, 0, 0], [['T2029935', 18770, 6, 1, 'SENSOR, WHEEL SPEED, CHT, 135']], 'Legge la velocità della ruota posteriore.', { dir: [-0.72, 0.02, 0.44] });

/* ================ IMPIANTO ELETTRICO ================ */

g('g_luci', 'Luci e indicatori', 'elettrico', [18691, 18690, 18695], [0, 0, 0], 'Tutte le luci esterne sono a LED.');
p('faro', 'Faro anteriore', [0, 0, 0], [['T2701881', 18691, 1, 1, 'HeadlightAssembly, Spares']], 'Gruppo ottico a LED con due elementi e luci diurne a contorno.', { dir: [1.12, 0.04, 0] });
p('luce_post', 'Fanale posteriore', [0, 0, 0], [['T2708300', 18690, 1, 1, 'LIGHT ASSY, REAR, LED']], 'Fanale a LED incastonato nel codone.', { dir: [-0.98, 0.46, 0] });
p('luce_targa', 'Luce targa', [0, 0, 0], [['T2701254', 18690, 2, 1, 'LED LIGHT, REG PLATE']], 'Piccolo LED che illumina la targa.', { dir: [-1.1, 0.02, 0] });
p('catarifrangente', 'Catarifrangente posteriore', [0, 0, 0], [['T2700443', 18690, 4, 1, 'REFLECTOR, RED OVAL, US, UC, CA, SG']], 'Riflettore rosso sopra la targa. Il catalogo riporta questo codice solo per USA, Canada e Singapore.', { dir: [-1.2, -0.02, 0] });
p('freccia_ant_dx', 'Freccia anteriore destra', [0, 0, 0], [['T2701494', 18695, 1, 1, 'INDICATOR, LED']], 'Indicatore di direzione a LED sulla carena.', { dir: [0.16, 0.04, 1.06] });
p('freccia_ant_sx', 'Freccia anteriore sinistra', [0, 0, 0], [['T2701494', 18695, 1, 1, 'INDICATOR, LED']], 'Indicatore di direzione a LED sulla carena.', { dir: [0.16, 0.04, -1.06] });
p('freccia_post_dx', 'Freccia posteriore destra', [0, 0, 0], [['T2701494', 18695, 1, 1, 'INDICATOR, LED']], 'Indicatore di direzione a LED sul portatarga.', { dir: [-1.02, 0.12, 0.14] });
p('freccia_post_sx', 'Freccia posteriore sinistra', [0, 0, 0], [['T2701494', 18695, 1, 1, 'INDICATOR, LED']], 'Indicatore di direzione a LED sul portatarga.', { dir: [-1.02, 0.12, -0.14] });

g('g_strumenti', 'Strumentazione e chiave', 'elettrico', [18693, 18697], [0.44, 0.62, 0], 'Il cruscotto e il blocchetto di accensione.');
p('cruscotto', 'Strumentazione', [0.08, 0.06, 0], [['T2509683', 18693, 1, 1, 'INSTRUMENT PACK, KMH, EU']], 'Schermo TFT a colori inserito in un pannello LCD. Il codice è quello della versione europea in km/h.');
p('blocchetto_accensione', 'Blocchetto di accensione', [-0.06, -0.03, 0], [['T2508445', 18697, 4, 1, 'IGNITION LOCK, COMBINED']], 'Serratura di accensione e bloccasterzo.');
p('cop_blocchetto', 'Copertura del blocchetto', [-0.03, -0.12, 0], [['T2311274', 18708, 21, 1, 'COVER, IGNITION BARREL, MLDG']], 'Finitura in plastica attorno al blocchetto.');
p('chiave', 'Chiave', [-0.1, 0.09, 0], [['T2503718', 18697, 5, 1, 'KEY, CUT, IMMOB, TYPE 1, STD']], 'Chiave con transponder. È venduta in coppia.');
p('immobilizer', 'Immobilizer', [0.05, -0.14, 0], [['T2507434', 18697, 13, 1, 'IMMOBILISER, ECU, RF434']], 'Riconosce la chiave: senza quella giusta il motore non parte.');

g('g_impianto', 'Batteria e impianto', 'elettrico', [18692, 18722], [-0.32, 0.36, 0], 'Batteria, cablaggio e protezioni.');
p('batteria', 'Batteria', [0, 0.02, 0], [['T2500183', 18692, 9, 1, 'BATTERY, SEALED, 8AH']], 'Batteria a 12 V sotto la sella.');
p('cinghia_batteria', 'Cinghia della batteria', [0, 0.12, 0], [['T2501789', 18692, 10, 1, 'STRAP, BATTERY']], 'Elastico che blocca la batteria.');
p('vano_batteria', 'Vano batteria', [0, -0.09, 0], [['T2310844', 18722, 1, 1, 'BATTERY TRAY, MLDG']], 'Vaschetta in plastica fissata al telaio.');
p('cop_centralina', 'Coperchio della centralina', [-0.1, 0.16, 0], [['T2505889', 18692, 24, 1, 'ECU COVER, MLDG']], 'Protegge la centralina motore.');
p('sensore_caduta', 'Sensore di caduta', [-0.02, 0.2, -0.08], [['T2502455', 18692, 6, 1, 'SWITCH, FALL DETECTION']], 'Spegne il motore se la moto cade.');
p('rele_avviamento', 'Teleruttore di avviamento', [-0.02, 0.2, 0.09], [['T1310120', 18692, 4, 1, 'STARTER SOLENOID, FUSED']], 'Dà corrente al motorino quando premi il pulsante. Contiene il fusibile principale.');
p('clacson', 'Clacson', [0, 0, 0], [['T2506311', 18692, 8, 1, 'HORN ASSY, 440HZ']], 'Avvisatore acustico da 440 Hz. Sta al centro, davanti al cannotto di sterzo.', { dir: [0.5, 0.06, -0.3] });
p('cablaggio', 'Cablaggio principale', [0, 0, 0], [['T2505709', 18692, 1, 1, 'HARNESS, MAIN']], 'Fascio di cavi che attraversa tutta la moto. Il percorso qui è semplificato.', { dir: [0, 0.1, -1.02] });

g('g_gestione', 'Gestione del motore', 'elettrico', [18696], [0, 0, 0], 'Centralina, sensori e accensione.');
p('centralina', 'Centralina motore', [0, 0, 0], [['T1290995', 18696, 1, 1, 'ECU, BASE, KTKS']], 'Decide iniezione e accensione leggendo tutti i sensori.', { dir: [-0.42, 0.44, 0] });
p('bobine', 'Bobine', [0.03, 0.04, 0], [['T1291504', 18696, 16, 3, 'COIL, IGNITION']], 'Una bobina a stilo per cilindro, infilata sopra la candela.', { dir: [0.3, -0.18, 0] });
p('candele', 'Candele', [0, 0, 0], [['T1290023', 18696, 17, 3, 'SPARK PLUG, CR9EK']], 'Una candela per cilindro (CR9EK): accende la miscela.', { dir: [0.3, -0.26, 0] });
p('sensore_marcia', 'Sensore marcia inserita', [0, 0, 0], [['T1299232', 18696, 5, 1, 'SENSOR, GEAR POSITION']], 'Dice alla centralina e al cruscotto quale marcia è inserita.', { dir: [-0.3, -0.72, -0.4] });
p('sensore_temp_acqua', 'Sensore temperatura liquido', [0, 0, 0], [['T2100808', 18696, 15, 1, 'SENSOR, ENGINE COOLANT']], 'Misura la temperatura del motore.', { dir: [0.1, -0.32, -0.3] });
p('sensore_map', 'Sensore di pressione', [0, 0, 0], [['T1290975', 18696, 3, 1, 'SENSOR, AIR PRESSURE']], 'Misura la pressione dell’aria nei condotti di aspirazione.', { dir: [-0.12, 0.26, 0.2] });

// Codice completo per il colore scelto: @A = tinta principale, @B = tinta secondaria.
export const codice = (c, livrea) => c.replace('@A', livrea.codici[0]).replace('@B', livrea.codici[1]);

// Pezzi che diventano trasparenti con i raggi X, oltre a tutta la carrozzeria.
export const RAGGI_X = new Set([
  'telaio', 'cop_telaio_dx', 'cop_telaio_sx', 'fodero_dx', 'fodero_sx', 'serbatoio', 'isolanti_serbatoio', 'airbox_sup', 'airbox_inf',
  'carter_sup', 'carter_inf', 'coppa_olio', 'canne', 'testa', 'castelletto_camme', 'coperchio_testa', 'cop_frizione', 'cop_albero', 'cop_contralbero',
  'cop_alternatore', 'cop_pignone', 'cop_sfiato', 'guarnizioni_carter', 'cop_vaso', 'campana_frizione',
]);

// Smontaggio guidato: gruppi o singoli pezzi, dall'esterno verso l'interno. Il telaio resta per ultimo e non si smonta.
export const SMONTAGGIO = [
  'g_selle', 'g_specchi', 'g_copserb', 'g_carene_dx', 'g_carene_sx', 'g_cornice', 'g_cupolino', 'g_luci', 'g_coda', 'g_portatarga', 'g_strumenti',
  'g_serbatoio', 'g_airbox', 'g_impianto', 'g_emissioni', 'g_corpi', 'g_scarico', 'g_raffreddamento', 'g_parafango', 'g_com_freno_ant', 'g_com_frizione',
  'g_freno_ant', 'g_ruota_ant', 'g_manubrio', 'g_forcella', 'g_com_freno_post', 'g_freno_post', 'g_abs', 'g_com_cambio', 'g_cavalletto', 'g_pedane_dx', 'g_pedane_sx',
  'g_trasmissione', 'g_ruota_post', 'g_forcellone', 'g_sospensione', 'g_coperchi_dx', 'g_coperchi_sx', 'g_avviamento', 'g_frizione', 'g_gestione',
  'coperchio_testa', 'guarnizione_coperchio', 'g_distribuzione', 'g_testa', 'g_lubrificazione', 'g_carter', 'g_cambio', 'g_albero',
];
