import { describe, it, expect } from 'vitest';
import { computeStats } from '../src/stats.js';
import { buildRoast, CUTS, compare, printCut, weight } from '../src/roasts.js';
import { PL, PERSONAS_PL, comparePl } from '../src/roasts.pl.js';
import { UI, CARD, plural } from '../src/i18n.js';
import { demoWorkouts, demoTemplates } from '../src/demo.js';

const NOW = Date.parse('2026-12-20T12:00:00Z');
const DAY = 86400000;
const workout = (daysAgo, exercises, title = 'Morning Workout') => ({
  title,
  start_time: new Date(NOW - daysAgo * DAY).toISOString(),
  end_time: new Date(NOW - daysAgo * DAY + 60 * 60000).toISOString(),
  exercises,
});
const bench = (kg) => ({ title: 'Bench Press (Barbell)', exercise_template_id: 'B', sets: [{ type: 'normal', weight_kg: kg, reps: 5 }] });
const tpl = { B: { primary_muscle_group: 'chest' } };

describe('stats', () => {
  it('handles an empty log', () => {
    const s = computeStats([], {}, NOW);
    expect(s.workouts).toBe(0);
    expect(buildRoast(s).enough).toBe(false);
  });

  it('counts volume, ignores warm-ups and old workouts', () => {
    const s = computeStats([
      workout(1, [{ title: 'Squat', exercise_template_id: 'S', sets: [{ type: 'warmup', weight_kg: 40, reps: 10 }, { type: 'normal', weight_kg: 100, reps: 5 }] }]),
      workout(400, [bench(100)]),
    ], { S: { primary_muscle_group: 'quadriceps' } }, NOW);
    expect(s.workouts).toBe(1);
    expect(s.volumeKg).toBe(500);
    expect(s.warmupSets).toBe(1);
    expect(s.daysSinceLeg).toBe(1);
  });

  it('spots a stalled bench', () => {
    const log = [];
    for (let d = 150; d >= 1; d -= 7) log.push(workout(d, [bench(d > 120 ? 90 : 100)]));
    const s = computeStats(log, tpl, NOW);
    expect(s.progress).toMatchObject({ kind: 'stall', exercise: 'Bench Press', kg: 100 });
  });

  it('spots a new personal best', () => {
    const log = [];
    for (let d = 150; d >= 1; d -= 7) log.push(workout(d, [bench(d < 20 ? 105 : 100)]));
    expect(computeStats(log, tpl, NOW).progress.kind).toBe('pr');
  });
});

describe('roasts', () => {
  const s = computeStats(demoWorkouts(NOW), demoTemplates, NOW);

  it('fills every placeholder for every doneness', () => {
    for (const doneness of ['medium', 'welldone', 'burnt']) {
      for (let seed = 1; seed < 30; seed++) {
        const { cards } = buildRoast(s, { doneness, seed });
        expect(cards.length).toBeGreaterThan(3);
        for (const c of cards) {
          expect(c.line).not.toMatch(/\{\w+\}/);
          expect(c.bestBefore).not.toMatch(/\{\w+\}/);
          expect(String(c.value)).not.toMatch(/NaN|undefined/);
        }
      }
    }
  });

  it('opens with tonnage and closes with a verdict', () => {
    const { cards } = buildRoast(s, { seed: 5 });
    expect(cards[0].id).toBe('volume');
    expect(cards.at(-1).verdict).toBe(true);
  });

  it('has at least two lines per cut and doneness', () => {
    for (const c of CUTS) for (const d of ['medium', 'welldone', 'burnt']) expect(c.lines[d].length).toBeGreaterThanOrEqual(2);
  });

  it('every line of every cut fills cleanly', () => {
    const fake = { ...s, daysSinceLeg: 30, legSets: 5, legPct: 10, topExercise: 'Bench Press', topExerciseSets: 50, topExercisePct: 20,
      progress: { kind: 'stall', exercise: 'Squat', kg: 100, previousKg: 110 }, absSets: 2, hours: 100, avgMinutes: 60 };
    for (const c of CUTS) {
      const vars = { ...c.vars(fake, 'kg'), ...(c.extra ? c.extra(fake, 'kg') : {}) };
      for (const d of ['medium', 'welldone', 'burnt']) for (const line of [...c.lines[d], c.bestBefore]) {
        expect(line.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`), `${c.id} ${d}`).not.toMatch(/\{\w+\}/);
      }
    }
  });

  it('converts units and comparisons sensibly', () => {
    expect(weight(100, 'lbs')).toEqual({ n: '220.5', u: 'lb' });
    expect(weight(102.5)).toEqual({ n: '102.5', u: 'kg' });
    expect(compare(5000)).toBe('3 hippos');
  });
});

describe('Polish version', () => {
  const s = computeStats(demoWorkouts(NOW), demoTemplates, NOW);

  it('picks the right plural form', () => {
    const f = (n) => plural(n, 'seria', 'serie', 'serii');
    expect([0, 1, 2, 4, 5, 12, 14, 22, 25, 112, 1193].map(f)).toEqual(
      ['serii', 'seria', 'serie', 'serie', 'serii', 'serii', 'serii', 'serie', 'serii', 'serii', 'serie']);
    expect(comparePl(715984)).toMatch(/^1193 maluchy$/);
  });

  it('has the same interface texts in both languages', () => {
    expect(Object.keys(UI.pl).sort()).toEqual(Object.keys(UI.en).sort());
    expect(Object.keys(CARD.pl).sort()).toEqual(Object.keys(CARD.en).sort());
  });

  it('covers every cut and fills every line in both languages', () => {
    expect(Object.keys(PL).sort()).toEqual(CUTS.map((c) => c.id).sort());
    const base = { ...s, favDay: 'Wednesday', daysSinceLeg: 30, hours: 100, progress: { kind: 'stall', exercise: 'Squat', kg: 100, previousKg: 110 } };
    for (const c of CUTS) {
      expect(PERSONAS_PL[c.id], c.id).toBeTruthy();
      for (const lang of ['en', 'pl']) for (const doneness of ['medium', 'welldone', 'burnt']) {
        const lines = (lang === 'pl' ? PL[c.id] : c).lines[doneness];
        expect(lines.length).toBeGreaterThanOrEqual(2);
        for (let i = 0; i < lines.length; i++) {
          const text = JSON.stringify(printCut(c, base, { doneness, lang, pick: i / lines.length + 0.001 }));
          expect(text, `${c.id} ${lang}`).not.toMatch(/[{|]\w+[|}]|NaN|undefined|null/);
        }
      }
    }
  });
});
