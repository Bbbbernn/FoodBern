import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ArchivioService } from '../../core/archivio.service';
import { CUCINE, CUCINE_ESOTICHE } from '../../core/catalogo';
import { CucinaId } from '../../core/modelli';
import { MattonellaDirective } from '../mattonella';
import { ContatoreComponent } from './contatore';

const TEMPI: { v: number | null; t: string }[] = [
  { v: 20, t: '20 min' },
  { v: 30, t: '30 min' },
  { v: 45, t: '45 min' },
  { v: null, t: 'Nessun limite' },
];

/** Cucine del mondo, quante volte a settimana e tempo massimo nei feriali. */
@Component({
  selector: 'app-campo-cucine',
  imports: [ContatoreComponent, MattonellaDirective],
  template: `
    <div class="muro">
      @for (c of cucine; track c) {
        <button type="button" [appMattonella]="c" [attr.aria-pressed]="ha(c)" (click)="archivio.alterna('cucine', c)">
          <span>{{ nomi[c] }}</span>
        </button>
      }
    </div>
    <div class="riga">
      <p class="spazio">Piatti dal mondo a settimana</p>
      <app-contatore
        etichetta="piatti dal mondo a settimana"
        [min]="0"
        [max]="14"
        [valore]="pref().esotici"
        (valoreChange)="esotici($event)"
      />
    </div>
    <div class="riga">
      <p class="spazio">Al massimo</p>
      <app-contatore
        etichetta="massimo di piatti dal mondo"
        [min]="pref().esotici"
        [max]="14"
        [valore]="pref().esoticiMax"
        (valoreChange)="archivio.aggiornaPref({ esoticiMax: $event })"
      />
    </div>
    <h3>Tempo massimo dal lunedì al venerdì</h3>
    <div class="scelte">
      @for (o of tempi; track o.v) {
        <button
          type="button"
          class="scelta"
          [attr.aria-pressed]="pref().minutiFeriali === o.v"
          (click)="archivio.aggiornaPref({ minutiFeriali: o.v })"
        >
          {{ o.t }}
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 14px;
    }
    h3 {
      margin-top: 10px;
    }
    .muro {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
      margin: 0 -20px 6px;
    }
    .muro button {
      min-height: 104px;
      padding: 0;
      border: 0;
      display: grid;
      place-items: center;
      transition: filter 0.25s;
    }
    .muro span {
      padding: 9px 16px;
      border-radius: var(--tondo);
      background: #fff;
      box-shadow: 0 0 0 1px var(--riga);
      font: condensed 720 1.15rem/1 var(--carattere);
      transition:
        scale 0.5s var(--molla),
        background-color 0.2s;
    }
    .muro button:active span {
      scale: 0.9;
    }
    .muro [aria-pressed='true'] span {
      background: var(--inchiostro);
      box-shadow: none;
      color: #fff;
    }
    .muro [aria-pressed='false'] {
      filter: grayscale(1) opacity(0.65);
    }
    .muro [aria-pressed='false'] span {
      text-decoration: line-through;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoCucineComponent {
  protected readonly archivio = inject(ArchivioService);
  protected readonly pref = this.archivio.pref;
  protected readonly cucine = CUCINE_ESOTICHE;
  protected readonly nomi = CUCINE;
  protected readonly tempi = TEMPI;
  protected ha(c: CucinaId): boolean {
    return this.pref().cucine.includes(c);
  }
  protected esotici(n: number): void {
    this.archivio.aggiornaPref({ esotici: n, esoticiMax: Math.max(n, this.pref().esoticiMax) });
  }
}
