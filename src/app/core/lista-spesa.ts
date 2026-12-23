import { REPARTI, ingrediente, ricetta } from './catalogo';
import { Menu, Momento, Pasto, Preferenze, Ingrediente } from './modelli';
import { DOSI_BASE, escluso } from './proposte';

export interface VoceSpesa {
  id: string;
  ingrediente: Ingrediente;
  /** Totale necessario; null = quanto basta. */
  q: number | null;
  piatti: string[];
  facoltativo: boolean;
}

const piattiDi = (p: Pasto) => [p.ricetta, p.contorno].filter((id): id is string => !!id && !p.comprati?.includes(id));
export const daAcquistare = (p: Pasto | undefined): boolean => !!p && !p.saltato && piattiDi(p).length > 0;

/** Giorni da oggi in poi con almeno un piatto per cui fare la spesa. */
export const giorniDaCoprire = (menu: Menu, oggi: string): string[] =>
  Object.keys(menu)
    .filter((g) => g >= oggi && (daAcquistare(menu[g].pranzo) || daAcquistare(menu[g].cena)))
    .sort();

/** Somma gli ingredienti di tutti i piatti dei giorni scelti. */
export function calcolaSpesa(menu: Menu, giorni: string[], pref: Preferenze): VoceSpesa[] {
  const voci = new Map<string, VoceSpesa>();
  for (const g of giorni)
    for (const m of ['pranzo', 'cena'] as Momento[]) {
      const pasto = menu[g]?.[m];
      if (!pasto || pasto.saltato) continue;
      for (const id of piattiDi(pasto)) {
        const r = ricetta(id);
        if (!r) continue;
        for (const v of r.ingredienti) {
          if (escluso(v.id, pref)) continue;
          const voce = voci.get(v.id) ?? { id: v.id, ingrediente: ingrediente(v.id), q: null, piatti: [], facoltativo: true };
          if (v.q !== null) voce.q = (voce.q ?? 0) + (v.q * pasto.persone) / DOSI_BASE;
          if (!voce.piatti.includes(r.nome)) voce.piatti.push(r.nome);
          voce.facoltativo &&= !!v.facoltativo;
          voci.set(v.id, voce);
        }
      }
    }
  return [...voci.values()].sort((a, b) => a.ingrediente.nome.localeCompare(b.ingrediente.nome, 'it'));
}

export const perReparto = (voci: VoceSpesa[]) =>
  REPARTI.map((r) => ({ ...r, voci: voci.filter((v) => v.ingrediente.reparto === r.id) })).filter((r) => r.voci.length);
