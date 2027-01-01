# RDS-DRIVE v4

Application RDS indépendante, avec Google Drive comme source documentaire. Les originaux ne sont jamais modifiés.

## Fonctions v4
- Indexation incrémentale du dossier Drive et sous-dossiers, exclusion explicite.
- Recherche hybride plein texte FTS5 + embeddings Workers AI, fusion des rangs et citations contrôlées.
- Historique des conversations.
- Fiches Contacts, Clients, Prospects, Projets, Tâches, Événements, Publications, Créations et Mémoire, avec relations parent/enfant.
- Calendrier, tableau de bord, journal et rapports exportables en CSV.
- Interface responsive mobile/ordinateur.

## Déploiement
Cloudflare Worker `rds-drive`, D1 `rds-drive` (juridiction UE), bindings `DB` et `AI`. Secrets requis : `ADMIN_PASSWORD` et `INGEST_KEY` (12 caractères minimum).

```sh
npm install
npm test
npm run migrate
npm run deploy
```

Apps Script : activer Drive API v3, installer `apps-script/Code.gs`, définir les propriétés `SITE_URL` et `INGEST_KEY`, puis exécuter `indexer`.

Voir `RAPPORT.md` et `RESULTATS_TESTS.txt` pour les validations et limites connues.
