import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MetodoId } from '../core/modelli';

/** Apparecchio di cucina illustrato; con [acceso]="true" si mette in funzione. */
@Component({
  selector: 'app-metodo',
  templateUrl: './metodo.html',
  styleUrl: './metodo.css',
  host: { '[class.acceso]': 'acceso()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetodoComponent {
  readonly metodo = input.required<MetodoId>();
  readonly acceso = input(false);
}
