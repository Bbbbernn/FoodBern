import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchivioService } from '../../core/archivio.service';
import { daComprare, giornoCorto, oggi } from '../../core/formato';
import { VoceSpesa, calcolaSpesa, giorniDaCoprire, perReparto } from '../../core/lista-spesa';
import { IconaComponent } from '../../shared/icona';

@Component({
  selector: 'app-spesa',
  imports: [RouterLink, IconaComponent],
  templateUrl: './spesa.html',
  styleUrl: './spesa.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpesaComponent {
  private readonly archivio = inject(ArchivioService);
  protected readonly giornoCorto = giornoCorto;
  protected readonly fatta = signal(false);

  protected readonly giorni = computed(() => giorniDaCoprire(this.archivio.menu(), oggi()));
  protected readonly scelti = computed(() => this.giorni().filter((g) => !this.archivio.spesa().giorniEsclusi.includes(g)));
  private readonly voci = computed(() => calcolaSpesa(this.archivio.menu(), this.scelti(), this.archivio.pref()));
  protected readonly daPrendere = computed(() => this.voci().filter((v) => !this.inCasa(v.id)));
  protected readonly gia = computed(() => this.voci().filter((v) => this.inCasa(v.id)));
  protected readonly reparti = computed(() => perReparto(this.daPrendere()));
  protected readonly presi = computed(() => this.daPrendere().filter((v) => this.preso(v)).length);

  protected inCasa(id: string): boolean {
    return this.archivio.pref().dispensa.includes(id);
  }
  /** Se dopo la spunta la quantità aumenta, il prodotto torna da prendere. */
  protected preso(v: VoceSpesa): boolean {
    const q = this.archivio.spesa().carrello[v.id];
    return q !== undefined && q >= (v.q ?? 0) - 0.01;
  }
  protected quanto(v: VoceSpesa): string {
    return daComprare(v.q, v.ingrediente);
  }
  protected spunta(v: VoceSpesa): void {
    const preso = this.preso(v);
    this.archivio.spesa.update((s) => {
      const carrello = { ...s.carrello };
      if (preso) delete carrello[v.id];
      else carrello[v.id] = v.q ?? 0;
      return { ...s, carrello };
    });
  }
  protected giorno(g: string): void {
    this.archivio.spesa.update((s) => ({
      ...s,
      giorniEsclusi: s.giorniEsclusi.includes(g) ? s.giorniEsclusi.filter((x) => x !== g) : [...s.giorniEsclusi, g],
    }));
  }
  protected dispensa(id: string): void {
    this.archivio.alterna('dispensa', id);
  }
  protected concludi(): void {
    this.archivio.spesaFatta(this.scelti());
    this.fatta.set(true);
    window.scrollTo(0, 0);
  }
}
