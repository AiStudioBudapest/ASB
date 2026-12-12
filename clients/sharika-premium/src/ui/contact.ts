import { t } from '../texts'
import { $ } from './dom'

// Az üzenet a FormSubmit szolgáltatáson át érkezik a SHARIKA címére (nincs saját szerver, nem nyílik meg a levelezőprogram).
// Az első üzenetnél a FormSubmit egy megerősítő e-mailt küld erre a címre: azt a SHARIKA-nak egyszer jóvá kell hagynia.
const TO = 'sharikajewelry@gmail.com'
const ENDPOINT = `https://formsubmit.co/ajax/${TO}`
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function initContact(): void {
  const form = $<HTMLFormElement>('#msgForm')
  const email = $<HTMLInputElement>('#msgEmail')
  const text = $<HTMLTextAreaElement>('#msgText')
  const send = $<HTMLButtonElement>('#msgSend')
  const status = $('#msgStatus')
  if (!form || !email || !text || !send || !status) return

  const show = (msg: string, kind: 'ok' | 'err' | ''): void => {
    status.textContent = msg
    status.dataset.kind = kind
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const addr = email.value.trim()
    const hp = form.querySelector<HTMLInputElement>('input[name="_honey"]')
    if (hp?.value) return // robotcsapda
    if (!EMAIL_RE.test(addr)) {
      email.setAttribute('aria-invalid', 'true')
      show(t.contact.invalid, 'err')
      email.focus()
      return
    }
    email.removeAttribute('aria-invalid')
    send.disabled = true
    show(t.contact.sending, '')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: addr,
          message: text.value.trim() || '(nincs üzenet / no message)',
          _subject: 'SHARIKA weboldal: új üzenet',
          _template: 'table',
          _captcha: 'false',
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { success?: string | boolean }
      if (!res.ok || String(data.success) === 'false') throw new Error('send failed')
      form.reset()
      show(t.contact.sent, 'ok')
    } catch {
      show(t.contact.error, 'err')
    } finally {
      send.disabled = false
    }
  })
}
