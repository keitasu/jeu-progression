# Jeu de progression

Apprends le développement comme dans un jeu de rôle : des quêtes, de l'XP, un boss par semaine et des récompenses que tu choisis.

## Installation
1. Installe [Node.js](https://nodejs.org). Git est utile seulement pour compter tes commits.
2. Récupère le jeu : bouton **Code > Download ZIP**, ou `git clone`.
3. Ouvre `quetes.json` et change :
   - `joueur` : ton prénom
   - `debut` : ta date de départ (AAAA-MM-JJ)
   - `projet` : le chemin complet de ton projet Git, avec des `/` (exemple : `"C:/Projets/mon-app"`), ou `""` pour ne pas compter les commits
   - `recompenses` : celles du jour, de la semaine et de la fin
   - `semaines` : tes boss et tes quêtes
4. Sous Windows, double-clique sur `Voir ma progression.cmd`. Ailleurs, lance `node jeu.mjs`, puis ouvre `index.html`.

Garde exactement 6 domaines dans `depart`. Une quête utilise un de ces domaines ou `Général`, et chaque `id` est unique. Images de boss disponibles : `cadenas`, `ogre`, `hydre`, `recruteur`.

## Jouer
**Avec Claude Code :** ouvre ce dossier et dis « récit » chaque soir. Claude t'interroge, valide tes quêtes et met la page à jour.

**Sans Claude :** ajoute toi-même tes entrées dans `xp.json`, puis relance le jeu. Exemple :

```json
[
  { "date": "2026-12-28", "type": "recit" },
  { "date": "2026-12-28", "type": "quete", "quete": "s1-pr" }
]
```

| Entrée | XP |
|---|---|
| `{"date":"…","type":"recit"}` | 30, une fois par jour, fait vivre la série |
| `{"date":"…","type":"objectif"}` | 50, une fois par jour, débloque la récompense du jour |
| `{"date":"…","type":"quete","quete":"s1-pr"}` | celui de `quetes.json` |
| `{"date":"…","type":"notion","domaine":"SQL","texte":"GROUP BY expliqué"}` | 80, notion hors quêtes |
| `{"date":"…","type":"boss","semaine":1}` | 300, seulement si le boss est battu |

Chaque commit rapporte 10 XP, 3 par jour au maximum. Un jour sans récit est pardonné, deux de suite remettent la série à zéro.

`node jeu.mjs --test` vérifie le calcul.
