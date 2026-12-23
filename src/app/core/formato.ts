import { Ingrediente } from './modelli';

const due = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date): string => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
export const daIso = (s: string): Date => {
  const [a, m, g] = s.split('-').map(Number);
  return new Date(a, m - 1, g, 12);
};
export const piuGiorni = (s: string, n: number): string => {
  const d = daIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const oggi = (): string => iso(new Date());
/** Vero se l'ora di quel pasto è già passata. */
export const passato = (data: string, momento: 'pranzo' | 'cena'): boolean =>
  data < oggi() || (data === oggi() && new Date().getHours() >= (momento === 'pranzo' ? 15 : 22));
/** Lunedì della settimana che contiene il giorno. */
export const lunedi = (s: string): string => piuGiorni(s, -((daIso(s).getDay() + 6) % 7));
export const settimanaDi = (s: string): string[] => {
  const l = lunedi(s);
  return Array.from({ length: 7 }, (_, i) => piuGiorni(l, i));
};
export const feriale = (s: string): boolean => ![0, 6].includes(daIso(s).getDay());

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('it-IT', o);
const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const nomeGiorno = (s: string): string =>
  s === oggi() ? 'Oggi' : s === piuGiorni(oggi(), 1) ? 'Domani' : maiuscola(fmt({ weekday: 'long' }).format(daIso(s)));
export const giornoLungo = (s: string): string => fmt({ weekday: 'long', day: 'numeric' }).format(daIso(s));
export const giornoCorto = (s: string): string => maiuscola(fmt({ weekday: 'short', day: 'numeric' }).format(daIso(s)));
export const giornoMese = (s: string): string => fmt({ day: 'numeric', month: 'long' }).format(daIso(s));

export const durata = (min: number): string => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

const FRAZIONI: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
/** Cose che non si dividono: uno spicchio, un uovo, una foglia. */
const INTERI = ['spicchi', 'coste', 'foglie', 'fogli', 'bustine'];
const frazione = (n: number, passo: number): string => {
  const r = Math.max(passo, Math.round(n / passo) * passo);
  const intero = Math.floor(r);
  const f = FRAZIONI[r - intero] ?? '';
  return intero ? `${intero}${f ? ' ' + f : ''}` : f;
};
const SINGOLARI: Record<string, string> = {
  spicchi: 'spicchio',
  coste: 'costa',
  foglie: 'foglia',
  fogli: 'foglio',
  cucchiai: 'cucchiaio',
  cucchiaini: 'cucchiaino',
  bustine: 'bustina',
};
const unita = (um: string, n: number) => (um === 'pz' ? '' : ' ' + (n <= 1 ? (SINGOLARI[um] ?? um) : um));

/** Quantità da leggere in una ricetta: "1 ½", "240 g", "q.b.". */
export const quantita = (q: number | null, i: Ingrediente): string => {
  if (q === null) return 'q.b.';
  if (i.um === 'g' || i.um === 'ml') {
    const n = q < 20 ? Math.max(1, Math.round(q)) : Math.round(q / 5) * 5;
    return `${n} ${i.um}`;
  }
  const passo = INTERI.includes(i.um) || i.contiene.includes('uova') ? 1 : i.um === 'pz' ? 0.5 : 0.25;
  return frazione(q, passo) + unita(i.um, Math.max(passo, Math.round(q / passo) * passo));
};

/** Quantità da comprare: arrotondata per eccesso, con il peso indicativo dei pezzi. */
export const daComprare = (q: number | null, i: Ingrediente): string => {
  if (q === null) return '';
  const grande = (n: number, um: string) =>
    n >= 1000 ? `${(n / 1000).toLocaleString('it-IT')} ${um === 'g' ? 'kg' : 'l'}` : `${n} ${um}`;
  if (i.um === 'g' || i.um === 'ml') {
    const passo = q > 100 ? 50 : 10;
    return grande(Math.ceil(q / passo - 1e-6) * passo, i.um);
  }
  const n = Math.ceil(q - 1e-6);
  const testo = `${n}${unita(i.um, n)}`;
  return i.peso && i.reparto !== 'frigo' && i.reparto !== 'forno' && i.reparto !== 'etnico' && n * i.peso >= 100
    ? `${testo} (circa ${grande(Math.round((n * i.peso) / 50) * 50, 'g')})`
    : testo;
};
