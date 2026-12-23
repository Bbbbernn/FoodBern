import { Injectable, inject, untracked } from '@angular/core';
import { ArchivioService } from './archivio.service';
import { oggi, passato, settimanaDi } from './formato';
import { Momento, Ricetta } from './modelli';
import { proponi, proponiContorni } from './proposte';

/** Ricorda le proposte mostrate: aprendo una ricetta e tornando indietro non cambiano. */
@Injectable({ providedIn: 'root' })
export class SceltaService {
  private readonly archivio = inject(ArchivioService);
  private readonly memoria = new Map<string, { proposte: Ricetta[]; viste: string[] }>();

  piatti(data: string, momento: Momento, altre = false): Ricetta[] {
    return this.ricorda(`${data}/${momento}`, altre, (viste) =>
      proponi({ data, momento, viste, oggi: oggi(), menu: this.archivio.menu(), pref: this.archivio.pref() }),
    );
  }

  contorni(data: string, secondo: Ricetta, altre = false): Ricetta[] {
    return this.ricorda(`${data}/${secondo.id}`, altre, (viste) =>
      proponiContorni(secondo, { data, viste, menu: this.archivio.menu(), pref: this.archivio.pref() }),
    );
  }

  /** Da chiamare quando un pasto viene deciso o cambiano le preferenze. */
  dimentica(): void {
    this.memoria.clear();
  }

  /** Pasti ancora da decidere nella settimana, da oggi in poi. */
  mancanti(data: string): { data: string; momento: Momento }[] {
    const menu = this.archivio.menu();
    return settimanaDi(data).flatMap((g) =>
      (['pranzo', 'cena'] as Momento[]).filter((m) => !menu[g]?.[m] && !passato(g, m)).map((m) => ({ data: g, momento: m })),
    );
  }

  private ricorda(chiave: string, altre: boolean, calcola: (viste: string[]) => Ricetta[]): Ricetta[] {
    const prima = this.memoria.get(chiave);
    if (prima && !altre) return prima.proposte;
    const viste = prima?.viste ?? [];
    // untracked: le proposte a schermo non devono cambiare quando si salva il pasto.
    const proposte = untracked(() => calcola(viste));
    // Finite le ricette nuove si ricomincia il giro.
    const ripetute = proposte.some((r) => viste.includes(r.id));
    const ids = proposte.map((r) => r.id);
    this.memoria.set(chiave, { proposte, viste: ripetute ? ids : [...viste, ...ids] });
    return proposte;
  }
}
