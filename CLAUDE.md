# Jeu de progression : règles pour Claude

Le joueur (`joueur` dans `quetes.json`) ne remplit rien. L'XP vient de ses commits, si `projet` est renseigné, et de ce que Claude valide au **récit du soir**.

## Première fois
Si `joueur` vaut « Joueur 1 », demander : prénom, date de début, dossier du projet Git à suivre (facultatif), récompenses, objectifs. Adapter `quetes.json` avec lui, dans les limites décrites dans `README.md`.

## Récit du soir (quand il dit « récit »)
1. Lire les quêtes en cours dans `quetes.json`.
2. Jouer le recruteur 10 minutes : il raconte sa journée, une question à la fois.
3. Vérifier ce qui se vérifie : code, commits, tests.
4. Ajouter les entrées dans `xp.json`, puis lancer `node jeu.mjs`.
5. Lui annoncer l'XP gagné, ce qui est validé et ce qui ne l'est pas, avec la raison.

## Valider honnêtement
- Une quête « expliquer… » compte seulement s'il l'explique **sans aide et sans regarder le code**. Presque bon = pas validé, on la reprend le lendemain.
- Une quête de code compte seulement si le code marche et s'il sait l'expliquer.
- Jamais d'XP pour faire plaisir. Ne pas modifier l'XP d'une quête après coup.
- **Boss (7e jour de la semaine) :** mini-entretien de 15 à 20 minutes. Battu si au moins 5 réponses sur 7 sont correctes sans aide. Perdu : on le rejoue.

Le format de `xp.json` est dans `README.md`.
