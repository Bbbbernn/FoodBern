import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ArchivioService } from '../../core/archivio.service';
import { REPARTI, TUTTI_INGREDIENTI } from '../../core/catalogo';
import { escluso } from '../../core/proposte';

const CONSERVABILI = ['condimenti', 'pasta', 'scatolame', 'etnico', 'surgelati'];

/** Prodotti che ci sono sempre in casa: la lista della spesa li salta. */
@Component({
  selector: 'app-campo-dispensa',
  template: `
    @for (r of reparti; track r.id) {
      <details [open]="r.id === 'condimenti' || r.id === 'pasta'">
        <summary>
          {{ r.nome }} <span class="tenue">{{ quanti(r.id) }} in casa</span>
        </summary>
        <div class="scelte">
          @for (i of voci(r.id); track i.id) {
            <button type="button" class="scelta" [attr.aria-pressed]="ha(i.id)" (click)="archivio.alterna('dispensa', i.id)">
              {{ i.nome }}
            </button>
          }
        </div>
      </details>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 0;
    }
    details {
      border-bottom: 1px solid var(--riga);
    }
    summary {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      align-items: center;
      min-height: 58px;
      font: condensed 720 1.3rem/1 var(--carattere);
      cursor: pointer;
    }
    summary span {
      font: 400 0.95rem var(--carattere);
    }
    .scelte {
      padding-bottom: 20px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoDispensaComponent {
  protected readonly archivio = inject(ArchivioService);
  protected readonly reparti = REPARTI.filter((r) => CONSERVABILI.includes(r.id));
  protected voci(reparto: string) {
    return TUTTI_INGREDIENTI.filter((i) => i.reparto === reparto && !escluso(i.id, this.archivio.pref()));
  }
  protected ha(id: string): boolean {
    return this.archivio.pref().dispensa.includes(id);
  }
  protected quanti(reparto: string): number {
    return this.voci(reparto).filter((i) => this.ha(i.id)).length;
  }
}
