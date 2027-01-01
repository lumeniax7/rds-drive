# RDS-DRIVE v3 : étape intermédiaire, pas la plateforme complète

## Corrigé
Purge (jamais si partielle ; retrait massif confirmé par deux passages), reprise, confirmation d'ingestion, extraction (Docs, Slides, Sheets, XLSX, CSV, PPTX, DOCX, PDF/images avec OCR), sessions révocables, contrôle d'origine (CSRF), en-têtes de sécurité, migrations.
Ajouté : tableau de bord et saisie manuelle (contacts, clients, prospects, projets, tâches, événements, publications, créations, mémoire).

## Testé
4 scénarios automatisés (`npm test`, D1 simulé par SQLite), migrations D1 locales, `wrangler deploy --dry-run`, syntaxe des scripts.
**Non testé** : Apps Script et conversions sur votre Drive, Workers AI, interface dans un navigateur et sur mobile.

## Audit de la référence (page publique seulement)
| Fonction | v3 | Reste à faire | Test de validation |
|---|---|---|---|
| Accueil | compteurs réels | graphiques | compteurs = données |
| Calendrier | liste d'événements datés | vue mensuelle | événement au bon jour |
| Publications, Créations, Mémoire | saisie manuelle | à préciser après accès | parcours complet |
| CRM | fiches séparées | liens entre fiches, suivi | client lié à un projet |
| WhatsApp | absent | connexion à l'API WhatsApp (frais possibles) | envoi réel |
| Intelligence IA | recherche sourcée | conversations, historique | question de suivi |
| Rapports | absent | export | totaux vérifiés |
| Journal, Paramètres | journal seul | paramètres | action tracée |
Les pages connectées et leurs API n'ont pas été examinées.

## Reste aussi à faire
Recherche sémantique/hybride (Vectorize), comparaisons et synthèses dédiées, interface avec barre latérale, administration et rôles, tests de performance.

## Limites
Un seul administrateur. 400 segments par document, fichiers de 30 Mo maximum. Un échec d'extraction est retenté à chaque passage. Les copies temporaires vont dans la corbeille Drive. L'isolation entre utilisateurs n'existe pas.

## Ressources
Cloudflare : Worker, D1 `rds-drive`, Workers AI ; secrets `ADMIN_PASSWORD`, `INGEST_KEY`.
Google : Apps Script avec service Drive API v3 ; propriétés `SITE_URL`, `INGEST_KEY`.

## Mise à jour depuis la v2 (avec votre accord avant production)
1. `npm install && npm test`
2. Sauvegarder D1 : `npx wrangler d1 export rds-drive --remote --output sauvegarde.sql`
3. `npm run migrate` puis `npm run deploy`
4. Remplacer `Code.gs`, reporter votre liste `EXCLUS`, exécuter `indexer`.
Le script v2 n'est pas compatible avec le Worker v3 : mettre les deux à jour ensemble.
