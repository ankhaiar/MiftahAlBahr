# Configuration des notifications Web Push

La page doit être servie en HTTPS. Les notifications fonctionnent après fermeture de la page, tant que l’utilisateur a accepté les notifications et que le navigateur autorise les notifications en arrière-plan. Sur iPhone/iPad, l’utilisateur doit d’abord ajouter le site à l’écran d’accueil et ouvrir cette version installée.

## Préparer les clés VAPID une seule fois

Depuis la racine du dépôt, lancez `node scripts/generate-vapid-keys.mjs`. Gardez les deux valeurs dans un endroit privé. Ne publiez pas la valeur `VAPID_PRIVATE_KEY` et ne l’ajoutez pas au dépôt. La clé publique et privée doivent toujours être la paire générée par cette même commande.

## Créer la table D1

Depuis la racine du dépôt, lancez :

```powershell
npx.cmd wrangler d1 execute miftah-repairs-db --remote --file=database/repair-push-subscriptions.sql
```

## Enregistrer les clés dans Cloudflare

Lancez chaque commande, puis collez la valeur correspondante lorsque Wrangler la demande :

```powershell
npx.cmd wrangler secret put VAPID_PUBLIC_KEY
npx.cmd wrangler secret put VAPID_PRIVATE_KEY
```

## Déployer

Déployez ensuite le Worker API, puis le site statique Cloudflare si vous l’utilisez :

```powershell
npx.cmd wrangler deploy --config wrangler.toml
npx.cmd wrangler deploy --config wrangler.static.toml
```

GitHub Pages publie `repairs.html`, `repairs.js` et `sw.js` depuis le dépôt. Une fois ce commit publié, les utilisateurs devront se reconnecter, puis cliquer sur **Activer les notifications** et accepter la demande du navigateur. La désactivation de l’option ou la déconnexion retire l’abonnement de cet appareil.
