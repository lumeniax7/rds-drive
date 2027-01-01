# RDS-DRIVE v4

Application RDS indépendante. Source documentaire autorisée : le dossier Google Drive configuré dans `apps-script/Code.gs`.

## État
- Worker Cloudflare `rds-drive`, D1 `rds-drive` en juridiction UE.
- Recherche hybride FTS5 + embeddings Workers AI (bge-m3), assistant avec historique et citations contrôlées.
- Gestion relationnelle des contacts, clients, prospects, projets, tâches et événements ; calendrier et rapports.
- Indexation Drive via Apps Script ; les originaux ne sont pas modifiés.
- Tests automatisés : 8/8 réussis en local.

## Déploiement
`npm install && npm test`
`npm run migrate`
`npm run deploy`

Cloudflare : bindings D1 (`DB`) et Workers AI (`AI`), secrets `ADMIN_PASSWORD` et `INGEST_KEY`.
Apps Script : activer Drive API v3 ; propriétés `SITE_URL` et `INGEST_KEY` ; installer `apps-script/Code.gs`, puis exécuter `indexer`.

## Limites vérifiées
Les conversions et OCR PDF/images/Office n'ont pas été validés sur le Drive réel. La recherche vectorielle parcourt au plus 3000 segments dans le Worker ; risque de dépassement CPU. Les modules restent des fiches CRUD simples. L'app n'est pas encore certifiée production complète.
