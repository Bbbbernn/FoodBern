import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ArchivioService } from '../../core/archivio.service';
import { ALLERGENI, GUSTI, RICETTE, TUTTI_INGREDIENTI, ingrediente } from '../../core/catalogo';
import { adatta } from '../../core/proposte';

/** Cosa non si mangia: gruppi interi oppure singoli ingredienti. */
@Component({
  selector: 'app-campo-esclusioni',
  template: `
    <h3>Allergie e intolleranze</h3>
    <div class="scelte">
      @for (g of allergeni; track g.id) {
        <button
          type="button"
          class="scelta no"
          [attr.aria-pressed]="ha('gruppo:' + g.id)"
          (click)="archivio.alterna('esclusi', 'gruppo:' + g.id)"
        >
          {{ g.nome }}
        </button>
      }
    </div>
    <h3>Non ci piace</h3>
    <div class="scelte">
      @for (g of gusti; track g.id) {
        <button
          type="button"
          class="scelta no"
          [attr.aria-pressed]="ha('gruppo:' + g.id)"
          (click)="archivio.alterna('esclusi', 'gruppo:' + g.id)"
        >
          {{ g.nome }}
        </button>
      }
    </div>
    <h3><label for="cerca-ingrediente">Un ingrediente preciso</label></h3>
    <input
      id="cerca-ingrediente"
      class="campo"
      type="search"
      autocomplete="off"
      placeholder="Per esempio: capperi"
      [value]="testo()"
      (input)="testo.set($any($event.target).value)"
    />
    @if (trovati().length || singoli().length) {
      <div class="scelte">
        @for (i of trovati(); track i.id) {
          <button type="button" class="scelta" (click)="escludi(i.id)">{{ i.nome }}</button>
        }
        @for (id of singoli(); track id) {
          <button type="button" class="scelta no" aria-pressed="true" (click)="archivio.alterna('esclusi', id)">
            {{ nome(id) }}
          </button>
        }
      </div>
    }
    @if (testo().length > 1 && !trovati().length) {
      <p class="tenue piccolo">Nessuna ricetta usa questo ingrediente.</p>
    }
    <p class="nota" [class.attenzione]="restano() < 40">
      <strong>{{ restano() }} ricette su {{ totale }}</strong> vanno bene per voi.
      @if (allergie()) {
        In caso di allergia controlla sempre l'etichetta: tracce e ingredienti cambiano da marca a marca.
      }
    </p>
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
    }
    h3:not(:first-child) {
      margin-top: 12px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoEsclusioniComponent {
  protected readonly archivio = inject(ArchivioService);
  protected readonly allergeni = ALLERGENI;
  protected readonly gusti = GUSTI;
  protected readonly totale = RICETTE.length;
  protected readonly testo = signal('');
  protected readonly singoli = computed(() => this.archivio.pref().esclusi.filter((e) => !e.startsWith('gruppo:')));
  protected readonly allergie = computed(() => ALLERGENI.some((a) => this.ha('gruppo:' + a.id)));
  protected readonly restano = computed(() => RICETTE.filter((r) => adatta(r, this.archivio.pref())).length);
  protected readonly trovati = computed(() => {
    const t = this.testo().trim().toLowerCase();
    if (t.length < 2) return [];
    return TUTTI_INGREDIENTI.filter((i) => i.nome.toLowerCase().includes(t) && !this.ha(i.id)).slice(0, 8);
  });

  protected ha(id: string): boolean {
    return this.archivio.pref().esclusi.includes(id);
  }
  protected nome(id: string): string {
    return ingrediente(id)?.nome ?? id;
  }
  protected escludi(id: string): void {
    this.archivio.alterna('esclusi', id);
    this.testo.set('');
  }
}
