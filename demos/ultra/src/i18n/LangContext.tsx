import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { STRINGS, type Lang } from './strings'

const STORAGE_KEY = 'forno_lang'

type Ctx = { lang: Lang; t: (typeof STRINGS)[Lang]; setLang: (l: Lang) => void }
const LangCtx = createContext<Ctx | null>(null)

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'hu' || saved === 'en') return saved
  } catch { /* stockage indisponible (navigation privée) : hongrois */ }
  return 'hu'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = STRINGS[lang].htmlTitle
  }, [lang])

  const value = useMemo<Ctx>(() => ({
    lang,
    t: STRINGS[lang],
    setLang: (l: Lang) => {
      setLangState(l)
      try { localStorage.setItem(STORAGE_KEY, l) } catch { /* rien */ }
    },
  }), [lang])

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export function useLang() {
  const ctx = useContext(LangCtx)
  if (!ctx) throw new Error('useLang must be used inside <LangProvider>')
  return ctx
}
