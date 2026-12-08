import { CH } from '../lib/chapters'
import { useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { useLang } from '../i18n/LangContext'
import { Lines } from './Sequence'

// Asztalfoglalás : formulaire réel (validation, jours de fermeture, créneaux passés), puis un
// récapitulatif. Aucun système de réservation n'est branché : le récapitulatif le dit
// clairement, et rien n'est envoyé nulle part.

const SLOTS = Array.from({ length: 20 }, (_, i) => {
  const m = 12 * 60 + i * 30
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
})
const GUESTS = [1, 2, 3, 4, 5, 6, 7, 8]

const pad = (n: number) => String(n).padStart(2, '0')
const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Field = 'date' | 'time' | 'fullName' | 'email'
type Values = { date: string; time: string; guests: number; fullName: string; email: string }

export function Booking() {
  const { t, lang } = useLang()
  const b = t.booking
  const uid = useId()
  const id = (f: string) => `${uid}-${f}`

  const [values, setValues] = useState<Values>({ date: '', time: '', guests: 2, fullName: '', email: '' })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [step, setStep] = useState<'form' | 'summary'>('form')
  const summaryRef = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const { today, maxDay } = useMemo(() => {
    const now = new Date()
    const max = new Date(now)
    max.setDate(max.getDate() + 60)
    return { today: isoDay(now), maxDay: isoDay(max) }
  }, [])

  // Créneaux du jour même : seulement ceux qui commencent dans plus d'une heure.
  const slotDisabled = (slot: string) => {
    if (values.date !== today) return false
    const now = new Date()
    const [h, m] = slot.split(':').map(Number)
    return h * 60 + m < now.getHours() * 60 + now.getMinutes() + 60
  }

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const validate = (v: Values) => {
    const e: Partial<Record<Field, string>> = {}
    if (!v.date || v.date < today || v.date > maxDay) e.date = b.errors.date
    else if (new Date(`${v.date}T12:00`).getDay() === 1) e.date = b.closedMonday
    if (!v.time || slotDisabled(v.time)) e.time = b.errors.time
    if (!v.fullName.trim()) e.fullName = b.errors.fullName
    if (!EMAIL_RE.test(v.email.trim())) e.email = b.errors.email
    return e
  }

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate(values)
    setErrors(e)
    const first = (['date', 'time', 'fullName', 'email'] as Field[]).find((f) => e[f])
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus()
      return
    }
    setStep('summary')
    requestAnimationFrame(() => summaryRef.current?.focus())
  }

  const onEdit = () => {
    setStep('form')
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('input, select')?.focus())
  }

  const dateLabel = values.date
    ? new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      }).format(new Date(`${values.date}T12:00`))
    : ''

  const err = (f: Field) =>
    errors[f] ? <p className="field-error" id={id(`${f}-err`)}>{errors[f]}</p> : null
  const aria = (f: Field) => ({
    'aria-invalid': errors[f] ? true : undefined,
    'aria-describedby': errors[f] ? id(`${f}-err`) : undefined,
  })

  return (
    <section className="booking" id="foglalas" data-chapter={CH.tavolo} data-nav="light" data-nav-solid="" aria-labelledby={id('title')}>
      <div className="booking-intro">
        <p className="chapter-mark">
          <span className="chapter-num">{b.num}</span>
          <span className="chapter-name">{b.name}</span>
        </p>
        <h2 className="display booking-title" id={id('title')}><Lines lines={b.title} /></h2>
        <p className="lead">{b.lead}</p>
        <dl className="booking-facts">
          <div>
            <dt>{b.hoursTitle}</dt>
            {b.hours.map((h) => <dd key={h}>{h}</dd>)}
          </div>
          <div>
            <dt>{b.addressTitle}</dt>
            <dd>{b.address}</dd>
          </div>
        </dl>
      </div>

      <div className="booking-card">
        {step === 'form' ? (
          <form ref={formRef} className="booking-form" noValidate onSubmit={onSubmit}>
            <div className="field-row">
              <div className="field">
                <label htmlFor={id('date')}>{b.date}</label>
                <input
                  id={id('date')} type="date" min={today} max={maxDay} required
                  value={values.date} onChange={(e) => set('date', e.target.value)} {...aria('date')}
                />
                {err('date')}
              </div>
              <div className="field">
                <label htmlFor={id('time')}>{b.time}</label>
                <select
                  id={id('time')} required value={values.time}
                  onChange={(e) => set('time', e.target.value)} {...aria('time')}
                >
                  <option value="" disabled>{b.timePlaceholder}</option>
                  {SLOTS.map((s) => <option key={s} value={s} disabled={slotDisabled(s)}>{s}</option>)}
                </select>
                {err('time')}
              </div>
            </div>

            <fieldset className="field guests">
              <legend>{b.guests}</legend>
              <div className="guest-pills">
                {GUESTS.map((n) => (
                  <label key={n} className="guest-pill">
                    <input
                      type="radio" name={id('guests')} value={n}
                      checked={values.guests === n} onChange={() => set('guests', n)}
                    />
                    <span aria-hidden="true">{n}</span>
                    <span className="sr-only">{b.guestsOption(n)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="field">
              <label htmlFor={id('fullName')}>{b.fullName}</label>
              <input
                id={id('fullName')} type="text" autoComplete="name" required
                value={values.fullName} onChange={(e) => set('fullName', e.target.value)} {...aria('fullName')}
              />
              {err('fullName')}
            </div>
            <div className="field">
              <label htmlFor={id('email')}>{b.email}</label>
              <input
                id={id('email')} type="email" autoComplete="email" inputMode="email" required
                value={values.email} onChange={(e) => set('email', e.target.value)} {...aria('email')}
              />
              {err('email')}
            </div>

            <button type="submit" className="btn btn-primary booking-submit">{b.next}</button>
          </form>
        ) : (
          <div className="booking-summary">
            <h3 ref={summaryRef} tabIndex={-1}>{b.summaryTitle}</h3>
            <dl>
              <div><dt>{b.date}</dt><dd>{b.summaryWhen(dateLabel, values.time)}</dd></div>
              <div><dt>{b.guests}</dt><dd>{b.guestsOption(values.guests)}</dd></div>
              <div><dt>{b.fullName}</dt><dd>{values.fullName.trim()}</dd></div>
              <div><dt>{b.email}</dt><dd>{values.email.trim()}</dd></div>
            </dl>
            <p className="demo-notice" role="status">{b.demoNotice}</p>
            <button type="button" className="btn btn-ghost" onClick={onEdit}>{b.edit}</button>
          </div>
        )}
      </div>
    </section>
  )
}
