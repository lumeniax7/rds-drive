# RDS-DRIVE

Application RDS indépendante. Source documentaire autorisée : le dossier Google Drive configuré dans `apps-script/Code.gs`.

## État actuel
- Code v3 publié dans ce dépôt.
- Base Cloudflare D1 `rds-drive` créée en juridiction UE et migrations v3 appliquées.
- Déploiement Worker **en attente** : les tests actuels échouent (3/4). Le déploiement automatique est bloqué tant que les tests ne passent pas.
- Synchronisation GitHub → Cloudflare préparée via GitHub Actions.

## Architecture
- Cloudflare Worker : `rds-drive`
- Cloudflare D1 : `rds-drive` (juridiction UE)
- Cloudflare Workers AI : binding `AI`
- Synchronisation documentaire : Google Apps Script vers le Worker
- Migrations SQL : dossier `migrations/`

## Configuration requise avant déploiement
1. Dans GitHub > Settings > Secrets and variables > Actions, ajouter le secret `CLOUDFLARE_API_TOKEN` avec un jeton Cloudflare autorisé à déployer des Workers.
2. Dans Cloudflare, après création du Worker, définir les secrets `ADMIN_PASSWORD` et `INGEST_KEY` (deux valeurs distinctes et fortes, jamais dans Git).
3. Dans Apps Script, définir `SITE_URL` (URL du Worker) et `INGEST_KEY`, activer le service avancé Drive API et autoriser l'accès au dossier source.
4. Corriger et valider les tests avant le déploiement. Le workflow `.github/workflows/deploy.yml` n'effectue le déploiement qu'après réussite de `npm test`.

## Validation avant production
1. `npm install`
2. `npm test` — actuellement 3 réussites / 1 échec.
3. Tester les migrations, l'authentification, la synchronisation et la purge.
4. Tester l'extraction sur des fichiers représentatifs du Drive réel.
5. Vérifier l'interface sur ordinateur et mobile.

## Source documentaire
Seul le dossier Drive explicitement configuré est indexé. Les autres sources ne doivent pas être ajoutées sans validation.
