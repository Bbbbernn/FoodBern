import { Directive, computed, input } from '@angular/core';
import { CucinaId } from '../core/modelli';

/** Una mattonella per cucina: colore di fondo, colore del disegno, motivo ripetuto (48x48). */
const MOTIVI: Record<CucinaId, { fondo: string; segno: string; d: string; pieno?: boolean }> = {
  // Maiolica: quarti di fiore agli angoli
  italiana: {
    fondo: '#0f7043',
    segno: '#2c8b5c',
    d: 'M0 0C16 2 22 8 24 24C8 22 2 16 0 0ZM48 0C46 16 40 22 24 24C26 8 32 2 48 0ZM0 48C2 32 8 26 24 24C22 40 16 46 0 48ZM48 48C32 46 26 40 24 24C40 26 46 32 48 48Z',
    pieno: true,
  },
  // Seigaiha: onde
  giapponese: {
    fondo: '#fdeae6',
    segno: '#ee9a8f',
    d: 'M0 24A24 24 0 0 1 48 24M8 24A16 16 0 0 1 40 24M16 24A8 8 0 0 1 32 24M-24 48A24 24 0 0 1 24 48M-16 48A16 16 0 0 1 16 48M-8 48A8 8 0 0 1 8 48M24 48A24 24 0 0 1 72 48M32 48A16 16 0 0 1 64 48M40 48A8 8 0 0 1 56 48',
  },
  // Grata a spirale quadrata
  cinese: { fondo: '#d3271b', segno: '#e65a4e', d: 'M4 44V4H44V44H14V14H34V34H24V24' },
  // Foglie di banano
  sudest: {
    fondo: '#cfe8d6',
    segno: '#83c199',
    d: 'M4 44C4 20 20 4 44 4C44 28 28 44 4 44ZM4 44L36 12M14 34V22M14 34H26M23 25V14M23 25H34',
  },
  // Strisce saekdong
  coreana: { fondo: '#f8d2ca', segno: '#ea8d80', d: 'M6 0V48M18 0V48M24 0V48M36 0V48M42 0V48' },
  // Papel picado
  messicana: {
    fondo: '#a81a11',
    segno: '#cc4439',
    d: 'M24 2L46 24L24 46L2 24ZM24 14L34 24L24 34L14 24ZM0 0L8 8M48 0L40 8M0 48L8 40M48 48L40 40',
  },
  // Tovaglia a quadri da diner
  americana: { fondo: '#ffffff', segno: '#f2a89e', d: 'M0 0H24V24H0ZM24 24H48V48H24Z', pieno: true },
  // Boteh stilizzato
  indiana: {
    fondo: '#084a2a',
    segno: '#266b48',
    d: 'M24 6C38 12 38 34 24 42C10 34 10 12 24 6ZM24 16C30 20 30 30 24 34C18 30 18 20 24 16ZM0 24H8M40 24H48',
  },
  // Greca
  greca: { fondo: '#eef5f0', segno: '#93c8a7', d: 'M0 42H40V8H12V30H26V20M48 42H40' },
  // Stella a otto punte
  mediorientale: {
    fondo: '#fff6f4',
    segno: '#ea9186',
    d: 'M24 4L30 10H38V18L44 24L38 30V38H30L24 44L18 38H10V30L4 24L10 18V10H18ZM24 16L32 24L24 32L16 24Z',
  },
};

/** Per il menù: la stessa mattonella, tinta con il colore del pasto. */
const TONI = {
  verde: { fondo: '#0f7043', segno: '#2c8b5c' },
  rosso: { fondo: '#d3271b', segno: '#e65a4e' },
};
export type Tono = keyof typeof TONI;

const pronti = new Map<string, string>();
const sfondo = (c: CucinaId, segno: string): string => {
  const chiave = c + segno;
  let url = pronti.get(chiave);
  if (!url) {
    const { d, pieno } = MOTIVI[c];
    const stile = pieno ? `fill="${segno}"` : `fill="none" stroke="${segno}" stroke-width="2.6" stroke-linejoin="round"`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><path d="${d}" ${stile}/></svg>`;
    url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    pronti.set(chiave, url);
  }
  return url;
};

/** Mette dietro al piatto la mattonella della cucina di provenienza. Il lato si cambia con --lato. */
@Directive({
  selector: '[appMattonella]',
  host: {
    '[style.background-color]': 'colori().fondo',
    '[style.background-image]': 'immagine()',
    '[style.background-size]': '"var(--lato, 36px) var(--lato, 36px)"',
  },
})
export class MattonellaDirective {
  readonly appMattonella = input.required<CucinaId>();
  readonly tono = input<Tono>();
  protected readonly colori = computed(() => TONI[this.tono()!] ?? MOTIVI[this.appMattonella()]);
  protected readonly immagine = computed(() => sfondo(this.appMattonella(), this.colori().segno));
}
