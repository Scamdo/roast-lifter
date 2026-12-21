// Synthetic demo lifter "Alex": push/pull/legs, loves Monday bench, has quietly dropped legs.
// Clearly labelled as demo data in the UI.

const DAY = 86400000;

const T = {
  bench: { id: 'D-BENCH', title: 'Bench Press (Barbell)', group: 'chest' },
  incline: { id: 'D-INCL', title: 'Incline Bench Press (Dumbbell)', group: 'chest' },
  ohp: { id: 'D-OHP', title: 'Overhead Press (Barbell)', group: 'shoulders' },
  lateral: { id: 'D-LAT', title: 'Lateral Raise (Dumbbell)', group: 'shoulders' },
  pushdown: { id: 'D-PUSH', title: 'Triceps Pushdown', group: 'triceps' },
  row: { id: 'D-ROW', title: 'Bent Over Row (Barbell)', group: 'upper_back' },
  pulldown: { id: 'D-PULL', title: 'Lat Pulldown (Cable)', group: 'lats' },
  curl: { id: 'D-CURL', title: 'Bicep Curl (Dumbbell)', group: 'biceps' },
  hammer: { id: 'D-HAM', title: 'Hammer Curl (Dumbbell)', group: 'biceps' },
  squat: { id: 'D-SQ', title: 'Squat (Barbell)', group: 'quadriceps' },
  legpress: { id: 'D-LP', title: 'Leg Press (Machine)', group: 'quadriceps' },
  rdl: { id: 'D-RDL', title: 'Romanian Deadlift (Barbell)', group: 'hamstrings' },
};

export const demoTemplates = Object.fromEntries(
  Object.values(T).map((t) => [t.id, { id: t.id, title: t.title, primary_muscle_group: t.group }]),
);

function rng(seed) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

function ex(t, kg, reps, sets, warmup = false) {
  const list = [];
  if (warmup) list.push({ type: 'warmup', weight_kg: Math.round(kg * 0.5), reps: 10 });
  for (let i = 0; i < sets; i++) list.push({ type: 'normal', weight_kg: kg, reps });
  return { title: t.title, exercise_template_id: t.id, sets: list.map((s, i) => ({ index: i, ...s })) };
}

export function demoWorkouts(now = Date.now()) {
  const r = rng(42);
  const out = [];
  const start = now - 360 * DAY;
  let day = start;
  let n = 0;
  while (day < now - DAY) {
    const date = new Date(day);
    const dow = date.getDay();
    const ago = (now - day) / DAY;
    // Mostly Monday/Wednesday/Friday plus some Saturdays; a 3-week summer disappearance.
    const plan = dow === 1 || dow === 3 || dow === 5 || (dow === 6 && r() < 0.3);
    const holiday = ago > 170 && ago < 192;
    if (plan && !holiday && r() < 0.85) {
      const type = dow === 1 ? 'push' : ['push', 'pull', 'legs'][n % 3];
      // Legs quietly disappear for the last ~6 weeks.
      const kind = type === 'legs' && ago < 41 ? 'pull' : type;
      const hour = r() < 0.45 ? 6 : r() < 0.5 ? 18 : 19;
      const begin = new Date(date);
      begin.setHours(hour, Math.floor(r() * 50), 0, 0);
      const mins = 55 + Math.floor(r() * 50);
      // Bench climbs to 100 kg by mid-year, then sits there.
      const bench = Math.min(100, 80 + Math.floor((360 - ago) / 9) * 2.5);
      let exercises;
      if (kind === 'push') {
        exercises = [ex(T.bench, bench, 5, 4, r() < 0.3), ex(T.incline, 30, 10, 3), ex(T.ohp, 50, 8, 3), ex(T.lateral, 10, 15, 3), ex(T.pushdown, 25, 12, 3)];
      } else if (kind === 'pull') {
        exercises = [ex(T.pulldown, 60, 10, 3), ex(T.row, 60, 8, 3), ex(T.curl, 16, 12, 4), ex(T.hammer, 14, 12, 3), ex(T.curl, 14, 15, 2)];
      } else {
        exercises = [ex(T.squat, 90, 6, 3, true), ex(T.legpress, 160, 10, 2), ex(T.rdl, 80, 8, 2)];
      }
      const titled = r() < 0.6 ? (hour < 12 ? 'Morning Workout' : 'Evening Workout') : `${kind[0].toUpperCase()}${kind.slice(1)} Day`;
      out.push({
        id: `demo-${n}`,
        title: titled,
        start_time: begin.toISOString(),
        end_time: new Date(begin.getTime() + mins * 60000).toISOString(),
        exercises,
      });
      n++;
    }
    day += DAY;
  }
  return out.reverse(); // newest first, like the API
}
