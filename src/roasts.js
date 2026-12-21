// The joke database. Each "cut" is one thing we can roast you about.
// `score` says how roastable your data is (0 = skip, higher = juicier).
// `value`/`unit`/`label` is the number printed on the label. It always comes from stats.
// Lines are templates: {placeholders} are filled from `vars`.
// Doneness: medium (playful), welldone (savage), burnt (no mercy).

import { LOCALE, plural } from './i18n.js';
import { PL, PERSONAS_PL, VERDICT_PL } from './roasts.pl.js';

// Number format of the language being printed; buildRoast sets it.
let locale = LOCALE.en;
const num = (x) => x.toLocaleString(locale);
const dec = (x) => x.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const OBJECTS = [
  { kg: 0.35, one: 'iPhone', many: 'iPhones' },
  { kg: 70, one: 'average adult', many: 'average adults' },
  { kg: 300, one: 'vending machine', many: 'vending machines' },
  { kg: 450, one: 'grand piano', many: 'grand pianos' },
  { kg: 600, one: 'polar bear', many: 'polar bears' },
  { kg: 1500, one: 'hippo', many: 'hippos' },
  { kg: 5000, one: 'African elephant', many: 'African elephants' },
  { kg: 12000, one: 'double-decker bus', many: 'double-decker buses' },
  { kg: 150000, one: 'blue whale', many: 'blue whales' },
];

export function compare(kg) {
  // Biggest object that still gives a count of at least 3.
  const pick = [...OBJECTS].reverse().find((o) => kg / o.kg >= 3) || OBJECTS[0];
  const n = Math.round(kg / pick.kg);
  return `${n.toLocaleString('en-US')} ${n === 1 ? pick.one : pick.many}`;
}

export function weight(kg, unit = 'kg') {
  const v = unit === 'lbs' ? kg * 2.20462 : kg;
  const r = v >= 1000 ? Math.round(v) : Math.round(v * 10) / 10;
  return { n: num(r), u: unit === 'lbs' ? 'lb' : 'kg' };
}

const w = (kg, unit) => { const x = weight(kg, unit); return `${x.n}\u00a0${x.u}`; };
const pct = (x) => Math.round(x);

export const CUTS = [
  {
    id: `volume`,
    product: `Total tonnage`,
    score: (s) => (s.volumeKg > 0 ? 0.55 : 0),
    value: (s, u) => weight(s.volumeKg, u).n,
    unit: (s, u) => weight(s.volumeKg, u).u,
    label: `moved this year`,
    vars: (s, u) => ({ volume: w(s.volumeKg, u), comparison: compare(s.volumeKg), sets: s.sets }),
    bestBefore: `Your lower back`,
    lines: {
      medium: [
        `That's {comparison}. Somewhere a moving company is trying to recruit you.`,
        `{comparison}, lifted and gently put back down. Very polite of you.`,
        `You moved {comparison}. Your shopping bags have never felt safer.`,
      ],
      welldone: [
        `{comparison}. And you still ask for help carrying the sofa.`,
        `You lifted {comparison} just to put them back exactly where they were. Peak productivity.`,
        `{volume} moved. Not one kilogram of it was the laundry basket.`,
      ],
      burnt: [
        `{comparison}, all returned to the exact spot you found them. Sisyphus called. He thinks you need a hobby.`,
        `{volume}. Impressive, until you remember a forklift does that before lunch and never posts about it.`,
        `{sets} sets to move {comparison} nowhere. Even your sat nav would say you've arrived.`,
      ],
    },
  },
  {
    id: `legGap`,
    product: `Leg day, abandoned`,
    score: (s) => (s.daysSinceLeg >= 10 ? Math.min(1, 0.6 + s.daysSinceLeg / 100) : 0),
    value: (s) => String(s.daysSinceLeg),
    unit: () => `days`,
    label: `since your last leg day`,
    vars: (s) => ({ days: s.daysSinceLeg }),
    bestBefore: `Expired. Like your squat.`,
    lines: {
      medium: [
        `{days} days since leg day. Your quads think it was something they said.`,
        `Your legs have been on sabbatical for {days} days. They send postcards.`,
        `{days} days without legs. Even the squat rack stopped making eye contact.`,
      ],
      welldone: [
        `{days} days since leg day. Your quads have filed a missing person report.`,
        `{days} days. Your legs are now just a delivery system for your bench press.`,
        `You skip legs like a terms and conditions page. {days} days and counting.`,
      ],
      burnt: [
        `{days} days since leg day. Your upper body is writing cheques your legs can't cash.`,
        `{days} days. Scientists would like to study how you're still standing.`,
        `{days} days. The squat rack thinks you died. Honestly, so do your hamstrings.`,
      ],
    },
  },
  {
    id: `noLegs`,
    product: `Legs, never opened`,
    score: (s) => (s.workouts >= 8 && s.legSets === 0 ? 1 : 0),
    value: () => `0`,
    unit: () => `sets`,
    label: `of legs this year`,
    vars: (s) => ({ n: s.workouts }),
    bestBefore: `Not applicable`,
    lines: {
      medium: [
        `{n} workouts and zero leg sets. Bold to assume legs are optional.`,
        `Legs logged this year: none. They're still in the original packaging.`,
      ],
      welldone: [
        `{n} workouts. Zero legs. You're building a lightbulb and you're proud of it.`,
        `Zero leg sets. At this point your legs are purely decorative.`,
      ],
      burnt: [
        `{n} workouts, zero leg sets. You're not a lifter, you're a torso with a gym membership.`,
        `Zero. Not one leg set. Your calves have never once been informed that a gym exists.`,
      ],
    },
  },
  {
    id: `legShare`,
    product: `Leg ratio, lean`,
    score: (s) => (s.legSets > 0 && s.legPct < 18 && !(s.daysSinceLeg >= 10) ? 0.75 : 0),
    value: (s) => String(pct(s.legPct)),
    unit: () => `%`,
    label: `of your sets were legs`,
    vars: (s) => ({ p: pct(s.legPct) }),
    bestBefore: `Whenever you remember`,
    lines: {
      medium: [
        `Only {p}% of your sets were legs. Balance is a journey and you haven't left the car park.`,
        `{p}% legs. Your top half is carrying the team.`,
      ],
      welldone: [
        `{p}% legs. Built like a protein shaker: all lid, no base.`,
        `{p}% of your sets were legs. The other {q}% were a cry for attention.`,
      ],
      burnt: [
        `{p}% legs. From the waist down you're on a strict maintenance plan called "none".`,
        `{p}% legs. Your upper body sees your legs at family events and pretends not to know them.`,
      ],
    },
    extra: (s) => ({ q: 100 - pct(s.legPct) }),
  },
  {
    id: `favourite`,
    product: `Favourite cut`,
    score: (s) => (s.topExercise && s.topExercisePct >= 9 ? Math.min(0.9, 0.4 + s.topExercisePct / 40) : 0),
    value: (s) => num(s.topExerciseSets),
    unit: () => `sets`,
    label: (s) => `of ${s.topExercise}`,
    vars: (s) => ({ ex: s.topExercise, n: s.topExerciseSets, p: pct(s.topExercisePct), d: s.distinctExercises }),
    bestBefore: `Never. You'll never leave it.`,
    lines: {
      medium: [
        `{n} sets of {ex}. It's not a favourite anymore, it's a relationship.`,
        `You tried {d} exercises, but {ex} got {p}% of your love. The others noticed.`,
        `{ex} again. {n} sets. You two should get a joint account.`,
      ],
      welldone: [
        `{n} sets of {ex}. If it were a flat, you would owe it rent.`,
        `{ex}: {n} sets. It has quietly become your whole personality.`,
        `{n} sets of {ex}. That machine knows your Wi-Fi password.`,
      ],
      burnt: [
        `{n} sets of {ex}. Other exercises exist. Blink twice if this is a hostage situation.`,
        `{n} sets of {ex}. That isn't training, that's a parasocial relationship with equipment.`,
        `{p}% of everything you did was {ex}. Even a playlist on repeat has more variety.`,
      ],
    },
  },
  {
    id: `mondayChest`,
    product: `International Chest Day`,
    score: (s) => (s.favDay === `Monday` && s.favDayPct >= 22 ? 0.85 : 0),
    value: (s) => String(pct(s.favDayPct)),
    unit: () => `%`,
    label: `of workouts on a Monday`,
    vars: (s) => ({ p: pct(s.favDayPct) }),
    bestBefore: `Tuesday`,
    lines: {
      medium: [
        `{p}% of your workouts are on Monday. You're a fresh start every single week.`,
        `Monday is your big day. International Chest Day thanks you for your service.`,
      ],
      welldone: [
        `{p}% Mondays. Big plans every week. Then Wednesday happens.`,
        `Mondays: {p}%. You're a New Year resolution that resets weekly.`,
      ],
      burnt: [
        `{p}% Mondays. You don't have a training plan, you have a weekly guilt reflex.`,
        `Monday motivation, Tuesday regret, Wednesday through Sunday: witness protection.`,
      ],
    },
  },
  {
    id: `favDay`,
    product: `Weekly special`,
    score: (s) => (s.favDay !== `Monday` && s.favDayPct >= 26 ? 0.55 : 0),
    value: (s) => String(pct(s.favDayPct)),
    unit: () => `%`,
    label: (s) => `of workouts on a ${s.favDay}`,
    vars: (s) => ({ p: pct(s.favDayPct), day: s.favDay }),
    bestBefore: `Next week, same time`,
    lines: {
      medium: [
        `{p}% of your workouts happen on a {day}. Commitment issues? Not on {day}s.`,
        `{day} is your gym day. The other six are decorative.`,
      ],
      welldone: [
        `{p}% on a {day}. The rest of the week, you're a rumour.`,
        `{day}: {p}% of sessions. Your gym thinks you're a part-time employee.`,
      ],
      burnt: [
        `{p}% {day}s. That isn't a routine, that's a weekly cameo.`,
        `{day} lifter. Six days a week your muscles wonder if you're okay.`,
      ],
    },
  },
  {
    id: `early`,
    product: `Dawn patrol`,
    score: (s) => (s.earlyPct >= 30 ? 0.7 : 0),
    value: (s) => String(pct(s.earlyPct)),
    unit: () => `%`,
    label: `of workouts before 7 am`,
    vars: (s) => ({ p: pct(s.earlyPct) }),
    bestBefore: `Sunrise`,
    lines: {
      medium: [
        `{p}% of your workouts start before 7 am. The sun checks your app before it rises.`,
        `{p}% before 7 am. You've met the cleaning staff. You know their kids' names.`,
      ],
      welldone: [
        `{p}% before 7 am. You're not a morning person, you're a hostage of your own alarm.`,
        `{p}% before sunrise. Nobody at work believes you, and nobody asked.`,
      ],
      burnt: [
        `{p}% before 7 am. Nobody's that disciplined. What are you running from?`,
        `{p}% before sunrise. You'll mention it within four minutes of meeting anyone.`,
      ],
    },
  },
  {
    id: `late`,
    product: `Night shift`,
    score: (s) => (s.latePct >= 25 ? 0.7 : 0),
    value: (s) => String(pct(s.latePct)),
    unit: () => `%`,
    label: `of workouts after 9 pm`,
    vars: (s) => ({ p: pct(s.latePct) }),
    bestBefore: `Midnight`,
    lines: {
      medium: [
        `{p}% of your workouts start after 9 pm. A creature of the night, but make it deadlifts.`,
        `{p}% after 9 pm. The gym lights turn off and you take it personally.`,
      ],
      welldone: [
        `{p}% after 9 pm. Your sleep schedule has given up and moved out.`,
        `{p}% after dark. Normal people watch series at that hour. You watch the rest timer.`,
      ],
      burnt: [
        `{p}% after 9 pm. Lifting in an empty gym at night is either dedication or a red flag.`,
        `{p}% after dark. You're one bad decision away from benching in your pyjamas.`,
      ],
    },
  },
  {
    id: `long`,
    product: `Slow roast`,
    score: (s) => (s.avgMinutes >= 95 ? 0.75 : 0),
    value: (s) => String(Math.round(s.avgMinutes)),
    unit: () => `min`,
    label: `average workout`,
    vars: (s) => ({ m: Math.round(s.avgMinutes) }),
    bestBefore: `Eventually`,
    lines: {
      medium: [
        `{m} minutes per session. You don't go to the gym, you emigrate there.`,
        `{m} minutes on average. The front desk has started forwarding your post.`,
      ],
      welldone: [
        `{m} minutes average. How much of that was the rest timer and your phone?`,
        `{m} minutes. Some people train. You hold residency.`,
      ],
      burnt: [
        `{m} minutes. Your rest periods have rest periods.`,
        `{m} minutes a session. Your family has opened a missing person case and a gym tab.`,
      ],
    },
  },
  {
    id: `short`,
    product: `Flash fried`,
    score: (s) => (s.avgMinutes > 0 && s.avgMinutes < 40 ? 0.7 : 0),
    value: (s) => String(Math.round(s.avgMinutes)),
    unit: () => `min`,
    label: `average workout`,
    vars: (s) => ({ m: Math.round(s.avgMinutes) }),
    bestBefore: `{m} minutes after opening`,
    lines: {
      medium: [
        `{m} minutes per workout. In, out, nobody gets hurt. A gym speedrun.`,
        `{m} minutes. Efficient. Possibly suspicious.`,
      ],
      welldone: [
        `{m} minutes average. Your warm-up and your workout are the same event.`,
        `{m} minutes. You spend longer choosing a series to watch.`,
      ],
      burnt: [
        `{m} minutes. That isn't a workout, that's a parking ticket.`,
        `{m} minutes. The gym barely had time to judge you.`,
      ],
    },
  },
  {
    id: `gap`,
    product: `Longest shelf life`,
    score: (s) => (s.longestGapDays >= 14 ? Math.min(0.95, 0.5 + s.longestGapDays / 60) : 0),
    value: (s) => String(s.longestGapDays),
    unit: () => `days`,
    label: `longest break this year`,
    vars: (s) => ({ d: s.longestGapDays }),
    bestBefore: `Already passed`,
    lines: {
      medium: [
        `Your longest break: {d} days. Recovery matters. That was a lot of recovery.`,
        `{d} days off in one go. Your muscles thought it was a surprise holiday.`,
      ],
      welldone: [
        `{d} days without lifting. Your membership was basically a charitable donation.`,
        `{d} days. Your dumbbells started dating other people.`,
      ],
      burnt: [
        `{d} days off. The gym staff held a small memorial. There was cake. You wouldn't have had any.`,
        `{d} days. That was not a deload, that was a disappearance.`,
      ],
    },
  },
  {
    id: `machine`,
    product: `Prime cut, suspiciously consistent`,
    score: (s) => (s.perWeek >= 3.5 ? 0.65 : 0),
    value: (s) => dec(s.perWeek),
    unit: () => `/ week`,
    label: `workouts on average`,
    vars: (s) => ({ n: dec(s.perWeek), total: s.workouts }),
    bestBefore: `Never stops`,
    lines: {
      medium: [
        `{n} workouts a week. Impressive. Do you have a home, or just a locker?`,
        `{total} workouts this year. Your gym should name a bench after you.`,
      ],
      welldone: [
        `{n} a week. Everyone you know has heard about it. Twice.`,
        `{total} workouts. That isn't a hobby, that's a second job with worse pay.`,
      ],
      burnt: [
        `{n} workouts a week. Somewhere a therapist is waiting to hear what you're compensating for.`,
        `{total} workouts. Your personality is now 80% gym and 20% talking about the gym.`,
      ],
    },
  },
  {
    id: `comet`,
    product: `Seasonal produce`,
    score: (s) => (s.perWeek < 1.5 && s.workouts >= 5 ? 0.7 : 0),
    value: (s) => dec(s.perWeek),
    unit: () => `/ week`,
    label: `workouts on average`,
    vars: (s) => ({ n: dec(s.perWeek), total: s.workouts }),
    bestBefore: `Next January`,
    lines: {
      medium: [
        `{n} workouts a week. Consistent, the way a comet is consistent.`,
        `{total} workouts this year. Every one of them a special event.`,
      ],
      welldone: [
        `{n} a week. Your gym card has a tan line where your wallet keeps it.`,
        `{n} workouts a week. Your membership has better attendance than you do.`,
      ],
      burnt: [
        `{n} a week. You're not training, you're visiting.`,
        `{total} workouts in a year. The vending machine sees more regular visitors.`,
      ],
    },
  },
  {
    id: `stall`,
    product: `Plateau, aged`,
    score: (s) => (s.progress?.kind === `stall` ? 0.9 : 0),
    value: (s, u) => weight(s.progress.kg, u).n,
    unit: (s, u) => weight(s.progress.kg, u).u,
    label: (s) => `${s.progress.exercise}, same as 3 months ago`,
    vars: (s, u) => ({ ex: s.progress.exercise, kg: w(s.progress.kg, u) }),
    bestBefore: `It hasn't moved either`,
    lines: {
      medium: [
        `{ex} stuck at {kg}. It's not a plateau, it's a scenic viewpoint.`,
        `{kg} on {ex}, three months running. Stability is a virtue.`,
      ],
      welldone: [
        `{ex}: {kg} three months ago, {kg} today. The bar is loyal. So are you. Sadly.`,
        `{kg} on {ex} for three months. You're not progressing, you're maintaining a tradition.`,
      ],
      burnt: [
        `{ex} at {kg} for three months. Even your bank interest moves faster.`,
        `{kg}. Again. {ex} has seen more of you than your family, and it's just as unimpressed.`,
      ],
    },
  },
  {
    id: `regression`,
    product: `Shrinkflation`,
    score: (s) => (s.progress?.kind === `regression` ? 0.95 : 0),
    value: (s, u) => weight(s.progress.kg, u).n,
    unit: (s, u) => weight(s.progress.kg, u).u,
    label: (s, u) => `${s.progress.exercise}, down from ${w(s.progress.previousKg, u)}`,
    vars: (s, u) => ({ ex: s.progress.exercise, kg: w(s.progress.kg, u), old: w(s.progress.previousKg, u) }),
    bestBefore: `A few months ago`,
    lines: {
      medium: [
        `{ex}: {old} then, {kg} now. Same great taste, smaller package.`,
        `{ex} went from {old} to {kg}. Bold strategy: progressive underload.`,
      ],
      welldone: [
        `{ex} dropped from {old} to {kg}. The bar didn't get heavier. Think about it.`,
        `{old} to {kg} on {ex}. You're getting stronger, just in the other direction.`,
      ],
      burnt: [
        `{ex}: {old} down to {kg}. Your strength is following the same plan as your motivation.`,
        `From {old} to {kg}. If this were a stock, you would have been told to sell.`,
      ],
    },
  },
  {
    id: `pr`,
    product: `Fresh cut`,
    score: (s) => (s.progress?.kind === `pr` ? 0.8 : 0),
    value: (s, u) => weight(s.progress.kg, u).n,
    unit: (s, u) => weight(s.progress.kg, u).u,
    label: (s) => `${s.progress.exercise}, new best`,
    vars: (s, u) => ({ ex: s.progress.exercise, kg: w(s.progress.kg, u) }),
    bestBefore: `Until you tell someone`,
    lines: {
      medium: [
        `New {ex} best: {kg}. Look at you. Don't let it go to your head. Too late.`,
        `{kg} on {ex}. Genuinely good. We're as surprised as you are.`,
      ],
      welldone: [
        `{kg} on {ex}. You'll mention this unprompted for six weeks.`,
        `New best: {kg}. Your group chat has already muted you.`,
      ],
      burnt: [
        `{kg} {ex}. Congratulations. Nobody asked, and you'll tell them anyway.`,
        `{kg}. One good day and suddenly you're giving form advice to strangers.`,
      ],
    },
  },
  {
    id: `curlBro`,
    product: `Curl bro special`,
    score: (s) => (s.armSets > s.backSets && s.armSets >= 20 ? 0.8 : 0),
    value: (s) => num(s.armSets),
    unit: () => `sets`,
    label: (s) => `of arms vs ${s.backSets} of back`,
    vars: (s) => ({ a: s.armSets, b: s.backSets }),
    bestBefore: `Beach season`,
    lines: {
      medium: [
        `{a} arm sets, {b} back sets. Your priorities are clear and they are biceps.`,
        `More arms than back. A tank top is clearly part of the plan.`,
      ],
      welldone: [
        `{a} sets of arms, {b} of back. You train what you can see in the mirror. Very honest.`,
        `Arms {a}, back {b}. Your back is held together by vibes.`,
      ],
      burnt: [
        `{a} arm sets vs {b} back sets. Your posture has entered the chat and it's not happy.`,
        `Arms {a}, back {b}. You don't have a training split, you have a mirror.`,
      ],
    },
  },
  {
    id: `noCardio`,
    product: `Cardio-free range`,
    score: (s) => (s.workouts >= 10 && s.cardioSets === 0 ? 0.6 : 0),
    value: () => `0`,
    unit: () => `sets`,
    label: `of cardio logged`,
    vars: () => ({}),
    bestBefore: `Two flights of stairs`,
    lines: {
      medium: [
        `Zero cardio logged. The treadmill is just a very expensive coat rack to you.`,
        `No cardio this year. Bold, minimalist, slightly out of breath.`,
      ],
      welldone: [
        `Zero cardio. You lift like a champion and climb stairs like a phone on 2%.`,
        `Cardio: none. Your idea of a sprint is reaching the bench before someone else.`,
      ],
      burnt: [
        `Zero cardio. Strong enough to carry a fridge, not fit enough to carry it up a floor.`,
        `No cardio at all. Your lungs are purely a storage space.`,
      ],
    },
  },
  {
    id: `cardioTourist`,
    product: `Treadmill tourist`,
    score: (s) => (s.cardioPct >= 40 ? 0.7 : 0),
    value: (s) => String(pct(s.cardioPct)),
    unit: () => `%`,
    label: `of your sets were cardio`,
    vars: (s) => ({ p: pct(s.cardioPct) }),
    bestBefore: `5 km from now`,
    lines: {
      medium: [
        `{p}% cardio. You downloaded a lifting app to log running. Iconic.`,
        `{p}% of your sets were cardio. The weights section is just scenery for you.`,
      ],
      welldone: [
        `{p}% cardio. You're a runner who wandered into a lifting app and stayed.`,
        `{p}% cardio. The dumbbells aren't scary, they just look like that.`,
      ],
      burnt: [
        `{p}% cardio. A lifting app watching you walk on a treadmill is a cry for help.`,
        `{p}% cardio. You lift the way tourists speak the local language.`,
      ],
    },
  },
  {
    id: `titles`,
    product: `Unbranded generic`,
    score: (s) => (s.defaultTitlePct >= 50 && s.workouts >= 8 ? 0.6 : 0),
    value: (s) => String(pct(s.defaultTitlePct)),
    unit: () => `%`,
    label: `of workouts left with the default name`,
    vars: (s) => ({ p: pct(s.defaultTitlePct), t: s.topTitle || `Morning Workout` }),
    bestBefore: `Unnamed`,
    lines: {
      medium: [
        `{p}% of your workouts are called "{t}" or similar. Creativity was not on the programme.`,
        `"{t}", again. A true poet of the gym.`,
      ],
      welldone: [
        `{p}% default names. You named your dog with more effort than this.`,
        `"{t}". Gripping title. Cannot wait for the sequel, "{t}".`,
      ],
      burnt: [
        `{p}% of workouts left as "{t}". Your effort and your titles are finally aligned.`,
        `"{t}". Even the app is embarrassed to have suggested it this often.`,
      ],
    },
  },
  {
    id: `abs`,
    product: `Core, allegedly`,
    score: (s) => (s.workouts >= 10 && s.absPct < 3 ? 0.5 : 0),
    value: (s) => String(s.absSets),
    unit: () => `sets`,
    label: `of abs this year`,
    vars: (s) => ({ n: s.absSets }),
    bestBefore: `Summer, as usual`,
    lines: {
      medium: [
        `{n} sets of abs all year. They're in there somewhere. Allegedly.`,
        `{n} ab sets. Your core strength is mostly self-belief.`,
      ],
      welldone: [
        `{n} ab sets. Your six-pack is a rumour you started yourself.`,
        `{n} sets of abs. Planning to start in June, as tradition demands.`,
      ],
      burnt: [
        `{n} ab sets this year. Your core is held together by the waistband of your shorts.`,
        `{n} sets. Your abs have never been formally introduced to you.`,
      ],
    },
  },
  {
    id: `noWarmup`,
    product: `Served cold`,
    score: (s) => (s.workouts >= 10 && s.warmupSets === 0 ? 0.55 : 0),
    value: () => `0`,
    unit: () => `sets`,
    label: `of warm-up logged`,
    vars: () => ({}),
    bestBefore: `Before it pulls`,
    lines: {
      medium: [
        `Zero warm-up sets logged. Straight in, cold, like a dip in the Baltic.`,
        `No warm-ups logged. Either you skip them or you're too proud to admit the empty bar.`,
      ],
      welldone: [
        `Zero warm-ups. Your joints are keeping receipts.`,
        `No warm-up sets. You treat stretching like reading the instructions.`,
      ],
      burnt: [
        `Zero warm-ups logged. Your hamstrings are just waiting for the right moment.`,
        `No warm-up, ever. A bold strategy from someone who groans getting off the sofa.`,
      ],
    },
  },
  {
    id: `hours`,
    product: `Time served`,
    score: (s) => (s.hours >= 20 ? 0.45 : 0),
    value: (s) => num(Math.round(s.hours)),
    unit: () => `hours`,
    label: `in the gym this year`,
    vars: (s) => ({ h: Math.round(s.hours), films: Math.round(s.hours / 11.4), wd: Math.round(s.hours / 8) }),
    bestBefore: `Time well spent. Probably.`,
    lines: {
      medium: [
        `{h} hours lifting. You could have learned Italian. Badly, but still.`,
        `{h} hours this year. That's {films} extended fantasy trilogies of grunting.`,
      ],
      welldone: [
        `{h} hours. Imagine what you could have achieved. Now look at your {ex}.`,
        `{h} hours of lifting, and roughly 40% of it was choosing a song.`,
      ],
      burnt: [
        `{h} hours. That's {wd} working days, spent picking things up and putting them down.`,
        `{h} hours in the gym. Somewhere, a career you could have had is crying.`,
      ],
    },
    extra: (s) => ({ ex: s.topExercise || `progress` }),
  },
];

// The closing card: a verdict based on your juiciest cut.
const PERSONAS = {
  legGap: `The Leg Day Fugitive`,
  noLegs: `The Upper Body Specialist`,
  legShare: `The Lightbulb`,
  favourite: `The One-Exercise Wonder`,
  mondayChest: `The Monday Chest Disciple`,
  favDay: `The Weekly Cameo`,
  early: `The 5 AM Cult Member`,
  late: `The Night Shift`,
  long: `The Gym Resident`,
  short: `The Speedrunner`,
  gap: `The Ghost Member`,
  machine: `The Machine`,
  comet: `The Comet`,
  stall: `The Plateau Tourist`,
  regression: `The Reverse Progression`,
  pr: `The Humble Bragger`,
  curlBro: `The Curl Bro`,
  noCardio: `The Out-of-Breath Strongman`,
  cardioTourist: `The Treadmill Tourist`,
  titles: `The Morning Workout`,
  abs: `The Six-Pack Rumour`,
  noWarmup: `The Cold Starter`,
  hours: `The Lifer`,
  volume: `The Forklift`,
};

const VERDICT = {
  medium: [
    `Overall: a decent cut with room to improve. Keep lifting, maybe fix that one thing.`,
    `Verdict: solid. Slightly overcooked in places. We've all been there.`,
  ],
  welldone: [
    `Verdict: you lift, technically. Fix the obvious and come back for a second helping.`,
    `Overall: well done, in the cooking sense, not the praise sense.`,
  ],
  burnt: [
    `Verdict: burnt to a crisp. Scrape off the black bits and try again next year.`,
    `Overall: we've seen worse. Not often, but we have.`,
  ],
};

// Deterministic random so the same "shuffle" number always gives the same roast.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// {name} prints a value; {name|one|few|many} prints a number with its Polish plural form.
const fill = (tpl, vars) => tpl.replace(/\{(\w+)(?:\|([^|}]*)\|([^|}]*)\|([^|}]*))?\}/g, (all, k, one, few, many) => {
  const v = vars[k];
  if (v === undefined || v === null) return all;
  const text = typeof v === 'number' ? num(v) : v;
  return one === undefined ? text : `${text} ${plural(v, one, few, many)}`;
});
const val = (x, s, u) => (typeof x === 'function' ? x(s, u) : x);

// Everything printed for one cut, in one language.
export function printCut(c, stats, { doneness = 'welldone', unit = 'kg', lang = 'en', pick = 0 } = {}) {
  locale = LOCALE[lang];
  const t = lang === 'pl' ? PL[c.id] : c;
  const vars = { ...c.vars(stats, unit), ...c.extra?.(stats, unit), ...(lang === 'pl' ? t.vars?.(stats, unit) : {}) };
  const options = t.lines[doneness];
  return {
    id: c.id,
    product: t.product,
    value: c.value(stats, unit),
    unit: (t.unit || c.unit)(stats, unit),
    label: fill(val(t.label, stats, unit), vars),
    line: fill(options[Math.floor(pick * options.length)], vars),
    bestBefore: fill(t.bestBefore, vars),
  };
}

export function buildRoast(stats, { doneness = 'welldone', unit = 'kg', seed = 1, max = 8, lang = 'en' } = {}) {
  if (stats.workouts < 3) return { cards: [], enough: false };
  const rand = rng(seed);
  // Tonnage always opens the roast; the juiciest cuts follow.
  const scored = CUTS.map((c) => ({ c, score: c.score(stats) + rand() * 0.15 }))
    .filter((x) => x.score > 0.15);
  const opener = scored.filter((x) => x.c.id === 'volume');
  const rest = scored.filter((x) => x.c.id !== 'volume').sort((a, b) => b.score - a.score);
  const ranked = [...opener, ...rest].slice(0, max - 1);
  const cards = ranked.map(({ c }) => printCut(c, stats, { doneness, unit, lang, pick: rand() }));

  const top = ranked.find((x) => x.c.id !== 'volume')?.c.id || 'volume';
  const pl = lang === 'pl';
  const verdicts = (pl ? VERDICT_PL : VERDICT)[doneness];
  cards.push({
    id: 'verdict',
    product: pl ? VERDICT_PL.product : `Chef's verdict`,
    value: (pl ? PERSONAS_PL : PERSONAS)[top],
    unit: '',
    label: pl ? fill(VERDICT_PL.label, { n: stats.workouts }) : `${stats.workouts} workouts reviewed`,
    line: verdicts[Math.floor(rand() * verdicts.length)],
    bestBefore: pl ? VERDICT_PL.bestBefore : 'Serve immediately',
    verdict: true,
  });
  return { cards, enough: true };
}
