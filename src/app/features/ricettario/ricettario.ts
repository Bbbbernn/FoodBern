import { ChangeDetectionStrategy, Component, Injectable, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchivioService } from '../../core/archivio.service';
import { CUCINE, RICETTE, ingrediente } from '../../core/catalogo';
import { durata, giornoLungo } from '../../core/formato';
import { CucinaId, Momento, Portata, Ricetta } from '../../core/modelli';
import { adatta, cottureDisponibili } from '../../core/proposte';
import { IconaComponent } from '../../shared/icona';
import { MattonellaDirective } from '../../shared/mattonella';
import { PiattoComponent } from '../../shared/piatto';

const PORTATE: { id: Portata; nome: string }[] = [
  { id: 'primo', nome: 'Primi' },
  { id: 'secondo', nome: 'Secondi' },
  { id: 'contorno', nome: 'Contorni' },
];
const PAGINA = 24;
const pulito = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** I filtri restano quando si apre una ricetta e si torna indietro. */
@Injectable({ providedIn: 'root' })
export class FiltriRicettario {
  readonly testo = signal('');
  readonly portata = signal<Portata | null>(null);
  readonly cucina = signal<CucinaId | null>(null);
  readonly veloci = signal(false);
  readonly tutte = signal(false);
  readonly mostrate = signal(PAGINA);
}

@Component({
  selector: 'app-ricettario',
  imports: [RouterLink, IconaComponent, MattonellaDirective, PiattoComponent],
  templateUrl: './ricettario.html',
  styleUrl: './ricettario.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RicettarioComponent {
  protected readonly f = inject(FiltriRicettario);
  private readonly pref = inject(ArchivioService).pref;

  /** Se presenti, si sta scegliendo un piatto per questo pasto. */
  readonly data = input<string>();
  readonly momento = input<Momento>();
  readonly secondo = input<string>();
  readonly serie = input<string>();

  protected readonly portate = PORTATE;
  protected readonly cucine = CUCINE;
  protected readonly idCucine = Object.keys(CUCINE) as CucinaId[];
  protected readonly perPasto = computed(() => {
    const d = this.data();
    if (!d) return '';
    return this.secondo()
      ? `Contorno per ${giornoLungo(d)}`
      : `${this.momento() === 'pranzo' ? 'Pranzo' : 'Cena'} di ${giornoLungo(d)}`;
  });
  protected readonly trovate = computed(() => {
    const parole = pulito(this.f.testo()).split(/\s+/).filter(Boolean);
    return RICETTE.filter((r) => {
      if (this.f.portata() && r.portata !== this.f.portata()) return false;
      if (this.f.cucina() && r.cucina !== this.f.cucina()) return false;
      if (!this.f.tutte() && !adatta(r, this.pref())) return false;
      if (this.f.veloci() && this.minuti(r) > 30) return false;
      if (!parole.length) return true;
      const testo = pulito(`${r.nome} ${CUCINE[r.cucina]} ${r.ingredienti.map((v) => ingrediente(v.id).nome).join(' ')}`);
      return parole.every((p) => testo.includes(p));
    });
  });
  protected readonly visibili = computed(() => this.trovate().slice(0, this.f.mostrate()));
  protected readonly parametri = computed(() =>
    this.data() ? { data: this.data(), momento: this.momento(), secondo: this.secondo(), serie: this.serie(), prova: 1 } : {},
  );

  constructor() {
    effect(() => {
      if (this.data()) this.f.portata.set(this.secondo() ? 'contorno' : this.momento() === 'pranzo' ? 'primo' : 'secondo');
    });
  }

  protected filtra<T>(campo: { set(v: T | null): void; (): T | null }, v: T): void {
    campo.set(campo() === v ? null : v);
    this.f.mostrate.set(PAGINA);
  }
  protected cerca(e: Event): void {
    this.f.testo.set((e.target as HTMLInputElement).value);
    this.f.mostrate.set(PAGINA);
  }
  protected altre(): void {
    this.f.mostrate.update((n) => n + PAGINA);
  }
  protected ok(r: Ricetta): boolean {
    return adatta(r, this.pref());
  }
  protected tempo(r: Ricetta): string {
    return durata(this.minuti(r));
  }
  private minuti(r: Ricetta): number {
    return (cottureDisponibili(r, this.pref())[0] ?? r.cotture[0]).minuti;
  }
}
