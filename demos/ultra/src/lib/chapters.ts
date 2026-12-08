import { scrollToTarget } from './smoothScroll'

/** Numéros des chapitres (rail, barre du haut, cibles de navigation). */
export const CH = { fuoco: 1, tavola: 2, capolavoro: 3, storia: 4, pasta: 5, carta: 6, galleria: 7, tavolo: 8, dove: 9 } as const

// Où atterrir quand on choisit un chapitre (rail, boutons) : la séquence enregistre ici des
// positions de défilement calculées (par ex. « étiquettes entièrement affichées »).
export const chapterTargets: Partial<Record<number, () => number | string>> = {}

export function goToChapter(n: number) {
  const target = chapterTargets[n]
  scrollToTarget(target ? target() : '#main')
}

// Chapitre actif et thème de la barre du haut (clair sur fond sombre, sombre sur fond crème),
// posés sur <html> pour que le CSS suive sans rendu React.
export function setActiveChapter(n: number, navTheme: 'light' | 'dark', solid = false) {
  const html = document.documentElement
  if (html.dataset.chapter !== String(n)) {
    html.dataset.chapter = String(n)
    document.querySelectorAll<HTMLElement>('.rail li').forEach((li) => li.toggleAttribute('data-current', li.dataset.n === String(n)))
  }
  if (html.dataset.nav !== navTheme) html.dataset.nav = navTheme
  // Contenu qui défile sous la barre (réservation, pied de page) : la barre prend un fond.
  html.toggleAttribute('data-navsolid', solid)
}
