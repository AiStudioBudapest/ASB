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
  storia: {
    num: string
    name: string
    title: string[]
    lead: string
    /** Le triptyque : dans l'ordre de lecture (le panneau central, le feu, d'abord). */
    panels: { key: 'brace' | 'farina' | 'tempo'; word: string; text: string; alt: string }[]
    chefLabel: string
    quote: string[]
    chefName: string
    chefRole: string
    bio: string
  }
  pasta: {
    num: string
    name: string
    title: string[]
    lead: string
    onMenu: string
    items: { key: string; name: string; region: string; desc: string; dish: string; alt: string }[]
  }
  carta: {
    num: string
    name: string
    title: string[]
    lead: string
    filterLabel: string
    vegOnly: string
    clear: string
    count: (n: number, total: number) => string
    allergensLabel: string
    noAllergens: string
    contains: (list: string) => string
    notVeg: string
    tags: { veg: string; vegan: string; spicy: string }
    traces: string
    sample: string
  }
  galleria: {
    num: string
    name: string
    title: string[]
    lead: string
    hintFine: string
    hintTouch: string
    prev: string
    next: string
    medium: string
    regionLabel: string
    works: { key: string; title: string; alt: string }[]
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
  }
  dove: {
    num: string
    name: string
    title: string[]
    lead: string
    addressTitle: string
    address: string
    hoursTitle: string
    hours: string[]
    transitTitle: string
    transit: string[]
    note: string
    map: {
      title: string
      desc: string
      opera: string
      area: string
      district: string
      scale: string
      north: string
    }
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
  storia: {
    num: 'IV',
    name: 'La storia',
    title: ['Egy kemence,', 'amely sosem hűl ki.'],
    lead: 'Matilde Ferraro Nápoly Sanità negyedében, a nagybátyja pizzériájában tanulta meg, hogy a jó pizzához három dolog kell: tűz, liszt és idő. 2016-ban mindhármat elhozta Budapestre.',
    panels: [
      {
        key: 'brace', word: 'La brace',
        text: 'A kemencét nápolyi mesterek rakták meg kézzel, téglánként; darabokban érkezett, és ugyanazok a kezek építették újra. 2016 októberében gyújtottuk be. Azóta minden este parázs alá takarjuk a tüzet, így reggelre sem hűl ki.',
        alt: 'A Forno Nero kemencéjének szája: fekete mozaik, aranyozott felirat, bent a tűz és egy sülő pizza',
      },
      {
        key: 'farina', word: 'La farina',
        text: 'A pizzához olasz tipo 00 lisztet használunk, a friss tésztához tojást és durumbúzadarát. Reggelente a konyhában készül, a vendégtérből is látható pulton.',
        alt: 'Lisztkráter a deszkán, a közepén négy tojássárgája',
      },
      {
        key: 'tempo', word: 'Il tempo',
        text: 'A tészta 48 órán át érik hűvös helyen. Ettől lesz könnyű és levegős, és ettől kap a széle a kemencében foltos, sötét pírt.',
        alt: 'Kelő pizzatészta-gombócok a lisztes deszkán',
      },
    ],
    chefLabel: 'A séf',
    quote: ['„A pizzát az idő készíti.', 'Én csak vigyázok a tűzre.”'],
    chefName: 'Matilde Ferraro',
    chefRole: 'a Forno Nero séfje',
    bio: '1984-ben született Nápolyban. Tizennégy évesen már a nagybátyja kemencéje mellett állt, később nápolyi és római pizzériákban dolgozott. A Forno Nero az első saját étterme.',
  },
  pasta: {
    num: 'V',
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
  carta: {
    num: 'VI',
    name: 'La carta',
    title: ['Tizenhat fogás.', 'Mindet fejből tudjuk.'],
    lead: 'Az étlap évszakonként változik, a Margherita sosem. Jelöld be, mit kerülsz, és kiemeljük a neked való fogásokat.',
    filterLabel: 'Mire figyeljünk?',
    vegOnly: 'Csak vegetáriánus',
    clear: 'Szűrés törlése',
    count: (n, total) => (n === 0 ? 'Egyik fogás sem felel meg. Kérdezd a felszolgálót.' : `${total} fogásból ${n} felel meg.`),
    allergensLabel: 'Allergének:',
    noAllergens: 'Nincs jelölt allergén',
    contains: (list) => `Tartalmaz: ${list}`,
    notVeg: 'Nem vegetáriánus',
    tags: { veg: 'vegetáriánus', vegan: 'vegán', spicy: 'csípős' },
    traces: 'A konyhában liszttel dolgozunk: bármely fogás tartalmazhat nyomokban glutént. Kérdezd a felszolgálót.',
    sample: 'Bemutató étlap: a Forno Nero fiktív étterem, az árak csak példák.',
  },
  galleria: {
    num: 'VII',
    name: 'Natura morta',
    title: ['Öt csendélet,', 'egyetlen fény.'],
    lead: 'Az alapanyagaink úgy, ahogy egy barokk festő látta volna őket: kőpárkányon, sötét fal előtt, egyetlen meleg fényben.',
    hintFine: 'Húzd oldalra a falat. A fény követi az egeret.',
    hintTouch: 'Lapozz oldalra a képek között.',
    prev: 'Előző kép',
    next: 'Következő kép',
    medium: 'kódból renderelt 3D-jelenet',
    regionLabel: 'Csendéletek, oldalra görgethető',
    works: [
      { key: 'pomodori', title: 'Pomodori San Marzano', alt: 'Hosszúkás San Marzano paradicsomok egy kupacban, kőpárkányon, sötét fal előtt, balról érkező meleg fényben.' },
      { key: 'vino', title: 'Vino rosso della casa', alt: 'Sötét üveg vörösbor Forno Nero címkével, mellette egy harmadáig töltött borospohár és egy borfoltos parafadugó a kőpárkányon.' },
      { key: 'limoni', title: 'Limoni di Amalfi', alt: 'Két egész citrom és egy félbevágott citrom a kőpárkányon, mögöttük fényes citromlevelek.' },
      { key: 'olio', title: 'Olio nuovo', alt: 'Aranyzöld olívaolaj parafával lezárt üvegben, mellette zöld és fekete olajbogyó egy tálkában és egy rozmaringág.' },
      { key: 'formaggio', title: 'Parmigiano e pera', alt: 'Egy ék Parmigiano Reggiano, mellette egy körte, mandula alakú sajtkés és sajtmorzsák a kőpárkányon.' },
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
    num: 'VIII',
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
  },
  dove: {
    num: 'IX',
    name: 'Dove siamo',
    title: ['Két lépés', 'az Andrássy úttól.'],
    lead: 'Egy szűk közben, amely a Liszt Ferenc térről nyílik, az Opera és az Oktogon között. Esténként a kemence fénye kiszűrődik az utcára: arról ismersz ránk.',
    addressTitle: 'Cím',
    address: 'Forno köz 1., 1061\u00a0Budapest',
    hoursTitle: 'Nyitvatartás',
    hours: ['Kedd–vasárnap: 12:00\u2060–\u206023:00', 'Hétfő: zárva'],
    transitTitle: 'Megközelítés',
    transit: ['M1 (kisföldalatti): Opera vagy Oktogon megálló, néhány perc séta', '4-es és 6-os villamos: Oktogon'],
    note: 'A Forno Nero kitalált étterem, és a Forno köz sem létezik, ezért nincs útvonaltervező link. A térkép a valódi utcákat mutatja, egyszerűsítve.',
    map: {
      title: 'A Forno Nero környéke',
      desc: 'Egyszerűsített térkép. Az Andrássy út vízszintesen halad át rajta, alatta vele párhuzamosan a Király utca. A kettőt a Liszt Ferenc tér köti össze; ennek az Opera felőli oldaláról nyílik a kitalált Forno köz, a végén az étterem jelével. Balra az Operaház, jobbra az Oktogon, ahol a Teréz körút keresztezi az Andrássy utat; mindkettőnél M1-es megálló van.',
      opera: 'Operaház',
      area: 'Terézváros',
      district: 'Budapest, VI. kerület',
      scale: '100 m',
      north: 'É',
    },
  },
  footer: {
    notice: 'A Forno Nero fiktív étterem: az AiStudioBudapest Ultra csomagjának bemutatója. Az oldal minden képe és 3D-jelenete kódból készült.',
    agency: 'Ilyen weboldalt szeretnék',
    wip: 'Készülő bemutató: minden fejezet elkészült, most a finomhangolás és a valódi eszközökön végzett tesztek következnek.',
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
  storia: {
    num: 'IV',
    name: 'La storia',
    title: ['An oven', 'that never goes cold.'],
    lead: 'In her uncle’s pizzeria in the Sanità quarter of Naples, Matilde Ferraro learned that a good pizza needs three things: fire, flour and time. In 2016 she brought all three to Budapest.',
    panels: [
      {
        key: 'brace', word: 'La brace',
        text: 'Master builders from Naples laid the oven by hand, brick by brick; it arrived in pieces and the same hands rebuilt it. We lit it in October 2016. Every night since, we bank the fire under its embers, so it is still warm by morning.',
        alt: 'The mouth of the Forno Nero oven: black mosaic, gilded lettering, the fire inside and a pizza baking',
      },
      {
        key: 'farina', word: 'La farina',
        text: 'Italian tipo 00 flour for the pizza; eggs and durum semolina for the fresh pasta. It is made every morning at a counter you can see from the dining room.',
        alt: 'A well of flour on the board with four egg yolks in the middle',
      },
      {
        key: 'tempo', word: 'Il tempo',
        text: 'The dough rests for 48 hours somewhere cool. That is what makes it light and airy, and what gives the crust its dark, spotted char in the oven.',
        alt: 'Dough balls proving on a floured board',
      },
    ],
    chefLabel: 'The chef',
    quote: ['“Time makes the pizza.', 'I just look after the fire.”'],
    chefName: 'Matilde Ferraro',
    chefRole: 'chef of Forno Nero',
    bio: 'Born in Naples in 1984. At fourteen she was already working at her uncle’s oven, and later in pizzerias in Naples and Rome. Forno Nero is her first restaurant of her own.',
  },
  pasta: {
    num: 'V',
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
  carta: {
    num: 'VI',
    name: 'La carta',
    title: ['Sixteen dishes.', 'We know them all by heart.'],
    lead: 'The menu changes with the seasons; the Margherita never does. Tick what you avoid and we will highlight the dishes that suit you.',
    filterLabel: 'Anything to avoid?',
    vegOnly: 'Vegetarian only',
    clear: 'Clear filters',
    count: (n, total) => (n === 0 ? 'No dish fits these choices. Please ask your server.' : `${n} of ${total} dishes ${n === 1 ? 'suits' : 'suit'} you.`),
    allergensLabel: 'Allergens:',
    noAllergens: 'No listed allergens',
    contains: (list) => `Contains: ${list}`,
    notVeg: 'Not vegetarian',
    tags: { veg: 'vegetarian', vegan: 'vegan', spicy: 'spicy' },
    traces: 'Our kitchen works with flour all day: any dish may contain traces of gluten. Please ask your server.',
    sample: 'Sample menu: Forno Nero is a fictional restaurant and the prices are examples.',
  },
  galleria: {
    num: 'VII',
    name: 'Natura morta',
    title: ['Five still lifes,', 'one light.'],
    lead: 'Our ingredients as a Baroque painter would have seen them: on a stone ledge, against a dark wall, in a single warm light.',
    hintFine: 'Drag the wall sideways. The light follows your mouse.',
    hintTouch: 'Swipe sideways through the pictures.',
    prev: 'Previous picture',
    next: 'Next picture',
    medium: '3D scene rendered in code',
    regionLabel: 'Still lifes, scrolls sideways',
    works: [
      { key: 'pomodori', title: 'Pomodori San Marzano', alt: 'Long San Marzano tomatoes in a heap on a stone ledge, against a dark wall, in warm light from the left.' },
      { key: 'vino', title: 'Vino rosso della casa', alt: 'A dark bottle of red wine with a Forno Nero label, a glass filled a third of the way and a wine-stained cork on the stone ledge.' },
      { key: 'limoni', title: 'Limoni di Amalfi', alt: 'Two whole lemons and a halved lemon on the stone ledge, glossy lemon leaves behind them.' },
      { key: 'olio', title: 'Olio nuovo', alt: 'Golden-green olive oil in a corked glass bottle, a small bowl of green and black olives and a sprig of rosemary.' },
      { key: 'formaggio', title: 'Parmigiano e pera', alt: 'A wedge of Parmigiano Reggiano with a pear, an almond-shaped cheese knife and a few crumbs on the stone ledge.' },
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
    num: 'VIII',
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
  },
  dove: {
    num: 'IX',
    name: 'Dove siamo',
    title: ['Two steps', 'off Andrássy út.'],
    lead: 'In a narrow alley off Liszt Ferenc tér, between the Opera and Oktogon. In the evening the glow of the oven spills onto the street: that is how you will find us.',
    addressTitle: 'Address',
    address: 'Forno köz 1., 1061\u00a0Budapest',
    hoursTitle: 'Opening hours',
    hours: ['Tuesday to Sunday: 12:00\u2060–\u206023:00', 'Monday: closed'],
    transitTitle: 'Getting here',
    transit: ['M1 metro (the Millennium Underground): Opera or Oktogon, a few minutes on foot', 'Trams 4 and 6: Oktogon'],
    note: 'Forno Nero is a fictional restaurant and Forno köz does not exist, so there is no route planner link. The map shows the real streets, simplified.',
    map: {
      title: 'Around Forno Nero',
      desc: 'Simplified map. Andrássy út runs across it horizontally, with Király utca below it, parallel. Liszt Ferenc tér links the two; the fictional Forno köz opens from its Opera side, with the restaurant\'s sign at its end. On the left is the Opera House, on the right Oktogon, where Teréz körút crosses Andrássy út; both have an M1 metro stop.',
      opera: 'Opera House',
      area: 'Terézváros',
      district: 'Budapest, District VI',
      scale: '100 m',
      north: 'N',
    },
  },
  footer: {
    notice: 'Forno Nero is a fictional restaurant: a showcase of the AiStudioBudapest Ultra package. Every image and 3D scene on this page is made in code.',
    agency: 'I want a website like this',
    wip: 'Work in progress: every chapter is in place; fine-tuning and tests on real devices come next.',
    rights: 'Design and development: AiStudioBudapest',
  },
}

export const STRINGS: Record<Lang, Strings> = { hu, en }
