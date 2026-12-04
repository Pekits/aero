import { breathingStrings, constellationStrings, groundingStrings, waveStrings } from '../builtin/strings';
import { strings as checkin } from '../checkin/strings';
import { strings as crisis } from '../crisis/strings';
import { strings as ifThen } from '../ifThen/strings';
import type { HelpModule } from '../types';

const ALL: [string, HelpModule['strings']][] = [
  ['breathe', breathingStrings],
  ['wave', waveStrings],
  ['grounding', groundingStrings],
  ['game', constellationStrings],
  ['checkin', checkin],
  ['ifThen', ifThen],
  ['crisis', crisis],
];

const shape = (v: unknown): unknown =>
  Array.isArray(v) ? 'array' : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape((v as Record<string, unknown>)[k])])) : typeof v;

describe('help module strings', () => {
  test.each(ALL)('%s has a title and summary in both languages and the same keys', (_id, s) => {
    for (const lang of ['es', 'en'] as const) {
      expect(s[lang].title).toBeTruthy();
      expect(s[lang].summary).toBeTruthy();
    }
    // Helplines differ by country on purpose.
    const { lines: _a, ...es } = s.es;
    const { lines: _b, ...en } = s.en;
    expect(shape(en)).toEqual(shape(es));
  });

  test('helplines have a number to dial', () => {
    for (const lang of ['es', 'en'] as const) {
      const lines = crisis[lang].lines as { dial: string; name: string }[];
      expect(lines.length).toBeGreaterThan(0);
      for (const l of lines) expect(l.dial).toMatch(/^\*?\d+$/);
    }
  });
});
