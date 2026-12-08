import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../i18n/LangContext'
import { CH, chapterTargets } from '../lib/chapters'
import { ALLERGEN_ORDER, ALLERGENS, DISH_COUNT, MENU, type AllergenId, type Dish } from '../data/menu'
import { ChapterMark, Lines } from './Sequence'

// Chapitre « La carta » : le vrai menu (16 plats, prix, allergènes). La carte est « vivante » :
// le visiteur coche ce qu'il évite (allergènes, viande) et les plats qui ne lui conviennent
// pas s'estompent en disant pourquoi ; le nombre de plats qui conviennent est annoncé.

export function Carta() {
  const { t, lang } = useLang()
  const c = t.carta
  const [avoid, setAvoid] = useState<ReadonlySet<AllergenId>>(() => new Set())
  const [veg, setVeg] = useState(false)
  const chipsRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    chapterTargets[CH.carta] = () => '#carta'
  }, [])

  const fmt = useMemo(() => new Intl.NumberFormat(lang === 'hu' ? 'hu-HU' : 'en-GB'), [lang])
  const reasons = (d: Dish) => {
    const out: string[] = []
    const hit = d.allergens.filter((a) => avoid.has(a))
    if (hit.length) out.push(c.contains(hit.map((a) => ALLERGENS[a][lang]).join(', ')))
    if (veg && !d.tags.includes('veg')) out.push(c.notVeg)
    return out
  }
  const fitting = MENU.reduce((n, cat) => n + cat.dishes.filter((d) => reasons(d).length === 0).length, 0)
  const active = avoid.size > 0 || veg
  const toggle = (a: AllergenId) =>
    setAvoid((prev) => {
      const next = new Set(prev)
      if (next.has(a)) next.delete(a)
      else next.add(a)
      return next
    })
  // Le bouton « effacer » disparaît une fois cliqué : le focus revient au premier filtre.
  const clear = () => {
    setAvoid(new Set())
    setVeg(false)
    chipsRef.current?.querySelector('button')?.focus()
  }

  return (
    <section id="carta" className="carta" data-chapter={CH.carta} data-nav="dark" data-nav-solid="" aria-labelledby="carta-title">
      <header className="ed-head">
        <ChapterMark num={c.num} name={c.name} />
        <h2 id="carta-title" className="ed-title display">
          <Lines lines={c.title} />
        </h2>
        <p className="ed-lead">{c.lead}</p>
      </header>

      <div className="carta-filter" role="group" aria-labelledby="carta-filter-label">
        <p id="carta-filter-label" className="carta-filter-label">{c.filterLabel}</p>
        <ul className="carta-chips" ref={chipsRef}>
          {ALLERGEN_ORDER.map((a) => (
            <li key={a}>
              <button type="button" className="chip" aria-pressed={avoid.has(a)} onClick={() => toggle(a)}>
                {ALLERGENS[a][lang]}
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="chip" aria-pressed={veg} onClick={() => setVeg((v) => !v)}>
              {c.vegOnly}
            </button>
          </li>
        </ul>
        <div className="carta-status">
          <p className="carta-count" aria-live="polite">{active ? c.count(fitting, DISH_COUNT) : ''}</p>
          {active && (
            <button type="button" className="carta-clear" onClick={clear}>
              {c.clear}
            </button>
          )}
        </div>
      </div>

      <div className="carta-grid">
        {MENU.map((cat) => (
          <section key={cat.key} className="carta-cat" aria-labelledby={`carta-${cat.key}`}>
            <h3 id={`carta-${cat.key}`} className="carta-cat-name">{cat.name}</h3>
            <p className="carta-cat-note">{cat.note[lang]}</p>
            <ul className="dishes">
              {cat.dishes.map((d) => {
                const why = reasons(d)
                const tags = d.tags.filter((tg) => !(tg === 'veg' && d.tags.includes('vegan')))
                return (
                  <li key={d.key} className="dish" data-dim={why.length ? '' : undefined}>
                    <div className="dish-line">
                      <h4 className="dish-name">{d.name}</h4>
                      <span className="dish-leader" aria-hidden="true" />
                      <span className="dish-price">{fmt.format(d.price)}{' '}Ft</span>
                    </div>
                    <p className="dish-desc">{d.desc[lang]}</p>
                    <p className="dish-meta">
                      {why.length ? (
                        <span className="dish-why">{why.join('. ')}</span>
                      ) : (
                        <>
                          {tags.length > 0 && <span className="dish-tags">{tags.map((tg) => c.tags[tg]).join(', ')}</span>}
                          <span>
                            {d.allergens.length
                              ? `${c.allergensLabel} ${d.allergens.map((a) => ALLERGENS[a][lang]).join(', ')}`
                              : c.noAllergens}
                          </span>
                        </>
                      )}
                    </p>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="carta-notes">
        <p>{c.traces}</p>
        <p>{c.sample}</p>
      </div>
    </section>
  )
}
