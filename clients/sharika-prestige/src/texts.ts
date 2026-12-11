// A weboldal JS-ből megjelenő szövegei (kosár, bolt, termékoldal). A statikus szövegek az .html fájlokban vannak.
// Egyelőre csak magyar. Angol később: új `en` objektum ugyanebben a szerkezetben, és a LANG átállítása (lásd README).
export const LANG = 'hu' as const

const hu = {
  all: 'Mind',
  demoTag: 'demó',
  demoPrice: 'minta ár',
  add: 'Kosárba',
  addAgain: 'Még egyet a kosárba',
  options: 'Részletek',
  soldOut: 'Elfogyott',
  filterLabel: 'Kategória szűrő',
  cart: {
    openN: (n: number): string => (n > 0 ? `Kosár megnyitása, ${n} tétel` : 'Kosár megnyitása'),
    title: 'Kosár',
    empty: 'A kosarad üres.',
    emptyHint: 'Nézz körül a boltban, és válassz valami szépet.',
    toShop: 'Tovább a boltba',
    subtotal: 'Részösszeg',
    note: 'A szállítási költséget és a fizetési módokat a pénztár mutatja majd. Ez a bemutató boltban még nem aktív.',
    checkout: 'Fizetés hamarosan (demo)',
    keepShopping: 'Vásárlás folytatása',
    remove: (name: string): string => `Eltávolítás a kosárból: ${name}`,
    dec: (name: string): string => `Kevesebb: ${name}`,
    inc: (name: string): string => `Több: ${name}`,
    qty: 'Mennyiség',
    size: 'Méret',
  },
  shop: {
    count: (n: number): string => `${n} termék`,
    empty: 'Ebben a kategóriában még nincs termék.',
    sort: { default: 'Ajánlott', asc: 'Ár: növekvő', desc: 'Ár: csökkenő' },
  },
  pdp: {
    home: 'Kezdőlap',
    shop: 'Bolt',
    size: 'Méret',
    qty: 'Mennyiség',
    qtyDec: 'Kevesebb',
    qtyInc: 'Több',
    add: 'Kosárba',
    demoNote: 'Mintatermék: a kép, a név és az ár a webshop bemutatását szolgálja.',
    details: 'Részletek',
    detailsText: 'Ez egy mintatermék. A valódi leírás, az anyag és a méretek később kerülnek ide.',
    care: 'Anyag és ápolás',
    careText: 'Kézzel készült rézékszer. A réz idővel nemes patinát kap; ha a fényes ragyogást szereted, egy kis polírozással visszahozható.',
    shipping: 'Szállítás és fizetés',
    shippingText: 'Hamarosan. A webshop egyelőre bemutató változat: a rendelés és a fizetés még nincs bekapcsolva.',
    gallery: (i: number, n: number): string => `Kép ${i} / ${n}`,
    notFound: 'A termék nem található.',
    notFoundText: 'Lehet, hogy már nem kapható, vagy hibás a hivatkozás.',
    backToShop: 'Vissza a bolthoz',
    unavailable: 'Jelenleg nem rendelhető',
  },
}

export const dict = { hu }
export const t = dict[LANG]
