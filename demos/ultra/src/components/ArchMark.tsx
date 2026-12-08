// L'arche de la bouche du four : signe de la marque (logo, chargement, favicon).
// progress (0 → 1) dessine le contour ; sans progress, l'arche est entière.

type Props = { className?: string; progress?: number }

// Longueur approximative du contour (pour le tracé progressif).
const ARCH_LEN = 150

export function ArchMark({ className, progress }: Props) {
  const drawn = progress === undefined ? 1 : Math.max(0, Math.min(1, progress))
  return (
    <svg className={className} viewBox="0 0 40 44" aria-hidden="true" focusable="false">
      <path
        className="arch-line"
        d="M4 42V20a16 16 0 0 1 32 0v22"
        pathLength={ARCH_LEN}
        style={{ strokeDasharray: ARCH_LEN, strokeDashoffset: ARCH_LEN * (1 - drawn) }}
      />
      <path
        className="arch-fire"
        d="M13 42c0-5 3-6.5 4.5-10 1 3 2.5 3.5 2.5 6.5 1.2-1.5 1.6-3.2 1.4-5.2 3.4 2.4 5.6 5.4 5.6 8.7z"
        style={progress === undefined ? undefined : { opacity: Math.max(0, (drawn - 0.6) / 0.4) }}
      />
      <path className="arch-base" d="M1 42.5h38" />
    </svg>
  )
}
