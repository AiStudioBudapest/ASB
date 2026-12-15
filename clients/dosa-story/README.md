# The Dosa Story — formule Presztízs (démo client)
HTML autonome (`index.html`), 2 pages (`#/` et `#/kapcsolat`), HU/EN (objet `T`), polices auto-hébergées (`fonts/`), `noindex` (balise meta + `vercel.json`).
Aperçu local : `python -m http.server` depuis `clients/`, puis `http://localhost:8000/dosa-story/index.html`.
## Avant la mise en ligne (validation 2 obligatoire)
- Retirer `<meta name="robots" content="noindex">` et l'en-tête `X-Robots-Tag` de `vercel.json` ; ajouter canonical, sitemap, domaine.
- Formulaire : l'envoi va à l'e-mail de l'agence (`formsubmit.co/ajax/...`). Remplacer par l'e-mail du client (goodvibeskft@gmail.com) ; la 1re soumission déclenche un e-mail d'activation formsubmit à confirmer.
- Photos : cases « FOTÓ » ; ajouter les fichiers dans `img/` et les déclarer dans le tableau `GAL` du script (la lightbox est prête).
- Pages légales (Impresszum, adatkezelés) : impossibles sans les données d'entreprise du client — ne rien inventer.
- Ne rien ajouter hors Presztízs (blog, avis, 3D, vidéo, boutique, disponibilités).
