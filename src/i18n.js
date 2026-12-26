// All interface and label texts in both languages. Jokes live in roasts.js (EN) and roasts.pl.js (PL).

// Polish needs three forms: 1 seria, 2 serie, 5 serii.
export function plural(n, one, few, many) {
  if (n === 1) return one;
  const d = n % 10;
  const h = n % 100;
  return Number.isInteger(n) && d >= 2 && d <= 4 && !(h >= 12 && h <= 14) ? few : many;
}

export const LOCALE = { en: 'en-US', pl: 'pl-PL' };

export const DONENESS = {
  en: { medium: 'Medium', welldone: 'Well Done', burnt: 'Burnt' },
  pl: { medium: 'Średnio', welldone: 'Mocno', burnt: 'Spalone' },
};

export const CARD = {
  en: {
    tagline: 'Fresh cuts from your training log',
    roasted: 'Roasted',
    packed: 'Packed on',
    doneness: 'Doneness',
    cut: 'Cut',
    of: 'of',
    net: 'Net',
    certified: 'Certified as',
    bestBefore: 'Best before',
    footer: 'Get roasted at',
    real: 'Made from real Hevy workout data. Not affiliated with Hevy.',
    demo: 'Demo lifter, made-up workouts. Not affiliated with Hevy.',
    dateLocale: 'en-GB',
  },
  pl: {
    tagline: 'Świeże kawałki z Twoich treningów',
    roasted: 'Wysmażone',
    packed: 'Pakowano',
    doneness: 'Wysmażenie',
    cut: 'Kawałek',
    of: 'z',
    net: 'Netto',
    certified: 'Przyznany tytuł',
    bestBefore: 'Najlepiej spożyć przed',
    footer: 'Twój roast czeka na',
    real: 'Z prawdziwych treningów w Hevy. Projekt niezależny od Hevy.',
    demo: 'Demo na zmyślonych treningach. Projekt niezależny od Hevy.',
    dateLocale: 'pl-PL',
  },
};

export const UI = {
  en: {
    title: 'Roast Lifter: your Hevy workouts, roasted',
    h1a: 'Your workouts,',
    h1b: 'roasted.',
    lede: "Connect your Hevy account. We read your last 12 months of training and print a butcher's label for every bad habit we find. Then you share it, and pretend it's fine.",
    legend: 'How do you like it?',
    medium: 'Playful',
    welldone: 'Savage',
    burnt: 'No mercy',
    connect: 'Connect Hevy and roast me',
    demo: 'Try it with demo data',
    privacy: 'Read-only access. Your workouts are processed in your browser and never stored. No AI reads your data.',
    roastTitle: 'Freshly roasted',
    doneness: 'Doneness',
    shuffle: 'Roast me again',
    foot1: 'Roast Lifter reads your workouts through the official Hevy API with your permission. Nothing is saved on our side, and signing out deletes the session.',
    foot2: 'Not affiliated with or endorsed by Hevy. Demo mode uses made-up workouts.',
    privacyLink: 'Privacy policy',
    language: 'Language',
    startOver: 'Start over',
    signOut: 'Sign out',
    save: 'Save image',
    share: 'Share',
    shareText: 'I got roasted by my own workout log.',
    sub: (n, demo) => `${n} workouts from the last 12 months${demo ? ' (demo lifter, made-up data)' : ''}. Save or share any label below.`,
    tooFew: 'Not enough meat on the bone yet: we need at least 3 workouts from the last 12 months. Go lift something and come back.',
    connected: 'Connected. Weighing your workouts...',
    weighing: (n) => `Weighing your workouts... ${n} so far`,
    ended: 'Your Hevy session ended. Connect again to get roasted.',
    failed: (m) => `Something went wrong while reading Hevy (${m}). Try again in a minute.`,
    denied: 'No problem. You did not connect Hevy, so nothing was read.',
    state: 'That sign-in link expired. Try connecting again.',
    token: 'Hevy did not hand over access. Try again in a minute.',
    unknown: 'Something went wrong. Try again.',
  },
  pl: {
    title: 'Roast Lifter: Twoje treningi z Hevy na ruszcie',
    h1a: 'Twoje treningi',
    h1b: 'na ruszcie.',
    lede: 'Połącz konto Hevy. Przejrzymy Twoje treningi z ostatnich 12 miesięcy i każdy zły nawyk dostanie etykietę jak z mięsnego. Potem ją udostępnisz i będziesz udawać, że to nic takiego.',
    legend: 'Jak wysmażyć?',
    medium: 'Łagodnie',
    welldone: 'Złośliwie',
    burnt: 'Bez litości',
    connect: 'Połącz Hevy i na ruszt',
    demo: 'Zobacz demo',
    privacy: 'Dostęp tylko do odczytu. Treningi przeliczamy w Twojej przeglądarce i nigdzie ich nie zapisujemy. Żadne AI ich nie czyta.',
    roastTitle: 'Prosto z rusztu',
    doneness: 'Wysmażenie',
    shuffle: 'Jeszcze raz',
    foot1: 'Roast Lifter czyta Twoje treningi przez oficjalne API Hevy, za Twoją zgodą. Niczego u siebie nie zapisujemy, a wylogowanie usuwa sesję.',
    foot2: 'Projekt niezależny, niepowiązany z Hevy. Demo korzysta ze zmyślonych treningów.',
    privacyLink: 'Polityka prywatności',
    language: 'Język',
    startOver: 'Wróć',
    signOut: 'Wyloguj',
    save: 'Zapisz obraz',
    share: 'Udostępnij',
    shareText: 'Mój własny dziennik treningowy właśnie mnie zroastował.',
    sub: (n, demo) => `${n} ${plural(n, 'trening', 'treningi', 'treningów')} z ostatnich 12 miesięcy${demo ? ' (demo, dane zmyślone)' : ''}. Każdą etykietę możesz zapisać albo udostępnić.`,
    tooFew: 'Za mało mięsa na ruszt. Potrzebujemy co najmniej 3 treningów z ostatnich 12 miesięcy. Idź coś podnieść i wróć.',
    connected: 'Połączono. Ważymy Twoje treningi...',
    weighing: (n) => `Ważymy Twoje treningi... na razie ${n}`,
    ended: 'Sesja Hevy wygasła. Połącz się jeszcze raz.',
    failed: (m) => `Nie udało się odczytać danych z Hevy (${m}). Spróbuj za minutę.`,
    denied: 'Nie ma sprawy. Hevy nie zostało połączone, więc niczego nie odczytaliśmy.',
    state: 'Link do logowania wygasł. Połącz się jeszcze raz.',
    token: 'Hevy nie przyznało dostępu. Spróbuj za minutę.',
    unknown: 'Coś poszło nie tak. Spróbuj jeszcze raz.',
  },
};
