import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { ArchivioService } from '../../core/archivio.service';
import { RICETTE, ingrediente, ricetta } from '../../core/catalogo';
import { durata, quantita } from '../../core/formato';
import { MetodoId } from '../../core/modelli';
import { DOSI_BASE, cottureDisponibili, escluso } from '../../core/proposte';
import { TimerService } from '../../core/timer.service';
import { IconaComponent } from '../../shared/icona';
import { MetodoComponent } from '../../shared/metodo';
import { PiattoComponent } from '../../shared/piatto';

/** Un passaggio alla volta, schermo sempre acceso e timer. */
@Component({
  selector: 'app-cucina',
  imports: [IconaComponent, MetodoComponent, PiattoComponent],
  templateUrl: './cucina.html',
  styleUrl: './cucina.css',
  host: {
    '(document:visibilitychange)': 'tieniAcceso()',
    '(document:keydown.arrowRight)': 'vai(1)',
    '(document:keydown.arrowLeft)': 'vai(-1)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CucinaComponent {
  protected readonly timer = inject(TimerService);
  private readonly archivio = inject(ArchivioService);
  private readonly location = inject(Location);
  private blocco?: WakeLockSentinel;
  private chiusa = false;

  readonly id = input.required<string>();
  /** Posizione della cottura scelta in ricetta.cotture. */
  readonly cottura = input<string>();
  readonly persone = input<string>();

  protected readonly durata = durata;
  protected readonly n = signal(0);
  /** Ultimo movimento, per far entrare il testo dal lato giusto. */
  protected readonly verso = signal(1);
  private dito?: { x: number; y: number };
  protected readonly r = computed(() => ricetta(this.id()) ?? RICETTE[0]);
  private readonly scelta = computed(
    () =>
      this.r().cotture[Number(this.cottura() ?? -1)] ??
      cottureDisponibili(this.r(), this.archivio.pref())[0] ??
      this.r().cotture[0],
  );
  protected readonly passi = computed(() => {
    const { preparazione, finitura } = this.r();
    const { passi, metodi } = this.scelta();
    return [
      ...preparazione.map((p) => ({ ...p, fase: 'Prepara', metodi: [] as MetodoId[] })),
      ...passi.map((p) => ({ ...p, fase: metodi.length ? 'Cuoci' : 'Prepara', metodi })),
      ...finitura.map((p) => ({ ...p, fase: 'Completa', metodi: [] as MetodoId[] })),
    ];
  });
  protected readonly passo = computed(() => this.passi()[this.n()]);
  protected readonly finito = computed(() => this.n() >= this.passi().length);
  /** Apparecchio da mostrare: quello nominato nel passaggio, altrimenti il primo. */
  protected readonly apparecchio = computed<MetodoId | null>(() => {
    const p = this.passo();
    if (!p?.metodi.length) return null;
    const PAROLE: Record<MetodoId, RegExp> = {
      friggitrice: /friggitrice|cestello/i,
      microonde: /microonde/i,
      forno: /\bforno\b|pirofila|teglia/i,
      piastra: /piastra|griglia/i,
      pressione: /pressione|fischio|sfiata/i,
      vapore: /vapor/i,
      cuociriso: /cuociriso/i,
      fornelli: /padella|bollore|less|soffri|rosol|salta/i,
    };
    return p.metodi.find((m) => PAROLE[m].test(p.testo)) ?? (p.metodi.includes('fornelli') ? 'fornelli' : p.metodi[0]);
  });
  protected readonly voci = computed(() => {
    const persone = Number(this.persone()) || this.archivio.pref().persone;
    return this.r()
      .ingredienti.filter((v) => !escluso(v.id, this.archivio.pref()))
      .map((v) => ({
        id: v.id,
        nome: ingrediente(v.id).nome,
        nota: v.nota,
        dose: quantita(v.q === null ? null : (v.q * persone) / DOSI_BASE, ingrediente(v.id)),
      }));
  });

  constructor() {
    void this.tieniAcceso();
    inject(DestroyRef).onDestroy(() => {
      this.chiusa = true;
      void this.blocco?.release();
    });
  }

  /** Si passa da un passaggio all'altro anche scorrendo di lato. */
  protected tocca(e: PointerEvent): void {
    this.dito = { x: e.clientX, y: e.clientY };
  }
  protected sfoglia(e: PointerEvent): void {
    if (!this.dito) return;
    const [x, y] = [e.clientX - this.dito.x, e.clientY - this.dito.y];
    this.dito = undefined;
    if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.6) this.vai(x < 0 ? 1 : -1);
  }

  protected vai(verso: number): void {
    this.verso.set(verso);
    this.n.update((n) => Math.min(this.passi().length, Math.max(0, n + verso)));
  }
  protected avvia(): void {
    const p = this.passo();
    if (p?.timer) this.timer.avvia(`${this.r().nome}, passaggio ${this.n() + 1}`, p.timer);
  }
  protected esci(): void {
    this.location.back();
  }

  protected async tieniAcceso(): Promise<void> {
    if (document.visibilityState !== 'visible') return;
    try {
      const blocco = await navigator.wakeLock?.request('screen');
      if (this.chiusa) await blocco?.release();
      else this.blocco = blocco;
    } catch {
      /* risparmio energetico attivo: lo schermo segue le impostazioni del telefono */
    }
  }
}
