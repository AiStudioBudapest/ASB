'use client'
import { useEffect, useState, type ReactNode } from 'react'

// Fondu court entre les pages, mais jamais à la première arrivée (la page doit s'afficher tout de suite).
let arrived = false
export default function Template({ children }: { children: ReactNode }) {
  const [fade] = useState(arrived)
  useEffect(() => { arrived = true }, [])
  return <div className={fade ? 'page' : undefined}>{children}</div>
}
