# SHARIKA – version « Prestige » (formule Presztízs, 199 900 Ft)

Même format que la démo Presztízs d'AiStudioBudapest (`public/presztizs/index.html`) : **un seul fichier HTML autonome** (HTML/CSS/JS intégrés), **2 pages par ancre** (`#/` accueil, `#/kapcsolat`),
**bascule HU/EN** (objet `T`, toujours modifier les deux langues ensemble), en-tête fixe + burger, hero sombre sans photo, sections sobres (rolunk, anyagok en 3 cartes, galerie 6 photos, bandeau CTA, avis, horaires/coordonnées),
page contact avec formulaire (ouvre le client mail, rien n'est envoyé par le site) et plan stylisé. Couleurs SHARIKA (bordeaux + cuivre). **Sans boutique, sans panier, sans prix, sans écran de chargement.**
Voulu nettement plus simple que `clients/sharika-premium` (Vite, lookbook, favoris, effets) et plus riche que `clients/sharika-essentiel` (1 page, sans JS).
Rien d'inventé (faits vérifiés de `clients/sharika/SHARIKA_PROJECT_STATE.md` §7 ; la traduction EN de la citation et d'un avis est signalée). Cuivre, jamais « or ». `noindex`.
Aperçu : `npx serve clients/sharika-prestige`. Projet Vercel séparé (Root Directory `clients/sharika-prestige`, aucun build). Contrôle : `node scripts/check-mobile.mjs --dir clients/sharika-prestige`.
