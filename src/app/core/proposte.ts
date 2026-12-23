import { RICETTE, esotica, ingrediente, ricetta } from './catalogo';
import { daIso, feriale, piuGiorni, settimanaDi } from './formato';
import { Cottura, Menu, Momento, Preferenze, Ricetta } from './modelli';

export const DOSI_BASE = 4;
/** Giorni in cui un piatto già in menù non viene riproposto. */
const RIPOSO = 28;
const MOMENTI: Momento[] = ['pranzo', 'cena'];

export const escluso = (id: string, p: Preferenze): boolean =>
  p.esclusi.includes(id) || ingrediente(id).contiene.some((g) => p.esclusi.includes('gruppo:' + g));

/** Ingredienti facoltativi da saltare per via delle esclusioni. */
export const daSaltare = (r: Ricetta, p: Preferenze) => r.ingredienti.filter((v) => v.facoltativo && escluso(v.id, p));

/** Cotture possibili con gli apparecchi di casa, dalla più veloce. */
export const cottureDisponibili = (r: Ricetta, p: Preferenze): Cottura[] =>
  r.cotture.filter((c) => c.metodi.every((m) => p.metodi.includes(m))).sort((a, b) => a.minuti - b.minuti);

export const adatta = (r: Ricetta, p: Preferenze, limite: number | null = null): boolean =>
  (!esotica(r) || p.cucine.includes(r.cucina)) &&
  !r.ingredienti.some((v) => !v.facoltativo && escluso(v.id, p)) &&
  cottureDisponibili(r, p).some((c) => limite === null || c.minuti <= limite);

/** 1.3 = verdure di stagione, 0.35 = fuori stagione, 1 = indifferente. */
export const pesoStagione = (r: Ricetta, mese: number): number => {
  const freschi = r.ingredienti.map((v) => (v.facoltativo ? undefined : ingrediente(v.id).stagione)).filter((s) => !!s);
  if (!freschi.length) return 1;
  return freschi.every((s) => s!.includes(mese)) ? 1.3 : 0.35;
};

const esoticiInSettimana = (menu: Menu, data: string, momento: Momento): number =>
  settimanaDi(data).reduce(
    (n, g) =>
      n +
      MOMENTI.filter((m) => {
        if (g === data && m === momento) return false;
        const r = ricetta(menu[g]?.[m]?.ricetta);
        return !!r && esotica(r);
      }).length,
    0,
  );

export interface Richiesta {
  data: string;
  momento: Momento;
  menu: Menu;
  pref: Preferenze;
  oggi: string;
  viste?: string[];
  caso?: () => number;
}

function estrai(candidati: Ricetta[], peso: (r: Ricetta) => number, caso: () => number): Ricetta | undefined {
  const pesi = candidati.map(peso);
  let x = caso() * pesi.reduce((a, b) => a + b, 0);
  return candidati.find((_, i) => (x -= pesi[i]) <= 0) ?? candidati.at(-1);
}

/** Tre idee diverse tra loro per un pasto: primi a pranzo, secondi a cena. */
export function proponi({ data, momento, menu, pref, oggi, viste = [], caso = Math.random }: Richiesta): Ricetta[] {
  const portata = momento === 'pranzo' ? 'primo' : 'secondo';
  const limite = feriale(data) ? pref.minutiFeriali : null;
  const settimana = settimanaDi(data);
  const mese = daIso(data).getMonth() + 1;

  const usate = (giorni: string[]) =>
    new Set(giorni.flatMap((g) => MOMENTI.filter((m) => g !== data || m !== momento).map((m) => menu[g]?.[m]?.ricetta)));
  const vicine = usate(Array.from({ length: RIPOSO * 2 + 1 }, (_, i) => piuGiorni(data, i - RIPOSO)));
  const inSettimana = usate(settimana);

  const fatti = esoticiInSettimana(menu, data, momento);
  const adatte = RICETTE.filter(
    (r) => r.portata === portata && adatta(r, pref, limite) && (fatti < pref.esoticiMax || !esotica(r)),
  );
  // Si allentano i vincoli solo se con quelli pieni non si arriva a tre idee.
  const livelli = [
    adatte.filter((r) => !vicine.has(r.id) && !viste.includes(r.id)),
    adatte.filter((r) => !inSettimana.has(r.id) && !viste.includes(r.id)),
    adatte.filter((r) => !inSettimana.has(r.id)),
  ];
  const pool = livelli.find((l) => l.length >= 3) ?? livelli[2];

  // Quante esotiche mostrare: più ci si avvicina a fine settimana senza averle scelte, più ne compaiono.
  const mancanti = pref.esotici - fatti;
  const pastiLiberi = settimana
    .filter((g) => g >= oggi)
    .reduce((n, g) => n + MOMENTI.filter((m) => !menu[g]?.[m] || (g === data && m === momento)).length, 0);
  let nEsotiche = 0;
  if (mancanti > 0) nEsotiche = Math.min(3, Math.max(1, Math.round((3 * mancanti) / Math.max(1, pastiLiberi))));
  else if (fatti < pref.esoticiMax && caso() < 0.35) nEsotiche = 1;

  const basiVicine = [piuGiorni(data, -1), data, piuGiorni(data, 1)]
    .flatMap((g) => MOMENTI.filter((m) => g !== data || m !== momento).map((m) => ricetta(menu[g]?.[m]?.ricetta)?.base))
    .filter(Boolean);
  const peso = (r: Ricetta) => pesoStagione(r, mese) * (basiVicine.includes(r.base) ? 0.35 : 1);

  const scelte: Ricetta[] = [];
  const aggiungi = (gruppo: Ricetta[]) => {
    const liberi = gruppo.filter((r) => !scelte.includes(r));
    const diversi = liberi.filter((r) => !scelte.some((s) => s.base === r.base || (esotica(r) && s.cucina === r.cucina)));
    const r = estrai(diversi.length ? diversi : liberi, peso, caso);
    if (r) scelte.push(r);
  };
  for (let i = 0; i < nEsotiche; i++) aggiungi(pool.filter(esotica));
  while (scelte.length < 3) {
    const prima = scelte.length;
    aggiungi(pool.filter((r) => !esotica(r)));
    if (scelte.length === prima) aggiungi(pool);
    if (scelte.length === prima) break;
  }
  return scelte;
}

/** Tre contorni che stanno bene con il secondo, senza ripetere le stesse verdure. */
export function proponiContorni(
  secondo: Ricetta,
  { data, menu, pref, viste = [], caso = Math.random }: Omit<Richiesta, 'momento' | 'oggi'>,
): Ricetta[] {
  const mese = daIso(data).getMonth() + 1;
  const limite = feriale(data) ? pref.minutiFeriali : null;
  const usati = new Set(
    settimanaDi(data)
      .filter((g) => g !== data)
      .map((g) => menu[g]?.cena?.contorno),
  );
  const AROMI = [
    'aglio',
    'cipolla',
    'cipolla-rossa',
    'cipollotto',
    'prezzemolo',
    'basilico',
    'rosmarino',
    'salvia',
    'limone',
    'timo',
  ];
  const verdure = (r: Ricetta) =>
    r.ingredienti.filter((v) => ingrediente(v.id).reparto === 'ortofrutta' && !AROMI.includes(v.id)).map((v) => v.id);
  const nelPiatto = verdure(secondo);
  const adatti = RICETTE.filter((r) => r.portata === 'contorno' && adatta(r, pref, limite));
  const nuovi = adatti.filter((r) => !usati.has(r.id) && !viste.includes(r.id));
  const pool = nuovi.length >= 3 ? nuovi : adatti;
  const peso = (r: Ricetta) =>
    pesoStagione(r, mese) *
    (verdure(r).some((v) => nelPiatto.includes(v)) ? 0.08 : 1) *
    (esotica(r) ? (r.cucina === secondo.cucina ? 5 : 0.1) : 1);
  const scelti: Ricetta[] = [];
  while (scelti.length < 3) {
    const liberi = pool.filter((r) => !scelti.includes(r));
    const diversi = liberi.filter((r) => !scelti.some((s) => s.arte.tipo === r.arte.tipo));
    const r = estrai(diversi.length ? diversi : liberi, peso, caso);
    if (!r) break;
    scelti.push(r);
  }
  return scelti;
}
