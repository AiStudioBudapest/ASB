// Fabrique les images web (AVIF + WebP, plusieurs largeurs), content/photos.json et content/inventory.md
// à partir de content/photo-meta.json.  Usage : node tools/build-photos.mjs <dossier des originaux>
// Le dossier des originaux contient app/ land/ mail/ port/ (JPEG, PNG ou WebP). Rien n'y est modifié.
// Les métadonnées (dont la géolocalisation) ne sont pas recopiées.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const SRC = process.argv[2]
if (!SRC) { console.error('Usage : node tools/build-photos.mjs <dossier des originaux>'); process.exit(1) }
const meta = JSON.parse(fs.readFileSync('content/photo-meta.json', 'utf8'))
const OUT = 'public/photos'
fs.mkdirSync(OUT, { recursive: true })

const slug = key => key.replace('/', '-').replace(/\(1\)/, '-b').replace(/^(land|app)-([0-9a-f]{8})-.*/i, '$1-$2').toLowerCase().replace(/_/g, '-')
const find = key => {
  const [dir, name] = key.split('/')
  const hit = fs.readdirSync(path.join(SRC, dir)).find(f => f.replace(/\.\w+$/, '') === name)
  if (!hit) throw new Error('original introuvable : ' + key)
  return path.join(SRC, dir, hit)
}

const photos = {}
const rows = []
for (const [key, universe, chapter, tier, en, fr, hu] of meta.photos) {
  const file = find(key)
  const id = slug(key)
  const source = await sharp(file).rotate().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = source.info
  const widths = [640, 1280, 2400].filter(x => x < w)
  if (widths.length < 3) widths.push(Math.min(w, 2400))
  if (tier !== 'X') {
    for (const width of widths) {
      const base = `${OUT}/${id}-${width}`
      if (!fs.existsSync(base + '.avif')) await sharp(source.data).resize({ width }).avif({ quality: 56, effort: 4 }).toFile(base + '.avif')
      if (!fs.existsSync(base + '.webp')) await sharp(source.data).resize({ width }).webp({ quality: 80 }).toFile(base + '.webp')
    }
    photos[id] = { universe, chapter, tier, w, h, widths, alt: { en, fr, hu } }
  }
  const ratio = w >= h ? `${(w / h).toFixed(2)}:1` : `1:${(h / w).toFixed(2)}`
  const quality = w >= 2400 || h >= 3000 ? 'haute définition' : w >= 1200 ? 'correcte' : 'faible définition'
  const place = { A: 'ouverture / héro', B: 'mise en avant', C: 'galerie', D: 'complément', X: 'non affichée' }[tier]
  const origin = { app: 'zip appartement (HEIC)', land: 'zip paysages', mail: 'e-mail « Photo à remplacer »', port: 'site actuel' }[key.split('/')[0]]
  rows.push(`| ${key.split('/')[1]} | ${origin} | ${universe}${chapter ? ' / ' + chapter : ''} | ${w}×${h} | ${ratio} | ${quality} | ${place} | ${tier === 'X' ? 'à revoir' : 'conservée'} |`)
}
// images de partage (réseaux sociaux), 1200 × 630
const OG = { home: 'land/IMG_8678', interiors: 'app/IMG_2215', portraits: 'port/portraits-7', landscapes: 'land/IMG_3023' }
for (const [name, key] of Object.entries(OG)) {
  const file = `${OUT}/og-${name}.jpg`
  if (!fs.existsSync(file)) await sharp(await sharp(find(key)).rotate().toBuffer()).resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toFile(file)
}
const pairs = meta.pairs.map(([a, b]) => [slug(a), slug(b)])
fs.writeFileSync('content/photos.json', JSON.stringify({ pairs, photos }, null, 1))
fs.writeFileSync('content/inventory.md', `# Inventaire des photos (généré par tools/build-photos.mjs)

Qualité = définition disponible. Le jugement artistique est le « placement ». Les images provisoires de l'ancien site (public/images/) ne sont plus affichées mais restent sur le disque.

| Fichier | Source | Catégorie | Dimensions | Format | Définition | Placement | Décision |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}
`)
console.log(Object.keys(photos).length, 'photos publiées,', fs.readdirSync(OUT).length, 'fichiers')
