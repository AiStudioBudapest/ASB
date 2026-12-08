import type { Lang } from '../i18n/strings'

// Étlap du restaurant fictif Forno Nero : 4 catégories × 4 plats. Noms des plats en italien
// (noms propres de la carte), descriptions en hongrois et en anglais. Prix en forints, donnés
// à titre d'exemple (mentionné sous la carte). Les plats cités au chapitre « La pasta » sont
// ici. Allergènes : numérotation européenne des 14 allergènes majeurs.

export type AllergenId = 1 | 3 | 4 | 7 | 8 | 9
export type Tag = 'veg' | 'vegan' | 'spicy'
type T = Record<Lang, string>

export const ALLERGENS: Record<AllergenId, T> = {
  1: { hu: 'glutén', en: 'gluten' },
  3: { hu: 'tojás', en: 'egg' },
  4: { hu: 'hal', en: 'fish' },
  7: { hu: 'tej', en: 'milk' },
  8: { hu: 'diófélék', en: 'nuts' },
  9: { hu: 'zeller', en: 'celery' },
}
export const ALLERGEN_ORDER: AllergenId[] = [1, 3, 4, 7, 8, 9]

export type Dish = { key: string; name: string; price: number; allergens: AllergenId[]; tags: Tag[]; desc: T }
export type Category = { key: string; name: string; note: T; dishes: Dish[] }

export const MENU: Category[] = [
  {
    key: 'antipasti', name: 'Antipasti',
    note: { hu: 'előételek, megosztva a legjobbak', en: 'starters, best shared' },
    dishes: [
      {
        key: 'burrata', name: 'Burrata pugliese', price: 4600, allergens: [1, 7], tags: ['veg'],
        desc: { hu: 'Burrata, koktélparadicsom, bazsalikomolaj, pirított kenyér', en: 'Burrata, cherry tomatoes, basil oil, toasted bread' },
      },
      {
        key: 'frittatina', name: 'Frittatina di pasta', price: 2900, allergens: [1, 7], tags: [],
        desc: { hu: 'Ropogós tésztakorong besamellel, borsóval és főtt sonkával, ahogy Nápoly utcáin', en: 'Crisp fried pasta round with béchamel, peas and ham, as sold on the streets of Naples' },
      },
      {
        key: 'polpette', name: 'Polpette al sugo', price: 3800, allergens: [1, 3, 7], tags: [],
        desc: { hu: 'Marhahúsgombóc lassan főtt paradicsomszószban, reszelt parmezánnal', en: 'Beef meatballs in slow-cooked tomato sauce with grated parmesan' },
      },
      {
        key: 'finocchi', name: 'Insalata di finocchi', price: 3200, allergens: [], tags: ['veg', 'vegan'],
        desc: { hu: 'Édeskömény, narancs, fekete olajbogyó, extra szűz olívaolaj', en: 'Fennel, orange, black olives, extra virgin olive oil' },
      },
    ],
  },
  {
    key: 'pizze', name: 'Pizze',
    note: { hu: 'kilencven másodperc a 485 fokos kemencében', en: 'ninety seconds in the 485 °C oven' },
    dishes: [
      {
        key: 'margherita', name: 'Margherita', price: 3900, allergens: [1, 7], tags: ['veg'],
        desc: { hu: 'San Marzano paradicsom, fior di latte, bazsalikom, extra szűz olívaolaj', en: 'San Marzano tomato, fior di latte, basil, extra virgin olive oil' },
      },
      {
        key: 'marinara', name: 'Marinara', price: 3200, allergens: [1], tags: ['veg', 'vegan'],
        desc: { hu: 'San Marzano paradicsom, fokhagyma, oregánó, olívaolaj', en: 'San Marzano tomato, garlic, oregano, olive oil' },
      },
      {
        key: 'diavola', name: 'Diavola', price: 4600, allergens: [1, 7], tags: ['spicy'],
        desc: { hu: 'San Marzano paradicsom, fior di latte, csípős nápolyi szalámi, bazsalikom', en: 'San Marzano tomato, fior di latte, spicy Neapolitan salami, basil' },
      },
      {
        key: 'salsiccia', name: 'Salsiccia e friarielli', price: 4900, allergens: [1, 7], tags: ['spicy'],
        desc: { hu: 'Paradicsom nélkül: fior di latte, olasz kolbász, friarielli (keserű brokkolirügy), chili', en: 'No tomato: fior di latte, Italian sausage, friarielli (bitter broccoli shoots), chilli' },
      },
    ],
  },
  {
    key: 'pasta', name: 'Pasta fresca',
    note: { hu: 'minden reggel, a vendégtér szeme láttára', en: 'made every morning, in view of the dining room' },
    dishes: [
      {
        key: 'tagliatelle', name: 'Tagliatelle al ragù', price: 5400, allergens: [1, 3, 7, 9], tags: [],
        desc: { hu: 'Tojásos tagliatelle, hat órán át főtt marharagu, Parmigiano Reggiano', en: 'Egg tagliatelle, beef ragù cooked for six hours, Parmigiano Reggiano' },
      },
      {
        key: 'ravioli', name: 'Ravioli ricotta e spinaci', price: 5200, allergens: [1, 3, 7], tags: ['veg'],
        desc: { hu: 'Ricottával és spenóttal töltve, barna vajjal és zsályával', en: 'Filled with ricotta and spinach, with brown butter and sage' },
      },
      {
        key: 'orecchiette', name: 'Orecchiette alle cime di rapa', price: 4900, allergens: [1, 4], tags: ['spicy'],
        desc: { hu: 'Tarlórépa zöldje, fokhagyma, chili, szardella, pirított morzsa', en: 'Turnip tops, garlic, chilli, anchovy, toasted breadcrumbs' },
      },
      {
        key: 'rigatoni', name: "Rigatoni all'amatriciana", price: 5200, allergens: [1, 7], tags: [],
        desc: { hu: 'Guanciale, San Marzano paradicsom, pecorino romano', en: 'Guanciale, San Marzano tomato, pecorino romano' },
      },
    ],
  },
  {
    key: 'dolci', name: 'Dolci',
    note: { hu: 'házi desszertek', en: 'made in house' },
    dishes: [
      {
        key: 'tiramisu', name: 'Tiramisù', price: 2600, allergens: [1, 3, 7], tags: ['veg'],
        desc: { hu: 'Mascarpone, babapiskóta, frissen főzött espresso, kakaó', en: 'Mascarpone, ladyfingers, freshly brewed espresso, cocoa' },
      },
      {
        key: 'baba', name: 'Babà al rum', price: 2400, allergens: [1, 3, 7], tags: ['veg'],
        desc: { hu: 'Rumos szirupban áztatott nápolyi kelt tészta, tejszínnel', en: 'Neapolitan yeast cake soaked in rum syrup, with cream' },
      },
      {
        key: 'sfogliatella', name: 'Sfogliatella riccia', price: 1900, allergens: [1, 3, 7], tags: ['veg'],
        desc: { hu: 'Ropogós, réteges kagylótészta ricottával és kandírozott naranccsal', en: 'Crisp layered shell pastry with ricotta and candied orange' },
      },
      {
        key: 'gelato', name: 'Gelato al pistacchio', price: 2200, allergens: [7, 8], tags: ['veg'],
        desc: { hu: 'Szicíliai pisztáciából, a konyhában fagyasztva', en: 'Made from Sicilian pistachios and churned in our kitchen' },
      },
    ],
  },
]

export const DISH_COUNT = MENU.reduce((n, c) => n + c.dishes.length, 0)
