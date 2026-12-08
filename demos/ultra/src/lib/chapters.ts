import { scrollToTarget } from './smoothScroll'

// Où atterrir quand on choisit un chapitre (rail, boutons) : la séquence enregistre ici des
// positions de défilement calculées (par ex. « étiquettes entièrement affichées »).
export const chapterTargets: Partial<Record<number, () => number | string>> = {}

export function goToChapter(n: number) {
  const target = chapterTargets[n]
  scrollToTarget(target ? target() : '#main')
}

// Chapitre actif et thème de la barre du haut (clair sur fond sombre, sombre sur fond crème),
// posés sur <html> pour que le CSS suive sans rendu React.
export function setActiveChapter(n: number, navTheme: 'light' | 'dark') {
  const html = document.documentElement
  if (html.dataset.chapter !== String(n)) html.dataset.chapter = String(n)
  if (html.dataset.nav !== navTheme) html.dataset.nav = navTheme
}
