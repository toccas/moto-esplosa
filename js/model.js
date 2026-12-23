// Punto unico da cui il sito prende il modello 3D. Il lavoro vero è nella cartella modello/.
export { costruisci } from './modello/moto.js';
export { creaMateriali, applicaLivrea, LIVREE } from './modello/materiali.js';
export { ambiente, tono, lucida, GIRO } from './modello/ambiente.js';
export { Schermatura, schermaLuce, trasparente, SCHERMO, MISTO } from './modello/occlusione.js';
export { UFF, Q } from './modello/misure.js';
