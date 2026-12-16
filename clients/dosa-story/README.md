# The Dosa Story — formule Presztízs (démo client)
HTML autonome (`index.html`), 2 pages (`#/` et `#/kapcsolat`), HU/EN (objet `T`), polices auto-hébergées (`fonts/`), `noindex` (balise meta + `vercel.json`).
Aperçu local : `python -m http.server` depuis `clients/`, puis `http://localhost:8000/dosa-story/index.html`.
## Avant la mise en ligne (validation 2 obligatoire)
- Retirer `<meta name="robots" content="noindex">` et l'en-tête `X-Robots-Tag` de `vercel.json` ; ajouter canonical, sitemap, domaine.
- Formulaire : l'envoi va à l'e-mail de l'agence (`formsubmit.co/ajax/...`). Remplacer par l'e-mail du client (goodvibeskft@gmail.com) ; la 1re soumission déclenche un e-mail d'activation formsubmit à confirmer.
- Photos : illustrations Unsplash (voir « Photos ») à remplacer par celles du client.
- Pages légales (Impresszum, adatkezelés) : impossibles sans les données d'entreprise du client — ne rien inventer.
- Ne rien ajouter hors Presztízs (blog, avis, 3D, vidéo, boutique, disponibilités).

## Photos (15/12/2026)
Les images de `img/` sont des **photographies libres de droits d'Unsplash** (licence Unsplash : usage commercial autorisé, crédit non obligatoire), réduites en WebP (≈ 1,2 Mo au total au maximum). Ce **ne sont pas** des photos de l'établissement : le site l'écrit lui-même sous la galerie (« A fotók illusztrációk… » / « Photos are illustrations… », clé `photoNote`). À faire avant la mise en ligne : remplacer par les vraies photos du client (même nom de fichier, ou entrées de `GAL`) et retirer la note `photoNote`.

Sources (16/12/2026), toutes sous [licence Unsplash](https://unsplash.com/license) :

| Fichier | Auteur | Source |
|---|---|---|
| `img/hero.webp` | Zoshua Colah | https://unsplash.com/photos/zKmzgVixk_I |
| `img/histoire.webp` | Prateek Jaiswal | https://unsplash.com/photos/lY2m5lxJrmQ |
| `img/g1.webp` | Paul | https://unsplash.com/photos/5oF7d_hPJG4 |
| `img/g2.webp` | Zoshua Colah | https://unsplash.com/photos/4Au4dHNjt7w |
| `img/g3.webp` | Ayyappan Mk | https://unsplash.com/photos/g-zMHMFV79c |
| `img/g4.webp` | Zoshua Colah | https://unsplash.com/photos/VIqcVqZ1uxM |
| `img/g5.webp` | Abdul Raheem Kannath | https://unsplash.com/photos/H-047cM26BU |
| `img/g6.webp` | Ahamed Basha N | https://unsplash.com/photos/BdtYOYgyVD4 |
