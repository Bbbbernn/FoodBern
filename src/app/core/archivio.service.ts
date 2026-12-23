import { Injectable, computed, effect, signal } from '@angular/core';
import { CUCINE_ESOTICHE, TUTTI_INGREDIENTI } from './catalogo';
import { oggi, piuGiorni } from './formato';
import { Menu, Momento, Pasto, Preferenze, StatoSpesa } from './modelli';

const CHIAVE = 'foodbern.v1';

const PREFERENZE: Preferenze = {
  configurato: false,
  persone: 3,
  esclusi: [],
  metodi: ['fornelli', 'forno'],
  cucine: CUCINE_ESOTICHE,
  esotici: 4,
  esoticiMax: 6,
  minutiFeriali: 45,
  dispensa: TUTTI_INGREDIENTI.filter((i) => i.dispensa).map((i) => i.id),
};
const SPESA: StatoSpesa = { giorniEsclusi: [], carrello: {} };

function leggi(): { pref?: Partial<Preferenze>; menu?: Menu; spesa?: Partial<StatoSpesa> } {
  try {
    return JSON.parse(localStorage.getItem(CHIAVE) ?? '{}');
  } catch {
    return {};
  }
}

/** Stato dell'app, salvato nel telefono (localStorage). Niente server. */
@Injectable({ providedIn: 'root' })
export class ArchivioService {
  private readonly salvato = leggi();
  readonly pref = signal<Preferenze>({ ...PREFERENZE, ...this.salvato.pref });
  readonly menu = signal<Menu>(this.salvato.menu ?? {});
  readonly spesa = signal<StatoSpesa>({ ...SPESA, ...this.salvato.spesa });
  /** Diventa vero se il telefono rifiuta il salvataggio (navigazione privata, memoria piena). */
  readonly nonSalvato = signal(false);
  readonly configurato = computed(() => this.pref().configurato);

  constructor() {
    effect(() => {
      const dati = JSON.stringify({ pref: this.pref(), menu: this.menu(), spesa: this.spesa() });
      try {
        localStorage.setItem(CHIAVE, dati);
        this.nonSalvato.set(false);
      } catch {
        this.nonSalvato.set(true);
      }
    });
    // Il menù di oltre due mesi fa non serve più a evitare ripetizioni.
    const limite = piuGiorni(oggi(), -60);
    this.menu.update((m) => Object.fromEntries(Object.entries(m).filter(([g]) => g >= limite)));
  }

  aggiornaPref(p: Partial<Preferenze>): void {
    this.pref.update((v) => ({ ...v, ...p }));
  }

  /** Aggiunge o toglie un valore da un elenco delle preferenze. */
  alterna<K extends 'esclusi' | 'metodi' | 'cucine' | 'dispensa'>(campo: K, valore: string): void {
    this.pref.update((v) => {
      const elenco = v[campo] as string[];
      const nuovo = elenco.includes(valore) ? elenco.filter((x) => x !== valore) : [...elenco, valore];
      return { ...v, [campo]: nuovo };
    });
  }

  pasto(data: string, momento: Momento): Pasto | undefined {
    return this.menu()[data]?.[momento];
  }

  impostaPasto(data: string, momento: Momento, pasto: Partial<Pasto> | null): void {
    this.menu.update((m) => {
      const giorno = { ...m[data] };
      if (pasto === null) delete giorno[momento];
      else giorno[momento] = { persone: this.pref().persone, ...giorno[momento], ...pasto };
      return { ...m, [data]: giorno };
    });
  }

  /** Segna come comprati tutti i piatti dei giorni indicati e svuota il carrello. */
  spesaFatta(giorni: string[]): void {
    this.menu.update((m) => {
      const nuovo = { ...m };
      for (const g of giorni) {
        const giorno = { ...nuovo[g] };
        for (const k of ['pranzo', 'cena'] as Momento[]) {
          const p = giorno[k];
          if (p && !p.saltato) giorno[k] = { ...p, comprati: [p.ricetta, p.contorno].filter((x): x is string => !!x) };
        }
        nuovo[g] = giorno;
      }
      return nuovo;
    });
    this.spesa.set({ ...SPESA });
  }

  ricomincia(): void {
    this.menu.set({});
    this.spesa.set({ ...SPESA });
    this.pref.set({ ...PREFERENZE });
  }
}
