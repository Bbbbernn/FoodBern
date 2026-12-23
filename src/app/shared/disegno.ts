import { Arte, Colore } from '../core/modelli';

/**
 * Disegna un piatto visto dall'alto partendo dalla sua descrizione (Arte).
 * Stesso piatto = stesso disegno: la casualità dipende solo dall'id della ricetta.
 * Per cambiare stile basta toccare TINTE, STOVIGLIE, SOPRA e CIBI.
 */
const TINTE: Record<Colore, string> = {
  rosso: '#d9432f',
  crema: '#f3dfae',
  verde: '#6a9f45',
  giallo: '#f5c23e',
  marrone: '#8d5535',
  bianco: '#faf6ea',
  arancio: '#ec8a35',
  nero: '#2f2d37',
  rosa: '#f09a80',
  oro: '#dc9f45',
  viola: '#6d4076',
};

type Caso = () => number;
const caso = (seme: string): Caso => {
  let h = 2166136261;
  for (const c of seme) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const mescola = (a: string, b: string, k: number): string => {
  const v = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [v(a), v(b)];
  return (
    '#' +
    x
      .map((n, i) =>
        Math.round(n + (y[i] - n) * k)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
const scuro = (c: string, k = 0.22) => mescola(c, '#3a1c10', k);
const chiaro = (c: string, k = 0.35) => mescola(c, '#ffffff', k);
const n1 = (n: number) => n.toFixed(1);
const a = (r: Caso, min: number, max: number) => min + r() * (max - min);

const cerchio = (x: number, y: number, r: number, f: string, extra = '') =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" ${extra}/>`;
const ovale = (rx: number, ry: number, f: string, extra = '') => `<ellipse rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`;
const rett = (w: number, h: number, r: number, f: string, extra = '') =>
  `<rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${f}" ${extra}/>`;
const linea = (d: string, c: string, w: number, extra = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const forma = (d: string, f: string, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;

/* ---------- Guarnizioni, centrate sull'origine (circa 16 px) ---------- */
const foglia = (c: string) => forma('M0-9C7-6 7 4 0 9C-7 4-7-6 0-9Z', c) + linea('M0-6V7', scuro(c, 0.3), 1);
const ciuffo = (c: string) =>
  cerchio(-3, 1, 3, c) + cerchio(3, 1, 3, c) + cerchio(0, -3, 3.2, chiaro(c, 0.15)) + linea('M0 2V6', c, 1.4);
const ago = (c: string) => linea('M0-10V10', scuro(c), 1.4) + linea('M0-6l-4-3M0-2l4-3M0 2l-4-3M0 6l4-3M0-6l4-3M0 2l4-3', c, 1.8);
const fetta = (b: string, p: string) =>
  cerchio(0, 0, 9, b) + cerchio(0, 0, 7.4, p) + linea('M0-6V6M-5.2-3L5.2 3M-5.2 3L5.2-3', chiaro(p, 0.6), 1);
const legume = (c: string) =>
  forma('M-6-1C-6-6 6-6 6-1C6 4 3 5 1 2C-1 0-2 5-5 3C-6 2-6 1-6-1Z', c) + linea('M-3-3C-1-4 1-4 3-3', chiaro(c, 0.45), 1.1);
const cubo = (c: string) =>
  rett(10, 10, 2, scuro(c, 0.2), 'transform="translate(1 1.2)"') +
  rett(10, 10, 2, c) +
  rett(6, 2, 1, chiaro(c, 0.4), 'transform="translate(-1 -3)"');
const guscio = (c: string, polpa: string) =>
  forma('M0 8C-10 4-10-7 0-9C10-7 10 4 0 8Z', c) + ovale(5, 4, polpa) + linea('M-6-3C-3-7 3-7 6-3', chiaro(c, 0.3), 1);
const pezzoCarne = (c: string) =>
  forma('M-8-2C-7-7 3-8 7-4C10 0 7 6 1 6C-5 7-9 3-8-2Z', scuro(c, 0.15)) +
  forma('M-7-3C-6-7 3-7 6-4C8-1 5 3 0 3C-5 4-8 1-7-3Z', c) +
  linea('M-3-3L2-4', chiaro(c, 0.4), 1.3);

const SOPRA: Record<string, { q: number; f: (r: Caso) => string }> = {
  basilico: { q: 5, f: () => foglia('#3f8a45') },
  menta: { q: 5, f: () => foglia('#4fa36b') },
  salvia: { q: 5, f: () => foglia('#8aa584') },
  spinaci: { q: 7, f: () => foglia('#397a3a') },
  rucola: {
    q: 8,
    f: () => forma('M0-10C3-7 1-5 5-4C2-2 5 1 2 3C2 6 1 8 0 10C-1 8-2 6-2 3C-5 1-2-2-5-4C-1-5-3-7 0-10Z', '#4c8f3c'),
  },
  lattuga: {
    q: 6,
    f: () =>
      forma('M-9 0C-9-6-4-6-3-8C0-10 3-9 4-7C8-7 10-2 8 2C8 7 2 7 0 8C-5 8-9 5-9 0Z', '#8fbf4d') +
      linea('M-6 1C-2 1 2 0 6-2', '#cfe39a', 1.5),
  },
  cavolo: { q: 9, f: () => linea('M-9 2C-4-5 3 5 9-2', '#c9dc9a', 3) },
  radicchio: { q: 6, f: () => forma('M-9 1C-7-7 6-8 9 0C5 6-6 7-9 1Z', '#7b2f4f') + linea('M-6 1L6 0', '#f3dbe1', 1.8) },
  prezzemolo: { q: 8, f: () => ciuffo('#4c9a43') },
  coriandolo: { q: 8, f: () => ciuffo('#5aa84a') },
  rosmarino: { q: 4, f: () => ago('#5b8a5a') },
  origano: { q: 16, f: () => rett(3.5, 1.6, 0.8, '#5c7a3d') },
  pomodorini: {
    q: 6,
    f: () =>
      cerchio(0, 0, 8, '#c93222') +
      cerchio(0, 0, 6.6, '#ef6149') +
      '<g fill="#ffd9a0"><ellipse cx="-2.6" cy="-2" rx="1.1" ry="1.8"/><ellipse cx="2.6" cy="-2" rx="1.1" ry="1.8"/><ellipse cx="0" cy="3" rx="1.8" ry="1.1"/></g>',
  },
  pomodori: { q: 5, f: () => forma('M-10 3C-8-8 8-8 10 3Z', '#d8412f') + forma('M-7 2C-5-4 5-4 7 2Z', '#f0745c') },
  olive: { q: 7, f: () => ovale(6, 5, '#3b2f45') + cerchio(1, 0, 2.1, '#a86a52') + linea('M-4-2C-3-4-1-4 0-4', '#8d7ca0', 1.2) },
  capperi: { q: 9, f: () => cerchio(0, 0, 3, '#6f8743') + cerchio(-0.8, -0.8, 1, '#a9bd74') },
  aglio: { q: 4, f: () => forma('M-5 3C-5-3 0-7 5-5C6 1 2 6-5 3Z', '#f7efd8', 'stroke="#d8c79c"') },
  cipolla: { q: 6, f: () => linea('M-8 3A8 8 0 0 1 8 3', '#b56a93', 2.4) + linea('M-5 4A5 5 0 0 1 5 4', '#e7bfd4', 2) },
  cipollotto: {
    q: 10,
    f: () => '<circle r="4" fill="none" stroke="#5fa04a" stroke-width="2.2"/><circle r="1.4" fill="#dcebb8"/>',
  },
  carote: { q: 7, f: () => cerchio(0, 0, 6, '#e5752a') + cerchio(0, 0, 3.4, '#f49b4e') },
  zucchine: {
    q: 7,
    f: () =>
      cerchio(0, 0, 7.5, '#4b8a3e') +
      cerchio(0, 0, 6, '#dcebae') +
      '<g fill="#b9cf80"><circle cx="-2" cy="-1.6" r=".9"/><circle cx="2" cy="-1.6" r=".9"/><circle cy="2.2" r=".9"/></g>',
  },
  cetrioli: { q: 6, f: () => cerchio(0, 0, 8, '#3d7d42') + cerchio(0, 0, 6.6, '#d6ecb4') + cerchio(0, 0, 3, '#bcdc92') },
  melanzane: {
    q: 6,
    f: () =>
      cerchio(0, 0, 8, '#4f2a5b') +
      cerchio(0, 0, 6.4, '#e6d3a4') +
      '<g fill="#b99a63"><circle cx="-2" cy="1" r=".8"/><circle cx="2" cy="-1" r=".8"/><circle cx="1" cy="3" r=".8"/></g>',
  },
  peperoni: { q: 7, f: (r) => linea('M-8 3C-4-6 4-6 8 3', r() < 0.5 ? '#d83a2b' : '#f3b62f', 4) },
  broccoli: {
    q: 5,
    f: () =>
      rett(4, 8, 2, '#a9c777', 'transform="translate(0 5)"') +
      cerchio(-4, 0, 4.5, '#3f7f3a') +
      cerchio(4, 0, 4.5, '#3f7f3a') +
      cerchio(0, -4, 5, '#549a49'),
  },
  funghi: {
    q: 6,
    f: () =>
      forma('M-8 0C-8-9 8-9 8 0C4 2 3 1 3 7H-3C-3 1-4 2-8 0Z', '#d7bb95') +
      forma('M-5 0C-5-5 5-5 5 0C2 1 1 1 1 5H-1C-1 1-2 1-5 0Z', '#f4e6cf'),
  },
  zucca: { q: 6, f: () => cubo('#ee8b2f') },
  patate: { q: 6, f: () => cubo('#efc75e') },
  sedano: { q: 5, f: () => linea('M-6 3A7 7 0 0 1 6 3', '#a9c96a', 4) },
  fagiolini: { q: 7, f: () => linea('M-9 2C-3-2 3-2 9 1', '#4f9440', 3.4) },
  mais: { q: 12, f: () => forma('M-3-3C-1-5 3-4 3-1C3 3-1 4-3 2Z', '#f7cb3c') },
  piselli: { q: 12, f: () => cerchio(0, 0, 3.6, '#6fb04b') + cerchio(-1, -1, 1.1, '#b8dc93') },
  ceci: { q: 10, f: () => cerchio(0, 0, 4.6, '#dfae5f') + linea('M-1-3C1-3 2-1 2 1', '#b98640', 1) },
  fagioli: { q: 9, f: () => legume('#8c3b33') },
  lenticchie: { q: 20, f: () => ovale(3, 2.4, '#6d4a2c') + cerchio(-0.7, -0.7, 0.8, '#ab7f52') },
  farro: { q: 16, f: () => ovale(3.6, 2, '#cfa25e') },
  ditalini: { q: 11, f: () => rett(8, 6, 2.6, '#f0ce7c') + ovale(1.5, 2.2, '#c79a45', 'transform="translate(3 0)"') },
  ragu: { q: 14, f: (r) => cerchio(0, 0, a(r, 3, 5), r() < 0.5 ? '#8a3a26' : '#a94a30') },
  uvetta: { q: 7, f: () => ovale(3.6, 2.6, '#5b2d2d') },
  pinoli: { q: 9, f: () => forma('M0-5C3-1 3 4 0 4C-3 4-3-1 0-5Z', '#f3dfae', 'stroke="#d6b877" stroke-width=".7"') },
  noci: {
    q: 5,
    f: () =>
      cerchio(-3, 0, 4.6, '#b98350') +
      cerchio(3, 0, 4.6, '#b98350') +
      linea('M-4-2C-2 0-4 2-3 3M4-2C2 0 4 2 3 3', '#7f5230', 1.2),
  },
  mandorle: { q: 8, f: () => forma('M0-7C5-2 4 6 0 6C-4 6-5-2 0-7Z', '#e2b880') + linea('M0-4V4', '#c08f52', 0.9) },
  arachidi: { q: 9, f: () => cerchio(-2, 0, 3, '#d9a865') + cerchio(2, 0, 3, '#e3b97a') },
  crostini: { q: 6, f: () => cubo('#d99b49') },
  semi: { q: 9, f: () => ovale(3.6, 1.9, '#8aa04e') },
  sesamo: { q: 22, f: () => ovale(2, 1.2, '#fbf1d6', 'stroke="#cfae74" stroke-width=".4"') },
  pepe: { q: 26, f: (r) => cerchio(0, 0, a(r, 0.7, 1.5), '#3b332e') },
  peperoncino: { q: 7, f: () => '<circle r="4" fill="none" stroke="#c9271d" stroke-width="2.4"/><circle r="1" fill="#f6d9a0"/>' },
  formaggio: { q: 13, f: () => linea('M-5 1C-2-2 2 2 5-1', '#fff3cf', 2.6) },
  mozzarella: { q: 6, f: () => forma('M-8 0C-8-6-1-8 4-6C9-4 9 4 4 6C-2 8-8 6-8 0Z', '#fffaf0', 'stroke="#ecdfc4"') },
  feta: { q: 7, f: () => rett(10, 9, 1.5, '#e8e2d2', 'transform="translate(1 1)"') + rett(10, 9, 1.5, '#fffdf6') },
  burro: { q: 1, f: () => rett(16, 12, 2, '#f7da72') + rett(10, 2, 1, '#fff1b5', 'transform="translate(-1 -3)"') },
  maionese: { q: 3, f: () => linea('M-16 2C-11-8-7 9-2 0S6-8 9 1S13 4 16-1', '#fff6d6', 2.8) },
  pancetta: { q: 9, f: () => rett(11, 6, 1.6, '#c0503d') + rett(11, 2, 1, '#f3c5a5') },
  prosciutto: { q: 7, f: () => rett(8, 8, 2, '#ee9c92') + rett(4, 1.6, 0.8, '#f9cfc6', 'transform="translate(-1 -2)"') },
  salsiccia: { q: 7, f: () => pezzoCarne('#b5603f') },
  manzo: { q: 7, f: () => pezzoCarne('#7f4630') },
  pollo: { q: 7, f: () => pezzoCarne('#e3ad67') },
  tonno: { q: 7, f: () => forma('M-7 1L-4-5L6-4L8 2L-2 5Z', '#e0a88c') + linea('M-4-1L5-1M-3 2L4 2', '#c07e62', 1) },
  salmone: { q: 6, f: () => rett(16, 9, 3, '#f08a63') + linea('M-5-3L-2 3M0-3L3 3M5-3L7 1', '#fbcdb4', 1.3) },
  gamberi: {
    q: 6,
    f: () =>
      linea('M6-6C-5-10-11 4-1 7', '#ee7a58', 6) +
      linea('M4-7L3-3M-3-6L-1-2M-6 0L-2 1M-4 5L-1 3', '#fbd3bf', 1.3) +
      forma('M-1 4L7 3L6 9Z', '#e0583a'),
  },
  vongole: { q: 6, f: () => guscio('#a89a86', '#f1c386') },
  cozze: { q: 9, f: () => guscio('#2c3044', '#f0943f') },
  uovo: {
    q: 2,
    f: () =>
      forma('M-14 2C-15-9-3-15 6-12C16-9 17 5 9 11C0 17-13 13-14 2Z', '#fffdf5', 'stroke="#ece3cd"') +
      cerchio(0, 0, 6.6, '#f6a821') +
      cerchio(-2, -2, 1.7, '#ffd97a'),
  },
  'uovo-fili': { q: 9, f: () => linea('M-9 1C-4-5 1 4 9-2', '#f8d04f', 4) },
  nori: { q: 3, f: () => rett(19, 7, 1, '#27392f') + linea('M-7-1H7', '#41594b', 1) },
  avocado: { q: 5, f: () => linea('M-8 4C-6-7 6-7 8 4', '#5d8a35', 5.4) + linea('M-7 4C-5-5 5-5 7 4', '#cfdf86', 3) },
  limone: { q: 3, f: () => fetta('#f2c22e', '#f9e27c') },
  lime: { q: 3, f: () => fetta('#5f9d38', '#c5e08a') },
  arance: { q: 6, f: () => fetta('#e77d1e', '#f7ad4e') },
};

/* ---------- Stoviglie: disegno e area in cui sta il cibo ---------- */
interface Area {
  rx: number;
  ry: number;
  tondo: boolean;
}
const STOVIGLIE: Record<Arte['stoviglia'], { area: Area; f: () => string }> = {
  piatto: {
    area: { rx: 58, ry: 58, tondo: true },
    f: () =>
      cerchio(100, 104, 86, '#06301b', 'opacity=".16"') +
      cerchio(100, 100, 86, '#ffffff') +
      cerchio(100, 100, 80, 'none', 'stroke="#0b6b3c" stroke-width="2.4"') +
      cerchio(100, 100, 74, 'none', 'stroke="#0b6b3c" stroke-width="3" stroke-dasharray="1 8.7" stroke-linecap="round"') +
      cerchio(100, 100, 66, '#f1f4f1'),
  },
  ciotola: {
    area: { rx: 64, ry: 64, tondo: true },
    f: () =>
      cerchio(100, 105, 84, '#06301b', 'opacity=".16"') +
      cerchio(100, 100, 84, '#0b6b3c') +
      cerchio(100, 100, 77, '#f8fbf9') +
      cerchio(100, 100, 72, '#d6e3da'),
  },
  padella: {
    area: { rx: 62, ry: 62, tondo: true },
    f: () =>
      '<g transform="rotate(42 100 100)"><rect x="166" y="90" width="52" height="20" rx="9" fill="#5a3a28"/><rect x="164" y="92" width="16" height="16" rx="3" fill="#8f9f96"/></g>' +
      cerchio(100, 105, 80, '#06301b', 'opacity=".16"') +
      cerchio(100, 100, 80, '#2f3a34') +
      cerchio(100, 100, 74, '#4c5a52') +
      cerchio(100, 100, 69, '#222b26'),
  },
  pirofila: {
    area: { rx: 68, ry: 48, tondo: false },
    f: () =>
      '<rect x="16" y="46" width="168" height="116" rx="22" fill="#06301b" opacity=".16"/>' +
      '<rect x="6" y="80" width="188" height="40" rx="12" fill="#c33a29"/><rect x="16" y="42" width="168" height="116" rx="22" fill="#d9432f"/>' +
      '<rect x="24" y="49" width="152" height="102" rx="16" fill="#f7efe2"/>',
  },
  tagliere: {
    area: { rx: 66, ry: 52, tondo: false },
    f: () =>
      '<rect x="14" y="40" width="172" height="130" rx="16" fill="#06301b" opacity=".16"/>' +
      '<rect x="14" y="34" width="172" height="130" rx="16" fill="#c98f55"/><path d="M22 60H178M22 88H178M22 116H178M22 142H178" stroke="#b77c44" stroke-width="1.6"/>' +
      '<circle cx="172" cy="48" r="5" fill="#8d5a2c"/>',
  },
};

/* ---------- Cibi: la base del piatto ---------- */
type Cibo = (c: string, s: string, ar: Area, r: Caso) => string;

const punti = (r: Caso, n: number, ar: Area, dist: number, margine = 0): [number, number][] => {
  const out: [number, number][] = [];
  for (let t = 0; t < n * 30 && out.length < n; t++) {
    const x = a(r, -1, 1) * (ar.rx - margine);
    const y = a(r, -1, 1) * (ar.ry - margine);
    if (ar.tondo && Math.hypot(x / (ar.rx - margine), y / (ar.ry - margine)) > 1) continue;
    if (out.some(([p, q]) => Math.hypot(p - x, q - y) < dist)) continue;
    out.push([100 + x, 100 + y]);
  }
  return out;
};
const metti = (p: [number, number], g: number, s: string, scala = 1) =>
  `<g transform="translate(${n1(p[0])} ${n1(p[1])}) rotate(${Math.round(g)}) scale(${scala})">${s}</g>`;
const sparsi = (r: Caso, n: number, ar: Area, dist: number, f: () => string, margine = 8, scala = 1) =>
  punti(r, n, ar, dist, margine)
    .map((p) => metti(p, r() * 360, f(), scala))
    .join('');
const macchia = (c: string, ar: Area, r: Caso, k = 1): string => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const t = (i / 10) * Math.PI * 2;
    const d = k * a(r, 0.9, 1.04);
    return [100 + Math.cos(t) * ar.rx * d, 100 + Math.sin(t) * ar.ry * d];
  });
  const m = (i: number) => [(p[i % 10][0] + p[(i + 1) % 10][0]) / 2, (p[i % 10][1] + p[(i + 1) % 10][1]) / 2];
  return forma(`M${m(9).map(n1)}` + p.map((q, i) => `Q${q.map(n1)} ${m(i).map(n1)}`).join('') + 'Z', c);
};
const fondo = (c: string, ar: Area, r: Caso, k = 1) =>
  ar.tondo
    ? macchia(c, ar, r, k)
    : `<rect x="${100 - ar.rx * k}" y="${100 - ar.ry * k}" width="${ar.rx * 2 * k}" height="${ar.ry * 2 * k}" rx="12" fill="${c}"/>`;
const fila = (n: number, passo: number, f: (i: number) => string, dy = 0, g = 0) =>
  Array.from(
    { length: n },
    (_, i) => `<g transform="translate(${n1(100 + (i - (n - 1) / 2) * passo)} ${100 + dy}) rotate(${g})">${f(i)}</g>`,
  ).join('');
const nido = (c: string, ar: Area, r: Caso): string => {
  let s = '';
  for (let i = 0; i < 34; i++) {
    const d = ar.rx * Math.sqrt(a(r, 0.02, 0.78));
    const t = r() * 360;
    const ap = a(r, 70, 170);
    const p = (g: number) => `${n1(100 + d * Math.cos((g * Math.PI) / 180))} ${n1(100 + d * Math.sin((g * Math.PI) / 180))}`;
    s += linea(`M${p(t)}A${n1(d)} ${n1(d)} 0 0 1 ${p(t + ap)}`, i % 3 ? c : chiaro(c, 0.3), 4.2);
    s += linea(`M${p(t)}A${n1(d)} ${n1(d)} 0 0 1 ${p(t + ap)}`, scuro(c, 0.28), 0.8, `transform="translate(1.4 2)"`);
  }
  return s;
};
const disco = (c: string, rad: number, r: Caso) =>
  cerchio(100, 102, rad, scuro(c, 0.35)) +
  cerchio(100, 100, rad, c) +
  Array.from({ length: 16 }, () => {
    const t = r() * 6.3,
      d = rad * 0.86 * Math.sqrt(r());
    return cerchio(100 + Math.cos(t) * d, 100 + Math.sin(t) * d, a(r, 2, 6), scuro(c, 0.18), 'opacity=".5"');
  }).join('');

const CIBI: Record<string, Cibo> = {
  spaghetti: (c, s, ar, r) => macchia(s, ar, r, 0.98) + nido(c === s ? chiaro(mescola(c, '#f0c96a', 0.45), 0.1) : c, ar, r),
  corta: (c, s, ar, r) =>
    fondo(s, ar, r) +
    sparsi(
      r,
      30,
      ar,
      13,
      () =>
        rett(22, 10, 4, scuro('#efcb72', 0.25), 'transform="translate(.8 1.4)"') +
        rett(22, 10, 4, mescola('#f2d383', c, 0.35)) +
        linea('M-8-2H8M-8 1.5H8', scuro('#efcb72', 0.12), 0.9) +
        ovale(2, 3.4, scuro('#efcb72', 0.4), 'transform="translate(9.4 0)"'),
    ),
  gnocchi: (c, s, ar, r) =>
    fondo(s, ar, r) +
    sparsi(
      r,
      26,
      ar,
      16,
      () =>
        ovale(10, 7.4, scuro('#f2dfae', 0.22), 'transform="translate(.6 1.6)"') +
        ovale(10, 7.4, mescola('#f7e8c0', c, 0.18)) +
        linea('M-5-3L-4 3M-1-4L0 4M3-4L4 3', scuro('#f2dfae', 0.2), 1),
    ),
  riso: (c, s, ar, r) =>
    fondo(scuro(c === '#faf6ea' ? '#f1ead8' : mescola(c, s, 0.4), 0.06), ar, r) +
    sparsi(r, 95, ar, 5.5, () => ovale(4, 1.9, chiaro(mescola(c, s, r() * 0.35), 0.28)), 4),
  zuppa: (c, s, ar, r) =>
    cerchio(100, 100, 70, scuro(c, 0.12)) +
    cerchio(100, 100, 66, c) +
    `<g class="onda">${linea('M58 82C72 70 92 66 112 70', chiaro(c, 0.4), 3, 'opacity=".7"')}${linea('M88 140C110 144 130 134 140 118', chiaro(c, 0.25), 3, 'opacity=".6"')}</g>` +
    sparsi(r, 9, ar, 14, () => cerchio(0, 0, a(r, 2, 4), chiaro(s, 0.25), 'opacity=".75"')),
  noodles: (c, s, ar, r) =>
    cerchio(100, 100, 70, scuro(c, 0.2)) +
    cerchio(100, 100, 66, mescola(c, '#d99a4e', 0.4)) +
    nido('#f4d78a', { ...ar, rx: 50 }, r) +
    sparsi(r, 10, ar, 12, () => cerchio(0, 0, a(r, 1.6, 3.6), chiaro(s, 0.3), 'opacity=".8"')),
  crema: (c, s) =>
    cerchio(100, 100, 68, scuro(c, 0.1)) +
    cerchio(100, 98, 64, chiaro(c, 0.15)) +
    linea('M100 100C106 92 118 100 110 112C98 126 74 114 78 92C84 66 124 66 134 94C142 126 112 146 84 138', chiaro(s, 0.5), 6),
  curry: (c, s, ar, r) =>
    cerchio(100, 100, ar.rx + 3, scuro(c, 0.1)) +
    cerchio(100, 100, ar.rx, c) +
    `<path d="M${100 - ar.rx} 100A${ar.rx} ${ar.rx} 0 0 1 ${n1(100 + ar.rx * 0.5)} ${n1(100 - ar.rx * 0.866)}C${100 + 10} 76 96 118 ${n1(100 - ar.rx * 0.62)} ${n1(100 + ar.rx * 0.78)}A${ar.rx} ${ar.rx} 0 0 1 ${100 - ar.rx} 100Z" fill="${mescola(s, '#ffffff', 0.4)}"/>` +
    Array.from({ length: 34 }, () =>
      metti([a(r, 50, 92), a(r, 58, 118)], r() * 360, ovale(3.6, 1.7, '#ffffff', 'stroke="#e3dac3" stroke-width=".5"')),
    ).join(''),
  polenta: (c, s, ar, r) => macchia(scuro(c, 0.08), ar, r) + macchia(chiaro(c, 0.12), ar, r, 0.9) + macchia(s, ar, r, 0.52),
  teglia: (c, s, ar, r) => {
    let g = fondo(scuro(c, 0.1), ar, r);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        g += `<g transform="translate(${n1(100 + (i - 1) * 44)} ${100 + (j - 0.5) * 46})">${rett(41, 43, 5, scuro(s, 0.2), 'transform="translate(0 2)"')}${rett(41, 42, 5, mescola(s, c, 0.25))}${linea(`M-14 ${n1(a(r, -10, 0))}C-6-14 2 4 14-8M-13 10C-4 3 5 16 13 7`, chiaro(s, 0.45), 4)}${cerchio(a(r, -12, 12), a(r, -12, 12), 4, scuro(s, 0.3), 'opacity=".5"')}</g>`;
    return g;
  },
  fettine: (c, s, ar, r) =>
    macchia(s, ar, r, 0.9) +
    [
      [-20, -20, -18],
      [20, -6, 14],
      [-8, 24, -6],
    ]
      .map(([x, y, g]) =>
        metti(
          [100 + x, 100 + y],
          g,
          forma(
            'M-32-3C-32-17-10-21 8-18C28-16 35-5 30 7C25 18 2 18-12 16C-27 15-33 8-32-3Z',
            scuro(c, 0.35),
            'transform="translate(1 3)"',
          ) +
            forma('M-32-3C-32-17-10-21 8-18C28-16 35-5 30 7C25 18 2 18-12 16C-27 15-33 8-32-3Z', mescola(c, '#c98548', 0.25)) +
            linea('M-20-6C-8-14 8-12 18-7', chiaro(c, 0.4), 2.4, 'opacity=".7"') +
            cerchio(6, 4, 4, scuro(c, 0.25), 'opacity=".5"') +
            cerchio(-12, 6, 3, scuro(c, 0.25), 'opacity=".5"'),
        ),
      )
      .join(''),
  filetto: (c, s, ar, r) =>
    macchia(chiaro(s, 0.35), ar, r, 0.92) +
    [
      [-4, -22],
      [4, 20],
    ]
      .map(([x, y], i) =>
        metti(
          [100 + x, 100 + y],
          i ? 6 : -8,
          rett(82, 32, 11, scuro(c, 0.28), 'transform="translate(0 3)"') +
            rett(82, 32, 11, c) +
            linea('M-28-11L-20 11M-14-12L-6 12M0-12L8 12M14-12L22 12M27-11L33 8', chiaro(c, 0.5), 2.2) +
            rett(60, 4, 2, chiaro(c, 0.45), 'transform="translate(-2 -11)" opacity=".6"'),
        ),
      )
      .join(''),
  pesce: (c, s, ar, r) =>
    macchia(chiaro(s, 0.2), ar, r, 0.95) +
    `<g transform="rotate(-14 100 100)">${forma('M46 100C62 74 112 72 136 98L158 82C154 94 154 106 158 118L136 102C112 128 62 126 46 100Z', '#8fa1b5')}${forma('M50 98C66 80 108 78 130 98C108 92 70 92 50 98Z', '#b9c7d6')}${linea('M70 92C76 98 76 104 70 110M86 88C94 96 94 106 86 114M104 90C110 98 110 104 104 111', '#6c7f95', 1.8)}${cerchio(60, 97, 3.4, '#ffffff')}${cerchio(60, 97, 1.7, '#22283a')}</g>`,
  bocconi: (c, s, ar, r) => fondo(s, ar, r, 0.96) + sparsi(r, 15, ar, 21, () => pezzoCarne(c), 11, 1.45),
  polpette: (c, s, ar, r) =>
    fondo(s, ar, r, 0.96) +
    sparsi(
      r,
      9,
      ar,
      31,
      () =>
        cerchio(1, 3, 15, scuro(c, 0.4)) +
        cerchio(0, 0, 15, c) +
        cerchio(-5, -5, 4, chiaro(c, 0.35), 'opacity=".7"') +
        cerchio(5, 4, 2.4, scuro(c, 0.3)) +
        cerchio(-3, 7, 1.8, scuro(c, 0.3)),
      14,
    ),
  cosce: (t, s, ar, r) => {
    const c = mescola(t, '#c9803c', 0.6);
    return (
      fondo(s, ar, r, 0.95) +
      [
        [-24, -14, -30],
        [22, -18, 24],
        [0, 24, 176],
      ]
        .map(([x, y, g]) =>
          metti(
            [100 + x, 100 + y],
            g,
            linea('M4 14L12 32', '#fbf3e2', 6) +
              cerchio(11, 34, 4, '#fbf3e2') +
              cerchio(16, 32, 4, '#fbf3e2') +
              forma('M-16-6C-16-24 12-26 16-8C19 6 10 14 6 20C0 20-15 10-16-6Z', scuro(c, 0.12)) +
              forma('M-13-8C-12-21 9-22 12-8C13 0 6 8 2 12C-4 10-13 2-13-8Z', c) +
              linea('M-6-12C-2-16 4-15 7-11', chiaro(c, 0.5), 2.6),
          ),
        )
        .join('')
    );
  },
  spiedini: (c, s, ar, r) =>
    macchia(chiaro(s, 0.1), ar, r, 0.9) +
    [-26, 0, 26]
      .map((d) =>
        metti(
          [100, 100 + d],
          -8,
          linea('M-62 0H62', '#a9743f', 2.6) +
            [-36, -12, 12, 36]
              .map(
                (x, i) =>
                  `<g transform="translate(${x} 0)">${i % 2 && c !== TINTE.oro ? cerchio(0, 0, 9, '#d8412f') : rett(20, 19, 5, scuro(c, 0.25), 'transform="translate(0 2)"') + rett(20, 18, 5, c) + linea('M-6-5L-2 5M2-5L6 5', scuro(c, 0.4), 1.8)}</g>`,
              )
              .join(''),
        ),
      )
      .join(''),
  tacos: () =>
    fila(
      3,
      40,
      () =>
        forma('M-20 30C-26-34 26-34 20 30Z', '#c98f3c', 'transform="translate(2 3)"') +
        forma('M-18 22C-16-24 20-24 18 22Z', '#7fb046') +
        '<g fill="#8a4a2e"><circle cx="-8" cy="-6" r="6"/><circle cx="4" cy="-10" r="6"/><circle cx="11" cy="0" r="5"/></g>' +
        cerchio(-2, -2, 4, '#e2513b') +
        forma('M-20 30C-26-16 16-18 20 30Z', '#f0c062') +
        '<g fill="#d79c3d"><circle cx="-8" cy="12" r="2"/><circle cx="2" cy="4" r="1.6"/><circle cx="6" cy="18" r="2.2"/></g>',
      0,
      4,
    ),
  burger: (c, s) =>
    [-34, 34]
      .map((x) =>
        metti(
          [100 + x, 100],
          x,
          cerchio(1, 4, 31, '#8d5a2c') +
            forma(
              'M-32 0C-34-14-22-20-20-28C-8-36 8-34 20-28C24-18 36-12 31 2C32 16 20 22 14 29C0 35-14 32-20 26C-28 20-34 12-32 0Z',
              '#8fbf4d',
            ) +
            cerchio(0, 0, 28.5, s) +
            cerchio(0, -1, 26, c) +
            cerchio(-6, -8, 12, chiaro(c, 0.3), 'opacity=".55"') +
            '<g fill="#fff3d2"><ellipse cx="-8" cy="-10" rx="2.4" ry="1.4"/><ellipse cx="4" cy="-14" rx="2.4" ry="1.4"/><ellipse cx="11" cy="-3" rx="2.4" ry="1.4"/><ellipse cx="-13" cy="3" rx="2.4" ry="1.4"/><ellipse cx="0" cy="2" rx="2.4" ry="1.4"/><ellipse cx="7" cy="12" rx="2.4" ry="1.4"/><ellipse cx="-7" cy="13" rx="2.4" ry="1.4"/></g>',
        ),
      )
      .join(''),
  frittata: (c, _s, ar, r) =>
    disco(c, ar.rx - 4, r) + linea(`M100 100L${100 + ar.rx - 6} 86M100 100L${100 + ar.rx - 14} 126`, scuro(c, 0.4), 2),
  torta: (c, s, _ar, r) =>
    cerchio(100, 100, 47, scuro(c, 0.2)) +
    Array.from({ length: 18 }, (_, i) =>
      cerchio(100 + 44 * Math.cos((i * Math.PI) / 9), 100 + 44 * Math.sin((i * Math.PI) / 9), 6, i % 2 ? c : chiaro(c, 0.2)),
    ).join('') +
    cerchio(100, 100, 39, chiaro(s, 0.3)) +
    Array.from({ length: 14 }, () => {
      const t = r() * 6.3,
        d = 34 * Math.sqrt(r());
      return cerchio(100 + Math.cos(t) * d, 100 + Math.sin(t) * d, a(r, 3, 6), s, 'opacity=".75"');
    }).join(''),
  pizza: (c, s) =>
    cerchio(100, 101, 58, scuro(c, 0.3)) +
    cerchio(100, 99, 58, c) +
    cerchio(100, 99, 49, s) +
    cerchio(100, 99, 44, chiaro(s, 0.12)) +
    linea('M100 99V42M100 99L150 128M100 99L50 128', scuro(s, 0.35), 1.8),
  piadina: (c, s) =>
    [-28, 28]
      .map((x) =>
        metti(
          [100 + x, 100],
          x > 0 ? 14 : -10,
          forma('M-30 26C-34-34 34-34 30 26Z', chiaro(s, 0.1), 'transform="translate(0 -6)"') +
            linea('M-28 2C-20-6-14 6-6-4S10 4 16-6S26 2 30-2', '#ee9c92', 7) +
            forma('M-32 30C-34-22 30-24 32 30Z', mescola(c, '#f3dfae', 0.6)) +
            '<g fill="#b98443" opacity=".7"><circle cx="-12" cy="10" r="4"/><circle cx="6" cy="0" r="3"/><circle cx="14" cy="16" r="4.4"/><circle cx="-4" cy="21" r="2.6"/></g>',
        ),
      )
      .join(''),
  quesadilla: (c, s) =>
    [0, 90, 180, 270]
      .map(
        (g) =>
          `<g transform="translate(100 100) rotate(${g + 45}) translate(0 -7)">${forma('M0 0L-30-38C-14-52 14-52 30-38Z', s, 'transform="translate(0 4)"')}${forma('M0 0L-30-40C-14-54 14-54 30-40Z', mescola(c, '#f3dfae', 0.45))}<g fill="#a86d33" opacity=".7"><circle cx="-8" cy="-32" r="3.4"/><circle cx="8" cy="-38" r="4"/><circle cx="3" cy="-20" r="2.4"/></g></g>`,
      )
      .join(''),
  uova: (c, s, ar, r) =>
    fondo(c, ar, r, 1.05) + sparsi(r, 10, ar, 16, () => cerchio(0, 0, a(r, 4, 9), chiaro(s, 0.12), 'opacity=".6"')),
  verdura: (c, _s, ar, r) =>
    macchia(scuro(c, 0.25), ar, r, 0.92) +
    sparsi(r, 34, ar, 11, () => linea('M-12 3C-5-9 5 8 12-3', r() < 0.5 ? c : scuro(c, 0.2), 6), 10),
  foglie: (c, s, ar, r) =>
    sparsi(
      r,
      26,
      ar,
      15,
      () =>
        forma(
          'M-15 2C-16-9-7-9-5-14C0-17 6-14 8-11C15-9 17-2 13 4C12 12 3 11 0 14C-8 13-15 10-15 2Z',
          r() < 0.5 ? chiaro(c, 0.2) : chiaro(s, 0.4),
        ) + linea('M-10 3C-3 2 4-1 10-5', '#f2f7d8', 1.8),
      10,
    ),
  pezzi: (c, s, ar, r) =>
    fondo(chiaro(s, 0.3), ar, r, 0.92) +
    sparsi(
      r,
      22,
      ar,
      18,
      () =>
        rett(19, 15, 5, scuro(c, 0.28), 'transform="translate(0 2.4)"') +
        rett(19, 15, 5, c) +
        linea('M-6-4H4', chiaro(c, 0.5), 2.2),
      9,
    ),
  bastoncini: (c, s, ar, r) =>
    fondo(chiaro(s, 0.35), ar, r, 0.88) +
    sparsi(
      r,
      32,
      ar,
      10,
      () =>
        rett(38, 7, 2.5, scuro(c, 0.25), 'transform="translate(0 1.6)"') +
        rett(38, 7, 2.5, c) +
        rett(28, 1.8, 0.9, chiaro(c, 0.45), 'transform="translate(-2 -1.6)"'),
      16,
    ),
  strisce: (c, s, ar, r) =>
    fondo(chiaro(s, 0.4), ar, r, 0.9) +
    sparsi(
      r,
      24,
      ar,
      13,
      () =>
        linea('M-18 4C-8-9 8-9 18 4', scuro(r() < 0.5 ? c : s, 0.18), 8, 'transform="translate(0 1.6)"') +
        linea('M-18 4C-8-9 8-9 18 4', r() < 0.5 ? c : s, 7),
      16,
    ),
  rondelle: (c, _s, ar, r) =>
    sparsi(
      r,
      24,
      ar,
      16,
      () =>
        cerchio(0, 0, 12, scuro(c, 0.2)) +
        cerchio(0, 0, 10, chiaro(c, 0.65)) +
        '<g fill="#b9cf80"><circle cx="-3" cy="-2.5" r="1.3"/><circle cx="3" cy="-2.5" r="1.3"/><circle cy="3.4" r="1.3"/></g>',
      11,
    ),
  pallini: (c, _s, ar, r) =>
    macchia(scuro(c, 0.3), ar, r, 0.95) +
    sparsi(r, 90, ar, 8, () => cerchio(0, 0, 5.4, c) + cerchio(-1.6, -1.6, 1.6, chiaro(c, 0.5)), 6),
  involtini: (c, s, ar, r) =>
    fondo(ar.tondo ? chiaro(s, 0.25) : s, ar, r, 0.98) +
    fila(
      4,
      31,
      () =>
        rett(25, 74, 11, scuro(c, 0.3), 'transform="translate(0 3)"') +
        rett(25, 74, 11, c) +
        linea('M-7-26L7-18M-7-8L7 0M-7 10L7 18', scuro(c, 0.25), 2) +
        rett(5, 56, 2.5, chiaro(c, 0.4), 'transform="translate(-6 0)" opacity=".6"'),
    ),
  ripieni: (c, s, ar, r) =>
    fondo('#f0c0a4', ar, r) +
    fila(
      3,
      45,
      () =>
        forma('M0-42C22-38 24 34 0 42C-24 34-22-38 0-42Z', scuro(c, 0.18)) +
        forma('M0-37C17-33 19 30 0 37C-19 30-17-33 0-37Z', chiaro(c, 0.15)) +
        forma('M0-30C13-27 14 24 0 30C-14 24-13-27 0-30Z', s) +
        '<g opacity=".5" fill="#fff3cf"><circle cx="-4" cy="-12" r="3"/><circle cx="4" cy="2" r="3.4"/><circle cx="-3" cy="15" r="3"/></g>',
    ),
  polpettone: (c, s) =>
    '<rect x="42" y="70" width="116" height="62" rx="28" fill="' +
    scuro(c, 0.3) +
    '"/><rect x="42" y="66" width="116" height="60" rx="28" fill="' +
    c +
    '"/>' +
    linea('M66 70V122M86 67V125M106 67V125', scuro(c, 0.35), 2) +
    ovale(14, 25, chiaro(c, 0.2), 'transform="translate(142 96)"') +
    ovale(7, 14, s, 'transform="translate(142 96)"') +
    linea('M62 80C76 74 96 74 112 77', chiaro(c, 0.35), 3),
  onigiri: () =>
    [
      [-30, 16],
      [30, 16],
      [0, -24],
    ]
      .map(([x, y]) =>
        metti(
          [100 + x, 100 + y],
          0,
          forma('M0-27C6-27 28 14 25 20C22 25-22 25-25 20C-28 14-6-27 0-27Z', '#d9d6cc', 'transform="translate(1 3)"') +
            forma('M0-27C6-27 28 14 25 20C22 25-22 25-25 20C-28 14-6-27 0-27Z', '#ffffff') +
            rett(20, 22, 2, '#26352d', 'transform="translate(0 13)"') +
            '<g stroke="#e4e0d4" stroke-width="1.4" stroke-linecap="round"><path d="M-6-8l3 1M5-10l-2 2M-13 6l3-1M13 5l-3 1M0-18l1 3"/></g>',
        ),
      )
      .join(''),
  anelli: (c, _s, ar, r) =>
    sparsi(
      r,
      15,
      ar,
      23,
      () =>
        `<circle r="11" fill="none" stroke="${scuro(c, 0.3)}" stroke-width="7.5" transform="translate(0 2)"/><circle r="11" fill="none" stroke="${c}" stroke-width="7.5"/><circle r="12.5" fill="none" stroke="${chiaro(c, 0.45)}" stroke-width="1.6" stroke-dasharray="9 14"/>`,
      14,
    ),
};

const FREDDI = new Set(['foglie', 'onigiri', 'rondelle', 'piadina']);
/** Piatti in cui la guarnizione è già parte del disegno: se ne aggiunge meno. */
const PIENI = new Set([
  'tacos',
  'burger',
  'piadina',
  'quesadilla',
  'onigiri',
  'pizza',
  'spiedini',
  'polpettone',
  'ripieni',
  'involtini',
]);

const memoria = new Map<string, string>();

/** Contenuto di un <svg viewBox="0 0 200 200">. */
export function disegna(id: string, arte: Arte): string {
  const pronto = memoria.get(id);
  if (pronto) return pronto;
  const r = caso(id);
  const { area, f } = STOVIGLIE[arte.stoviglia];
  const c = TINTE[arte.colore];
  const s = TINTE[arte.salsa];
  let svg = f() + (CIBI[arte.tipo] ?? CIBI['pezzi'])(c, s, area, r);

  const occupati: [number, number][] = [];
  let i = 0;
  const strati = arte.sopra.filter((n) => SOPRA[n]);
  for (const nome of strati) {
    const g = SOPRA[nome];
    const quanti = Math.max(1, Math.round(g.q * (PIENI.has(arte.tipo) ? 0.5 : strati.length > 3 ? 0.7 : 1)));
    const minimo = g.q > 12 ? 5 : 15;
    let messi = 0;
    for (const p of punti(r, quanti * 3, area, minimo, 12)) {
      if (messi === quanti) break;
      if (occupati.some((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < minimo)) continue;
      occupati.push(p);
      messi++;
      const gradi = Math.round(nome === 'broccoli' ? a(r, -25, 25) : r() * 360);
      svg += `<g transform="translate(${n1(p[0])} ${n1(p[1])}) rotate(${gradi}) scale(1.12)"><g class="cade" style="--i:${i++}">${g.f(r)}</g></g>`;
    }
  }
  if (!FREDDI.has(arte.tipo))
    svg += `<g class="vapore" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M78 66C70 56 86 48 78 36"/><path d="M100 60C92 50 108 42 100 28"/><path d="M122 66C114 56 130 48 122 36"/></g>`;
  memoria.set(id, svg);
  return svg;
}
