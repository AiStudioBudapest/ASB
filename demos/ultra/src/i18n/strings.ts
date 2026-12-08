// Tous les textes visibles, en hongrois (langue par défaut) et en anglais.
// Règle : chaque clé existe dans les deux langues. Les noms italiens sont des noms propres de
// la marque (chapitres, ingrédients) et restent en italien dans les deux langues.
// Les titres d'affichage sont découpés en lignes à la main (composition éditoriale) : chaque
// ligne est révélée derrière son propre masque.

export type Lang = 'hu' | 'en'

export type Ingredient = { key: string; name: string; note: string }

type Strings = {
  htmlTitle: string
  skip: string
  homeAria: string
  langLabel: string
  langNames: Record<Lang, string>
  book: string
  railLabel: string
  preloader: string
  ch1: { num: string; name: string; title: string[]; lead: string; cta: string }
  ch2: { num: string; name: string; title: string[]; plate: string; legend: string }
  ch3: { num: string; name: string; title: string[]; lead: string; cta: string }
  /** Images fixes rendues depuis la scène 3D, montrées seulement sans carte graphique. */
  stills: { hero: string; anatomy: string; peel: string }
  pasta: {
    num: string
    name: string
    title: string[]
    lead: string
    onMenu: string
    items: { key: string; name: string; region: string; desc: string; dish: string; alt: string }[]
  }
  ingredients: Ingredient[]
  booking: {
    num: string
    name: string
    title: string[]
    lead: string
    date: string
    time: string
    timePlaceholder: string
    guests: string
    guestsOption: (n: number) => string
    fullName: string
    email: string
    next: string
    closedMonday: string
    errors: { date: string; time: string; fullName: string; email: string }
    summaryTitle: string
    summaryWhen: (date: string, time: string) => string
    demoNotice: string
    edit: string
    hoursTitle: string
    hours: string[]
    addressTitle: string
    address: string
  }
  footer: { notice: string; agency: string; wip: string; rights: string }
}

// Ordre des ingrédients : du bas de la pizza vers le haut (même ordre que les couches 3D).
const hu: Strings = {
  htmlTitle: 'Forno Nero — nápolyi pizzéria és friss tészta Budapesten',
  skip: 'Ugrás a tartalomhoz',
  homeAria: 'Forno Nero, vissza az oldal elejére',
  langLabel: 'Nyelv',
  langNames: { hu: 'Magyar', en: 'English' },
  book: 'Asztalfoglalás',
  railLabel: 'Fejezetek',
  preloader: 'A kemence begyújtása',
  ch1: {
    num: 'I',
    name: 'Il fuoco',
    title: ['Tűz,', 'liszt,', 'idő.'],
    lead: 'Nápolyi pizza 48 órán át érlelt tésztából, 485 fokos fatüzelésű kemencében, kilencven másodperc alatt kisütve.',
    cta: 'Mutasd az összetevőket',
  },
  ch2: {
    num: 'II',
    name: 'La tavola',
    title: ['Hét összetevő.', 'Egyik sem mellékes.'],
    plate: 'II. tábla: egy Margherita anatómiája',
    legend: 'Jelmagyarázat',
  },
  ch3: {
    num: 'III',
    name: 'Il capolavoro',
    title: ['A kemence', 'már ég.'],
    lead: 'Kilencven másodperc a lángok között, és már az asztalodon is van.',
    cta: 'Asztalt foglalok',
  },
  stills: {
    hero: 'Margherita pizza a kemence fényében',
    anatomy: 'A Margherita pizza hét rétegre bontva',
    peel: 'A kész pizza a fa pizzalapáton',
  },
  pasta: {
    num: 'IV',
    name: 'La pasta',
    title: ['Négy forma,', 'minden reggel frissen.'],
    lead: 'A tésztát a konyhában, a vendégek szeme láttára készítjük: tojással vagy durumbúzadarával, aszerint, hogy melyik szósz várja.',
    onMenu: 'Az étlapon:',
    items: [
      {
        key: 'tagliatelle', name: 'Tagliatelle', region: 'Emilia-Romagna',
        desc: 'Tojásos tészta, sodrófával nyújtva és késsel vágva, nyolc milliméter széles szalagokra.',
        dish: 'Tagliatelle al ragù', alt: 'Tagliatelle fészek',
      },
      {
        key: 'ravioli', name: 'Ravioli', region: 'Liguria',
        desc: 'Két vékony tésztalap között ricotta és spenót; a szélét fogazott vágókerékkel zárjuk le.',
        dish: 'Ravioli ricotta e spinaci', alt: 'Egy darab ravioli',
      },
      {
        key: 'orecchiette', name: 'Orecchiette', region: 'Puglia',
        desc: 'Durumbúzadara, víz és só. A kés hegyével húzzuk, a hüvelykujjon formázzuk kis fülekké.',
        dish: 'Orecchiette alle cime di rapa', alt: 'Egy darab orecchiette',
      },
      {
        key: 'rigatoni', name: 'Rigatoni', region: 'Lazio',
        desc: 'Bronzformán préseljük, hogy a felülete érdes maradjon, és minden barázdája megtartsa a szószt.',
        dish: "Rigatoni all'amatriciana", alt: 'Egy darab rigatoni',
      },
    ],
  },
  ingredients: [
    { key: 'dough', name: 'Impasto', note: 'tipo 00 liszt, 48 órás érlelés' },
    { key: 'sauce', name: 'Pomodoro San Marzano', note: 'a Vezúv lábának vulkáni talajáról' },
    { key: 'cheese', name: 'Fior di latte', note: 'Agerolából, minden reggel frissen' },
    { key: 'parmesan', name: 'Parmigiano Reggiano', note: '36 hónapig érlelt' },
    { key: 'basil', name: 'Basilico', note: 'genovai bazsalikom, kézzel tépve' },
    { key: 'oil', name: 'Olio extravergine', note: 'hidegen sajtolt, Pugliából' },
    { key: 'salt', name: 'Sale di Trapani', note: 'kézzel gyűjtött tengeri só' },
  ],
  booking: {
    num: 'V',
    name: 'Il tavolo',
    title: ['Egy asztal', 'a kemence mellett.'],
    lead: 'Keddtől vasárnapig, 12 és 23 óra között várunk. Válassz napot, időpontot és létszámot.',
    date: 'Nap',
    time: 'Időpont',
    timePlaceholder: 'Válassz időpontot',
    guests: 'Létszám',
    guestsOption: (n) => `${n} fő`,
    fullName: 'Név',
    email: 'E-mail-cím',
    next: 'Tovább az összesítéshez',
    closedMonday: 'Hétfőn zárva tartunk. Válassz másik napot.',
    errors: {
      date: 'Válassz napot.',
      time: 'Válassz időpontot.',
      fullName: 'Add meg a neved.',
      email: 'Adj meg egy érvényes e-mail-címet.',
    },
    summaryTitle: 'Összesítés',
    summaryWhen: (date, time) => `${date}, ${time}`,
    demoNotice: 'Ez egy bemutató oldal: a foglalás nem lett elküldve, és senki nem kapott értesítést. Egy valódi étteremnél ezen a ponton rögzülne a foglalás, és visszaigazoló e-mail érkezne.',
    edit: 'Módosítás',
    hoursTitle: 'Nyitvatartás',
    hours: ['Kedd–vasárnap: 12:00–23:00', 'Hétfő: zárva'],
    addressTitle: 'Cím',
    address: 'Forno köz 1., 1061 Budapest',
  },
  footer: {
    notice: 'A Forno Nero fiktív étterem: az AiStudioBudapest Ultra csomagjának bemutatója.',
    agency: 'Ilyen weboldalt szeretnék',
    wip: 'Készülő bemutató: a nyitó 3D jelenet, a friss tészták és az asztalfoglalás már működik; a történet, az étlap, a galéria és a kapcsolat a következő lépésekben érkezik.',
    rights: 'Tervezés és fejlesztés: AiStudioBudapest',
  },
}

const en: Strings = {
  htmlTitle: 'Forno Nero — Neapolitan pizzeria and fresh pasta in Budapest',
  skip: 'Skip to content',
  homeAria: 'Forno Nero, back to the top',
  langLabel: 'Language',
  langNames: { hu: 'Magyar', en: 'English' },
  book: 'Book a table',
  railLabel: 'Chapters',
  preloader: 'Lighting the oven',
  ch1: {
    num: 'I',
    name: 'Il fuoco',
    title: ['Fire,', 'flour,', 'time.'],
    lead: 'Neapolitan pizza from dough rested for 48 hours, baked for ninety seconds in a 485-degree wood-fired oven.',
    cta: 'Show the ingredients',
  },
  ch2: {
    num: 'II',
    name: 'La tavola',
    title: ['Seven ingredients.', 'None of them an afterthought.'],
    plate: 'Plate II: anatomy of a Margherita',
    legend: 'Key',
  },
  ch3: {
    num: 'III',
    name: 'Il capolavoro',
    title: ['The oven', 'is already lit.'],
    lead: 'Ninety seconds among the flames, then straight to your table.',
    cta: 'Book a table',
  },
  stills: {
    hero: 'A Margherita pizza in the glow of the oven',
    anatomy: 'The Margherita pizza taken apart into its seven layers',
    peel: 'The finished pizza on the wooden peel',
  },
  pasta: {
    num: 'IV',
    name: 'La pasta',
    title: ['Four shapes,', 'made fresh every morning.'],
    lead: 'We make our pasta in the kitchen, in full view of the dining room: with eggs or with durum semolina, depending on the sauce that awaits it.',
    onMenu: 'On the menu:',
    items: [
      {
        key: 'tagliatelle', name: 'Tagliatelle', region: 'Emilia-Romagna',
        desc: 'Egg pasta, rolled out with a pin and cut by knife into ribbons eight millimetres wide.',
        dish: 'Tagliatelle al ragù', alt: 'A nest of tagliatelle',
      },
      {
        key: 'ravioli', name: 'Ravioli', region: 'Liguria',
        desc: 'Ricotta and spinach between two thin sheets of pasta, sealed and trimmed with a fluted wheel.',
        dish: 'Ravioli ricotta e spinaci', alt: 'A single raviolo',
      },
      {
        key: 'orecchiette', name: 'Orecchiette', region: 'Puglia',
        desc: 'Durum semolina, water and salt, dragged with the tip of a knife and shaped over the thumb into little ears.',
        dish: 'Orecchiette alle cime di rapa', alt: 'A single orecchietta',
      },
      {
        key: 'rigatoni', name: 'Rigatoni', region: 'Lazio',
        desc: 'Pressed through a bronze die so the surface stays rough and every ridge holds on to the sauce.',
        dish: "Rigatoni all'amatriciana", alt: 'A single rigatone',
      },
    ],
  },
  ingredients: [
    { key: 'dough', name: 'Impasto', note: 'tipo 00 flour, rested 48 hours' },
    { key: 'sauce', name: 'Pomodoro San Marzano', note: 'from the volcanic soil below Vesuvius' },
    { key: 'cheese', name: 'Fior di latte', note: 'from Agerola, fresh every morning' },
    { key: 'parmesan', name: 'Parmigiano Reggiano', note: 'aged for 36 months' },
    { key: 'basil', name: 'Basilico', note: 'Genovese basil, torn by hand' },
    { key: 'oil', name: 'Olio extravergine', note: 'cold-pressed, from Puglia' },
    { key: 'salt', name: 'Sale di Trapani', note: 'hand-harvested sea salt' },
  ],
  booking: {
    num: 'V',
    name: 'Il tavolo',
    title: ['A table', 'by the oven.'],
    lead: 'Tuesday to Sunday, from noon to 11 pm. Choose a day, a time and how many of you are coming.',
    date: 'Day',
    time: 'Time',
    timePlaceholder: 'Choose a time',
    guests: 'Guests',
    guestsOption: (n) => (n === 1 ? '1 guest' : `${n} guests`),
    fullName: 'Name',
    email: 'Email address',
    next: 'Continue to summary',
    closedMonday: 'We are closed on Mondays. Please choose another day.',
    errors: {
      date: 'Choose a day.',
      time: 'Choose a time.',
      fullName: 'Enter your name.',
      email: 'Enter a valid email address.',
    },
    summaryTitle: 'Summary',
    summaryWhen: (date, time) => `${date}, ${time}`,
    demoNotice: 'This is a demo site: the booking was not sent and nobody was notified. On a real restaurant site, this is where the booking would be recorded and a confirmation email sent.',
    edit: 'Edit',
    hoursTitle: 'Opening hours',
    hours: ['Tuesday to Sunday: 12:00–23:00', 'Monday: closed'],
    addressTitle: 'Address',
    address: 'Forno köz 1., 1061 Budapest',
  },
  footer: {
    notice: 'Forno Nero is a fictional restaurant: a showcase of the AiStudioBudapest Ultra package.',
    agency: 'I want a website like this',
    wip: 'Work in progress: the opening 3D scene, the fresh pasta and table booking work today; the story, menu, gallery and contact arrive in the next steps.',
    rights: 'Design and development: AiStudioBudapest',
  },
}

export const STRINGS: Record<Lang, Strings> = { hu, en }
