# Quizzeria — transforme tes cours en quiz

Site statique (HTML, CSS, JS, sans serveur) qui transforme un document de révision en quiz, en français, anglais et vietnamien. Thème clair ou sombre, six palettes de couleurs (Tomate, Basilic, Myrtille, Citron, Framboise, Océan).

En ligne : https://nguyenlamha26-design.github.io/quizzeria/

## Lancer en local

```
npx serve quizzeria
```

Ou, dans l’app Claude, la configuration `quizzeria` de `.claude/launch.json` (port 8779).

## Ce que fait le site

- **Créer un quiz** : texte collé, PDF ou Word (.docx). Le générateur repère titres, listes, définitions (« Terme : définition », « X est un… »), dates et nombres, puis prépare des questions de sept types : définition, phrase à trous, dates et nombres, vrai ou faux, liste à citer, remettre dans l’ordre, association. On choisit les types, le nombre de questions et le nombre de réponses proposées, puis on relit, modifie, supprime ou ajoute des questions.
- **Jouer** : modes entraînement (correction et explication après chaque question), examen blanc (correction à la fin, minuteur), cartes mémoire (on retourne la carte et on dit si on savait) et « à revoir » (questions ratées ou jamais vues). Réponses en choix multiples, écrites ou mixtes.
- **Correction tolérante** : « juste », « presque » ou « faux ». Accents et fautes de frappe pardonnés (sauf les accents en vietnamien, qui changent le sens), réponses longues jugées sur les mots importants, nombres exacts. Bouton « J’avais juste » pour corriger le verdict.
- **Explication** : chaque réponse montre la phrase du cours qui la justifie.
- **Question floue** : la marquer pour plus tard, la corriger tout de suite ou la retirer du quiz.
- **Outils** : assembler des PDF (ordre et pages au choix, .docx acceptés), convertir un Word en PDF (conversion directe, ou mise en page d’origine par l’impression du navigateur), créer un graphique (colonnes, barres, courbe, secteurs, points ; collage depuis Excel ; export PNG et SVG), et tirer des graphiques et une carte mentale d’un document (tableaux, listes « nom : nombre », pourcentages, valeurs par année). Les fichiers restent dans le navigateur ; seules les bibliothèques sont téléchargées, depuis jsDelivr.
- **Conseils** : 16 méthodes (se tester, espacer, mélanger, Feynman, élaboration, mots + images, notes Cornell, Pomodoro, rétroplanning, fausses bonnes méthodes, téléphone, sommeil, corps, examen blanc, jour J, carnet d’erreurs), un minuteur Pomodoro et un planning de révisions espacées imprimable.
- **Comptes** : pseudo, avatar et code secret (haché SHA-256), gardés dans le navigateur. Sans compte, on joue en invité ; les quiz de l’invité peuvent rejoindre un compte. Sauvegarde et import en fichier .json, partage d’un quiz par lien (compressé dans l’adresse).
- **Questions par Claude** : si la page est ouverte comme artefact claude.ai, un bouton fait rédiger les questions par Claude. Sur GitHub Pages, tout passe par le générateur du navigateur et le document n’est envoyé nulle part.

## Fichiers

| Fichier | Contenu |
|---|---|
| `i18n.js` | textes de l’interface (FR, EN, VI), texte d’exemple, logo |
| `conseils.js` | les 16 fiches de méthodes |
| `generateur.js` | découpage du document et fabrication des questions |
| `correction.js` | correction tolérante des réponses écrites |
| `extraction.js` | lecture des PDF (pdf.js, chargé à la demande) et des .docx |
| `comptes.js` | comptes, sauvegarde, import et export |
| `ia.js` | questions rédigées par Claude (seulement sur claude.ai) |
| `documents.js` | assemblage de PDF (pdf-lib) et Word → PDF (mammoth + pdfmake, docx-preview), chargés à la demande |
| `graphiques.js` | dessin des graphiques et de la carte mentale en SVG, lecture des données d’un document |
| `outils.js` | pages de l’onglet Outils |
| `outils-textes.js` | textes de l’onglet Outils (FR, EN, VI) |
| `app.js` | pages, éditeur, jeu, conseils, compte |

## Publier

Le dossier est publié dans le dépôt `quizzeria` (GitHub Pages, branche `main`) :

```
git subtree split --prefix quizzeria -b quizzeria-pages
git push quizzeria quizzeria-pages:main
```
