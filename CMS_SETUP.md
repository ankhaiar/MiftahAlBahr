# Administration du portail

La page d’accueil est `index.html`. Les sections du portail sont enregistrées dans la base Cloudflare D1 `miftah-repairs-db` et peuvent être gérées depuis `portal-admin.html`.

Connecte-toi avec le compte administrateur déjà utilisé pour les signalements. Depuis l’administration, tu peux ajouter, modifier, activer, suspendre ou supprimer une section. Les titres et descriptions sont saisis en français, anglais et arabe. Une section renvoie à une page existante ou à une URL HTTPS; son image est facultative.

## Base de données

Pour une nouvelle installation, après `database/repairs.sql`, exécuter également `database/portal-sections.sql`. Cette migration crée la table des sections et insère les liens de départ vers les signalements, le suivi des travaux, la galerie, l’organisation, les informations et le vote.

Le Worker API doit autoriser l’origine GitHub Pages `https://ankhaiar.github.io` dans `ALLOWED_ORIGINS`.
