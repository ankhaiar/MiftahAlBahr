# Portail de signalements — déploiement

L’interface `repairs.html` utilise le Worker `miftah-repairs-api`, D1 (`DB`) et Cloudinary. Elle est disponible en français, anglais et arabe, avec affichage RTL en arabe. Les photos sont envoyées en WebP via une requête signée, stockées en mode privé, puis téléchargées par le Worker après contrôle d’accès au ticket.

## Déploiement initial

Les variables `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` et `CLOUDINARY_API_SECRET` sont injectées dans l’environnement. Ne jamais afficher ces valeurs ni les committer.

1. Créer la base D1 `miftah-repairs-db` et lier son identifiant dans `wrangler.toml` sous le binding `DB`.
2. Initialiser la base avec `npx wrangler d1 execute miftah-repairs-db --remote --file=database/repairs.sql`, puis ajouter les rubriques du portail avec `database/portal-sections.sql`.
3. Définir les trois variables Cloudinary côté Worker avec `npx wrangler secret put CLOUDINARY_CLOUD_NAME`, puis répéter pour `CLOUDINARY_API_KEY` et `CLOUDINARY_API_SECRET`. Saisir les valeurs à l’invite; ne pas les mettre dans `wrangler.toml`.
4. Garder `ALLOWED_ORIGINS` synchronisé avec l’origine de l’interface publiée; ajouter `https://ankhaiar.github.io` pour l’accueil GitHub Pages et son administration.
5. Déployer l’API avec `npx wrangler deploy --config wrangler.toml`.
6. Créer le premier admin en exécutant `node cloudflare/bootstrap-repairs-admin.mjs` depuis la racine du dépôt. Le mot de passe est saisi sans écho et envoyé à D1 seulement sous forme PBKDF2-SHA256 avec sel aléatoire.
7. Déployer seulement l’interface du portail avec `npx wrangler deploy --config wrangler.static.toml`. Les fichiers publiés sont ceux de `cloudflare/repairs-site/`; les autres fichiers du dépôt ne sont pas exposés.

## Sécurité et limites

- Les codes voisins et mots de passe passent par six étapes PBKDF2-SHA256 de 100 000 itérations chacune (Cloudflare limite chaque étape à 100 000); sessions opaques hachées dans D1, expiration 12 h, verrouillage 15 min après 8 échecs.
- Le code d’accès voisin accepte au moins 6 caractères; les mots de passe de l’équipe exigent toujours au moins 12 caractères.
- Les voisins voient les tickets de tous les appartements de leur immeuble et les tickets `0 / 0` des parties communes. Techniciens, Service qualité et Community peuvent commenter, joindre des photos et changer le statut. L’admin configure les libellés, couleurs, ordre et rôles autorisés dans l’onglet Statuts; le voisin est désactivé par défaut mais peut être autorisé à appliquer certains statuts. Seul l’admin peut rouvrir un ticket résolu.
- Dans le détail d’un ticket, commentaire, photos et statut sont enregistrés avec une seule action. Les photos privées sont chargées par une requête authentifiée avant affichage.
- Le bouton d’export admin crée un classeur `.xlsx` formaté avec les signalements et l’historique des interventions. Une deuxième feuille intègre les photos en vignettes; elles sont téléchargées après contrôle de session admin et réduites pour le classeur.
- L’onglet Tableau de bord est réservé à l’admin. Il agrège les signalements, affiche des indicateurs et graphiques filtrables, et conserve les noms des déclarants, intervenants et personnes ayant examiné la résolution ainsi que l’historique des actions. Son API exige une session admin.
- Photos limitées à 4 par envoi, 1600 px et 350 Ko chacune. Elles ne sont pas livrées par URL publique permanente; le Worker vérifie l’accès au ticket et relaie un téléchargement Cloudinary privé.
- L’administrateur peut importer une image WebP compressée (350 Ko maximum) pour une rubrique d’accueil. Ces images de rubrique sont publiques pour pouvoir s’afficher sur la page d’accueil; les photos d’incidents restent privées et protégées par le Worker.
- Le téléphone est visible à l’admin dans la gestion des comptes et à l’admin/technicien dans le détail du signalement concerné. Aucun SMS ou WhatsApp automatique n’est envoyé.
