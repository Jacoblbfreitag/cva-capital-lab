/**
 * The app must agree with the thesis draft of 15 Dec 2026: the selective case ("EU scope, selective") and its
 * gap macros (numbers.tex), the equal-notional comparison of experiment E2b, the Pillar 3 reconciliation of
 * Appendix I, and the references of the defence question bank.
 */
import { describe, expect, it } from 'vitest';
import { choices, defenceQuestions, flashcards, openItems } from '../src/data/defence';
import { banks, cva2Rows, fxRates, readings } from '../src/data/pillar3';
import { portfolio } from '../src/data/portfolio';
import { equalNotionalGaps, headline, results, selectiveCase, sensitivities } from '../src/data/results';
import { lessons } from '../src/lessons';
import { scva } from '../src/models/baCva';

describe('selective case (experiment F endpoints) against numbers.tex', () => {
  const m = selectiveCase('matched', 1);
  const f = selectiveCase('five_year', 1);
  it('matched tenor, full hedge: BA 1.78, SA 3.13, gaps 2.45 → 1.35, 45.01 % removed', () => {
    expect(m.eu.ba).toBeCloseTo(headline.euRatBAfullMatched, 2);
    expect(m.eu.sa).toBeCloseTo(headline.euRatSAfullMatched, 2);
    expect(m.basel.gap).toBeCloseTo(headline.baselGapFullMatched, 2);
    expect(m.eu.gap).toBeCloseTo(headline.euRatGapFullMatched, 2);
    expect(100 * (1 - m.eu.gap / m.basel.gap)).toBeCloseTo(headline.euRatGapCutPctMatched, 1);
  });
  it('five-year tenor, full hedge: SA 7.35, gaps 6.80 → 5.57, 18.16 % removed', () => {
    expect(f.eu.sa).toBeCloseTo(headline.euRatSAfull5y, 2);
    expect(f.basel.gap).toBeCloseTo(headline.baselGapFull5y, 2);
    expect(f.eu.gap).toBeCloseTo(headline.euRatGapFull5y, 2);
    expect(100 * (1 - f.eu.gap / f.basel.gap)).toBeCloseTo(headline.euRatGapCutPct5y, 1);
  });
  it('unhedged gaps 2.07 → 1.48', () => {
    const u = selectiveCase('matched', 0);
    expect(u.basel.gap).toBeCloseTo(headline.baselGapUnhedged, 2);
    expect(u.eu.gap).toBeCloseTo(headline.euGapUnhedged, 2);
  });
  it('selective BA-CVA is the β floor on the counterparties in the charge: 0.25 × 7.13', () => {
    expect(m.eu.ba).toBeCloseTo(0.25 * 7.132605, 4);
    expect(m.eu.gap).toBeGreaterThan(0); // narrowed, not reversed
  });
});

describe('equal-notional comparison (E2b, exposure basis, Basel scope)', () => {
  const g = equalNotionalGaps();
  it('covers 3 notionals × 5 tenors, and BA-CVA is cheaper in every cell', () => {
    expect(g).toHaveLength(15);
    expect(g.every((x) => x.gap > 0)).toBe(true);
  });
  it('the closest cell is 50 EUR m of 7-year CDS, about 0.09 EUR m apart', () => {
    const c = g.reduce((a, b) => (b.gap < a.gap ? b : a));
    expect([c.notional, c.tenor]).toEqual([50, 7]);
    expect(c.gap).toBeCloseTo(0.09, 2);
  });
});

describe('Pillar 3 (Ch. 7, Appendix I)', () => {
  it('EUR conversions match Table 7.1 to 0.1', () => {
    for (const b of banks) {
      const words = b.reported.split(' ');
      const [amount, unit] = [Number(b.reported.replace(/[^\d.]/g, '')), words[words.length - 2]];
      const eur = unit === 'EUR' ? amount : amount / fxRates[unit as 'DKK' | 'SEK' | 'NOK'];
      expect(Math.abs(eur - b.eurM), b.bank).toBeLessThan(0.06);
    }
  });
  it('the reading each bank is assigned reproduces its printed EU CVA2 total; BNP Paribas fits none', () => {
    for (const r of cva2Rows) {
      const fits = (['A', 'B', 'C'] as const).filter((k) => Math.abs(readings[k](r.u, r.h) - r.total) < 1);
      expect(fits, r.bank).toEqual(r.reading === 'none' ? [] : [r.reading]);
    }
  });
  it('counts: four mixers, three full BA-CVA, four reduced BA-CVA, one unclassified', () => {
    const n = (a: string) => banks.filter((b) => b.approach === a).length;
    expect([n('mixed'), n('full-ba'), n('reduced-ba'), n('unclear')]).toEqual([4, 3, 4, 1]);
  });
});

describe('running examples Energy H and Industrial F (draft of 15 Dec 2026) against numbers.tex', () => {
  const name = (n: string) => portfolio.find((c) => c.name === n)!;
  const total = portfolio.reduce((s, c) => s + scva(c), 0);
  const vegaTotal = [...sensitivities.vega.values()].reduce((a, b) => a + b, 0);
  const cvaTotal = results.regulatoryCva.reduce((s, r) => s + r.cva, 0);
  const cvaOf = (n: string) => results.regulatoryCva.find((r) => r.counterparty === n)!.cva;
  it('Energy H: SCVA_c 1.09 EUR m, 5.32 % of the total, from the app’s own SA-CCR and BA-CVA', () => {
    expect(scva(name('Energy H'))).toBeCloseTo(headline.energyHSCVA, 2);
    expect((100 * scva(name('Energy H'))) / total).toBeCloseTo(headline.energyHSCVASharePct, 2);
  });
  it('Industrial F: 2.55 % of SCVA_c and 2.96 % of the vega charge', () => {
    expect((100 * scva(name('Industrial F'))) / total).toBeCloseTo(headline.industrialFSCVASharePct, 2);
    expect((100 * sensitivities.vega.get('Industrial F')!) / vegaTotal).toBeCloseTo(headline.industrialFVegaSharePct, 2);
  });
  it('Energy H: 8.78 % of CVA and 8.64 % of vega, so vega follows CVA', () => {
    expect((100 * cvaOf('Energy H')) / cvaTotal).toBeCloseTo(headline.energyHCVASharePct, 2);
    expect((100 * sensitivities.vega.get('Energy H')!) / vegaTotal).toBeCloseTo(headline.energyHVegaSharePct, 2);
  });
});

describe('defence question bank', () => {
  const ids = new Set(lessons.map((l) => l.id));
  it('every question belongs to a lesson or to General, and every lesson with a Defence corner has questions', () => {
    expect(defenceQuestions.filter((q) => q.topic !== 'general' && !ids.has(q.topic))).toEqual([]);
    for (const id of ['thesis', 'cva', 'sa-ccr', 'ba-cva', 'sa-cva', 'exemptions', 'hedging', 'results', 'pillar3']) {
      expect(defenceQuestions.some((q) => q.topic === id), id).toBe(true);
    }
  });
  it('has no duplicate questions and no empty entries', () => {
    expect(new Set(defenceQuestions.map((q) => q.q)).size).toBe(defenceQuestions.length);
    expect(choices.every((c) => c.why && c.moves && c.where)).toBe(true);
    expect(openItems.length).toBeGreaterThan(0);
    expect(flashcards.length).toBeGreaterThan(10);
  });
});
