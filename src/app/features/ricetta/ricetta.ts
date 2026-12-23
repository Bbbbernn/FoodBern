import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { ArchivioService } from '../../core/archivio.service';
import { CUCINE, RICETTE, ingrediente, nomeCottura, ricetta } from '../../core/catalogo';
import { durata, giornoLungo, nomeGiorno, oggi, piuGiorni, quantita } from '../../core/formato';
import { Cottura, Momento } from '../../core/modelli';
import { DOSI_BASE, cottureDisponibili, daSaltare, escluso } from '../../core/proposte';
import { SceltaService } from '../../core/scelta.service';
import { ContatoreComponent } from '../../shared/campi/contatore';
import { IconaComponent } from '../../shared/icona';
import { MattonellaDirective } from '../../shared/mattonella';
import { MetodoComponent } from '../../shared/metodo';
import { PiattoComponent } from '../../shared/piatto';

const DIFFICOLTA = ['', 'facile', 'media', 'impegnativa'];

@Component({
  selector: 'app-ricetta',
  imports: [RouterLink, ContatoreComponent, IconaComponent, MattonellaDirective, MetodoComponent, PiattoComponent],
  templateUrl: './ricetta.html',
  styleUrl: './ricetta.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RicettaComponent {
  private readonly archivio = inject(ArchivioService);
  private readonly scelta = inject(SceltaService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  readonly id = input.required<string>();
  readonly data = input<string>();
  readonly momento = input<Momento>();
  /** Secondo già scelto: questa ricetta sarebbe il suo contorno. */
  readonly secondo = input<string>();
  readonly serie = input<string>();
  /** Presente quando la ricetta è una proposta non ancora in menù. */
  readonly prova = input<string>();

  protected readonly cucine = CUCINE;
  protected readonly difficolta = DIFFICOLTA;
  protected readonly nomeCottura = nomeCottura;
  protected readonly durata = durata;
  protected readonly r = computed(() => ricetta(this.id()) ?? RICETTE[0]);
  protected readonly inMenu = computed(() => {
    const [d, m] = [this.data(), this.momento()];
    const p = d && m ? this.archivio.pasto(d, m) : undefined;
    return !this.prova() && p && (p.ricetta === this.id() || p.contorno === this.id()) ? p : undefined;
  });
  protected readonly altroPiatto = computed(() => {
    const p = this.inMenu();
    return p ? ricetta(p.ricetta === this.id() ? p.contorno : p.ricetta) : undefined;
  });
  protected readonly quando = computed(() => (this.data() ? `${this.momento()} di ${giornoLungo(this.data()!)}` : ''));
  protected readonly persone = linkedSignal(() => this.inMenu()?.persone ?? this.archivio.pref().persone);

  /** Prima le cotture possibili in casa, poi le altre. */
  protected readonly cotture = computed(() => {
    const ok = cottureDisponibili(this.r(), this.archivio.pref());
    return [
      ...ok.map((c) => ({ c, ok: true })),
      ...this.r()
        .cotture.filter((c) => !ok.includes(c))
        .map((c) => ({ c, ok: false })),
    ];
  });
  protected readonly cottura = linkedSignal<Cottura>(() => this.cotture()[0].c);
  protected readonly cotturaOk = computed(() => this.cotture().find((x) => x.c === this.cottura())?.ok ?? false);
  protected readonly passi = computed(() => [...this.r().preparazione, ...this.cottura().passi, ...this.r().finitura]);
  protected readonly voci = computed(() =>
    this.r().ingredienti.map((v) => {
      const i = ingrediente(v.id);
      return {
        ...v,
        nome: i.nome,
        consiglio: i.consiglio,
        escluso: escluso(v.id, this.archivio.pref()),
        dose: quantita(v.q === null ? null : (v.q * this.persone()) / DOSI_BASE, i),
      };
    }),
  );
  protected readonly vietati = computed(() =>
    this.voci()
      .filter((v) => v.escluso && !v.facoltativo)
      .map((v) => v.nome),
  );
  protected readonly saltati = computed(() => daSaltare(this.r(), this.archivio.pref()).map((v) => ingrediente(v.id).nome));

  /** Pasti dei prossimi sette giorni, per aggiungere la ricetta al menù. */
  protected readonly posti = computed(() =>
    Array.from({ length: 7 }, (_, n) => piuGiorni(oggi(), n)).map((data) => ({
      data,
      nome: nomeGiorno(data),
      pasti: (['pranzo', 'cena'] as Momento[]).map((momento) => {
        const p = this.archivio.menu()[data]?.[momento];
        return { momento, ora: p?.saltato ? 'Fuori casa' : ricetta(p?.ricetta)?.nome, secondo: ricetta(p?.ricetta) };
      }),
    })),
  );

  constructor() {
    const titolo = inject(Title);
    effect(() => titolo.setTitle(`${this.r().nome} | FoodBern`));
  }

  protected indietro(): void {
    // Aperta da un link diretto non c'è una pagina precedente.
    if (history.length > 1) this.location.back();
    else void this.router.navigateByUrl('/ricette');
  }

  protected cambiaPersone(n: number): void {
    this.persone.set(n);
    if (this.inMenu()) this.archivio.impostaPasto(this.data()!, this.momento()!, { persone: n });
  }

  protected scegli(data: string, momento: Momento, secondo?: string): void {
    const r = this.r();
    if (r.portata === 'contorno' && secondo)
      this.archivio.impostaPasto(data, momento, { ricetta: secondo, contorno: r.id, saltato: false });
    else if (momento === 'cena' && r.portata === 'secondo' && !r.completo) {
      void this.router.navigate(['/scegli', data, momento], { queryParams: { secondo: r.id, serie: this.serie() } });
      return;
    } else this.archivio.impostaPasto(data, momento, { ricetta: r.id, contorno: undefined, saltato: false });
    this.scelta.dimentica();
    const prossimo = this.serie() ? this.scelta.mancanti(data)[0] : undefined;
    if (prossimo) void this.router.navigate(['/scegli', prossimo.data, prossimo.momento], { queryParams: { serie: 1 } });
    else void this.router.navigateByUrl('/');
  }

  protected indiceCottura(): number {
    return this.r().cotture.indexOf(this.cottura());
  }
}
