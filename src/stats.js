// Turns raw Hevy workouts into the numbers the roasts are built on.
// Every number on a card comes from here, never from the joke text.

const DAY = 86400000;

const LEGS = new Set(['quadriceps', 'hamstrings', 'glutes', 'calves', 'abductors', 'adductors']);
const ARMS = new Set(['biceps', 'triceps', 'forearms']);
const BACK = new Set(['lats', 'upper_back', 'lower_back', 'traps']);
const MAIN_LIFTS = /bench press|squat|deadlift|overhead press|military press/i;
const DEFAULT_TITLE = /^\s*(early morning|morning|midday|afternoon|evening|night|late night)?\s*workout\s*\W*$/i;
const DEFAULT_TITLE_PL = /^\s*((poranny|południowy|popołudniowy|wieczorny|nocny)\s+)?trening(\s+(poranny|południowy|popołudniowy|wieczorny|nocny))?\s*$/i;
// "Bench Press (Barbell)" reads better as "Bench Press" inside a joke.
export const cleanName = (t) => (t || '').replace(/\s*\([^)]*\)\s*$/, '').trim();

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Guess the muscle group from the exercise name when the template is unknown.
function guessGroup(title) {
  const t = title.toLowerCase();
  if (/squat|leg press|lunge|leg extension|leg curl|calf|hip thrust|glute|romanian|rdl|step up|hack/.test(t)) return 'quadriceps';
  if (/curl/.test(t)) return 'biceps';
  if (/tricep|skull|pushdown|dip/.test(t)) return 'triceps';
  if (/bench|chest|fly|push up|pec/.test(t)) return 'chest';
  if (/row|pull|lat |pulldown|chin/.test(t)) return 'lats';
  if (/deadlift/.test(t)) return 'lower_back';
  if (/shoulder|lateral raise|overhead|military|arnold/.test(t)) return 'shoulders';
  if (/crunch|plank|ab |abs|sit up|leg raise/.test(t)) return 'abdominals';
  if (/run|treadmill|bike|cycling|rowing machine|elliptical|stair|walk|cardio/.test(t)) return 'cardio';
  return 'other';
}

export function computeStats(workouts, templates = {}, now = Date.now()) {
  const since = now - 365 * DAY;
  const ws = workouts
    .map((w) => ({ ...w, start: Date.parse(w.start_time), end: Date.parse(w.end_time) }))
    .filter((w) => Number.isFinite(w.start) && w.start >= since && w.start <= now)
    .sort((a, b) => a.start - b.start);

  const s = {
    now,
    workouts: ws.length,
    volumeKg: 0,
    sets: 0,
    reps: 0,
    warmupSets: 0,
    failureSets: 0,
    minutes: 0,
    groups: {},
    exercises: {},
    weekdays: Array(7).fill(0),
    early: 0,
    late: 0,
    titles: {},
    defaultTitled: 0,
    heaviest: { kg: 0, exercise: null },
    lastLeg: null,
    longestGapDays: 0,
  };
  if (!ws.length) return s;

  const sessionsByExercise = {}; // title -> [{t, bestKg}]
  let prev = null;

  for (const w of ws) {
    const mins = Number.isFinite(w.end) && w.end > w.start ? (w.end - w.start) / 60000 : 0;
    s.minutes += Math.min(mins, 300); // ignore timers left running for a day
    const d = new Date(w.start);
    s.weekdays[d.getDay()]++;
    const h = d.getHours();
    if (h < 7) s.early++;
    if (h >= 21) s.late++;
    const title = (w.title || '').trim();
    s.titles[title] = (s.titles[title] || 0) + 1;
    if (!title || DEFAULT_TITLE.test(title) || DEFAULT_TITLE_PL.test(title)) s.defaultTitled++;
    if (prev) s.longestGapDays = Math.max(s.longestGapDays, Math.floor((w.start - prev) / DAY));
    prev = w.start;

    for (const ex of w.exercises || []) {
      const tpl = templates[ex.exercise_template_id];
      const group = tpl?.primary_muscle_group || guessGroup(ex.title || '');
      let best = 0;
      let workSets = 0;
      for (const set of ex.sets || []) {
        if (set.type === 'warmup') { s.warmupSets++; continue; }
        if (set.type === 'failure') s.failureSets++;
        workSets++;
        const kg = set.weight_kg || 0;
        const reps = set.reps || 0;
        s.volumeKg += kg * reps;
        s.reps += reps;
        if (reps > 0 && kg > best) best = kg;
        if (reps > 0 && kg > s.heaviest.kg) s.heaviest = { kg, exercise: ex.title };
      }
      if (!workSets) continue;
      s.sets += workSets;
      s.groups[group] = (s.groups[group] || 0) + workSets;
      s.exercises[ex.title] = (s.exercises[ex.title] || 0) + workSets;
      if (LEGS.has(group)) s.lastLeg = w.start;
      if (best > 0) (sessionsByExercise[ex.title] ||= []).push({ t: w.start, kg: best });
    }
  }

  const first = ws[0].start;
  const last = ws[ws.length - 1].start;
  const weeks = Math.max(1, (now - first) / DAY / 7);
  const sum = (set) => Object.entries(s.groups).reduce((n, [g, c]) => n + (set.has(g) ? c : 0), 0);

  s.hours = s.minutes / 60;
  s.avgMinutes = s.minutes / ws.length;
  s.perWeek = ws.length / weeks;
  s.daysSinceLast = Math.floor((now - last) / DAY);
  s.longestGapDays = Math.max(s.longestGapDays, s.daysSinceLast);
  s.legSets = sum(LEGS);
  s.armSets = sum(ARMS);
  s.backSets = sum(BACK);
  s.chestSets = s.groups.chest || 0;
  s.absSets = s.groups.abdominals || 0;
  s.cardioSets = s.groups.cardio || 0;
  s.legPct = s.sets ? (100 * s.legSets) / s.sets : 0;
  s.absPct = s.sets ? (100 * s.absSets) / s.sets : 0;
  s.cardioPct = s.sets ? (100 * s.cardioSets) / s.sets : 0;
  s.daysSinceLeg = s.lastLeg ? Math.floor((now - s.lastLeg) / DAY) : null;
  s.earlyPct = (100 * s.early) / ws.length;
  s.latePct = (100 * s.late) / ws.length;
  s.defaultTitlePct = (100 * s.defaultTitled) / ws.length;
  s.topTitle = Object.entries(s.titles).sort((a, b) => b[1] - a[1])[0][0] || 'Workout';

  const fav = s.weekdays.indexOf(Math.max(...s.weekdays));
  s.favDay = WEEKDAYS[fav];
  s.favDayPct = (100 * s.weekdays[fav]) / ws.length;

  const ranked = Object.entries(s.exercises).sort((a, b) => b[1] - a[1]);
  s.distinctExercises = ranked.length;
  if (ranked.length) {
    s.topExercise = cleanName(ranked[0][0]);
    s.topExerciseSets = ranked[0][1];
    s.topExercisePct = (100 * ranked[0][1]) / s.sets;
  }

  s.progress = trackProgress(sessionsByExercise, now);
  return s;
}

// Compare a main lift's recent best with a few months ago.
function trackProgress(byExercise, now) {
  const candidates = Object.entries(byExercise)
    .filter(([, list]) => list.length >= 6)
    .sort((a, b) => (MAIN_LIFTS.test(b[0]) - MAIN_LIFTS.test(a[0])) || b[1].length - a[1].length);

  for (const [exercise, list] of candidates) {
    const maxIn = (from, to) => list.filter((x) => x.t >= from && x.t < to).reduce((m, x) => Math.max(m, x.kg), 0);
    const recent = maxIn(now - 30 * DAY, now + DAY);
    const before = maxIn(0, now - 30 * DAY);
    const earlier = maxIn(now - 150 * DAY, now - 60 * DAY);
    if (!recent || !before) continue;
    if (recent > before) return { kind: 'pr', exercise: cleanName(exercise), kg: recent, previousKg: before };
    if (earlier && recent < earlier) return { kind: 'regression', exercise: cleanName(exercise), kg: recent, previousKg: earlier, months: 3 };
    if (earlier && recent === earlier) return { kind: 'stall', exercise: cleanName(exercise), kg: recent, previousKg: earlier, months: 3 };
  }
  return null;
}
