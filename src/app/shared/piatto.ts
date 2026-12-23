import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Ricetta } from '../core/modelli';
import { disegna } from './disegno';

/** Illustrazione di una ricetta. Con [vivo]="true" gli ingredienti cadono nel piatto e sale il vapore. */
@Component({
  selector: 'app-piatto',
  template: `<svg viewBox="0 0 200 200" aria-hidden="true" [innerHTML]="svg()"></svg>`,
  host: { '[class.vivo]': 'vivo()' },
  styleUrl: './piatto.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiattoComponent {
  readonly ricetta = input.required<Ricetta>();
  readonly vivo = input(false);
  private readonly sicuro = inject(DomSanitizer);
  // SVG generato da noi a partire dai dati dell'app: nessun contenuto esterno.
  protected readonly svg = computed(() => this.sicuro.bypassSecurityTrustHtml(disegna(this.ricetta().id, this.ricetta().arte)));
}
