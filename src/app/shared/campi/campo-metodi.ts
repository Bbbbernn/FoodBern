import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ArchivioService } from '../../core/archivio.service';
import { METODI } from '../../core/catalogo';
import { MetodoId } from '../../core/modelli';
import { IconaComponent } from '../icona';
import { MetodoComponent } from '../metodo';

@Component({
  selector: 'app-campo-metodi',
  imports: [MetodoComponent, IconaComponent],
  template: `
    @for (m of metodi; track m.id) {
      <button type="button" [attr.aria-pressed]="ha(m.id)" (click)="archivio.alterna('metodi', m.id)">
        @if (ha(m.id)) {
          <span class="segno"><app-icona nome="spunta" /></span>
        }
        <app-metodo [metodo]="m.id" [acceso]="ha(m.id)" />
        <span>{{ m.nome }}</span>
      </button>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
      gap: 8px;
    }
    button {
      position: relative;
      display: grid;
      justify-items: center;
      align-content: start;
      gap: 12px;
      padding: 18px 8px 16px;
      border: 0;
      background: var(--marmo);
      font: condensed 720 1.2rem/1.05 var(--carattere);
      transition:
        background-color 0.25s,
        color 0.25s;
    }
    button[aria-pressed='true'] {
      background: var(--verde);
      color: #fff;
    }
    app-metodo {
      width: 104px;
      padding: 18px;
      border-radius: 50%;
      background: #fff;
      transition: scale 0.6s var(--molla);
    }
    button:active app-metodo {
      scale: 0.88;
    }
    button[aria-pressed='false'] app-metodo {
      filter: grayscale(1) opacity(0.6);
    }
    .segno {
      position: absolute;
      z-index: 1;
      top: 14px;
      right: calc(50% - 58px);
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--inchiostro);
      color: #fff;
      animation: timbro 0.5s var(--molla);
    }
    .segno app-icona {
      width: 20px;
      height: 20px;
    }
    @keyframes timbro {
      from {
        transform: scale(0);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoMetodiComponent {
  protected readonly archivio = inject(ArchivioService);
  protected readonly metodi = METODI;
  protected ha(id: MetodoId): boolean {
    return this.archivio.pref().metodi.includes(id);
  }
}
