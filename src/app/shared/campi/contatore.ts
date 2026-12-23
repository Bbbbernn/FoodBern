import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { IconaComponent } from '../icona';

@Component({
  selector: 'app-contatore',
  imports: [IconaComponent],
  template: `
    <button
      type="button"
      (click)="valore.set(valore() - 1)"
      [disabled]="valore() <= min()"
      [attr.aria-label]="'Diminuisci ' + etichetta()"
    >
      <app-icona nome="meno" />
    </button>
    <output [attr.aria-label]="etichetta()">{{ valore() }}</output>
    <button
      type="button"
      (click)="valore.set(valore() + 1)"
      [disabled]="valore() >= max()"
      [attr.aria-label]="'Aumenta ' + etichetta()"
    >
      <app-icona nome="piu" />
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      padding: 4px;
      border-radius: var(--tondo);
      background: var(--marmo);
    }
    button {
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border: 0;
      border-radius: 50%;
      background: var(--verde);
      color: #fff;
      transition: scale 0.5s var(--molla);
    }
    button:active {
      scale: 0.85;
    }
    button:disabled {
      background: var(--riga);
      color: var(--tenue);
    }
    output {
      min-width: 2em;
      text-align: center;
      font: condensed 760 1.7rem/1 var(--carattere);
      font-variant-numeric: tabular-nums;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContatoreComponent {
  readonly valore = model.required<number>();
  readonly min = input(1);
  readonly max = input(12);
  readonly etichetta = input('');
}
