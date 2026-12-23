# Daytona 660 – modello 3D esplorabile

Sito che mostra una Triumph Daytona 660 in 3D: la puoi ruotare, esplodere, smontare pezzo per pezzo
e, cliccando un pezzo, aprire il relativo esploso con i codici ricambio su ricambi-triumph.it.

## Come aprirlo

1. Fai doppio clic su **avvia.bat**: si apre una finestra nera (il server) e il browser su http://localhost:8080
2. Lascia aperta la finestra nera finché usi il sito; per fermarlo chiudila.

In alternativa, da PowerShell nella cartella del progetto: `node server.js` e poi apri http://localhost:8080

Serve Node.js (già installato) e la connessione a internet: la libreria 3D (three.js) viene scaricata da cdn.jsdelivr.net.
Aprire `index.html` con doppio clic **non** funziona: i browser bloccano i moduli JavaScript aperti da file.

## Comandi

| Azione | Come |
|---|---|
| Ruotare | trascina con il tasto sinistro |
| Zoom | rotella del mouse |
| Spostare la vista | trascina con il tasto destro |
| Selezionare un pezzo | clic (si apre la scheda a destra) |
| Smontare un pezzo | doppio clic, oppure tasto **H**, oppure togli la spunta nell'elenco |
| Vista esplosa | cursore o tasto **E** |
| Scomporre un gruppo (motore, forcella…) | seleziona il gruppo o un suo pezzo → **Scomponi gruppo**, oppure tasto **S** |
| Scomporre tutti i gruppi | pulsante **Scomponi i gruppi** |
| Vedere dentro motore e forcella | **Raggi X** (tasto **X**), oppure **Trasparente** sul pezzo selezionato |
| Motore in movimento | **Fai girare il motore** (velocità regolabile, al rallentatore) |
| Rimontare tutto | tasto **R** |
| Annullare selezione / isolamento | **Esc** |

## Gruppi scomponibili

Alcuni pezzi sono gruppi con dentro altri pezzi (nell'elenco hanno la freccetta e il numero dei pezzi):

- **Motore:** carter (2 semicarter + coppa), testa (fusione, guarnizione, 6+6 valvole, molle, punterie, candele e bobine),
  distribuzione (2 alberi a camme, catena, tendicatena), manovellismo (albero motore, 3 bielle, 3 pistoni),
  cambio (albero primario, secondario, selettore), frizione (campana, mozzo, pacco dischi, spingidisco, molle),
  alternatore (rotore, statore, motorino), lubrificazione (filtro, pompa, pescante). Il contralbero è un pezzo singolo.
- **Forcella:** foderi, tubi portanti con piedini, molla (gamba sinistra), cartuccia idraulica (gamba destra), tappi, piastra inferiore.
- **Ammortizzatore:** corpo e stelo, molla, ghiera del precarico.
- **Manubri e comandi:** piastra superiore, 2 semimanubri, blocchetti elettrici sinistro e destro, manopola sinistra,
  manopola del gas, contrappesi, leva frizione, leva freno, pompa freno con serbatoio.
- **Strumentazione:** display, cornice con spie, staffa del cruscotto.

Carrozzeria, telaio, forcellone, ruote, freni e scarico sono divisi negli stessi pezzi delle tavole del catalogo ricambi
(ricambi-triumph.it). Le tavole non riportano misure: le dimensioni vengono dalle specifiche ufficiali (interasse 1425 mm,
sella 810 mm, dischi 310/220 mm, gomme 120/70 e 180/55 ZR17, corona 51 denti, catena 520) e dalle foto ufficiali.

Il motore animato segue il ciclo vero a 4 tempi: corsa 51 mm, manovelle a 120°, alberi a camme a metà giri
e valvole che si aprono nella fase giusta per ogni cilindro.

## File

- `index.html` – la pagina
- `css/style.css` – grafica dell'interfaccia
- `js/model.js` – il modello 3D, costruito con il codice (ogni pezzo è un gruppo con un id)
- `js/parts.js` – nomi, descrizioni, gruppi, direzioni dell'esploso e link al catalogo di ogni pezzo
- `js/main.js` – scena, comandi, selezione, animazioni
- `server.js`, `avvia.bat` – server locale

## Sostituire il modello con uno realistico

Se più avanti hai un modello .glb diviso in pezzi, si può caricare con `GLTFLoader` al posto di `buildBike()`
in `js/main.js`, con poche modifiche: serve che ogni pezzo abbia come nome l'id usato in `js/parts.js`
(es. `cupolino`, `serbatoio`), così esploso, smontaggio e schede continuano a funzionare.
