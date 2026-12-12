import './styles.css'
import { translateStatic } from './i18n/apply'
import { initLangSwitch } from './ui/langswitch'
import { initCartUI } from './ui/cart-ui'
import { initLoader } from './ui/loader'
import { initNav } from './ui/nav'
import { initFav } from './ui/fav'
import { initSpectacle } from './ui/spectacle'
import { initReveal } from './ui/reveal'
import { initScroll } from './ui/scroll'
import { initHome } from './pages/home'
import { initContact } from './ui/contact'
import { initProduct } from './pages/product'
import { initShop } from './pages/shop'

// Mindhárom oldal (nyitólap, bolt, termékoldal) ugyanezt a belépőt használja; az oldal típusa a <body data-page="…"> értékből jön.
const page = document.body.dataset.page

// Először a HTML-ben lévő szövegek fordítása (angol / német), mielőtt bármi más a DOM-hoz nyúl.
translateStatic()
initLangSwitch()
initScroll()
initNav()
initCartUI()
initFav()
initSpectacle()
// A „megjelenés görgetésre” a betöltő kilépésekor indul (ha nincs betöltő, azonnal), hogy ne a takarásában játszódjon le.
void initLoader().then(initReveal)

if (page === 'home') {
  initContact()
  void initHome()
}
else if (page === 'shop') void initShop()
else if (page === 'product') void initProduct()
