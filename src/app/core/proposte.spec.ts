import { INGREDIENTI } from '../data/ingredienti';
import { CUCINE_ESOTICHE, METODI, RICETTE, esotica, ingrediente, ricetta } from './catalogo';
import { daComprare, feriale, lunedi, piuGiorni, quantita, settimanaDi } from './formato';
import { calcolaSpesa, giorniDaCoprire } from './lista-spesa';
import { Menu, Momento, Preferenze } from './modelli';
import { adatta, cottureDisponibili, escluso, proponi, proponiContorni } from './proposte';

const LUNEDI = '2027-01-04';
const pref = (p: Partial<Preferenze> = {}): Preferenze => ({
  configurato: true,
  persone: 3,
  esclusi: [],
  metodi: ['fornelli', 'forno', 'friggitrice', 'microonde'],
  cucine: CUCINE_ESOTICHE,
  esotici: 4,
  esoticiMax: 6,
  minutiFeriali: 45,
  dispensa: [],
  ...p,
});
/** Generatore ripetibile, per avere test stabili. */
const dado = (seme: number) => () => {
  seme = (seme * 1664525 + 1013904223) % 4294967296;
  return seme / 4294967296;
};

/** Compone settimane intere scegliendo a caso tra le tre proposte. */
function componi(settimane: number, p: Preferenze, seme: number, indice?: number): Menu {
  const menu: Menu = {};
  const caso = dado(seme);
  for (let s = 0; s < settimane; s++)
    for (const data of settimanaDi(piuGiorni(LUNEDI, s * 7)))
      for (const momento of ['pranzo', 'cena'] as Momento[]) {
        const tre = proponi({ data, momento, menu, pref: p, oggi: LUNEDI, caso });
        expect(tre.length).toBe(3);
        expect(new Set(tre.map((r) => r.id)).size).toBe(3);
        const r = tre[indice ?? Math.floor(caso() * 3)];
        menu[data] = { ...menu[data], [momento]: { ricetta: r.id, persone: p.persone } };
      }
  return menu;
}
const piatti = (m: Menu) => Object.values(m).flatMap((g) => [g.pranzo!.ricetta!, g.cena!.ricetta!]);

describe('Ricettario', () => {
  it('ha 150 ricette con id unici e ingredienti esistenti', () => {
    expect(RICETTE.length).toBe(150);
    expect(new Set(RICETTE.map((r) => r.id)).size).toBe(150);
    for (const r of RICETTE) for (const v of r.ingredienti) expect(INGREDIENTI[v.id], `${r.id}: ${v.id}`).toBeDefined();
  });
  it('usa davvero ogni apparecchio', () => {
    for (const m of METODI)
      expect(
        RICETTE.some((r) => r.cotture.some((c) => c.metodi.includes(m.id))),
        m.id,
      ).toBe(true);
  });
});

describe('Proposte', () => {
  it('in tre settimane non ripete mai un piatto', () => {
    for (const seme of [1, 2, 3, 4, 5]) {
      const ids = piatti(componi(3, pref(), seme));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
  it('resta sotto il massimo di piatti dal mondo e arriva vicino a quelli voluti', () => {
    for (let seme = 1; seme <= 30; seme++) {
      const n = piatti(componi(1, pref(), seme)).filter((id) => esotica(ricetta(id)!)).length;
      expect(n).toBeLessThanOrEqual(6);
      expect(n).toBeGreaterThanOrEqual(3);
    }
  });
  it('propone primi a pranzo, secondi a cena, entro il tempo nei feriali', () => {
    const p = pref();
    for (const [data, g] of Object.entries(componi(2, p, 9))) {
      const [a, b] = [ricetta(g.pranzo!.ricetta)!, ricetta(g.cena!.ricetta)!];
      expect(a.portata).toBe('primo');
      expect(b.portata).toBe('secondo');
      if (feriale(data)) for (const r of [a, b]) expect(cottureDisponibili(r, p)[0].minuti).toBeLessThanOrEqual(45);
    }
  });
  it('non propone mai ingredienti esclusi obbligatori', () => {
    const p = pref({ esclusi: ['gruppo:latte', 'gruppo:frutta-guscio', 'tonno'] });
    for (const r of RICETTE.filter((x) => adatta(x, p)))
      for (const v of r.ingredienti.filter((x) => !x.facoltativo)) {
        expect(escluso(v.id, p)).toBe(false);
        expect(ingrediente(v.id).contiene).not.toContain('latte');
      }
  });
  it('funziona anche con un solo apparecchio', () => {
    for (const m of ['fornelli', 'friggitrice'] as const)
      expect(RICETTE.filter((r) => adatta(r, pref({ metodi: [m] }))).length).toBeGreaterThan(20);
  });
  it('propone tre contorni diversi', () => {
    const tre = proponiContorni(ricetta('cotoletta')!, { data: LUNEDI, menu: {}, pref: pref(), caso: dado(7) });
    expect(new Set(tre.map((r) => r.id)).size).toBe(3);
    expect(tre.every((r) => r.portata === 'contorno')).toBe(true);
  });
});

describe('Lista della spesa', () => {
  const menu: Menu = {
    [LUNEDI]: {
      pranzo: { ricetta: 'carbonara', persone: 3 },
      cena: { ricetta: 'frittata-zucchine', contorno: 'insalata-mista', persone: 3 },
    },
    [piuGiorni(LUNEDI, 1)]: { pranzo: { ricetta: 'cacio-pepe', persone: 2 }, cena: { saltato: true, persone: 3 } },
  };
  it('somma lo stesso ingrediente tra piatti e persone diverse', () => {
    const voci = calcolaSpesa(menu, Object.keys(menu), pref());
    expect(voci.find((v) => v.id === 'spaghetti')!.q).toBe((320 * 3) / 4 + (320 * 2) / 4);
    expect(voci.find((v) => v.id === 'uova')!.q).toBe(3 + 6);
    expect(voci.find((v) => v.id === 'pepe')!.q).toBeNull();
  });
  it('salta i pasti già comprati e i giorni passati', () => {
    const m: Menu = { ...menu, [LUNEDI]: { pranzo: { ...menu[LUNEDI].pranzo!, comprati: ['carbonara'] } } };
    expect(giorniDaCoprire(m, LUNEDI)).toEqual([piuGiorni(LUNEDI, 1)]);
    expect(giorniDaCoprire(menu, piuGiorni(LUNEDI, 2))).toEqual([]);
  });
  it('se cambio piatto dopo la spesa, il nuovo torna in lista', () => {
    const m: Menu = { [LUNEDI]: { pranzo: { ricetta: 'gricia', persone: 3, comprati: ['carbonara'] } } };
    expect(calcolaSpesa(m, [LUNEDI], pref()).some((v) => v.id === 'rigatoni')).toBe(true);
  });
});

describe('Formati', () => {
  it('gestisce settimane e cambio di mese', () => {
    expect(lunedi('2026-12-27')).toBe('2026-12-21');
    expect(settimanaDi('2027-01-01').at(-1)).toBe('2027-01-03');
    expect(piuGiorni('2026-03-28', 2)).toBe('2026-03-30');
  });
  it('scrive dosi leggibili e quantità da comprare per eccesso', () => {
    expect(quantita(1.5, ingrediente('limone'))).toBe('1 ½');
    expect(quantita(0.75, ingrediente('aglio'))).toBe('1 spicchio');
    expect(daComprare(2.25, ingrediente('zucchine'))).toBe('3 (circa 600 g)');
    expect(quantita(2.25, ingrediente('uova'))).toBe('2');
    expect(daComprare(240, ingrediente('spaghetti'))).toBe('250 g');
    expect(daComprare(1200, ingrediente('patate'))).toBe('1,2 kg');
  });
});
