# RDS-DRIVE

Application RDS indépendante. Source documentaire autorisée : le dossier Google Drive configuré dans `apps-script/Code.gs`.

## État du dépôt
Le dépôt a été initialisé. Cette version source est en cours de validation : **ne pas déployer en production tant que les tests, l'extraction Drive réelle et les contrôles de sécurité ne sont pas tous validés**.

## Architecture
- Cloudflare Worker : `rds-drive`
- Cloudflare D1 : `rds-drive` (juridiction UE)
- Cloudflare Workers AI : binding `AI`
- Synchronisation documentaire : Google Apps Script vers le Worker
- Migrations SQL : dossier `migrations/`

## Configuration
Les secrets Worker requis sont `ADMIN_PASSWORD` et `INGEST_KEY`. Ne jamais les committer.
Le script Apps Script nécessite les propriétés `SITE_URL` et `INGEST_KEY` ainsi que le service avancé Google Drive API.

## Validation avant production
1. `npm ci`
2. `npm test`
3. Vérifier toutes les migrations sur une base de test.
4. Tester l'extraction sur des copies représentatives des formats Drive.
5. Vérifier l'authentification, CSRF, limites, synchronisation et purge.
6. Déployer seulement après validation complète.

## Source documentaire
Seul le dossier Drive explicitement configuré est indexé. Les autres sources ne doivent pas être ajoutées sans validation.
