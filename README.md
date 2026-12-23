# Triumph Daytona 660 (2025): modello 3D esplorabile

La moto in 3D nel browser: la giri, la esplodi, la smonti pezzo per pezzo.
Ogni pezzo ha nome, codice ricambio e collegamento alla sua tavola del catalogo.

- **265 pezzi** in **48 gruppi**, con **301 codici** presi da **51 tavole** del catalogo ricambi
- i **3 colori ufficiali 2025** (cambiano anche i codici dei pezzi verniciati)
- **12 misure** ricalcolate sulla geometria 3D e confrontate con la scheda tecnica Triumph
- motore che gira, con pistoni, bielle, alberi a camme e valvole in fase

## Come si apre

1. Doppio clic su **avvia.bat**: si aprono una finestra nera (il server) e il browser su http://localhost:8080
2. Lascia aperta la finestra nera finché usi il sito. Per fermarlo, chiudila.

Oppure, da PowerShell nella cartella del progetto: `node server.js`, poi apri http://localhost:8080

Servono Node.js e la connessione a internet, perché la libreria 3D (three.js) arriva da cdn.jsdelivr.net.
Aprire `index.html` con un doppio clic **non** funziona: i browser bloccano i moduli JavaScript aperti da file.

## Comandi

| Cosa vuoi fare | Come |
|---|---|
| Girare la moto | trascina |
| Avvicinare o allontanare | rotella (va verso il cursore) |
| Spostare la vista | trascina con il tasto destro |
| Aprire la scheda di un pezzo | clic sul pezzo, oppure cercalo per nome o codice nell'elenco |
| Smontare un pezzo | doppio clic, tasto **H**, oppure togli la spunta nell'elenco |
| Esplodere o rimontare | cursore *Vista esplosa*, oppure tasto **E** |
| Scomporre solo un gruppo | *Scomponi il gruppo* nella scheda, oppure tasto **S** |
| Mettere in risalto un pezzo (il resto diventa trasparente) | *Isola*, oppure tasto **I** |
| Vedere solo un gruppo (il resto sparisce) | *Isola gruppo* nella scheda, oppure tasto **G** |
| Vedere solo una categoria: carrozzeria, motore, ciclistica, freni… | clic sul nome o su *Isola* nell'elenco, *Isola categoria* nella scheda, oppure tasto **C** |
| Rivedere la moto intera | *Tutta la moto* in basso |
| Centrare un pezzo | *Centra*, oppure tasto **F** |
| Vedere dentro | *Raggi X*, oppure tasto **X** |
| Vedere le misure | *Misure*, oppure tasto **M** |
| Far girare il motore | *Gira il motore* (velocità regolabile, al rallentatore) |
| Guardare lo smontaggio completo | *Smontaggio guidato* |
| Rimontare tutto | *Rimonta tutto*, oppure tasto **R** |
| Tornare indietro | **Esc** |

Se scegli dall'elenco un pezzo nascosto dentro la moto, il resto diventa trasparente da solo.

## Misure

| Misura | Triumph | Modello |
|---|---|---|
| Interasse | 1425,6 mm | 1425,6 mm |
| Altezza senza specchi | 1145,2 mm | 1145,2 mm |
| Altezza sella | 810 mm | 809,9 mm |
| Larghezza manubrio | 736 mm | 735,9 mm |
| Inclinazione sterzo | 23,8° | 23,8° |
| Avancorsa | 82,3 mm | 82,3 mm |
| Steli forcella | 41 mm | 41 mm |
| Dischi anteriori / posteriore | 310 / 220 mm | 310 / 220 mm |
| Alesaggio × corsa | 74,04 × 51,1 mm | 74,04 × 51,1 mm |
| Serbatoio | 14 l | 14,0 l |

La colonna *Modello* viene misurata sui triangoli del modello ogni volta che si apre il sito, non copiata.

## Quanto è fedele

**Preciso:** le misure della tabella, la divisione in pezzi, i nomi e i codici.

**Ricavato dalle foto ufficiali:** le forme di carrozzeria, telaio, ruote e motore visto da fuori.
Le tavole del catalogo non riportano misure, quindi le forme vengono dai punti 3D misurati sulle foto del giro a 360° di Triumph.
L'errore tipico è di 3–5 mm. La sagoma del modello si sovrappone a quella delle foto per l'88–94%, su 12 viste.
Anche colori e riflessi sono tarati su quelle foto.

**Ricavato dalle foto di una moto vera:** i pannelli neri davanti (sotto i fari, ai lati della forcella e attorno ai collettori), la posizione del clacson, l'apertura per lo scarico nella carena inferiore destra, i tubi e la piastra che si vedono lì, i coperchi destri del motore, la leva e il cavo della frizione, il tappo e l'asta dell'olio.
La forma segue la tavola 18704, la posizione può sbagliare di 3–5 cm sotto il muso.

**Approssimato:**

- l'interno del motore e del cambio è schematico: numero e funzione dei pezzi sono giusti, le forme sono semplificate
- la posizione delle parti elettriche nascoste (regolatore, centraline, relè, cablaggi) è indicativa
- radiatore e pedali non si vedono bene in nessuna foto
- mancano la serratura della sella (T2505742) e la sua mascherina (T2314283)
- 7 pezzi non hanno un codice loro nel catalogo, per esempio i pneumatici e la targa

Il modello serve per esplorare la moto e trovare i ricambi, non per costruire pezzi.
**Prima di ordinare, controlla sempre il codice con il numero di telaio.**

## Fonti

- Misure e dati tecnici: [scheda tecnica Triumph Daytona 660](https://www.triumphmotorcycles.com/motorcycles/sport/daytona-660/specification)
- Pezzi, codici e tavole: [catalogo su ricambi-triumph.it](https://www.ricambi-triumph.it/triumph-motocicli/Daytona/Daytona-660/daytona-660/159)
- Forme e colori: foto e giro a 360° del sito Triumph
- Lunghezza totale (2083 mm, non presente nella scheda ufficiale): inmoto.it

ricambi-triumph.it non è il sito di Triumph: è un negozio di ricambi originali gestito da concessionari ufficiali.
I suoi disegni non si possono riprodurre, quindi qui ci sono solo i collegamenti. Nel progetto non è salvata nessuna foto.

## File 3D

*Scarica il modello 3D* crea gratis un file `.glb` di circa 45 MB nel colore scelto. Si apre con Blender, il Visualizzatore 3D di Windows e altri programmi.
I pezzi restano separati e divisi per gruppo, in scala reale, con codice e tavola nelle proprietà.

## File del progetto

| File | Contenuto |
|---|---|
| `index.html`, `css/style.css` | pagina e grafica |
| `js/main.js` | comandi, mouse, tastiera, ciclo di disegno |
| `js/parts.js` | dati dei pezzi: nomi, descrizioni, codici, tavole, direzione nell'esploso |
| `js/pezzi.js` | stato dei pezzi: smontati, isolati, esplosi, trasparenti |
| `js/scena.js` | telecamera, sfondo, selezione con il mouse |
| `js/interfaccia.js` | elenco, schede, tabella delle misure |
| `js/quote.js` | misura del modello e linee di quota |
| `js/esporta.js` | creazione del file `.glb` |
| `js/modello/misure.js` | quote ufficiali e punti rilevati dalle foto: tutte le dimensioni partono da qui |
| `js/modello/*.js` | costruzione dei pezzi, materiali, luci |
| `server.js`, `avvia.bat` | server locale |
| `_versione_precedente/` | il sito com'era prima di questo modello: si può cancellare |
