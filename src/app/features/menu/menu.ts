import { ChangeDetectionStrategy, Component, ElementRef, Injectable, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ArchivioService } from '../../core/archivio.service';
import { esotica, ricetta } from '../../core/catalogo';
import { cottureDisponibili } from '../../core/proposte';
import { daIso, durata, giornoMese, lunedi, nomeGiorno, oggi, passato, piuGiorni, settimanaDi } from '../../core/formato';
import { giorniDaCoprire } from '../../core/lista-spesa';
import { Momento, Ricetta } from '../../core/modelli';
import { SceltaService } from '../../core/scelta.service';
import { IconaComponent } from '../../shared/icona';
import { MattonellaDirective } from '../../shared/mattonella';
import { PiattoComponent } from '../../shared/piatto';

const MOMENTI: Momento[] = ['pranzo', 'cena'];
const LETTERE = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];
/** Posizione nella settimana, da lunedì (0) a domenica (6). */
const posizione = (data: string): number => (daIso(data).getDay() + 6) % 7;

/** Il giorno aperto resta quando si cambia un piatto e si torna indietro. */
@Injectable({ providedIn: 'root' })
export class VistaMenu {
  readonly inizio = signal(lunedi(oggi()));
  readonly giorno = signal(posizione(oggi()));
}

@Component({
  selector: 'app-menu',
  imports: [RouterLink, IconaComponent, MattonellaDirective, PiattoComponent],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuComponent {
  private readonly archivio = inject(ArchivioService);
  private readonly scelta = inject(SceltaService);
  private readonly router = inject(Router);

  protected readonly oggi = oggi();
  protected readonly vista = inject(VistaMenu);
  private readonly inizio = this.vista.inizio;
  private readonly injector = inject(Injector);
  private readonly pista = viewChild.required<ElementRef<HTMLElement>>('pista');
  protected readonly titolo = computed(() => {
    const scarto = Math.round((new Date(this.inizio()).getTime() - new Date(lunedi(this.oggi)).getTime()) / 604_800_000);
    return scarto === 0
      ? 'Questa settimana'
      : scarto === 1
        ? 'Settimana prossima'
        : scarto === -1
          ? 'Settimana scorsa'
          : `Dal ${giornoMese(this.inizio())}`;
  });
  protected readonly date = computed(() => {
    const [da, a] = [this.inizio(), piuGiorni(this.inizio(), 6)];
    return da.slice(0, 7) === a.slice(0, 7) ? `${Number(da.slice(8))}–${giornoMese(a)}` : `${giornoMese(da)} – ${giornoMese(a)}`;
  });

  protected readonly giorni = computed(() => {
    const prossimo = this.prossimo();
    return settimanaDi(this.inizio()).map((data) => ({
      data,
      nome: nomeGiorno(data),
      lettera: LETTERE[daIso(data).getDay()],
      numero: Number(data.slice(8)),
      pasti: MOMENTI.map((momento) => {
        const pasto = this.archivio.menu()[data]?.[momento];
        return {
          momento,
          passato: passato(data, momento),
          prossimo: prossimo?.data === data && prossimo.momento === momento,
          saltato: !!pasto?.saltato,
          persone: pasto?.persone,
          r: ricetta(pasto?.ricetta),
          contorno: ricetta(pasto?.contorno),
        };
      }),
    }));
  });
  protected readonly spesaDaFare = computed(() => giorniDaCoprire(this.archivio.menu(), this.oggi).length > 0);
  protected readonly mancanti = computed(() => {
    this.archivio.menu();
    return this.scelta.mancanti(this.inizio());
  });
  protected readonly esotici = computed(
    () =>
      this.giorni()
        .flatMap((g) => g.pasti)
        .filter((p) => p.r && esotica(p.r)).length,
  );

  /** Il prossimo pasto da cucinare, tra oggi e domani: ha più spazio e si apre subito in cucina. */
  private readonly prossimo = computed(() =>
    [this.oggi, piuGiorni(this.oggi, 1)]
      .flatMap((data) => MOMENTI.map((momento) => ({ data, momento })))
      .find(({ data, momento }) => !passato(data, momento) && ricetta(this.archivio.menu()[data]?.[momento]?.ricetta)),
  );

  constructor() {
    this.allinea();
  }

  protected sposta(settimane: number): void {
    this.inizio.update((d) => piuGiorni(d, settimane * 7));
    this.vista.giorno.set(this.inizio() === lunedi(this.oggi) ? posizione(this.oggi) : settimane > 0 ? 0 : 6);
    this.allinea();
  }
  protected vaiA(i: number): void {
    const p = this.pista().nativeElement;
    const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    p.scrollTo({ left: i * p.clientWidth, behavior: fermo ? 'instant' : 'smooth' });
  }
  /** Tiene la striscia dei giorni allineata al dito. */
  protected scorre(): void {
    const p = this.pista().nativeElement;
    const i = Math.round(p.scrollLeft / p.clientWidth);
    if (i !== this.vista.giorno()) this.vista.giorno.set(i);
  }
  private allinea(): void {
    const i = this.vista.giorno();
    afterNextRender(
      () => {
        const p = this.pista().nativeElement;
        p.scrollTo({ left: i * p.clientWidth, behavior: 'instant' });
      },
      { injector: this.injector },
    );
  }
  protected componi(): void {
    const primo = this.mancanti()[0];
    if (primo) void this.router.navigate(['/scegli', primo.data, primo.momento], { queryParams: { serie: 1 } });
  }
  protected tempo(r: Ricetta): string {
    const c = cottureDisponibili(r, this.archivio.pref())[0] ?? r.cotture[0];
    return durata(c.minuti);
  }
}
