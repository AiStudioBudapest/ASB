// Plan gravé du quartier (chapitre IX), dessiné en SVG, sans tuiles ni données en ligne.
//
// Repère tourné pour que l'Andrássy út soit horizontale : s = mètres le long de l'avenue
// (0 au carrefour Bajcsy-Zsilinszky, vers l'Oktogon), t = mètres vers le nord-ouest (le
// nord pointe donc en haut à droite, d'où la boussole inclinée). Positions approximatives,
// recoupées avec des coordonnées connues : Opéra ≈ 375 m, Liszt Ferenc tér ≈ 700–740 m,
// Oktogon ≈ 880 m ; Király utca parallèle à ≈ 190 m ; Bajcsy-Zsilinszky út vers la gare
// Nyugati (hors cadre) ; Teréz körút = arc d'environ 1,9 km de rayon passant par Nyugati
// et l'Oktogon. C'est un plan schématique, pas un relevé : seule la Forno köz est inventée,
// comme le restaurant (et le texte à côté le dit).
//
// Gravure : un champ de hachures (les îlots) percé par les rues grâce à un masque, puis le
// contour des rues tracé par-dessus. Le masque laisse voir le vrai papier de la section dans
// les rues et estompe les bords du plan.

type MapText = { title: string; desc: string; opera: string; area: string; district: string; scale: string; north: string }
type Pt = [number, number]

const W = 1000
const H = 760
const K = W / 1240 // unités SVG par mètre
const S0 = -40 // bord gauche du cadre (m)
const T0 = 597 // bord haut du cadre (m)
const r1 = (v: number) => Math.round(v * 10) / 10
const X = (s: number) => r1((s - S0) * K)
const Y = (t: number) => r1((T0 - t) * K)
const P = (s: number, t: number) => `${X(s)} ${Y(t)}`
const seg = (a: Pt, b: Pt) => `M${P(...a)}L${P(...b)}`
const poly = (pts: Pt[]) => `M${pts.map(([s, t]) => P(s, t)).join('L')}Z`
const rect = (s1: number, t1: number, s2: number, t2: number) => poly([[s1, t1], [s2, t1], [s2, t2], [s1, t2]])
const octagon = (cs: number, ct: number, r: number) =>
  poly(Array.from({ length: 8 }, (_, i): Pt => {
    const a = Math.PI / 8 + (i * Math.PI) / 4
    return [cs + r * Math.cos(a), ct + r * Math.sin(a)]
  }))

// Le Nagykörút (ici la Teréz körút) : cercle passant par Nyugati, l'Oktogon et Blaha.
const RING_C: Pt = [-1013.8, 346.3]
const RING_R = 1925.2
const ringS = (t: number) => RING_C[0] + Math.sqrt(RING_R ** 2 - (t - RING_C[1]) ** 2)
const RR = r1(RING_R * K)

// Rues : axe de la chaussée et largeur (m). Bajcsy : direction (0,770 ; 0,637) depuis s = 0.
const STREETS: { key: string; d: string; w: number }[] = [
  { key: 'andrassy', d: seg([0, 0], [1260, 0]), w: 44 },
  { key: 'bajcsy', d: seg([-132, -110], [930, 769]), w: 34 },
  { key: 'ring', d: `M${P(ringS(724), 724)}A${RR} ${RR} 0 0 1 ${P(ringS(-420), -420)}`, w: 30 },
  { key: 'kiraly', d: seg([-80, -190], [1260, -190]), w: 18 },
]
const ALLEY = { d: seg([701, -110], [630, -110]), w: 10 }
const LINE = 1.5 // épaisseur du trait gravé

const OKTOGON = octagon(880, 0, 46)
// La place s'arrête aux trottoirs de l'Andrássy et de la Király.
const LISZT = rect(700, -181, 740, -22)
const OPERA = rect(350, 20, 402, 112)
const METRO: Pt[] = [[390, 0], [880, 0]]

// L'enseigne : l'arche du logo (repère 40 × 44), posée au fond de la Forno köz.
const ARCH = 'M4 42V20a16 16 0 0 1 32 0v22'
const FIRE = 'M13 42c0-5 3-6.5 4.5-10 1 3 2.5 3.5 2.5 6.5 1.2-1.5 1.6-3.2 1.4-5.2 3.4 2.4 5.6 5.4 5.6 8.7z'
const SIGN_X = X(630)
const SIGN_Y = Y(-110)
const SIGN_SCALE = 0.75

function Compass({ className, x, y, north }: { className: string; x: number; y: number; north: string }) {
  return (
    <g className={className} transform={`translate(${x} ${y}) rotate(42)`}>
      <path d="M0 22V-14" />
      <path className="map-compass-head" d="M-4.5 -12L0 -25L4.5 -12Z" />
      <text transform="translate(0 -37) rotate(-42)" textAnchor="middle" dy="0.35em">{north}</text>
    </g>
  )
}

export function DoveMap({ m }: { m: MapText }) {
  const bajcsyAt = 330 // m le long de l'avenue
  return (
    <svg
      className="dove-svg"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-labelledby="dm-title dm-desc"
    >
      <title id="dm-title">{m.title}</title>
      <desc id="dm-desc">{m.desc}</desc>
      <defs>
        <pattern id="dm-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path className="map-hatch-line" d="M0 -1V8" />
        </pattern>
        <radialGradient id="dm-fade" cx="0.5" cy="0.52" r="0.62">
          <stop offset="0.5" stopColor="#fff" />
          <stop offset="0.95" stopColor="#000" />
        </radialGradient>
        <radialGradient id="dm-glow">
          <stop offset="0" className="map-glow-in" />
          <stop offset="1" className="map-glow-out" />
        </radialGradient>
        <mask id="dm-cut" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <rect width={W} height={H} fill="url(#dm-fade)" />
          <g fill="none" stroke="#000">
            {STREETS.map((s) => <path key={s.key} d={s.d} strokeWidth={r1(s.w * K)} />)}
            <path d={ALLEY.d} strokeWidth={r1(ALLEY.w * K)} />
          </g>
          <path d={OKTOGON} fill="#000" />
          <path d={LISZT} fill="#000" />
        </mask>
      </defs>

      {/* Îlots hachurés, percés par les rues */}
      <g className="map-ground" mask="url(#dm-cut)">
        <rect width={W} height={H} fill="url(#dm-hatch)" />
      </g>

      {/* Contours des rues (le masque retire le milieu du trait large : restent deux filets) */}
      <g className="map-casings" mask="url(#dm-cut)" fill="none">
        {STREETS.map((s) => (
          <path key={s.key} className="map-draw map-casing" d={s.d} strokeWidth={r1(s.w * K + LINE * 2)} pathLength={1} />
        ))}
      </g>
      {/* Places : contour masqué lui aussi (la moitié intérieure du trait et les débouchés des
          rues disparaissent : il reste les façades) */}
      <g className="map-squares" mask="url(#dm-cut)" fill="none">
        <path className="map-draw map-square" d={OKTOGON} pathLength={1} />
        <path className="map-draw map-square" d={LISZT} pathLength={1} />
      </g>
      <path className="map-opera" d={OPERA} />

      {/* La Forno köz (inventée) et son fond */}
      <g className="map-alley" fill="none">
        <g mask="url(#dm-cut)">
          <path className="map-draw map-casing" d={ALLEY.d} strokeWidth={r1(ALLEY.w * K + LINE * 2)} pathLength={1} />
        </g>
        <path
          className="map-alley-end"
          d={`M${r1(SIGN_X - LINE / 2)} ${r1(SIGN_Y - (ALLEY.w * K) / 2 - LINE)}V${r1(SIGN_Y + (ALLEY.w * K) / 2 + LINE)}`}
        />
      </g>

      {METRO.map(([s, t]) => (
        <g key={s} className="map-metro" transform={`translate(${X(s)} ${Y(t)})`}>
          <circle r="11" />
          <text textAnchor="middle" dy="0.36em">M</text>
        </g>
      ))}

      <g className="map-labels">
        <text className="map-label" x={X(545)} y={Y(0)} dy="0.34em" textAnchor="middle">Andrássy út</text>
        <text className="map-label" x={X(330)} y={Y(-190) + 26} textAnchor="middle">Király utca</text>
        <text
          className="map-label"
          transform={`translate(${X(bajcsyAt)} ${Y((bajcsyAt * 0.637) / 0.77)}) rotate(-39.6)`}
          dy="0.34em"
          textAnchor="middle"
        >
          Bajcsy-Zsilinszky út
        </text>
        <text className="map-label" transform={`translate(${X(ringS(250))} ${Y(250)}) rotate(-87)`} dy="0.34em" textAnchor="middle">
          Teréz körút
        </text>
        <text className="map-label map-label-sm" transform={`translate(${X(720)} ${Y(-95)}) rotate(-90)`} dy="0.34em" textAnchor="middle">
          Liszt Ferenc tér
        </text>
        <text className="map-label map-label-place" x={X(836)} y={Y(56)} textAnchor="end">Oktogon</text>
        <text className="map-label map-label-place" x={X(376)} y={Y(112) - 11} textAnchor="middle">{m.opera}</text>
      </g>

      {/* L'enseigne : la lueur du four au fond de la ruelle */}
      <circle className="map-glow" cx={SIGN_X} cy={SIGN_Y - 8} r="48" fill="url(#dm-glow)" />
      <g className="map-sign" transform={`translate(${r1(SIGN_X - 20 * SIGN_SCALE)} ${r1(SIGN_Y + 4 - 42 * SIGN_SCALE)}) scale(${SIGN_SCALE})`}>
        <path className="map-fire" d={FIRE} />
        <path className="map-arch" d={ARCH} pathLength={1} />
      </g>
      <text className="map-label map-name" x={r1(SIGN_X - 22)} y={SIGN_Y - 10} dy="0.34em" textAnchor="end">Forno Nero</text>

      {/* Cartouche (ordinateur, tablette) ; sur téléphone, seule la boussole reste, à gauche */}
      <g className="map-cartouche">
        <Compass className="map-compass" x={828} y={78} north={m.north} />
        <text className="map-area" x="862" y="70">{m.area}</text>
        <text className="map-district" x="862" y="93">{m.district}</text>
        <g className="map-scale" transform="translate(862 118)">
          <path d={`M0 -4V4M0 0H${r1(100 * K)}M${r1(100 * K)} -4V4`} />
          <text x={r1(100 * K + 8)} dy="0.35em">{m.scale}</text>
        </g>
      </g>
      <Compass className="map-compass map-compass-m" x={236} y={66} north={m.north} />
    </svg>
  )
}
