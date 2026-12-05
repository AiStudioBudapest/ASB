# Sauvegarde du site classique (5 décembre 2026)

Avant la refonte complète du design, le site tel qu'il était le 5/12/2026 (après la PR #101 : Bajnok, onglets Entreprise/Club, galerie clubs, russe, noms traduits…) est conservé :

- **Commit sauvegardé** : `e85db93076c798d67ff97cb1e394190c11dfbeee` (fusion de la PR #101 dans `main`).
- **Branche de sauvegarde** : `claude/sauvegarde-site-classique-2026-12-05` (ne jamais y pousser de nouveau code).

## Comment revenir au site classique

Phrase à dire à Claude : « On arrête la refonte, remets le site classique du 5 décembre. »

Claude fait alors une PR (« retour au site classique ») qui remet le contenu de `main` identique à la branche de sauvegarde, avec un aperçu Vercel pour vérification. L'utilisateur la fusionne (« Merge pull request » puis « Confirm merge ») : Vercel remet le site classique en ligne.

Si la refonte n'a pas encore été fusionnée, il n'y a rien à restaurer : on ferme simplement la PR de refonte, le site en ligne n'a pas changé.

## Pour les techniciens

    git checkout main && git pull
    git checkout -b retour-site-classique
    git restore --source=claude/sauvegarde-site-classique-2026-12-05 --staged --worktree -- .
    git commit -am "Retour au site classique du 2026-12-05" && git push -u origin retour-site-classique
