import { INGREDIENTI, IngredienteId } from '../data/ingredienti';
import { PRIMI } from '../data/ricette-primi';
import { SECONDI } from '../data/ricette-secondi';
import { CONTORNI } from '../data/ricette-contorni';
import { CucinaId, Ingrediente, MetodoId, RepartoId, Ricetta } from './modelli';

export const RICETTE: Ricetta[] = [...PRIMI, ...SECONDI, ...CONTORNI];
const PER_ID = new Map(RICETTE.map((r) => [r.id, r]));

export const ricetta = (id: string | undefined): Ricetta | undefined => (id ? PER_ID.get(id) : undefined);
export const ingrediente = (id: string): Ingrediente => INGREDIENTI[id as IngredienteId];
export const TUTTI_INGREDIENTI = Object.entries(INGREDIENTI as Record<string, Ingrediente>)
  .map(([id, i]) => ({ id, ...i }))
  .sort((a, b) => a.nome.localeCompare(b.nome, 'it'));

export const CUCINE: Record<CucinaId, string> = {
  italiana: 'Italiana',
  giapponese: 'Giapponese',
  cinese: 'Cinese',
  sudest: 'Thai e indonesiana',
  coreana: 'Coreana',
  messicana: 'Messicana',
  americana: 'Americana',
  indiana: 'Indiana',
  greca: 'Greca',
  mediorientale: 'Mediorientale',
};
export const CUCINE_ESOTICHE = (Object.keys(CUCINE) as CucinaId[]).filter((c) => c !== 'italiana');

export const METODI: { id: MetodoId; nome: string }[] = [
  { id: 'fornelli', nome: 'Piano cottura' },
  { id: 'forno', nome: 'Forno' },
  { id: 'friggitrice', nome: 'Friggitrice ad aria' },
  { id: 'microonde', nome: 'Microonde' },
  { id: 'piastra', nome: 'Piastra o griglia' },
  { id: 'pressione', nome: 'Pentola a pressione' },
  { id: 'vapore', nome: 'Vaporiera' },
  { id: 'cuociriso', nome: 'Cuociriso' },
];
const NOMI_METODI = Object.fromEntries(METODI.map((m) => [m.id, m.nome])) as Record<MetodoId, string>;
export const nomeCottura = (metodi: MetodoId[]): string =>
  metodi.length ? metodi.map((m) => NOMI_METODI[m]).join(' + ') : 'Senza cottura';

/** Reparti nell'ordine in cui si incontrano di solito al supermercato. */
export const REPARTI: { id: RepartoId; nome: string }[] = [
  { id: 'ortofrutta', nome: 'Frutta e verdura' },
  { id: 'forno', nome: 'Pane' },
  { id: 'macelleria', nome: 'Macelleria' },
  { id: 'pescheria', nome: 'Pescheria' },
  { id: 'salumi', nome: 'Salumi e formaggi' },
  { id: 'frigo', nome: 'Latticini, uova e freschi' },
  { id: 'pasta', nome: 'Pasta, riso e farine' },
  { id: 'scatolame', nome: 'Scatolame e frutta secca' },
  { id: 'condimenti', nome: 'Condimenti e spezie' },
  { id: 'etnico', nome: 'Prodotti dal mondo' },
  { id: 'surgelati', nome: 'Surgelati' },
];

/** Gruppi escludibili in un colpo solo: prima gli allergeni, poi i gusti. */
export const ALLERGENI: { id: string; nome: string }[] = [
  { id: 'glutine', nome: 'Glutine' },
  { id: 'latte', nome: 'Latte e formaggi' },
  { id: 'uova', nome: 'Uova' },
  { id: 'pesce', nome: 'Pesce' },
  { id: 'crostacei', nome: 'Crostacei' },
  { id: 'molluschi', nome: 'Molluschi' },
  { id: 'frutta-guscio', nome: 'Frutta a guscio' },
  { id: 'arachidi', nome: 'Arachidi' },
  { id: 'soia', nome: 'Soia' },
  { id: 'sesamo', nome: 'Sesamo' },
  { id: 'sedano', nome: 'Sedano' },
  { id: 'senape', nome: 'Senape' },
];
export const GUSTI: { id: string; nome: string }[] = [
  { id: 'maiale', nome: 'Maiale' },
  { id: 'manzo', nome: 'Manzo e vitello' },
  { id: 'pollame', nome: 'Pollo e tacchino' },
  { id: 'agnello', nome: 'Agnello' },
  { id: 'funghi', nome: 'Funghi' },
  { id: 'legumi', nome: 'Legumi' },
  { id: 'piccante', nome: 'Piccante' },
  { id: 'alcol', nome: 'Vino e alcol' },
];

export const esotica = (r: Ricetta): boolean => r.cucina !== 'italiana';
