import './styles.css'
import { initCartUI } from './ui/cart-ui'
import { initNav } from './ui/nav'
import { initReveal } from './ui/reveal'
import { initScroll } from './ui/scroll'
import { initHome } from './pages/home'
import { initProduct } from './pages/product'
import { initShop } from './pages/shop'

// Mindhárom oldal (nyitólap, bolt, termékoldal) ugyanezt a belépőt használja; az oldal típusa a <body data-page="…"> értékből jön.
const page = document.body.dataset.page

initScroll()
initNav()
initCartUI()
initReveal()

if (page === 'home') void initHome()
else if (page === 'shop') void initShop()
else if (page === 'product') void initProduct()
