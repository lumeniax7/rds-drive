# RDS-DRIVE

Application RDS indépendante. Source documentaire autorisée : le dossier Google Drive configuré dans `apps-script/Code.gs`.

## État actuel
- Code RDS-DRIVE v3 publié dans ce dépôt.
- Worker Cloudflare `rds-drive` déployé : https://rds-drive.lumeniax7.workers.dev/
- Base D1 `rds-drive` créée en juridiction UE ; migrations appliquées.
- Bindings Cloudflare D1 (`DB`) et Workers AI (`AI`) configurés.
- Secrets Worker `ADMIN_PASSWORD` et `INGEST_KEY` configurés (ne jamais les committer).
- Tests locaux : 4/4 réussis.
- Google Apps Script : code prêt dans le dépôt, mais doit encore être installé dans le projet Apps Script du compte Google qui possède/accède au Drive.
- Synchronisation GitHub → Cloudflare préparée via GitHub Actions ; ajouter le secret `CLOUDFLARE_API_TOKEN` dans les paramètres du dépôt pour activer les déploiements automatiques sur `main`.

## Architecture
- Cloudflare Worker : `rds-drive`
- Cloudflare D1 : `rds-drive` (juridiction UE)
- Cloudflare Workers AI : binding `AI`
- Synchronisation documentaire : Google Apps Script vers le Worker
- Migrations SQL : dossier `migrations/`

## Configuration restante
1. Dans GitHub > Settings > Secrets and variables > Actions, ajouter `CLOUDFLARE_API_TOKEN` avec un jeton Cloudflare autorisé à gérer/déployer les Workers et lire la base D1.
2. Dans Apps Script, remplacer le contenu par `apps-script/Code.gs`, activer le service avancé Drive API et définir les propriétés `SITE_URL` (URL ci-dessus) et `INGEST_KEY`.
3. Exécuter `indexer` dans Apps Script et vérifier le journal d'exécution avant d'autoriser la synchronisation récurrente.
4. Garder le dépôt privé si les identifiants de dossiers Drive ne doivent pas être publics.

## Validation avant production complète
Les tests unitaires et la syntaxe JavaScript ont été validés localement. L'extraction réelle de fichiers depuis le Drive, le comportement Apps Script dans le compte Google et les tests de l'interface sur mobile restent à valider.

## Source documentaire
Seul le dossier Drive explicitement configuré est indexé. Les autres sources ne doivent pas être ajoutées sans validation.
