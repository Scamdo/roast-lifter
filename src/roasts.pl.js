// Polish joke database: same cuts (ids, scores, numbers) as roasts.js, texts written for Polish.
// {n|seria|serie|serii} prints the number with the right plural form.
// Keep lines gender-neutral (no "podniosłeś/podniosłaś"). Exercise names stay as Hevy sends them.
import { plural } from './i18n.js';

const OBJECTS = [
  { kg: 0.2, forms: ['iPhone', "iPhone'y", "iPhone'ów"] },
  { kg: 70, forms: ['pralka', 'pralki', 'pralek'] },
  { kg: 450, forms: ['fortepian', 'fortepiany', 'fortepianów'] },
  { kg: 600, forms: ['maluch', 'maluchy', 'maluchów'] },
];

export function comparePl(kg) {
  const pick = [...OBJECTS].reverse().find((o) => kg / o.kg >= 3) || OBJECTS[0];
  const n = Math.round(kg / pick.kg);
  return `${n.toLocaleString('pl-PL')} ${plural(n, ...pick.forms)}`;
}

const DAYS = {
  Monday: ['poniedziałek', 'w poniedziałek'],
  Tuesday: ['wtorek', 'we wtorek'],
  Wednesday: ['środa', 'w środę'],
  Thursday: ['czwartek', 'w czwartek'],
  Friday: ['piątek', 'w piątek'],
  Saturday: ['sobota', 'w sobotę'],
  Sunday: ['niedziela', 'w niedzielę'],
};
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const sets = (n) => plural(n, 'seria', 'serie', 'serii');
const days = (n) => plural(n, 'dzień', 'dni', 'dni');

export const PL = {
  volume: {
    product: 'Tonaż całkowity',
    label: 'w ostatnie 12 miesięcy',
    vars: (s) => ({ comparison: comparePl(s.volumeKg) }),
    bestBefore: 'Wizytą u fizjo',
    lines: {
      medium: [
        '{comparison} w górę i grzecznie z powrotem na miejsce. Pełna kultura.',
        'To jakieś {comparison}. Firma od przeprowadzek już szuka Twojego numeru.',
        '{volume}. Zakupy z auta na jeden raz to przy tym rozgrzewka.',
      ],
      welldone: [
        '{comparison}. A przy wnoszeniu kanapy nagle boli bark.',
        '{comparison} w górę, {comparison} w dół. Bilans prac: zero.',
        '{volume} przerzucone. Ani jeden kilogram nie był koszem z praniem.',
      ],
      burnt: [
        '{comparison} i wszystko stoi tam, gdzie stało. Syzyf dzwonił, prosi o rozsądek.',
        '{volume}. Wózek widłowy robi tyle do obiadu i nie wrzuca z tego relacji.',
        '{sets|seria|serie|serii} i {volume}, a ciężary dalej leżą tam, gdzie leżały. Budżetówka jest pod wrażeniem.',
      ],
    },
  },
  legGap: {
    product: 'Nogi, porzucone',
    unit: (s) => days(s.daysSinceLeg),
    label: 'od ostatniego treningu nóg',
    bestBefore: 'Już po terminie',
    lines: {
      medium: [
        '{days|dzień|dni|dni} bez nóg. Czworogłowe pytają, czy powiedziały coś nie tak.',
        'Twoje nogi są na urlopie od {days|dnia|dni|dni}. Przysyłają pocztówki.',
        '{days|dzień|dni|dni} bez nóg. Klatka do przysiadów przestała mówić „cześć”.',
      ],
      welldone: [
        '{days|dzień|dni|dni} bez nóg. Czworogłowe zgłosiły zaginięcie właściciela.',
        '{days|dzień|dni|dni}. Nogi służą Ci już tylko do dojścia na ławeczkę.',
        'Omijasz nogi jak regulamin przy instalacji. Bez czytania, od {days|dnia|dni|dni}.',
      ],
      burnt: [
        '{days|dzień|dni|dni} bez nóg. Góra bierze kredyty, których dół nie spłaci.',
        '{days|dzień|dni|dni}. Stojak do przysiadów zapalił już znicz.',
        '{days|dzień|dni|dni} bez nóg. ZUS przyznałby im rentę bez komisji.',
      ],
    },
  },
  noLegs: {
    product: 'Nogi, nieotwierane',
    unit: () => 'serii',
    label: 'na nogi w ostatnie 12 miesięcy',
    bestBefore: 'Nie dotyczy',
    lines: {
      medium: [
        '{n|trening|treningi|treningów} i zero serii na nogi. Odważne założenie, że to wyposażenie opcjonalne.',
        'Nogi w dzienniku: brak. Dalej w oryginalnej folii.',
      ],
      welldone: [
        '{n|trening|treningi|treningów}, nogi zero. Budowa domu od drugiego piętra.',
        'Zero serii na nogi. Na tym etapie pełnią funkcję stojaka.',
      ],
      burnt: [
        '{n|trening|treningi|treningów} i ani jednej serii na nogi. Karnet powinien kosztować połowę.',
        'Zero. Twoje łydki nie wiedzą, że masz karnet. I nikt nie ma odwagi im powiedzieć.',
      ],
    },
  },
  legShare: {
    product: 'Nogi, wersja light',
    label: 'serii poszło na nogi',
    bestBefore: 'Kiedy Ci się przypomni',
    lines: {
      medium: [
        'Tylko {p}% serii na nogi. Równowaga to podróż, a Ty dalej szukasz kluczyków.',
        '{p}% na nogi. Góra robi cały projekt, dół tylko się podpisał.',
      ],
      welldone: [
        '{p}% na nogi. Reszta, czyli {q}%, poszła na to, co widać na zdjęciu.',
        '{p}% serii na nogi. Tyle to się robi, żeby trener dał spokój.',
      ],
      burnt: [
        '{p}% na nogi. To nie trening, to napiwek.',
        '{p}% na nogi. Góra udaje na weselach, że ich nie zna.',
      ],
    },
  },
  favourite: {
    product: 'Ulubiony kawałek',
    unit: (s) => sets(s.topExerciseSets),
    label: 'ćwiczenia {ex}',
    bestBefore: 'Nigdy. To na zawsze.',
    lines: {
      medium: [
        '{ex}: {n|seria|serie|serii}. To już nie ulubione ćwiczenie, to związek.',
        '{d|ćwiczenie|ćwiczenia|ćwiczeń} w dzienniku, a {p}% serii zgarnia {ex}. Reszta to widzi.',
        'Znowu {ex}. {n|seria|serie|serii}. Pora na wspólne konto w banku.',
      ],
      welldone: [
        '{ex}, {n|seria|serie|serii}. Gdyby to było mieszkanie, kredyt byłby już spłacony.',
        '{ex}: {n|seria|serie|serii}. Po cichu zastąpiło Ci osobowość.',
        '{n|seria|serie|serii} i ciągle {ex}. Ten sprzęt zna Twoje hasło do Wi-Fi.',
      ],
      burnt: [
        '{ex}, {n|seria|serie|serii}. Istnieją inne ćwiczenia. Mrugnij dwa razy, jeśli ktoś Cię zmusza.',
        '{n|seria|serie|serii} i dalej {ex}. Sąd uznałby to za nękanie sprzętu.',
        '{p}% wszystkich serii to {ex}. Radio puszcza „Last Christmas” z większym umiarem.',
      ],
    },
  },
  mondayChest: {
    product: 'Poniedziałek, dzień klaty',
    label: 'treningów w poniedziałek',
    bestBefore: 'Wtorkiem',
    lines: {
      medium: [
        '{p}% treningów w poniedziałek. Nowe życie, co tydzień od nowa.',
        'Poniedziałek to Twój dzień. Kolejka do ławeczki pozdrawia.',
      ],
      welldone: [
        '{p}% w poniedziałki. Wielkie plany, a potem przychodzi środa.',
        '{p}% w poniedziałki. Postanowienie noworoczne w wersji tygodniowej.',
      ],
      burnt: [
        '{p}% w poniedziałki. To nie plan treningowy, to pokuta za weekend.',
        'Poniedziałek: bestia. Od wtorku: program ochrony świadków.',
      ],
    },
  },
  favDay: {
    product: 'Danie dnia',
    label: 'treningów {onDay}',
    vars: (s) => ({ day: cap(DAYS[s.favDay][0]), onDay: DAYS[s.favDay][1] }),
    bestBefore: 'Za tydzień, ta sama pora',
    lines: {
      medium: [
        '{p}% treningów {onDay}. Masz problem ze zobowiązaniami? Tego dnia nie.',
        '{day} to dzień siłowni. Pozostałe sześć jest dla dekoracji.',
      ],
      welldone: [
        '{p}% {onDay}. Przez resztę tygodnia jesteś legendą miejską.',
        '{day}: {p}% treningów. Recepcja myśli, że masz tu dyżur.',
      ],
      burnt: [
        '{p}% {onDay}. To nie rutyna, to występ gościnny.',
        '{day} i koniec. Przez sześć dni mięśnie dzwonią po szpitalach.',
      ],
    },
  },
  early: {
    product: 'Patrol o świcie',
    label: 'treningów przed 7 rano',
    bestBefore: 'Wschodem słońca',
    lines: {
      medium: [
        '{p}% treningów przed 7 rano. Słońce pyta Cię, czy może już wstać.',
        '{p}% przed 7 rano. Z ekipą sprzątającą jesteście już na „ty”.',
      ],
      welldone: [
        '{p}% przed 7 rano. To nie dyscyplina, to budzik wziął zakładnika.',
        '{p}% przed 7 rano. W pracy nikt nie pytał, a i tak wszyscy wiedzą.',
      ],
      burnt: [
        '{p}% przed 7 rano. Nikt normalny tak nie robi. Przed kim uciekasz?',
        '{p}% przed 7 rano. Piekarze współczują.',
      ],
    },
  },
  late: {
    product: 'Nocna zmiana',
    label: 'treningów po 21',
    bestBefore: 'Północą',
    lines: {
      medium: [
        '{p}% treningów po 21. Kopciuszek też musiał zdążyć przed północą.',
        '{p}% po 21. Gasną światła, a Ty bierzesz to do siebie.',
      ],
      welldone: [
        '{p}% po 21. Twój sen spakował się i wyprowadził.',
        '{p}% po 21. Ludzie oglądają seriale, a Ty odliczanie przerwy.',
      ],
      burnt: [
        '{p}% po 21. Ochroniarz widuje Cię częściej niż własną rodzinę.',
        '{p}% po 21. Jeszcze trochę i zaczniesz wyciskać w piżamie.',
      ],
    },
  },
  long: {
    product: 'Wolno pieczone',
    label: 'średni trening',
    bestBefore: 'Końcem świata',
    lines: {
      medium: [
        '{m|minuta|minuty|minut} na trening. Na siłownię się chodzi, a Ty tam emigrujesz.',
        'Średnio {m|minuta|minuty|minut}. Listonosz zostawia Ci awizo w recepcji.',
      ],
      welldone: [
        '{m|minuta|minuty|minut}. Ile z tego to trening, a ile telefon?',
        '{m|minuta|minuty|minut}. Inni trenują, a Ty masz tu meldunek.',
      ],
      burnt: [
        '{m|minuta|minuty|minut}. Twoje przerwy mają własne przerwy.',
        '{m|minuta|minuty|minut} na trening. Ławeczka przeszła na Ciebie przez zasiedzenie.',
      ],
    },
  },
  short: {
    product: 'Szybki smaż',
    label: 'średni trening',
    bestBefore: 'Końcem piosenki',
    lines: {
      medium: [
        '{m|minuta|minuty|minut} na trening. Wejście, wyjście, nikt nie ucierpiał.',
        '{m|minuta|minuty|minut}. Sprawnie. Aż podejrzanie.',
      ],
      welldone: [
        'Średnio {m|minuta|minuty|minut}. Rozgrzewka i trening to u Ciebie jedno wydarzenie.',
        '{m|minuta|minuty|minut}. Dłużej wybierasz serial.',
      ],
      burnt: [
        '{m|minuta|minuty|minut}. To nie trening, to postój na światłach awaryjnych.',
        '{m|minuta|minuty|minut}. Siłownia nawet nie zdążyła Cię ocenić.',
      ],
    },
  },
  gap: {
    product: 'Długa data ważności',
    unit: (s) => days(s.longestGapDays),
    label: 'najdłuższa przerwa',
    bestBefore: 'Dawno po terminie',
    lines: {
      medium: [
        'Najdłuższa przerwa: {d|dzień|dni|dni}. Regeneracja jest ważna. Ta była bardzo ważna.',
        '{d|dzień|dni|dni} wolnego ciurkiem. Mięśnie myślały, że to emerytura.',
      ],
      welldone: [
        '{d|dzień|dni|dni} bez treningu. Karnet był w tym czasie darowizną.',
        '{d|dzień|dni|dni} przerwy. Hantle zaczęły spotykać się z innymi.',
      ],
      burnt: [
        '{d|dzień|dni|dni} przerwy. Na siłowni była już minuta ciszy.',
        '{d|dzień|dni|dni}. To nie był deload, tylko zaginięcie.',
      ],
    },
  },
  machine: {
    product: 'Podejrzanie regularne',
    unit: () => '/ tydz.',
    label: 'treningów średnio',
    bestBefore: 'Nie ma końca',
    lines: {
      medium: [
        '{n} treningu tygodniowo. Imponujące. Masz dom czy tylko szafkę?',
        '{total|trening|treningi|treningów} w dzienniku. Należy Ci się ławeczka z tabliczką.',
      ],
      welldone: [
        '{n} treningu tygodniowo. Wszyscy znajomi już wiedzą. Niektórzy dwa razy.',
        '{total|trening|treningi|treningów}. To drugi etat, tylko dopłacasz Ty.',
      ],
      burnt: [
        '{n} treningu tygodniowo. Rodzina prosi o aktualne zdjęcie.',
        '{total|trening|treningi|treningów}. Ludzie przestali pytać, co słychać, bo znają odpowiedź.',
      ],
    },
  },
  comet: {
    product: 'Produkt sezonowy',
    unit: () => '/ tydz.',
    label: 'treningu średnio',
    bestBefore: 'Przyszłym styczniem',
    lines: {
      medium: [
        '{n} treningu tygodniowo. Regularnie, tak jak regularna jest kometa.',
        '{total|trening|treningi|treningów} w dzienniku. Każdy to osobne święto.',
      ],
      welldone: [
        '{n} treningu tygodniowo. Bramka na wejściu za każdym razem prosi o dowód.',
        '{n} treningu tygodniowo. Karta w portfelu ćwiczy więcej niż Ty.',
      ],
      burnt: [
        '{n} treningu tygodniowo. To nie trening, to wizytacja.',
        '{total|trening|treningi|treningów} i tyle. Siłownia dziękuje za wsparcie finansowe.',
      ],
    },
  },
  stall: {
    product: 'Zastój, leżakowany',
    label: '{ex}, tyle samo co 3 miesiące temu',
    bestBefore: 'Też stoi w miejscu',
    lines: {
      medium: [
        '{ex}: dalej {kg}. To nie zastój, to punkt widokowy.',
        '{ex}: {kg} od trzech miesięcy. Stabilność to cnota.',
      ],
      welldone: [
        '{ex}: trzy miesiące temu {kg}, dziś {kg}. Sztanga jest wierna. Ty niestety też.',
        '{ex}: {kg} od trzech miesięcy. To już nie progres, to tradycja.',
      ],
      burnt: [
        '{ex}: {kg} od trzech miesięcy. Remont na A4 idzie szybciej.',
        '{ex}: znowu {kg}. Konserwator zabytków prosi, żeby nic nie ruszać.',
      ],
    },
  },
  regression: {
    product: 'Mniej w tej samej cenie',
    label: '{ex}, a było {old}',
    bestBefore: 'Kilka miesięcy temu',
    lines: {
      medium: [
        '{ex}: było {old}, jest {kg}. Ten sam smak, mniejsze opakowanie.',
        '{ex}: z {old} na {kg}. Odważna metoda, progresywne odciążanie.',
      ],
      welldone: [
        '{ex}: z {old} na {kg}. Sztanga nie przytyła. Przemyśl to.',
        '{ex}: {old}, teraz {kg}. Postęp jest, tylko na wstecznym.',
      ],
      burnt: [
        '{ex}: z {old} na {kg}. Siła poszła tam, gdzie motywacja, i też nie odbiera.',
        '{ex}: z {old} na {kg}. Gdyby to była spółka, zawiesiliby notowania.',
      ],
    },
  },
  pr: {
    product: 'Świeża dostawa',
    label: '{ex}, nowy rekord',
    bestBefore: 'Zanim komuś powiesz',
    lines: {
      medium: [
        '{ex}: nowy rekord, {kg}. Brawo. Tylko niech nie uderzy do głowy. Za późno.',
        '{ex}: {kg}. Serio dobrze. Też nas to zaskoczyło.',
      ],
      welldone: [
        '{ex}: {kg}. Usłyszą o tym wszyscy, także ci, którzy nie pytali.',
        'Nowy rekord: {kg}. Grupa na WhatsAppie już Cię wyciszyła.',
      ],
      burnt: [
        '{ex}: {kg}. Gratulacje. Nikt nie pytał, ale to Cię nie powstrzyma.',
        '{kg}. Jeden dobry dzień i już poprawiasz technikę obcym ludziom.',
      ],
    },
  },
  curlBro: {
    product: 'Biceps premium',
    unit: (s) => sets(s.armSets),
    label: 'na ręce, a na plecy {b}',
    bestBefore: 'Sezonem plażowym',
    lines: {
      medium: [
        'Ręce: {a|seria|serie|serii}. Plecy: {b}. Priorytety jasne i nazywają się biceps.',
        'Więcej rąk niż pleców. Koszulka bez rękawów już się prasuje.',
      ],
      welldone: [
        'Ręce {a}, plecy {b}. Trenujesz to, co widać w lustrze. Uczciwie.',
        'Ręce {a}, plecy {b}. Plecy trzymają się na słowo honoru.',
      ],
      burnt: [
        'Ręce {a}, plecy {b}. Plecy dowiedzą się o treningu z Instagrama.',
        'Ręce {a}, plecy {b}. To nie plan treningowy, to lustro.',
      ],
    },
  },
  noCardio: {
    product: 'Produkt bez cardio',
    unit: () => 'serii',
    label: 'cardio w dzienniku',
    bestBefore: 'Drugim piętrem',
    lines: {
      medium: [
        'Zero cardio. Bieżnia to dla Ciebie bardzo drogi wieszak.',
        'Cardio: brak. Minimalizm, z lekką zadyszką.',
      ],
      welldone: [
        'Zero cardio. Pod sztangą mistrz, na schodach telefon z 2% baterii.',
        'Cardio: brak. Twój sprint to zajęcie ławeczki przed innymi.',
      ],
      burnt: [
        'Zero cardio. Lodówkę podniesiesz, ale na pierwsze piętro wejdzie bez Ciebie.',
        'Zero cardio. Winda zna Cię po imieniu.',
      ],
    },
  },
  cardioTourist: {
    product: 'Turysta z bieżni',
    label: 'serii to cardio',
    bestBefore: 'Piątym kilometrem',
    lines: {
      medium: [
        '{p}% cardio. Aplikacja do ciężarów, a w niej bieganie. Szanujemy.',
        '{p}% serii to cardio. Strefa ciężarów robi u Ciebie za krajobraz.',
      ],
      welldone: [
        '{p}% cardio. Ktoś tu szedł na bieżnię i pomylił aplikacje.',
        '{p}% cardio. Hantle nie gryzą. Można podejść.',
      ],
      burnt: [
        '{p}% cardio. Tyle biegania i dalej ta sama siłownia.',
        '{p}% cardio. Sztanga myśli, że jesteś z kontroli.',
      ],
    },
  },
  titles: {
    product: 'Produkt bez nazwy',
    label: 'treningów z domyślną nazwą',
    bestBefore: 'Brak nazwy, brak daty',
    lines: {
      medium: [
        '{p}% treningów z domyślną nazwą, na czele z „{t}”. Wena miała wolne.',
        'Znowu „{t}”. Poezja siłowni.',
      ],
      welldone: [
        '{p}% domyślnych nazw. Hasło do Wi-Fi ma u Ciebie więcej polotu.',
        '„{t}”. Mocny tytuł. Czekamy na kontynuację: „{t} 2”.',
      ],
      burnt: [
        '{p}% domyślnych nazw. Przynajmniej nikt nie zarzuci Ci przerostu formy nad treścią.',
        '„{t}”. Nawet aplikacji głupio, że ciągle to podpowiada.',
      ],
    },
  },
  abs: {
    product: 'Brzuch, podobno',
    unit: (s) => sets(s.absSets),
    label: 'na brzuch w ostatnie 12 miesięcy',
    bestBefore: 'Latem, jak zwykle',
    lines: {
      medium: [
        'Brzuch: {n|seria|serie|serii} przez 12 miesięcy. Mięśnie gdzieś tam są. Podobno.',
        'Brzuch: {n|seria|serie|serii}. Reszta to wiara w siebie.',
      ],
      welldone: [
        'Brzuch: {n|seria|serie|serii}. Sześciopak widziano ostatnio w lodówce.',
        'Brzuch: {n|seria|serie|serii}. Start w czerwcu, jak każe tradycja.',
      ],
      burnt: [
        'Brzuch: {n|seria|serie|serii}. Całość trzyma gumka od spodenek.',
        'Brzuch: {n|seria|serie|serii}. Nikt Was sobie nigdy oficjalnie nie przedstawił.',
      ],
    },
  },
  noWarmup: {
    product: 'Podane na zimno',
    unit: () => 'serii',
    label: 'rozgrzewkowych w dzienniku',
    bestBefore: 'Zanim coś strzyknie',
    lines: {
      medium: [
        'Zero serii rozgrzewkowych. Na zimno, jak wejście do Bałtyku.',
        'Rozgrzewka: brak. Albo jej nie robisz, albo wstyd się przyznać do pustego gryfu.',
      ],
      welldone: [
        'Zero rozgrzewki. Stawy zbierają paragony.',
        'Zero rozgrzewki. Traktujesz ją jak instrukcję z IKEI.',
      ],
      burnt: [
        'Zero rozgrzewki. Dwugłowe czekają tylko na dobry moment.',
        'Zero rozgrzewki. Odważnie, jak na kogoś, kto stęka przy wstawaniu z kanapy.',
      ],
    },
  },
  hours: {
    product: 'Odsiadka',
    unit: (s) => plural(Math.round(s.hours), 'godzina', 'godziny', 'godzin'),
    label: 'na siłowni w ostatnie 12 miesięcy',
    vars: (s) => ({ ex: s.topExercise || 'Progres' }),
    bestBefore: 'Zwolnieniem warunkowym',
    lines: {
      medium: [
        '{h|godzina|godziny|godzin} treningu. Dało się w tym czasie nauczyć włoskiego. Słabo, ale zawsze.',
        '{h|godzina|godziny|godzin}. Tyle stękania starczyłoby na dubbing niejednego filmu.',
      ],
      welldone: [
        '{h|godzina|godziny|godzin}, z czego połowa na wybór piosenki.',
        '{h|godzina|godziny|godzin}. Pomyśl, ile dało się zrobić. A potem spójrz na {ex}.',
      ],
      burnt: [
        '{h|godzina|godziny|godzin}, czyli {wd|dzień roboczy|dni robocze|dni roboczych}. Na podnoszenie rzeczy i odkładanie ich z powrotem.',
        '{h|godzina|godziny|godzin}. Za niektóre rzeczy dostaje się mniej.',
      ],
    },
  },
};

export const PERSONAS_PL = {
  legGap: 'Uciekinier od nóg',
  noLegs: 'Specjalista od góry',
  legShare: 'Drugie piętro bez parteru',
  favourite: 'Człowiek jednego ćwiczenia',
  mondayChest: 'Wyznawca poniedziałku',
  favDay: 'Występ gościnny',
  early: 'Postrach budzików',
  late: 'Nocna zmiana',
  long: 'Rezydent siłowni',
  short: 'Ekspres',
  gap: 'Duch z karnetem',
  machine: 'Maszyna',
  comet: 'Kometa',
  stall: 'Strażnik zastoju',
  regression: 'Mistrz wstecznego',
  pr: 'Skromność roku',
  curlBro: 'Szef bicepsa',
  noCardio: 'Siłacz z zadyszką',
  cardioTourist: 'Turysta z bieżni',
  titles: 'Trening bez nazwy',
  abs: 'Sześciopak widmo',
  noWarmup: 'Zimny start',
  hours: 'Dożywocie',
  volume: 'Wózek widłowy',
};

export const VERDICT_PL = {
  product: 'Werdykt szefa kuchni',
  bestBefore: 'Podawać od razu',
  label: '{n|trening sprawdzony|treningi sprawdzone|treningów sprawdzonych}',
  medium: [
    'Całkiem dobry kawałek. Trenuj dalej, tylko może popraw tę jedną rzecz.',
    'Solidnie. Miejscami lekko przypieczone, ale każdemu się zdarza.',
  ],
  welldone: [
    'Technicznie rzecz biorąc, trenujesz. Popraw to, co oczywiste, i wróć po dokładkę.',
    'Dobrze wysmażone. To opis potrawy, nie pochwała.',
  ],
  burnt: [
    'Spalone na węgiel. Zeskrob czarne i spróbuj za rok.',
    'Widzieliśmy gorsze. Rzadko, ale widzieliśmy.',
  ],
};
