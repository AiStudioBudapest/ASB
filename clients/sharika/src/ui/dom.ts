export const $ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document): T | null => scope.querySelector<T>(sel)
export const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document): T[] => Array.from(scope.querySelectorAll<T>(sel))

/** Inline SVG ikon a lap elején lévő spriteból (partials/icons.html). */
export const icon = (id: string, cls = ''): string => `<svg class="i${cls ? ` ${cls}` : ''}" aria-hidden="true"><use href="#i-${id}"/></svg>`

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches
