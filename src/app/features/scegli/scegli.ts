import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ArchivioService } from '../../core/archivio.service';
import { CUCINE, ricetta } from '../../core/catalogo';
import { cottureDisponibili } from '../../core/proposte';
import { durata, giornoLungo, oggi, passato, settimanaDi } from '../../core/formato';
import { Momento, Pasto, Ricetta } from '../../core/modelli';
import { SceltaService } from '../../core/scelta.service';
import { IconaComponent } from '../../shared/icona';
import { MattonellaDirective } from '../../shared/mattonella';
import { PiattoComponent } from '../../shared/piatto';

/**
 * Tre proposte per un pasto, come un mazzo di carte: a destra sì, a sinistra no.
 * A cena, dopo il secondo, tre contorni.
 */
@Component({
  selector: 'app-scegli',
  imports: [RouterLink, IconaComponent, MattonellaDirective, PiattoComponent],
  templateUrl: './scegli.html',
  styleUrl: './scegli.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScegliComponent {
  private readonly archivio = inject(ArchivioService);
  private readonly scelta = inject(SceltaService);
  private readonly router = inject(Router);

  readonly data = input.required<string>();
  readonly momento = input.required<Momento>();
  /** Presente quando si compone tutta la settimana di seguito. */
  readonly serie = input<string>();
  /** Piatto già scelto: si passa al contorno. */
  readonly secondo = input<string>();

  protected readonly cucine = CUCINE;
  protected readonly piatto = computed(() => ricetta(this.secondo()));
  protected readonly giro = signal(0);
  protected readonly proposte = linkedSignal<Ricetta[]>(() => {
    const secondo = this.piatto();
    return secondo ? this.scelta.contorni(this.data(), secondo) : this.scelta.piatti(this.data(), this.momento());
  });
  /** Le carte rimaste, dalla cima in giù. */
  private readonly mazzo = linkedSignal(() => this.proposte().map((r) => r.id));
  protected readonly inCima = computed(() => this.proposte().find((r) => r.id === this.mazzo()[0]));
  private readonly radice = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private presa?: { id: number; x: number; t: number; mossa: boolean };
  private inVolo = false;
  private trascinata = false;
  protected readonly attuale = computed(() => {
    const p = this.archivio.pasto(this.data(), this.momento());
    return ricetta(this.secondo() ? p?.contorno : p?.ricetta);
  });
  protected readonly titolo = computed(() => `${this.momento() === 'pranzo' ? 'Pranzo' : 'Cena'} di ${giornoLungo(this.data())}`);
  protected readonly decisi = computed(() => {
    const menu = this.archivio.menu();
    const pasti = settimanaDi(this.data()).flatMap((g) =>
      (['pranzo', 'cena'] as Momento[])
        .filter((m) => menu[g]?.[m] || !passato(g, m))
        .filter(() => g >= oggi())
        .map((m) => menu[g]?.[m]),
    );
    return { fatti: pasti.filter(Boolean).length, tutti: pasti.length };
  });

  protected tempo(r: Ricetta): string {
    return durata((cottureDisponibili(r, this.archivio.pref())[0] ?? r.cotture[0]).minuti);
  }

  protected altre(): void {
    const secondo = this.piatto();
    this.proposte.set(
      secondo ? this.scelta.contorni(this.data(), secondo, true) : this.scelta.piatti(this.data(), this.momento(), true),
    );
    this.giro.update((n) => n + 1);
  }

  protected posto(r: Ricetta): number {
    return this.mazzo().indexOf(r.id);
  }
  /** Rimette in cima una carta, anche se era stata scartata. */
  protected riporta(r: Ricetta): void {
    if (!this.inVolo) this.mazzo.update((m) => [r.id, ...m.filter((id) => id !== r.id)]);
  }

  /* ---------- Trascinamento: lo stile si scrive diretto sulla carta, senza passare da Angular ---------- */
  private carta(): HTMLElement | null {
    return this.radice.querySelector('article.cima');
  }
  protected prendi(e: PointerEvent): void {
    this.trascinata = false;
    if (!this.inVolo && e.isPrimary && e.button === 0) this.presa = { id: e.pointerId, x: e.clientX, t: e.timeStamp, mossa: false };
  }
  protected trascina(e: PointerEvent): void {
    const [p, c] = [this.presa, this.carta()];
    if (!p || !c || e.pointerId !== p.id) return;
    const x = e.clientX - p.x;
    if (!p.mossa) {
      if (Math.abs(x) < 8) return;
      p.mossa = this.trascinata = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      c.style.transition = 'none';
    }
    c.style.transform = `translateX(${x}px) rotate(${x / 22}deg)`;
    c.style.setProperty('--si', String(Math.min(1, Math.max(0, x / 90))));
    c.style.setProperty('--nega', String(Math.min(1, Math.max(0, -x / 90))));
  }
  protected lascia(e: PointerEvent): void {
    const p = this.presa;
    this.presa = undefined;
    if (!p?.mossa) return;
    const x = e.clientX - p.x;
    const velocita = x / Math.max(1, e.timeStamp - p.t);
    if (e.type === 'pointerup' && (Math.abs(x) > 95 || (Math.abs(x) > 35 && Math.abs(velocita) > 0.5))) void this.decidi(x > 0);
    else this.pulisci(this.carta());
  }
  /** Dopo un trascinamento il browser manda anche un clic: non deve aprire la ricetta. */
  protected ferma(e: Event): void {
    if (this.trascinata) {
      e.preventDefault();
      e.stopPropagation();
    }
    this.trascinata = false;
  }
  private pulisci(c: HTMLElement | null): void {
    for (const s of ['transition', 'transform', '--si', '--nega']) c?.style.removeProperty(s);
  }

  protected async decidi(si: boolean): Promise<void> {
    const [r, c] = [this.inCima(), this.carta()];
    if (!r || !c || this.inVolo) return;
    this.inVolo = true;
    navigator.vibrate?.(si ? 18 : 8);
    c.style.setProperty(si ? '--si' : '--nega', '1');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const verso = si ? 1 : -1;
      const volo = c.animate(
        [
          { transform: c.style.transform || 'none' },
          { transform: `translate(${verso * (window.innerWidth / 2 + c.offsetWidth)}px, 30px) rotate(${verso * 26}deg)` },
        ],
        { duration: 340, easing: 'cubic-bezier(0.4, 0, 0.9, 0.6)', fill: 'forwards' },
      );
      await volo.finished.catch(() => undefined);
      if (si) this.scegli(r);
      else this.scarta(r);
      // La carta resta fuori finché Angular non ha aggiornato il mazzo.
      setTimeout(() => {
        volo.cancel();
        this.pulisci(c);
        this.inVolo = false;
      }, 40);
      return;
    }
    this.pulisci(c);
    this.inVolo = false;
    if (si) this.scegli(r);
    else this.scarta(r);
  }

  /** Finite le tre carte ne arrivano altre tre. */
  private scarta(r: Ricetta): void {
    this.mazzo.update((m) => m.filter((id) => id !== r.id));
    if (!this.mazzo().length) this.altre();
  }

  private scegli(r: Ricetta): void {
    this.mazzo.update((m) => m.filter((id) => id !== r.id));
    const secondo = this.piatto();
    if (secondo) this.salva({ ricetta: secondo.id, contorno: r.id, saltato: false });
    else if (this.momento() === 'cena' && r.portata === 'secondo' && !r.completo)
      void this.router.navigate([], { queryParams: { secondo: r.id }, queryParamsHandling: 'merge' });
    else this.salva({ ricetta: r.id, contorno: undefined, saltato: false });
  }

  protected senzaContorno(): void {
    this.salva({ ricetta: this.secondo(), contorno: undefined, saltato: false });
  }
  protected fuoriCasa(): void {
    this.salva({ saltato: true, ricetta: undefined, contorno: undefined });
  }

  private salva(p: Partial<Pasto>): void {
    this.archivio.impostaPasto(this.data(), this.momento(), p);
    this.scelta.dimentica();
    const prossimo = this.serie() ? this.scelta.mancanti(this.data())[0] : undefined;
    if (prossimo)
      void this.router.navigate(['/scegli', prossimo.data, prossimo.momento], { queryParams: { serie: 1 }, replaceUrl: true });
    else void this.router.navigateByUrl('/');
  }
}
