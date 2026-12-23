import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const TRATTI = {
  menu: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3',
  ricette: 'M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2c2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14',
  spesa: 'M5 8h14l-1.4 12H6.4zM9 8V6a3 3 0 0 1 6 0v2M9.5 13l2 2l3.5-4',
  preferenze: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
  indietro: 'M15 5l-7 7l7 7',
  avanti: 'M9 5l7 7l-7 7',
  piu: 'M12 5v14M5 12h14',
  meno: 'M5 12h14',
  spunta: 'M5 12.500l5 5L19 7',
  casa: 'M4 11l8-7l8 7M6 9.500V20h12V9.500M10 20v-6h4v6',
  carrello: 'M3 4h3l2.5 11h9.500l2-8H7M10 19.500v.01M17 19.500v.01',
  cerca: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l4.5 4.5',
  cambia: 'M4 9h13l-3.5-4M20 15H7l3.5 4',
  chiudi: 'M6 6l12 12M18 6L6 18',
  orologio: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 8v4l3 2',
  persone:
    'M9 5a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM3 19c0-4 2.5-6 6-6s6 2 6 6M15.5 5.500a3 3 0 0 1 0 5.500M17 13.500c2.5.5 4 2.5 4 5.5',
  cestino: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  salta: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM6.5 6.500l11 11',
} as const;
export type NomeIcona = keyof typeof TRATTI;

@Component({
  selector: 'app-icona',
  template: `<svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="d()" /></svg>`,
  styles: `
    :host {
      display: inline-flex;
      width: 1.5em;
      height: 1.5em;
      flex: none;
    }
    svg {
      width: 100%;
      height: 100%;
      fill: none;
      stroke: currentColor;
      stroke-width: 2.2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconaComponent {
  readonly nome = input.required<NomeIcona>();
  protected readonly d = computed(() => TRATTI[this.nome()]);
}
