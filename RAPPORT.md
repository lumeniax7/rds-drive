# RDS-DRIVE v4 : rapport technique (résultats : RESULTATS_TESTS.txt)

## Changements
- Test de connexion : l'échec antérieur ne se reproduit pas. Les requêtes SQL utilisent des paramètres positionnels simples.
- Extraction en échec : ancien contenu conservé, nouvel essai au passage suivant, purge suspendue.
- Purge : inventaire terminé, sans erreur, compte concordant ; retrait massif confirmé deux fois sur la même liste.
- `reindexer()` remet les versions D1 à zéro sans effacer le contenu.
- Recherche hybride (FTS5 + bge-m3, fusion des rangs), contrôle des numéros de citation, historique.
- Relations (client, projet, tâche, événement), calendrier mensuel, rapports avec export CSV, navigation latérale.

## Limites
- **Un fichier en échec permanent bloque toute purge**, y compris le retrait de fichiers exclus ou supprimés. Consultez le Journal ; ajoutez le fichier à `EXCLUS` (ou corrigez-le).
- PDF, DOCX, XLSX, PPTX, images : seul le routage est testé avec des services simulés. Conversion et OCR **non vérifiés**.
- Workers AI simulé : pertinence, seuil 0,45 et exactitude des réponses à vérifier. Une citation valide ne prouve pas la phrase.
- Recherche vectorielle limitée à 3000 segments parcourus dans le Worker : risque de dépassement CPU sur l'offre gratuite. Vectorize demanderait la création d'une ressource.
- L'historique conserve les extraits de documents retirés depuis : supprimer la conversation.
- Un seul administrateur, sans rôles.

## Mise à jour
1. `npm install && npm test`
2. Sauvegarder D1 avant migration.
3. `npm run migrate && npm run deploy`
4. Remplacer `Code.gs` (conserver la liste `EXCLUS`), puis exécuter `reindexer` pour créer les vecteurs. Chaque segment consomme le quota Workers AI.

## À vérifier sur vos accès
Un fichier par format, un PDF scanné, une image, un dossier vidé (deux passages), puis des questions dont vous connaissez la réponse.
