# Miftah Al Bahr — architecture fonctionnelle et technique

## 1. Objet et périmètre

Miftah Al Bahr est un portail web de résidence. Le dépôt contient un portail d’accueil multilingue, une application de signalement et de suivi des travaux disponible en français/anglais/arabe, des pages d’information communautaire, une interface de gestion des sections d’accueil, et des éléments de vote/candidatures en préparation.

Cette documentation décrit le code présent dans la branche `main` du dépôt. Elle décrit l’architecture prévue et les fonctionnalités implémentées dans le code ; elle ne certifie pas que chaque Worker Cloudflare, migration D1 ou secret est déjà déployé en production. La publication GitHub Pages et le déploiement des Workers sont deux opérations différentes.

## 2. Vue d’ensemble de l’architecture

```mermaid
flowchart LR
  U[Voisin / technicien / admin] -->|HTTPS| WEB[GitHub Pages<br/>pages statiques HTML/CSS/JS]
  WEB -->|fetch JSON + Bearer session| API[Cloudflare Worker<br/>miftah-repairs-api]
  API --> D1[(Cloudflare D1<br/>miftah-repairs-db)]
  API -->|upload signé / lecture privée| CY[Cloudinary<br/>photos d’incidents]
  API -->|Web Push chiffré VAPID| PUSH[FCM / Mozilla / Apple Push]
  PUSH --> SW[Service worker du navigateur]
  SW --> U
  WEB -->|contenu des sections| API
  CMS[portal-admin.html] -->|session admin| API
  VOTE[vote.html + Workers de vote préparés] -. déploiement séparé / activation contrôlée .-> VDB[(D1 vote séparée)]
```

### Couches

| Couche | Technologie | Rôle |
|---|---|---|
| Présentation | HTML5, CSS, JavaScript natif | Pages, formulaires, navigation, graphiques et exports. Aucun framework de compilation n’est requis. |
| API signalements / portail | Cloudflare Worker, JavaScript ES modules | Authentification, contrôle des droits, logique métier, accès D1, Cloudinary et Web Push. |
| Données applicatives | Cloudflare D1 / SQLite | Comptes, sessions, tickets, commentaires, photos référencées, historique, sections du portail et abonnements push. |
| Fichiers photo | Cloudinary | Images d’incident privées ; image de rubrique d’accueil publique lorsque nécessaire à l’affichage. |
| Notifications | Web Push, VAPID, Service Worker | Livraison sur un appareil inscrit même après fermeture de la page, sous réserve de permission et configuration. |
| Hébergement web | GitHub Pages ; copie Cloudflare statique également présente | Sert les fichiers HTML, CSS, JS, manifestes et icônes. |
| Outils de déploiement | Wrangler, Node.js | Déploiement Worker/statique, commandes D1 et génération locale des clés VAPID. |

## 3. Organigramme fonctionnel

```mermaid
flowchart TD
  A[Portail Miftah Al Bahr] --> H[Accueil / sections]
  A --> R[Signalements et travaux]
  A --> C[Pages communautaires]
  A --> V[Vote et candidatures<br/>module en préparation]
  H --> HA[Admin portail : gérer sections]
  R --> N[Voisin]
  R --> T[Technicien]
  R --> Q[Service qualité]
  R --> CO[Community]
  R --> AD[Admin]
  N --> NR[Créer et suivre ses tickets<br/>commenter son propre ticket]
  T --> TR[Consulter tous les tickets<br/>commenter, joindre preuves, changer statut]
  Q --> QR[Intervenir sur tous les tickets<br/>examiner une résolution]
  CO --> CR[Intervenir sur tous les tickets<br/>examiner une résolution]
  AD --> AR[Gestion complète : comptes, tickets,<br/>commentaires, dashboard, export et réouverture]
```

### Rôles et autorisations de l’application `repairs`

| Rôle | Connexion | Portée des incidents | Actions principales | Limites |
|---|---|---|---|---|
| Voisin | Immeuble + appartement + code d’accès | Tous les tickets de son immeuble, tous appartements, et les communs `0/0` | Créer un ticket pour son appartement ou les parties communes ; voir le suivi ; commenter son propre ticket. L’admin peut lui autoriser certains statuts depuis la configuration. | Ne peut jamais rouvrir un ticket résolu ; ne commente pas les tickets d’un autre voisin. |
| Technicien | Identifiant + mot de passe | Tous les tickets | Créer un ticket avec immeuble/appartement ; commentaire, photos d’intervention, statut | Ne gère pas les comptes ; ne rouvre pas un ticket clôturé/résolu par lui-même. |
| Service qualité | Immeuble + appartement + code, compte résident avec service `quality` | Tous les tickets | Intervenir/commenter/changer statut ; confirmer une résolution ou signaler que le problème persiste | Ne gère pas les comptes ; la réouverture d’un ticket clôturé reste admin-only. |
| Community | Immeuble + appartement + code, compte résident avec service `community` | Tous les tickets | Même capacité d’intervention et d’examen de résolution que Qualité | Même limite de réouverture et de gestion des comptes. |
| Admin | Identifiant + mot de passe | Tous les tickets | Gérer les comptes ; créer, modifier et supprimer tickets ; modifier/supprimer commentaires ; exporter ; dashboard ; rouvrir un ticket résolu | Le mot de passe d’équipe a un minimum de 12 caractères dans l’API. |

Le numéro de téléphone du voisin est stocké dans D1. Il est retourné à l’admin dans la gestion des comptes et à l’admin/technicien dans le détail d’un incident créé par ce voisin. Les autres profils ne reçoivent pas le numéro par l’API. Le code d’accès est stocké sous forme de sel et de dérivé PBKDF2, pas en clair. Il n’y a pas d’envoi SMS ou WhatsApp intégré.

## 4. Parcours fonctionnels

### 4.1 Accueil et sections

1. `index.html` charge `site/site.js`.
2. Le navigateur demande `GET /api/portal/sections` au Worker.
3. Le Worker lit les rubriques visibles de `portal_sections` et renvoie titres/descriptions FR, EN et AR, URL, image et ordre.
4. Le client affiche les cartes. Le contenu d’actualité additionnel provient de `site/content.json`.
5. L’admin se connecte sur `portal-admin.html` et peut ajouter, modifier, activer, suspendre, réordonner ou supprimer une rubrique. Une image peut être importée et compressée avant upload.

### 4.2 Création et suivi d’un incident

```mermaid
sequenceDiagram
  actor Voisin
  participant UI as repairs.html / repairs.js
  participant API as Worker repairs API
  participant DB as D1
  participant IMG as Cloudinary
  Voisin->>UI: Connexion immeuble/appartement/code
  UI->>API: POST /api/auth/neighbor
  API->>DB: Vérifie le compte actif et le hash du code
  API-->>UI: Session opaque + profil
  Voisin->>UI: Choisit appartement ou parties communes
  UI->>API: POST /api/tickets (+ photos WebP éventuelles)
  API->>DB: Ticket + référence publique mensuelle
  API->>IMG: Upload privé signé, si photos
  API->>DB: Références photos + journal d’audit
  API-->>UI: ID interne + référence publique
  UI-->>Voisin: Ticket affiché dans la liste
```

- La référence affichée suit `MMYYYY` puis une série de 5 chiffres, par exemple `12202600001`.
- La liste actuellement validée par l’API est `Plomberie`, `Électricité`, `Propreté`, `Espaces verts`, `Sécurité`, `Autre`. Une ancienne clé UI `Ascenseur` reste présente pour compatibilité historique ; les catégories `Piscine` et `Terrain` demandées précédemment ne figurent pas dans la whitelist actuelle du Worker et restent à réconcilier avant d’être documentées comme actives.
- Pour un incident de résidence entière, l’adresse enregistrée est immeuble `0`, appartement `0`.
- Les photos sont redimensionnées/compressées dans le navigateur en WebP, limite 4 images, 1600 px et 350 Ko par image. L’API vérifie à nouveau le type et la taille.
- Un ticket est visible aux voisins du même immeuble, quelle que soit l’appartement, et aux voisins de toute la résidence s’il est `0/0`.

### 4.3 Commentaires, interventions et résolution

1. Le technicien, Qualité, Community ou l’admin ouvre le ticket.
2. Il peut saisir un commentaire, sélectionner/prendre une photo et, pour les rôles habilités, changer le statut.
3. Un voisin peut commenter son propre ticket ; le client vérifie le propriétaire, puis l’API refait le contrôle côté serveur.
4. Qualité/Community peuvent confirmer une résolution ou marquer le problème comme persistant.
5. Un ticket résolu ne peut être rouvert que par l’admin. Le voisin peut encore ajouter un commentaire à son ticket résolu pour décrire un problème persistant, sans changer le statut.
6. L’admin peut modifier ou supprimer un commentaire. La suppression enlève aussi ses lignes photos D1 et lance la suppression Cloudinary en tâche d’arrière-plan.

### 4.4 Gestion des comptes

L’admin crée/met à jour des comptes voisins (immeuble, appartement, nom affiché, téléphone, service et code) et des comptes équipe (identifiant, nom, rôle, mot de passe). Il peut activer/désactiver les comptes ; les sessions d’un compte désactivé sont invalidées. Les comptes voisins peuvent changer leur code après connexion.

### 4.5 Dashboard et exports

- Dashboard incidents réservé à l’admin : KPI, tendances, catégories, statuts, immeubles, filtres temporels et historique détaillé (création, commentaires, statuts, résolution et intervenants).
- Configuration des statuts réservée à l’admin : ajout, libellés français/anglais/arabe, couleur, ordre, étape du workflow, activation et rôles autorisés. Les étapes internes restent `open`, `in_progress` et `resolved` pour préserver les règles de clôture et les statistiques. L’admin conserve seul le droit de rouvrir un ticket résolu.
- Export incidents `.xlsx` formaté, feuilles d’incidents/interventions et vignettes photo.
- Export comptes sans mot de passe.
- Activité de connexion admin : vue regroupée par compte avec la connexion la plus récente et un détail dépliable des sessions, rôle, ville/pays estimés par Cloudflare et dates de connexion/activité ; pas d’adresse IP stockée. Les lignes de connexion sont purgées après 30 jours par le cron Worker.
- Les listes interactives de signalements, comptes, connexions, commentaires et le tableau des incidents du dashboard sont paginés par 25 éléments. Les exports restent complets. La gestion des comptes propose aussi une recherche partielle sur leurs informations usuelles.

### 4.6 Installation et notifications

Le site fournit un manifeste PWA, deux icônes, un bouton d’installation et un Service Worker. Android/Chrome peut afficher sa confirmation d’installation ; iOS/iPadOS utilise « Partager → Sur l’écran d’accueil ». Ce n’est pas un APK natif et la page n’installe rien sans action/confirmation de l’utilisateur. Le Service Worker ne constitue pas un mode hors-ligne complet.

Les notifications sont opt-in par appareil. L’API enregistre l’abonnement dans D1 et envoie des Web Push signés VAPID lors de création, commentaire/photo, changement de statut et examen de résolution. La personne qui a initié l’action est exclue. Les voisins ciblés sont ceux de l’immeuble ; un `0/0` cible les voisins de toute la résidence ; Technicien, Qualité, Community et Admin sont ciblés globalement. Les secrets VAPID et la migration `database/repair-push-subscriptions.sql` sont requis pour la livraison réelle.

## 5. Pages et modules du dépôt

| Chemin | Rôle |
|---|---|
| `index.html` | Accueil multilingue, cartes dynamiques de services. |
| `home.html` | Redirection vers l’accueil `index.html`. |
| `repairs.html`, `repairs.js`, `repairs.css` | Application de suivi des travaux et signalements. |
| `portal-admin.html`, `portal-admin.js`, `portal-admin.css` | Gestion des sections de l’accueil avec connexion admin de l’API repairs. |
| `site/site.js`, `site/style.css`, `site/content.json` | Rendu/localisation, styles et contenu de la page d’accueil. |
| `manifest.webmanifest`, `pwa-install.js`, `sw.js`, `assets/miftah-app-icon-*.png` | PWA, demande d’installation, notifications et icônes. |
| `organization.html`, `info.html`, `gallery.html`, `suivi-travaux.html` | Pages communautaires statiques. |
| `vote.html`, `vote-admin.html` | Interface publique de présentation/candidature/vote et vue d’administration historique/provisoire. Voir limites du vote ci-dessous. |
| `cloudflare/miftah-repairs-worker.js` | API active dans `wrangler.toml` pour portail et incidents. |
| `cloudflare/repairs-site/` | Copie des fichiers statiques destinée au déploiement Cloudflare séparé. À synchroniser avec les fichiers racine avant un déploiement statique. |
| `database/*.sql` | Schéma initial et migrations D1 incrémentales. |
| `cloudflare/miftah-vote-api*.js`, `miftah-admin-login-worker.js` | Variantes de Workers pour vote/candidatures et administration ; elles ont des configurations distinctes de l’API repairs. |
| `admin/`, `admin.html`, `CMS_SETUP.md` | Configuration Decap CMS/GitHub OAuth en option ; ne pas confondre avec `portal-admin.html`. |
| `vendor/exceljs.min.js` | Bibliothèque ExcelJS embarquée pour le classeur côté navigateur. |

## 6. API principale `miftah-repairs-api`

Base URL actuellement référencée dans le client : `https://miftah-repairs-api.anissekhaiar.workers.dev`. Les routes authentifiées utilisent `Authorization: Bearer <session>`. CORS est limité à la liste `ALLOWED_ORIGINS` du `wrangler.toml`.

| Méthode / route | Fonction | Autorisation |
|---|---|---|
| `GET /health` | Vérification de l’API | Public |
| `GET /api/portal/sections` | Sections visibles de l’accueil | Public |
| `POST /api/auth/neighbor` | Connexion voisin/qualité/community | Public + limitation des tentatives |
| `POST /api/auth/staff` | Connexion technicien/admin | Public + limitation des tentatives |
| `GET /api/auth/session` | Vérifier une session | Session |
| `POST /api/auth/logout`, `POST /api/auth/ping` | Déconnexion et heartbeat | Session |
| `POST /api/auth/neighbor/code` | Changer code voisin | Voisin connecté |
| `GET /api/tickets`, `POST /api/tickets` | Lister/créer des tickets | Session ; lecture filtrée pour voisins |
| `GET /api/tickets/:id` | Détail ticket, commentaires et photos | Session + portée immeuble |
| `PATCH /api/tickets/:id`, `DELETE /api/tickets/:id` | Modifier/supprimer ticket | Admin |
| `POST /api/tickets/:id/comments` | Ajouter commentaire, photos, statut si autorisé | Propriétaire voisin pour son ticket ou équipe autorisée |
| `PATCH/DELETE /api/tickets/:id/comments/:commentId` | Modifier/supprimer commentaire | Admin |
| `POST /api/tickets/:id/status` ou `PATCH` | Changer statut | Technicien, Qualité, Community, Admin ; réouverture admin seulement |
| `POST /api/tickets/:id/resolution` | Confirmer ou contester résolution | Qualité / Community |
| `POST /api/tickets/:id/reopen` | Réouverture d’un ticket résolu | Admin |
| `GET /api/photos/:id` | Télécharger photo privée après contrôle d’accès | Session + portée ticket |
| `GET /api/admin/dashboard`, `/api/admin/export-data`, `/api/admin/activity` | Dashboard, export et historique connexion | Admin |
| `GET/POST /api/admin/accounts`, `PATCH /api/admin/accounts/:id` | Gestion comptes voisins/équipe | Admin |
| `GET/POST/PATCH/DELETE /api/admin/portal-sections`, `POST /api/admin/portal-section-image` | Gestion des sections et upload d’image | Admin |
| `GET /api/push/public-key`, `POST /api/push/subscribe`, `POST /api/push/unsubscribe` | Abonnement Web Push | Clé publique accessible ; mutations session requise |

## 7. Modèle de données D1

La base utilisée par `wrangler.toml` est `miftah-repairs-db` avec binding Worker `DB`.

| Table | Contenu |
|---|---|
| `repair_neighbors` | Compte résident, immeuble/appartement, téléphone, nom, rôle Quality/Community, hash et sel code, état actif. |
| `repair_staff` | Comptes équipe `technician`/`admin`, identifiant, nom, sel/hash mot de passe, actif. |
| `repair_sessions` | Hash des sessions opaques, propriétaire et expiration. |
| `repair_tickets` | Sujet, catégorie, description, localisation, statut, auteur, dates et examen résolution. |
| `repair_ticket_references`, `repair_ticket_reference_counters` | Référence publique mensuelle et compteur séquentiel. |
| `repair_comments` | Commentaires liés aux tickets et auteur/rôle. |
| `repair_photos` | Références Cloudinary, ticket/commentaire et taille. Le binaire n’est pas stocké dans D1. |
| `repair_audit_log` | Actions métier auditées par ticket. |
| `repair_login_activity` | Sessions, nom/rôle, immeuble/appartement pour voisin, ville/pays et horodatages. |
| `repair_login_attempts` | Tentatives échouées et verrouillage temporaire. |
| `repair_push_subscriptions` | Endpoint Web Push, clés de chiffrement, compte, rôle, immeuble et langue. |
| `portal_sections` | URL, images, titres/descriptions trilingues, visibilité et ordre. |

Le vote dispose d’un schéma distinct dans `database/schema.sql` (commissions, candidatures, électeurs, bulletins, choix, paramètres, audit), prévu pour une base `miftah-vote-db`. Il ne faut pas l’exécuter dans la base repairs sans décision de migration explicite.

## 8. Langages, dépendances et environnement

- **HTML** pour les pages et formulaires ; **CSS** pour les interfaces responsives ; **JavaScript** natif pour les clients web et Workers ; **SQL SQLite** pour D1.
- Les pages sont sans framework front-end et sans étape de compilation. `repairs.js` est du JS client ; le Worker utilise les Web APIs et WebCrypto fournis par Cloudflare.
- `wrangler.toml` pointe sur `cloudflare/miftah-repairs-worker.js`, D1 `miftah-repairs-db`, origine autorisée et cron `17 3 * * *`.
- `wrangler.static.toml` sert `cloudflare/repairs-site/` via Workers Assets.
- ExcelJS est embarqué localement. Les autres intégrations externes visibles sont Cloudinary, Cloudflare Web Push/Turnstile selon le module, et les endpoints Workers.
- Réglages secrets côté Worker : Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) et Web Push (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, sujet VAPID optionnel). Les valeurs privées ne doivent pas entrer dans Git.

## 9. Sécurité et exploitation

- Les requêtes D1 de l’API principale sont paramétrées. Les champs texte sont bornés et contrôlés côté serveur ; les décisions de permission ne reposent pas uniquement sur l’interface.
- Codes/mots de passe sont dérivés avec PBKDF2-SHA256 et sel aléatoire ; les sessions sont opaques, stockées sous hash et expirent après 12 h. Après 8 erreurs, le login est verrouillé pendant 15 minutes.
- CORS vérifie `ALLOWED_ORIGINS`. Les opérations d’administration exigent une session admin.
- Les photos d’incidents restent privées : lecture par API après contrôle du ticket, upload signé Worker, suppression Cloudinary déclenchée à la suppression de ticket/commentaire. Les photos de section de l’accueil sont destinées à être publiques.
- L’historique de connexion conserve ville/pays fournis par Cloudflare, sans stocker d’adresse IP, et est purgé après 30 jours. Les tickets et commentaires n’ont pas de purge automatique visible dans le dépôt.
- Les secrets ne sont pas inclus dans le dépôt. Les opérations D1 distantes et secrets Worker nécessitent Wrangler configuré côté opérateur.
- Aucun système de tests automatisés ou pipeline CI/CD n’est visible dans les fichiers listés. Les migrations sont des fichiers SQL appliqués à la main ; sauvegardes/restauration doivent être gérées séparément dans Cloudflare.

## 10. Vote et candidatures — état à distinguer du module repairs

Le dépôt contient `vote.html`, des interfaces d’administration et plusieurs versions de Worker. Les variantes se contredisent volontairement selon la phase : certaines ferment les candidatures/votes en dur ; `miftah-vote-api-with-ballots.js` est gated par `VOTING_ENABLED`, `VOTE_ID_SECRET` et `TURNSTILE_SECRET`. Les documents du dépôt marquent ce module comme préparé, non déployé ou non ouvert. L’identité déclarée (nom/immeuble/appartement) ne prouve pas la propriété. Ne pas traiter les compteurs présents comme résultats électoraux certifiés et ne pas ouvrir le vote avant choix d’une version unique, vérification des droits, Turnstile, test bout-en-bout et validation des règles d’éligibilité/confidentialité.

`vote-admin.html` est un fichier GitHub Pages public et n’est pas l’emplacement recommandé pour une console privée. Le Worker séparé `miftah-admin-login-worker.js` est lui aussi documenté comme préparé/non déployé. L’administration privée de ce module doit être vérifiée et déployée séparément de `miftah-repairs-api`.

## 11. Publication et déploiement

### GitHub Pages

Le dépôt est utilisé avec GitHub Pages. Lorsque GitHub Pages est configuré pour publier la branche `main`, un push actualise les pages statiques. Les fichiers racine (`index.html`, `repairs.html`, `repairs.js`, `site/`, `assets/`, manifest, Service Worker) sont la source du site GitHub Pages.

### Worker/API Cloudflare

Le fichier d’entrée est `cloudflare/miftah-repairs-worker.js`. Déployer depuis la racine du dépôt avec :

```powershell
npx.cmd wrangler deploy --config wrangler.toml
```

Les nouvelles migrations D1 doivent être exécutées une seule fois chacune, sur la base distante correcte, avant une version qui en dépend. Vérifier les secrets Cloudinary/VAPID côté Worker avant d’activer les fonctions concernées.

### Fichiers statiques Cloudflare (optionnel)

Le dépôt garde une copie dans `cloudflare/repairs-site/`. Après synchronisation avec les fichiers racine nécessaires :

```powershell
npx.cmd wrangler deploy --config wrangler.static.toml
```

Le déploiement statique ne remplace pas celui du Worker API. Le déploiement de la page GitHub Pages ne met pas à jour l’API Cloudflare.

## 12. Points d’attention

1. Garder les copies `cloudflare/repairs-site/` synchronisées avec les pages racine si cette cible est utilisée.
2. Vérifier la version du Worker réellement déployée avant de diagnostiquer une différence avec le code `main`.
3. Configurer la migration `repair-push-subscriptions.sql` et les secrets VAPID avant d’attendre des notifications réelles.
4. Le téléphone voisin est réservé à l’admin dans la gestion des comptes et à l’admin/technicien dans le détail des signalements concernés ; aucun routage WhatsApp automatique n’est implémenté.
5. Maintenir une politique explicite de sauvegarde D1, de conservation des tickets/photos et de restauration Cloudinary.
6. Le vote est un module distinct, encore à valider et à déployer explicitement ; le portail repairs ne dépend pas de lui.
