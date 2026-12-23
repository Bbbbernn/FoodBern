import type { IngredienteId } from '../data/ingredienti';

export type CucinaId =
  'italiana' | 'giapponese' | 'cinese' | 'sudest' | 'coreana' | 'messicana' | 'americana' | 'indiana' | 'greca' | 'mediorientale';

export type MetodoId = 'fornelli' | 'forno' | 'friggitrice' | 'microonde' | 'piastra' | 'pressione' | 'vapore' | 'cuociriso';

export type RepartoId =
  | 'ortofrutta'
  | 'macelleria'
  | 'pescheria'
  | 'salumi'
  | 'frigo'
  | 'forno'
  | 'pasta'
  | 'scatolame'
  | 'condimenti'
  | 'etnico'
  | 'surgelati';

export type Unita = 'g' | 'ml' | 'pz' | 'spicchi' | 'coste' | 'foglie' | 'fogli' | 'cucchiai' | 'cucchiaini' | 'bustine' | 'qb';

export type Portata = 'primo' | 'secondo' | 'contorno';
export type Momento = 'pranzo' | 'cena';

export interface Ingrediente {
  nome: string;
  um: Unita;
  reparto: RepartoId;
  /** Allergeni e gruppi, usati per le esclusioni. */
  contiene: string[];
  stagione?: number[];
  dispensa?: boolean;
  peso?: number;
  consiglio?: string;
}

export interface VoceRicetta {
  id: IngredienteId;
  /** Dose per 4 persone; null = quanto basta. */
  q: number | null;
  nota?: string;
  facoltativo?: boolean;
}

export interface Passo {
  testo: string;
  /** Minuti del timer proposto in modalità cucina. */
  timer?: number;
}

/** Un modo di cuocere la ricetta: servono tutti i metodi elencati. */
export interface Cottura {
  metodi: MetodoId[];
  minuti: number;
  passi: Passo[];
}

export type Stoviglia = 'piatto' | 'ciotola' | 'padella' | 'pirofila' | 'tagliere';
export type Colore =
  'rosso' | 'crema' | 'verde' | 'giallo' | 'marrone' | 'bianco' | 'arancio' | 'nero' | 'rosa' | 'oro' | 'viola';

/** Descrizione dell'illustrazione: shared/disegno.ts la trasforma in SVG. */
export interface Arte {
  stoviglia: Stoviglia;
  tipo: string;
  colore: Colore;
  salsa: Colore;
  sopra: string[];
}

export interface Ricetta {
  id: string;
  nome: string;
  cucina: CucinaId;
  portata: Portata;
  /** Ingrediente guida (pasta, riso, pollo...): serve a non ripetersi. */
  base: string;
  difficolta: number;
  descrizione: string;
  arte: Arte;
  ingredienti: VoceRicetta[];
  preparazione: Passo[];
  cotture: Cottura[];
  finitura: Passo[];
  consiglio: string;
  spesa: string;
  /** Piatto unico: a cena non serve il contorno. */
  completo?: boolean;
}

export interface Preferenze {
  configurato: boolean;
  persone: number;
  /** Gruppi ("gruppo:latte") o singoli ingredienti (id). */
  esclusi: string[];
  metodi: MetodoId[];
  cucine: CucinaId[];
  esotici: number;
  esoticiMax: number;
  /** Limite dal lunedì al venerdì; null = nessun limite. */
  minutiFeriali: number | null;
  /** Ingredienti sempre in casa: non finiscono nella lista. */
  dispensa: string[];
}

export interface Pasto {
  saltato?: boolean;
  ricetta?: string;
  contorno?: string;
  persone: number;
  /** Ricette per cui la spesa è già stata fatta. */
  comprati?: string[];
}

export type Giorno = Partial<Record<Momento, Pasto>>;
export type Menu = Record<string, Giorno>;

export interface StatoSpesa {
  /** Giorni tolti dalla lista. */
  giorniEsclusi: string[];
  /** ingrediente -> quantità già messa nel carrello. */
  carrello: Record<string, number>;
}
