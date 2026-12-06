// =====================================================================
//  Quizzeria — textes de l'interface en français, anglais et vietnamien.
// =====================================================================
(function () {
  'use strict';
  const QZ = (window.QZ = window.QZ || {});

  const fr = {
    accroche: 'Transforme tes cours en quiz',
    evitement: 'Aller au contenu',
    'nav.accueil': 'Accueil', 'nav.creer': 'Créer', 'nav.quiz': 'Mes quiz', 'nav.conseils': 'Conseils', 'nav.connexion': 'Connexion',
    theme: 'Thème clair ou sombre', palette: 'Couleurs', langue: 'Langue', menu: 'Menu',
    'palette.tomate': 'Tomate', 'palette.basilic': 'Basilic', 'palette.myrtille': 'Myrtille', 'palette.citron': 'Citron', 'palette.framboise': 'Framboise', 'palette.ocean': 'Océan',
    pied: 'Quizzeria · Gratuit et ouvert à tous · Tes documents restent dans ton navigateur',
    annuler: 'Annuler', fermer: 'Fermer', confirmer: 'Confirmer', enregistrer: 'Enregistrer', vrai: 'Vrai', faux: 'Faux',

    'accueil.surtitre': 'Réviser, mais en mieux',
    'accueil.titre': 'Tes fiches de révision deviennent des quiz, en un clic.',
    'accueil.chapo': 'Colle ton cours ou dépose un PDF ou un fichier Word : Quizzeria prépare des questions variées, corrige tes réponses avec indulgence et te montre le passage du cours qui explique la bonne réponse.',
    'accueil.cta': 'Créer un quiz', 'accueil.cta2': 'Méthodes pour bien réviser',
    'accueil.public': 'Gratuit, sans inscription. Crée un compte si tu veux séparer tes quiz de ceux des autres personnes sur cet appareil.',
    'accueil.e1': 'Dépose ton cours', 'accueil.e1t': 'Texte collé, PDF ou Word. Les titres, listes et définitions sont repérés automatiquement.',
    'accueil.e2': 'Choisis tes questions', 'accueil.e2t': 'Définitions, phrases à trous, dates, vrai ou faux, listes, ordre, association : tu relis et tu ajustes.',
    'accueil.e3': 'Entraîne-toi', 'accueil.e3t': 'Choix multiples, réponse écrite ou cartes mémoire. Les questions ratées reviennent jusqu’à ce que tu les maîtrises.',
    'accueil.reprendre': 'Reprendre là où tu en étais', 'accueil.types': 'Sept façons de te questionner',
    'accueil.conseil': 'Le conseil du jour', 'accueil.lire': 'Lire la méthode',

    'type.definition': 'Définition', 'type.definition.d': 'Retrouver le terme à partir de sa définition, ou l’inverse.',
    'type.trou': 'Phrase à trous', 'type.trou.d': 'Un mot-clé du cours a disparu : à toi de le retrouver.',
    'type.date': 'Dates et nombres', 'type.date.d': 'L’année, le chiffre ou la quantité qui manque.',
    'type.vraifaux': 'Vrai ou faux', 'type.vraifaux.d': 'Une affirmation, parfois piégée par un détail.',
    'type.liste': 'Liste à citer', 'type.liste.d': 'Citer de mémoire tous les éléments d’une liste.',
    'type.ordre': 'Remettre dans l’ordre', 'type.ordre.d': 'Les étapes d’un processus ou une chronologie.',
    'type.association': 'Association', 'type.association.d': 'Relier chaque terme à sa définition.',
    'type.libre': 'Question ouverte', 'type.libre.d': 'Une question et sa réponse, écrites par toi ou par l’IA.',

    'creer.titre': 'Créer un quiz', 'creer.chapo': 'Trois étapes : ton document, le genre de questions, puis une relecture rapide.',
    'creer.doc': 'Ton document', 'creer.nom': 'Nom du quiz', 'creer.nom.ex': 'Ex. : Histoire — La Révolution française',
    'creer.depot': 'Dépose un fichier ici ou clique pour le choisir', 'creer.formats': 'PDF, Word (.docx) ou texte (.txt, .md)',
    'creer.ou': 'ou', 'creer.coller': 'Colle le texte de ton cours',
    'creer.coller.ex': 'Colle ici tes notes de cours, ta fiche de révision, un chapitre de manuel…',
    'creer.mots': '{n} mots', 'creer.exemple': 'Essayer avec un exemple', 'creer.vider': 'Vider',
    'creer.astuces': 'Comment écrire un document qui donne de bonnes questions ?',
    'creer.astuces.l': 'Écris les définitions sous la forme <b>Terme : définition</b> (une par ligne).|Mets des titres à tes parties : ils servent de repères dans le quiz.|Les listes à puces deviennent des « listes à citer », les listes numérotées des « remettre dans l’ordre ».|Les phrases avec une date ou un chiffre donnent des questions de dates et de nombres.|Les PDF scannés (images) ne contiennent pas de texte : copie plutôt le texte à la main.',
    'creer.lecture': 'Lecture de « {nom} »…', 'creer.lecture.p': 'Lecture de la page {p} sur {n}…', 'creer.lu': 'Document lu : {n} mots.',
    'creer.questions': 'Tes questions', 'creer.nombre': 'Nombre de questions', 'creer.nbchoix': 'Réponses proposées (choix multiples)',
    'creer.langue': 'Langue des questions', 'creer.langue.auto': 'Celle du document',
    'creer.generer': 'Préparer le quiz', 'creer.ia': 'Faire écrire les questions par Claude', 'creer.ia.attente': 'Claude rédige…',
    'creer.ia.oui': 'Deux moteurs : le générateur automatique (instantané) ou Claude (questions plus fines, quelques secondes).',
    'creer.ia.non': 'Les questions sont préparées dans ton navigateur : ton document n’est envoyé nulle part.',
    'creer.relire': 'Relis et ajuste', 'creer.relire.t': 'Modifie, supprime ou ajoute des questions. Tu pourras aussi le faire plus tard.',
    'creer.sauver': 'Enregistrer', 'creer.jouer': 'Enregistrer et jouer', 'creer.sanstitre': 'Quiz sans titre',
    'creer.ok': '{n} questions prêtes !', 'creer.sauve': 'Quiz enregistré.',

    'edit.n': '{n} questions', 'edit.floues': 'voir les {n} questions floues', 'edit.toutes': 'voir toutes les questions', 'edit.floue': 'floue',
    'edit.type': 'Type de question', 'edit.ajouter': 'Ajouter', 'edit.modifier': 'Modifier', 'edit.suppr': 'Supprimer', 'edit.supprimee': 'Question supprimée.',
    'edit.consigne': 'Question', 'edit.enonce': 'Énoncé (phrase, définition…) — « _____ » marque le trou', 'edit.reponse': 'Bonne réponse',
    'edit.acceptees': 'Autres réponses acceptées', 'edit.acceptees.ex': 'séparées par /', 'edit.choix': 'Mauvaises réponses proposées (une par ligne)',
    'edit.correction': 'Phrase juste (montrée si l’affirmation est fausse)', 'edit.paires': 'Paires (une par ligne : terme = définition)',
    'edit.elements': 'Éléments (un par ligne)', 'edit.elements.ordre': 'Éléments dans le bon ordre (un par ligne)',
    'edit.source': 'Explication ou passage du cours', 'edit.marquer': 'Question floue (à revoir)',

    'quiz.titre': 'Mes quiz', 'quiz.nouveau': 'Nouveau quiz', 'quiz.importer': 'Importer',
    'quiz.n': '{n} questions', 'quiz.meilleur': 'record {s} %', 'quiz.maitrise': 'Maîtrise : {s} %', 'quiz.arevoir': '{n} à revoir',
    'quiz.jouer': 'Jouer', 'quiz.modifier': 'Modifier le quiz', 'quiz.partager': 'Partager', 'quiz.exporter': 'Télécharger (.json)', 'quiz.suppr': 'Supprimer',
    'quiz.suppr.q': 'Supprimer le quiz « {t} » et ses statistiques ?', 'quiz.supprime': 'Quiz supprimé.',
    'quiz.invite': 'Tu révises en invité.', 'quiz.invite.l': 'Crée un compte pour garder tes quiz à part.',
    'quiz.vide': 'Aucun quiz pour l’instant', 'quiz.vide.t': 'Dépose un cours et Quizzeria prépare tes premières questions.',
    'quiz.historique': 'Dernières parties', 'quiz.importes': '{n} quiz ajoutés.',
    'quiz.ajouter.doc': 'Plus de questions', 'quiz.ajouter.doc.t': 'Tire jusqu’à 10 nouvelles questions du même document.', 'quiz.plus': 'Ajouter des questions', 'quiz.plus.ok': '{n} nouvelles questions.',

    'partage.titre': 'Partager ce quiz', 'partage.t': 'Toute personne qui ouvre ce lien peut ajouter une copie du quiz à ses propres quiz (sans tes statistiques).',
    'partage.lien': 'Lien de partage', 'partage.copier': 'Copier le lien', 'partage.copie': 'Lien copié !',
    'partage.long': 'Ce quiz est long : le lien risque d’être coupé par certaines messageries. Le fichier .json est plus sûr.',
    'partage.recu': 'On t’a partagé un quiz', 'partage.ajouter': 'Ajouter à mes quiz', 'partage.ajoute': 'Quiz ajouté !', 'partage.erreur': 'Ce lien de partage est incomplet ou abîmé.',

    'prep.maitrise': 'maîtrise', 'prep.parties': 'parties', 'prep.meilleur': 'record', 'prep.arevoir': 'à revoir',
    'prep.flous': '{n} questions sont marquées comme floues.', 'prep.flous.l': 'Les corriger',
    'prep.mode': 'Mode', 'prep.forme': 'Forme des réponses', 'prep.nombre': 'Nombre de questions', 'prep.toutes': 'Toutes ({n})',
    'prep.minuteur': 'Minuteur', 'prep.sans': 'Sans', 'prep.aleatoire': 'Mélanger les questions', 'prep.go': 'C’est parti',
    'prep.rien': 'Rien à revoir : tu as tout réussi la dernière fois ! 🎉',
    'mode.entrainement': 'Entraînement', 'mode.entrainement.d': 'Correction et explication après chaque question.',
    'mode.examen': 'Examen blanc', 'mode.examen.d': 'Aucune aide pendant le quiz, correction à la fin. Minuteur possible.',
    'mode.cartes': 'Cartes mémoire', 'mode.cartes.d': 'Tu réponds dans ta tête, tu retournes la carte et tu dis si tu savais.',
    'mode.revoir': 'À revoir', 'mode.revoir.d': 'Seulement les questions ratées ou jamais vues.',
    'forme.mixte': 'Mixte', 'forme.mixte.d': 'Un peu de choix multiples, un peu d’écrit.',
    'forme.choix': 'Choix multiples', 'forme.choix.d': 'Tu reconnais la bonne réponse parmi plusieurs.',
    'forme.ecrite': 'Réponse écrite', 'forme.ecrite.d': 'Tu l’écris toi-même : plus difficile, et on retient mieux.',

    'jeu.quitter': 'Quitter', 'jeu.quitter.q': 'Arrêter la partie et voir les résultats ?', 'jeu.temps': 'Temps écoulé !',
    'jeu.saisie.ph': 'Ta réponse…', 'jeu.liste.ph': 'Un élément par ligne (ou séparés par des virgules). Ctrl + Entrée pour valider.',
    'jeu.passer': 'Je ne sais pas', 'jeu.passee': 'question passée', 'jeu.valider': 'Valider', 'jeu.monter': 'Monter', 'jeu.descendre': 'Descendre',
    'jeu.asso.tout': 'Associe chaque terme avant de valider.',
    'jeu.bonne': 'Réponse attendue :', 'jeu.enfait': 'La phrase juste :', 'jeu.explication': 'Ce que dit ton cours',
    'jeu.forcer': 'J’avais juste', 'jeu.force': 'compté comme juste', 'jeu.flou': 'Question floue ?', 'jeu.suivant': 'Suivant', 'jeu.resultats': 'Résultats',
    'verdict.juste': 'Juste !', 'verdict.presque': 'Presque…', 'verdict.faux': 'Pas tout à fait',
    'note.accents': 'attention aux accents', 'note.orthographe': 'attention à l’orthographe', 'note.incomplet': 'il manque une partie de la réponse',
    'note.essentiel': 'l’essentiel y est', 'note.ordre': 'une partie est dans le bon ordre', 'note.partiel': 'une partie des associations est juste',
    'cartes.retourner': 'Retourner la carte', 'cartes.question': 'Tu savais ?', 'cartes.non': 'Non', 'cartes.hesite': 'À moitié', 'cartes.oui': 'Oui',
    'flou.titre': 'Question floue', 'flou.t': 'Mal formulée, ambiguë ou fausse ? Tu peux la marquer pour plus tard, la corriger tout de suite ou la retirer du quiz.',
    'flou.marquer': 'La marquer pour plus tard', 'flou.modifier': 'La corriger maintenant', 'flou.suppr': 'La retirer du quiz',
    'flou.marquee': 'Question marquée comme floue.', 'flou.corrigee': 'Question corrigée.',

    'fin.m4': 'Excellent ! 🏆', 'fin.m3': 'Très bien ! 🎉', 'fin.m2': 'Bon début 👍', 'fin.m1': 'On continue ! 💪',
    'fin.m4.t': 'Tu maîtrises ce cours. Reviens dans quelques jours pour vérifier que ça tient.',
    'fin.m3.t': 'Presque tout est là. Revois les quelques erreurs ci-dessous.',
    'fin.m2.t': 'La moitié est acquise. Refais les questions ratées maintenant, puis demain.',
    'fin.m1.t': 'C’est normal au début : chaque erreur corrigée se retient mieux qu’une page relue.',
    'fin.score': '{s} points sur {n}', 'fin.erreurs': 'Refaire les {n} erreurs', 'fin.rejouer': 'Rejouer', 'fin.detail': 'Le corrigé', 'fin.ta': 'Ta réponse :',
    'fin.conseil.m4': 'Pour que ça reste, espace tes révisions : refais ce quiz dans 3 jours, puis dans une semaine.',
    'fin.conseil.m3': 'Refais uniquement les erreurs ce soir, puis le quiz complet dans 2 ou 3 jours.',
    'fin.conseil.m2': 'Essaie le mode « Réponse écrite » : chercher la réponse sans aide fixe mieux la mémoire.',
    'fin.conseil.m1': 'Relis le passage du cours de chaque erreur, explique-le à voix haute, puis refais les erreurs.',

    'conseils.titre': 'Conseils et méthodes', 'conseils.chapo': 'Des méthodes validées par la recherche sur la mémoire et l’apprentissage, expliquées simplement, avec la façon de les appliquer.',
    'conseils.pourquoi': 'Pourquoi ça marche', 'conseils.comment': 'Comment faire',
    'cat.tout': 'Tout', 'cat.memoriser': 'Mémoriser', 'cat.comprendre': 'Comprendre', 'cat.organiser': 'S’organiser', 'cat.examen': 'Le jour de l’examen', 'cat.bienetre': 'Corps et esprit',
    'outils.titre': 'Outils',
    'pomo.titre': 'Minuteur Pomodoro', 'pomo.t': 'Travaille concentré, puis fais une vraie pause. Après 4 cycles, prends une pause plus longue.',
    'pomo.travail': 'Travail (min)', 'pomo.pause': 'Pause (min)', 'pomo.demarrer': 'Démarrer', 'pomo.pause.btn': 'Pause', 'pomo.raz': 'Remettre à zéro',
    'pomo.cycles': '{n} cycles terminés 🍅', 'pomo.fin.travail': 'Bravo ! C’est l’heure de la pause.', 'pomo.fin.pause': 'Pause terminée : on s’y remet !',
    'plan.titre': 'Planning de révisions espacées', 'plan.t': 'Indique la date de l’examen et tes chapitres : chacun est étudié une fois, puis revu à J+1, J+3, J+7, J+14 et J+30.',
    'plan.date': 'Date de l’examen', 'plan.chapitres': 'Chapitres (un par ligne)', 'plan.chapitres.ph': 'Chapitre 1 — La cellule\nChapitre 2 — La photosynthèse',
    'plan.go': 'Créer mon planning', 'plan.imprimer': 'Imprimer', 'plan.etudier': 'Étudier :', 'plan.revoir': 'Quiz :', 'plan.blanc': 'Examen blanc sur tout le programme', 'plan.exam': 'Jour de l’examen — bonne chance !',
    'plan.erreur.chap': 'Ajoute au moins un chapitre.', 'plan.erreur.date': 'Choisis une date au moins deux jours après aujourd’hui.',

    'compte.titre': 'Connexion', 'compte.chapo': 'Un compte garde tes quiz, ton historique et ta progression à part. Il est facultatif : tu peux tout utiliser en invité.',
    'compte.connexion': 'Se connecter', 'compte.code': 'Code secret', 'compte.code.min': '4 caractères minimum', 'compte.seconnecter': 'Se connecter',
    'compte.aucun': 'Aucun compte sur cet appareil pour l’instant.', 'compte.creer': 'Créer un compte', 'compte.pseudo': 'Pseudo', 'compte.avatar': 'Avatar', 'compte.creer.btn': 'Créer mon compte',
    'compte.invite': 'Mode invité', 'compte.invite.t': 'Tu utilises Quizzeria sans compte ({n} quiz). Tout est gardé dans ce navigateur.',
    'compte.local': 'Les comptes sont gardés dans ce navigateur, sur cet appareil : aucune donnée n’est envoyée sur Internet. Pour retrouver tes quiz sur un autre appareil, télécharge une sauvegarde et importe-la là-bas.',
    'compte.choisir': 'Choisis ton compte.', 'compte.erreur.code': 'Code incorrect.', 'compte.erreur.code2': 'Le nouveau code doit faire au moins 4 caractères.',
    'compte.erreur.pseudo': 'Choisis un pseudo.', 'compte.erreur.existe': 'Ce pseudo existe déjà sur cet appareil.',
    'compte.bienvenue': 'Bienvenue, {p} ! 🍕', 'compte.rebonjour': 'Content de te revoir, {p} !',
    'compte.recup.q': 'Récupérer les {n} quiz créés en invité dans ce compte ?', 'compte.recup': '{n} quiz créés en invité peuvent rejoindre ce compte.', 'compte.recup.btn': 'Les récupérer',
    'compte.bonjour': 'Bonjour', 'compte.s.quiz': 'quiz', 'compte.s.questions': 'réponses données', 'compte.s.moyenne': 'score moyen',
    'compte.profil': 'Profil', 'compte.changer': 'Changer de code', 'compte.ancien': 'Code actuel', 'compte.nouveau': 'Nouveau code', 'compte.code.ok': 'Code modifié.', 'compte.maj': 'Profil mis à jour.',
    'compte.sauvegarde': 'Sauvegarde', 'compte.sauvegarde.t': 'Télécharge tous tes quiz et ta progression dans un fichier, pour les garder en sécurité ou les ouvrir sur un autre appareil.',
    'compte.exporter': 'Télécharger une sauvegarde', 'compte.importer': 'Importer un fichier',
    'compte.session': 'Session', 'compte.deconnecter': 'Se déconnecter', 'compte.supprimer': 'Supprimer le compte',
    'compte.supprimer.q': 'Supprimer ce compte, ses quiz et sa progression ? C’est définitif (pense à télécharger une sauvegarde).', 'compte.supprime': 'Compte supprimé.', 'compte.au.revoir': 'À bientôt !',

    'erreur.court': 'Ton document est trop court : il faut au moins une quinzaine de mots.', 'erreur.types': 'Choisis au moins un type de question.',
    'erreur.rien': 'Aucune question trouvée. Essaie d’écrire des définitions « Terme : définition » ou des phrases complètes.',
    'erreur.doc': 'L’ancien format .doc n’est pas lu : enregistre le fichier en .docx ou en PDF.', 'erreur.format': 'Format non pris en charge. Utilise un PDF, un .docx ou un .txt.',
    'erreur.vide': 'Aucun texte trouvé dans ce fichier (PDF scanné ?). Copie le texte et colle-le.', 'erreur.lecture': 'Impossible de lire ce fichier.',
    'erreur.ia': 'Claude n’a pas pu écrire les questions. Réessaie ou utilise le générateur automatique.', 'erreur.ia.refus': 'L’accès à Claude n’a pas été autorisé.',
    'erreur.import': 'Ce fichier n’est pas un quiz Quizzeria.', 'erreur.plein': 'Le stockage du navigateur est plein : supprime ou télécharge d’anciens quiz.',
    'erreur.paires': 'Il faut au moins deux paires « terme = définition ».', 'erreur.elements': 'Il faut au moins deux éléments.',
    'erreur.consigne': 'Écris la question.', 'erreur.reponse': 'Indique la bonne réponse.',

    'exemple.titre': 'SVT — La cellule et la photosynthèse',
    'exemple.texte': `# La cellule

La cellule est l'unité de base de tous les êtres vivants. En 1665, Robert Hooke observe pour la première fois des cellules dans une lamelle de liège. En 1839, Theodor Schwann et Matthias Schleiden formulent la théorie cellulaire.

Vocabulaire
Noyau : organite qui contient l'ADN et contrôle l'activité de la cellule.
Membrane plasmique : enveloppe qui délimite la cellule et contrôle les échanges avec l'extérieur.
Mitochondrie : organite où se déroule la respiration cellulaire, qui produit de l'énergie.
Chloroplaste : organite des cellules végétales où a lieu la photosynthèse.
Cytoplasme : milieu gélatineux qui remplit la cellule et contient les organites.

Les cellules végétales possèdent :
- une paroi en cellulose
- des chloroplastes
- une grande vacuole

# La photosynthèse

La photosynthèse est un processus par lequel les plantes fabriquent de la matière organique à partir de lumière. Elle consomme du dioxyde de carbone et de l'eau, et rejette du dioxygène. La chlorophylle est un pigment vert qui capte l'énergie lumineuse. Environ 50 % du dioxygène de la Terre est produit par le phytoplancton des océans.

Les étapes de la photosynthèse :
1. La chlorophylle capte l'énergie lumineuse.
2. L'eau est décomposée et libère du dioxygène.
3. Le dioxyde de carbone est transformé en glucose.`,
  };

  const en = {
    accroche: 'Turn your notes into quizzes',
    evitement: 'Skip to content',
    'nav.accueil': 'Home', 'nav.creer': 'Create', 'nav.quiz': 'My quizzes', 'nav.conseils': 'Study tips', 'nav.connexion': 'Sign in',
    theme: 'Light or dark theme', palette: 'Colours', langue: 'Language', menu: 'Menu',
    'palette.tomate': 'Tomato', 'palette.basilic': 'Basil', 'palette.myrtille': 'Blueberry', 'palette.citron': 'Lemon', 'palette.framboise': 'Raspberry', 'palette.ocean': 'Ocean',
    pied: 'Quizzeria · Free and open to everyone · Your documents stay in your browser',
    annuler: 'Cancel', fermer: 'Close', confirmer: 'Confirm', enregistrer: 'Save', vrai: 'True', faux: 'False',

    'accueil.surtitre': 'Revise smarter',
    'accueil.titre': 'Your revision notes become quizzes, in one click.',
    'accueil.chapo': 'Paste your notes or drop a PDF or Word file: Quizzeria prepares varied questions, marks your answers with a forgiving eye and shows you the part of your notes that explains the right answer.',
    'accueil.cta': 'Create a quiz', 'accueil.cta2': 'Study methods that work',
    'accueil.public': 'Free, no sign-up needed. Create an account if you want to keep your quizzes apart from other people on this device.',
    'accueil.e1': 'Drop your notes', 'accueil.e1t': 'Pasted text, PDF or Word. Headings, lists and definitions are spotted automatically.',
    'accueil.e2': 'Pick your questions', 'accueil.e2t': 'Definitions, fill-in-the-blanks, dates, true or false, lists, ordering, matching: review and adjust.',
    'accueil.e3': 'Practise', 'accueil.e3t': 'Multiple choice, written answers or flashcards. Missed questions come back until you master them.',
    'accueil.reprendre': 'Pick up where you left off', 'accueil.types': 'Seven ways to test yourself',
    'accueil.conseil': 'Tip of the day', 'accueil.lire': 'Read the method',

    'type.definition': 'Definition', 'type.definition.d': 'Find the term from its definition, or the other way round.',
    'type.trou': 'Fill in the blank', 'type.trou.d': 'A key word from your notes is missing: find it.',
    'type.date': 'Dates and numbers', 'type.date.d': 'The missing year, figure or quantity.',
    'type.vraifaux': 'True or false', 'type.vraifaux.d': 'A statement, sometimes with a tricky detail.',
    'type.liste': 'Name the list', 'type.liste.d': 'Recall every item of a list from memory.',
    'type.ordre': 'Put in order', 'type.ordre.d': 'The steps of a process or a timeline.',
    'type.association': 'Matching', 'type.association.d': 'Link each term to its definition.',
    'type.libre': 'Open question', 'type.libre.d': 'A question and its answer, written by you or by AI.',

    'creer.titre': 'Create a quiz', 'creer.chapo': 'Three steps: your document, the kind of questions, then a quick review.',
    'creer.doc': 'Your document', 'creer.nom': 'Quiz name', 'creer.nom.ex': 'e.g. History — The French Revolution',
    'creer.depot': 'Drop a file here or click to choose one', 'creer.formats': 'PDF, Word (.docx) or text (.txt, .md)',
    'creer.ou': 'or', 'creer.coller': 'Paste the text of your notes',
    'creer.coller.ex': 'Paste your class notes, revision sheet or a textbook chapter here…',
    'creer.mots': '{n} words', 'creer.exemple': 'Try an example', 'creer.vider': 'Clear',
    'creer.astuces': 'How to write a document that gives good questions?',
    'creer.astuces.l': 'Write definitions as <b>Term: definition</b> (one per line).|Give your sections headings: they become landmarks in the quiz.|Bullet lists become “name the list” questions, numbered lists become “put in order”.|Sentences with a date or a figure give date and number questions.|Scanned PDFs (images) contain no text: copy the text by hand instead.',
    'creer.lecture': 'Reading “{nom}”…', 'creer.lecture.p': 'Reading page {p} of {n}…', 'creer.lu': 'Document read: {n} words.',
    'creer.questions': 'Your questions', 'creer.nombre': 'Number of questions', 'creer.nbchoix': 'Options shown (multiple choice)',
    'creer.langue': 'Question language', 'creer.langue.auto': 'Same as the document',
    'creer.generer': 'Build the quiz', 'creer.ia': 'Have Claude write the questions', 'creer.ia.attente': 'Claude is writing…',
    'creer.ia.oui': 'Two engines: the automatic generator (instant) or Claude (finer questions, a few seconds).',
    'creer.ia.non': 'Questions are built in your browser: your document is not sent anywhere.',
    'creer.relire': 'Review and adjust', 'creer.relire.t': 'Edit, delete or add questions. You can also do it later.',
    'creer.sauver': 'Save', 'creer.jouer': 'Save and play', 'creer.sanstitre': 'Untitled quiz',
    'creer.ok': '{n} questions ready!', 'creer.sauve': 'Quiz saved.',

    'edit.n': '{n} questions', 'edit.floues': 'see the {n} unclear questions', 'edit.toutes': 'see all questions', 'edit.floue': 'unclear',
    'edit.type': 'Question type', 'edit.ajouter': 'Add', 'edit.modifier': 'Edit', 'edit.suppr': 'Delete', 'edit.supprimee': 'Question deleted.',
    'edit.consigne': 'Question', 'edit.enonce': 'Statement (sentence, definition…) — “_____” marks the blank', 'edit.reponse': 'Correct answer',
    'edit.acceptees': 'Other accepted answers', 'edit.acceptees.ex': 'separated by /', 'edit.choix': 'Wrong options shown (one per line)',
    'edit.correction': 'Correct sentence (shown if the statement is false)', 'edit.paires': 'Pairs (one per line: term = definition)',
    'edit.elements': 'Items (one per line)', 'edit.elements.ordre': 'Items in the right order (one per line)',
    'edit.source': 'Explanation or passage from the notes', 'edit.marquer': 'Unclear question (to review)',

    'quiz.titre': 'My quizzes', 'quiz.nouveau': 'New quiz', 'quiz.importer': 'Import',
    'quiz.n': '{n} questions', 'quiz.meilleur': 'best {s}%', 'quiz.maitrise': 'Mastery: {s}%', 'quiz.arevoir': '{n} to review',
    'quiz.jouer': 'Play', 'quiz.modifier': 'Edit quiz', 'quiz.partager': 'Share', 'quiz.exporter': 'Download (.json)', 'quiz.suppr': 'Delete',
    'quiz.suppr.q': 'Delete the quiz “{t}” and its statistics?', 'quiz.supprime': 'Quiz deleted.',
    'quiz.invite': 'You are revising as a guest.', 'quiz.invite.l': 'Create an account to keep your quizzes separate.',
    'quiz.vide': 'No quizzes yet', 'quiz.vide.t': 'Drop in your notes and Quizzeria will prepare your first questions.',
    'quiz.historique': 'Recent games', 'quiz.importes': '{n} quizzes added.',
    'quiz.ajouter.doc': 'More questions', 'quiz.ajouter.doc.t': 'Draw up to 10 new questions from the same document.', 'quiz.plus': 'Add questions', 'quiz.plus.ok': '{n} new questions.',

    'partage.titre': 'Share this quiz', 'partage.t': 'Anyone who opens this link can add a copy of the quiz to their own quizzes (without your statistics).',
    'partage.lien': 'Share link', 'partage.copier': 'Copy link', 'partage.copie': 'Link copied!',
    'partage.long': 'This quiz is long: some messaging apps may cut the link. The .json file is safer.',
    'partage.recu': 'Someone shared a quiz with you', 'partage.ajouter': 'Add to my quizzes', 'partage.ajoute': 'Quiz added!', 'partage.erreur': 'This share link is incomplete or damaged.',

    'prep.maitrise': 'mastery', 'prep.parties': 'games', 'prep.meilleur': 'best', 'prep.arevoir': 'to review',
    'prep.flous': '{n} questions are marked as unclear.', 'prep.flous.l': 'Fix them',
    'prep.mode': 'Mode', 'prep.forme': 'Answer format', 'prep.nombre': 'Number of questions', 'prep.toutes': 'All ({n})',
    'prep.minuteur': 'Timer', 'prep.sans': 'None', 'prep.aleatoire': 'Shuffle questions', 'prep.go': 'Let’s go',
    'prep.rien': 'Nothing to review: you got everything right last time! 🎉',
    'mode.entrainement': 'Practice', 'mode.entrainement.d': 'Feedback and explanation after each question.',
    'mode.examen': 'Mock exam', 'mode.examen.d': 'No help during the quiz, marking at the end. Optional timer.',
    'mode.cartes': 'Flashcards', 'mode.cartes.d': 'Answer in your head, flip the card and say whether you knew.',
    'mode.revoir': 'Review', 'mode.revoir.d': 'Only questions you missed or have never seen.',
    'forme.mixte': 'Mixed', 'forme.mixte.d': 'Some multiple choice, some writing.',
    'forme.choix': 'Multiple choice', 'forme.choix.d': 'Recognise the right answer among several.',
    'forme.ecrite': 'Written answer', 'forme.ecrite.d': 'Write it yourself: harder, and it sticks better.',

    'jeu.quitter': 'Quit', 'jeu.quitter.q': 'Stop the game and see the results?', 'jeu.temps': 'Time’s up!',
    'jeu.saisie.ph': 'Your answer…', 'jeu.liste.ph': 'One item per line (or separated by commas). Ctrl + Enter to submit.',
    'jeu.passer': 'I don’t know', 'jeu.passee': 'skipped', 'jeu.valider': 'Submit', 'jeu.monter': 'Move up', 'jeu.descendre': 'Move down',
    'jeu.asso.tout': 'Match every term before submitting.',
    'jeu.bonne': 'Expected answer:', 'jeu.enfait': 'The correct sentence:', 'jeu.explication': 'What your notes say',
    'jeu.forcer': 'I was right', 'jeu.force': 'counted as correct', 'jeu.flou': 'Unclear question?', 'jeu.suivant': 'Next', 'jeu.resultats': 'Results',
    'verdict.juste': 'Correct!', 'verdict.presque': 'Almost…', 'verdict.faux': 'Not quite',
    'note.accents': 'watch the accents', 'note.orthographe': 'watch the spelling', 'note.incomplet': 'part of the answer is missing',
    'note.essentiel': 'you got the essentials', 'note.ordre': 'part of it is in the right order', 'note.partiel': 'some matches are right',
    'cartes.retourner': 'Flip the card', 'cartes.question': 'Did you know?', 'cartes.non': 'No', 'cartes.hesite': 'Partly', 'cartes.oui': 'Yes',
    'flou.titre': 'Unclear question', 'flou.t': 'Badly worded, ambiguous or wrong? Mark it for later, fix it now or remove it from the quiz.',
    'flou.marquer': 'Mark it for later', 'flou.modifier': 'Fix it now', 'flou.suppr': 'Remove it from the quiz',
    'flou.marquee': 'Question marked as unclear.', 'flou.corrigee': 'Question fixed.',

    'fin.m4': 'Excellent! 🏆', 'fin.m3': 'Great job! 🎉', 'fin.m2': 'Good start 👍', 'fin.m1': 'Keep going! 💪',
    'fin.m4.t': 'You know this material. Come back in a few days to check that it sticks.',
    'fin.m3.t': 'Almost everything is there. Go over the few mistakes below.',
    'fin.m2.t': 'Half of it is learnt. Redo the missed questions now, then tomorrow.',
    'fin.m1.t': 'That’s normal at first: every corrected mistake sticks better than a reread page.',
    'fin.score': '{s} points out of {n}', 'fin.erreurs': 'Redo the {n} mistakes', 'fin.rejouer': 'Play again', 'fin.detail': 'Answer key', 'fin.ta': 'Your answer:',
    'fin.conseil.m4': 'To make it last, space out your revision: redo this quiz in 3 days, then in a week.',
    'fin.conseil.m3': 'Redo only the mistakes tonight, then the full quiz in 2 or 3 days.',
    'fin.conseil.m2': 'Try “Written answer” mode: searching for the answer without help strengthens memory.',
    'fin.conseil.m1': 'Reread the passage for each mistake, explain it out loud, then redo the mistakes.',

    'conseils.titre': 'Study tips and methods', 'conseils.chapo': 'Methods backed by research on memory and learning, explained simply, with how to apply them.',
    'conseils.pourquoi': 'Why it works', 'conseils.comment': 'How to do it',
    'cat.tout': 'All', 'cat.memoriser': 'Memorise', 'cat.comprendre': 'Understand', 'cat.organiser': 'Get organised', 'cat.examen': 'Exam day', 'cat.bienetre': 'Body and mind',
    'outils.titre': 'Tools',
    'pomo.titre': 'Pomodoro timer', 'pomo.t': 'Work with full focus, then take a real break. After 4 cycles, take a longer break.',
    'pomo.travail': 'Work (min)', 'pomo.pause': 'Break (min)', 'pomo.demarrer': 'Start', 'pomo.pause.btn': 'Pause', 'pomo.raz': 'Reset',
    'pomo.cycles': '{n} cycles done 🍅', 'pomo.fin.travail': 'Well done! Time for a break.', 'pomo.fin.pause': 'Break over: back to work!',
    'plan.titre': 'Spaced revision planner', 'plan.t': 'Enter your exam date and chapters: each is studied once, then reviewed on day +1, +3, +7, +14 and +30.',
    'plan.date': 'Exam date', 'plan.chapitres': 'Chapters (one per line)', 'plan.chapitres.ph': 'Chapter 1 — The cell\nChapter 2 — Photosynthesis',
    'plan.go': 'Make my plan', 'plan.imprimer': 'Print', 'plan.etudier': 'Study:', 'plan.revoir': 'Quiz:', 'plan.blanc': 'Mock exam on the whole syllabus', 'plan.exam': 'Exam day — good luck!',
    'plan.erreur.chap': 'Add at least one chapter.', 'plan.erreur.date': 'Pick a date at least two days from today.',

    'compte.titre': 'Sign in', 'compte.chapo': 'An account keeps your quizzes, history and progress separate. It is optional: you can use everything as a guest.',
    'compte.connexion': 'Sign in', 'compte.code': 'Secret code', 'compte.code.min': 'at least 4 characters', 'compte.seconnecter': 'Sign in',
    'compte.aucun': 'No accounts on this device yet.', 'compte.creer': 'Create an account', 'compte.pseudo': 'Username', 'compte.avatar': 'Avatar', 'compte.creer.btn': 'Create my account',
    'compte.invite': 'Guest mode', 'compte.invite.t': 'You are using Quizzeria without an account ({n} quizzes). Everything is kept in this browser.',
    'compte.local': 'Accounts are kept in this browser, on this device: no data is sent over the Internet. To get your quizzes on another device, download a backup and import it there.',
    'compte.choisir': 'Choose your account.', 'compte.erreur.code': 'Wrong code.', 'compte.erreur.code2': 'The new code must be at least 4 characters.',
    'compte.erreur.pseudo': 'Choose a username.', 'compte.erreur.existe': 'This username already exists on this device.',
    'compte.bienvenue': 'Welcome, {p}! 🍕', 'compte.rebonjour': 'Good to see you again, {p}!',
    'compte.recup.q': 'Move the {n} quizzes created as a guest into this account?', 'compte.recup': '{n} quizzes created as a guest can join this account.', 'compte.recup.btn': 'Move them',
    'compte.bonjour': 'Hello', 'compte.s.quiz': 'quizzes', 'compte.s.questions': 'answers given', 'compte.s.moyenne': 'average score',
    'compte.profil': 'Profile', 'compte.changer': 'Change code', 'compte.ancien': 'Current code', 'compte.nouveau': 'New code', 'compte.code.ok': 'Code changed.', 'compte.maj': 'Profile updated.',
    'compte.sauvegarde': 'Backup', 'compte.sauvegarde.t': 'Download all your quizzes and progress to a file, to keep them safe or open them on another device.',
    'compte.exporter': 'Download a backup', 'compte.importer': 'Import a file',
    'compte.session': 'Session', 'compte.deconnecter': 'Sign out', 'compte.supprimer': 'Delete account',
    'compte.supprimer.q': 'Delete this account, its quizzes and progress? This cannot be undone (consider downloading a backup).', 'compte.supprime': 'Account deleted.', 'compte.au.revoir': 'See you soon!',

    'erreur.court': 'Your document is too short: it needs at least fifteen words or so.', 'erreur.types': 'Choose at least one question type.',
    'erreur.rien': 'No questions found. Try writing definitions as “Term: definition” or full sentences.',
    'erreur.doc': 'The old .doc format can’t be read: save the file as .docx or PDF.', 'erreur.format': 'Unsupported format. Use a PDF, a .docx or a .txt.',
    'erreur.vide': 'No text found in this file (scanned PDF?). Copy the text and paste it.', 'erreur.lecture': 'This file could not be read.',
    'erreur.ia': 'Claude could not write the questions. Try again or use the automatic generator.', 'erreur.ia.refus': 'Access to Claude was not allowed.',
    'erreur.import': 'This file is not a Quizzeria quiz.', 'erreur.plein': 'Browser storage is full: delete or download old quizzes.',
    'erreur.paires': 'You need at least two “term = definition” pairs.', 'erreur.elements': 'You need at least two items.',
    'erreur.consigne': 'Write the question.', 'erreur.reponse': 'Enter the correct answer.',

    'exemple.titre': 'Biology — The cell and photosynthesis',
    'exemple.texte': `# The cell

The cell is the basic unit of all living things. In 1665, Robert Hooke first observed cells in a thin slice of cork. In 1839, Theodor Schwann and Matthias Schleiden put forward the cell theory.

Vocabulary
Nucleus: organelle that contains DNA and controls the activity of the cell.
Cell membrane: envelope that surrounds the cell and controls exchanges with the outside.
Mitochondrion: organelle where cellular respiration takes place, producing energy.
Chloroplast: organelle of plant cells where photosynthesis happens.
Cytoplasm: jelly-like fluid that fills the cell and holds the organelles.

Plant cells have:
- a cellulose cell wall
- chloroplasts
- a large vacuole

# Photosynthesis

Photosynthesis is the process by which plants make organic matter from light. It uses carbon dioxide and water, and releases oxygen. Chlorophyll is a green pigment that captures light energy. About 50% of the oxygen on Earth is produced by ocean phytoplankton.

The steps of photosynthesis:
1. Chlorophyll captures light energy.
2. Water is split and releases oxygen.
3. Carbon dioxide is turned into glucose.`,
  };

  const vi = {
    accroche: 'Biến bài học thành câu đố',
    evitement: 'Đến nội dung chính',
    'nav.accueil': 'Trang chủ', 'nav.creer': 'Tạo quiz', 'nav.quiz': 'Quiz của tôi', 'nav.conseils': 'Mẹo học tập', 'nav.connexion': 'Đăng nhập',
    theme: 'Giao diện sáng hoặc tối', palette: 'Màu sắc', langue: 'Ngôn ngữ', menu: 'Menu',
    'palette.tomate': 'Cà chua', 'palette.basilic': 'Húng quế', 'palette.myrtille': 'Việt quất', 'palette.citron': 'Chanh vàng', 'palette.framboise': 'Mâm xôi', 'palette.ocean': 'Đại dương',
    pied: 'Quizzeria · Miễn phí và mở cho mọi người · Tài liệu của bạn chỉ nằm trong trình duyệt',
    annuler: 'Hủy', fermer: 'Đóng', confirmer: 'Xác nhận', enregistrer: 'Lưu', vrai: 'Đúng', faux: 'Sai',

    'accueil.surtitre': 'Ôn tập thông minh hơn',
    'accueil.titre': 'Đề cương ôn tập của bạn thành câu đố, chỉ với một cú nhấp.',
    'accueil.chapo': 'Dán bài học hoặc thả tệp PDF, Word vào: Quizzeria soạn nhiều dạng câu hỏi, chấm câu trả lời một cách linh hoạt và chỉ cho bạn đoạn trong bài giải thích đáp án đúng.',
    'accueil.cta': 'Tạo quiz', 'accueil.cta2': 'Phương pháp ôn tập hiệu quả',
    'accueil.public': 'Miễn phí, không cần đăng ký. Hãy tạo tài khoản nếu bạn muốn tách quiz của mình với người khác dùng chung thiết bị này.',
    'accueil.e1': 'Thả bài học vào', 'accueil.e1t': 'Văn bản dán, PDF hoặc Word. Tiêu đề, danh sách và định nghĩa được nhận diện tự động.',
    'accueil.e2': 'Chọn dạng câu hỏi', 'accueil.e2t': 'Định nghĩa, điền chỗ trống, ngày tháng, đúng sai, liệt kê, sắp xếp, nối cặp: bạn xem lại và chỉnh sửa.',
    'accueil.e3': 'Luyện tập', 'accueil.e3t': 'Trắc nghiệm, tự viết đáp án hoặc thẻ ghi nhớ. Câu sai sẽ quay lại cho đến khi bạn thuộc.',
    'accueil.reprendre': 'Tiếp tục bài đang làm', 'accueil.types': 'Bảy cách tự kiểm tra',
    'accueil.conseil': 'Mẹo hôm nay', 'accueil.lire': 'Đọc phương pháp',

    'type.definition': 'Định nghĩa', 'type.definition.d': 'Tìm thuật ngữ từ định nghĩa, hoặc ngược lại.',
    'type.trou': 'Điền vào chỗ trống', 'type.trou.d': 'Một từ khóa trong bài đã biến mất: hãy tìm lại.',
    'type.date': 'Ngày tháng và con số', 'type.date.d': 'Năm, con số hoặc số lượng còn thiếu.',
    'type.vraifaux': 'Đúng hay sai', 'type.vraifaux.d': 'Một nhận định, đôi khi có bẫy ở chi tiết nhỏ.',
    'type.liste': 'Liệt kê', 'type.liste.d': 'Nhớ lại tất cả các ý của một danh sách.',
    'type.ordre': 'Sắp xếp thứ tự', 'type.ordre.d': 'Các bước của một quá trình hoặc một trình tự thời gian.',
    'type.association': 'Nối cặp', 'type.association.d': 'Nối mỗi thuật ngữ với định nghĩa của nó.',
    'type.libre': 'Câu hỏi mở', 'type.libre.d': 'Một câu hỏi và đáp án, do bạn hoặc AI viết.',

    'creer.titre': 'Tạo quiz', 'creer.chapo': 'Ba bước: tài liệu của bạn, dạng câu hỏi, rồi xem lại nhanh.',
    'creer.doc': 'Tài liệu của bạn', 'creer.nom': 'Tên quiz', 'creer.nom.ex': 'VD: Lịch sử — Cách mạng tháng Tám',
    'creer.depot': 'Thả tệp vào đây hoặc nhấp để chọn', 'creer.formats': 'PDF, Word (.docx) hoặc văn bản (.txt, .md)',
    'creer.ou': 'hoặc', 'creer.coller': 'Dán nội dung bài học',
    'creer.coller.ex': 'Dán ghi chép trên lớp, đề cương ôn tập hoặc một chương sách giáo khoa vào đây…',
    'creer.mots': '{n} từ', 'creer.exemple': 'Thử với ví dụ', 'creer.vider': 'Xóa hết',
    'creer.astuces': 'Viết tài liệu thế nào để có câu hỏi hay?',
    'creer.astuces.l': 'Viết định nghĩa theo dạng <b>Thuật ngữ: định nghĩa</b> (mỗi dòng một định nghĩa).|Đặt tiêu đề cho từng phần: chúng là mốc trong quiz.|Danh sách gạch đầu dòng thành câu “liệt kê”, danh sách đánh số thành câu “sắp xếp thứ tự”.|Câu có ngày tháng hoặc con số sẽ thành câu hỏi về ngày tháng và con số.|PDF dạng ảnh scan không chứa văn bản: hãy chép lại nội dung.',
    'creer.lecture': 'Đang đọc “{nom}”…', 'creer.lecture.p': 'Đang đọc trang {p}/{n}…', 'creer.lu': 'Đã đọc tài liệu: {n} từ.',
    'creer.questions': 'Câu hỏi của bạn', 'creer.nombre': 'Số câu hỏi', 'creer.nbchoix': 'Số đáp án gợi ý (trắc nghiệm)',
    'creer.langue': 'Ngôn ngữ câu hỏi', 'creer.langue.auto': 'Theo tài liệu',
    'creer.generer': 'Soạn quiz', 'creer.ia': 'Nhờ Claude viết câu hỏi', 'creer.ia.attente': 'Claude đang viết…',
    'creer.ia.oui': 'Hai cách: bộ tạo tự động (tức thì) hoặc Claude (câu hỏi tinh tế hơn, mất vài giây).',
    'creer.ia.non': 'Câu hỏi được soạn ngay trong trình duyệt: tài liệu của bạn không được gửi đi đâu cả.',
    'creer.relire': 'Xem lại và chỉnh sửa', 'creer.relire.t': 'Sửa, xóa hoặc thêm câu hỏi. Bạn cũng có thể làm sau.',
    'creer.sauver': 'Lưu', 'creer.jouer': 'Lưu và bắt đầu', 'creer.sanstitre': 'Quiz chưa đặt tên',
    'creer.ok': 'Đã soạn xong {n} câu hỏi!', 'creer.sauve': 'Đã lưu quiz.',

    'edit.n': '{n} câu hỏi', 'edit.floues': 'xem {n} câu chưa rõ', 'edit.toutes': 'xem tất cả câu hỏi', 'edit.floue': 'chưa rõ',
    'edit.type': 'Dạng câu hỏi', 'edit.ajouter': 'Thêm', 'edit.modifier': 'Sửa', 'edit.suppr': 'Xóa', 'edit.supprimee': 'Đã xóa câu hỏi.',
    'edit.consigne': 'Câu hỏi', 'edit.enonce': 'Nội dung (câu, định nghĩa…) — “_____” là chỗ trống', 'edit.reponse': 'Đáp án đúng',
    'edit.acceptees': 'Các đáp án khác được chấp nhận', 'edit.acceptees.ex': 'phân cách bằng /', 'edit.choix': 'Đáp án sai để gợi ý (mỗi dòng một đáp án)',
    'edit.correction': 'Câu đúng (hiện ra nếu nhận định sai)', 'edit.paires': 'Các cặp (mỗi dòng: thuật ngữ = định nghĩa)',
    'edit.elements': 'Các ý (mỗi dòng một ý)', 'edit.elements.ordre': 'Các ý theo đúng thứ tự (mỗi dòng một ý)',
    'edit.source': 'Giải thích hoặc đoạn trích trong bài', 'edit.marquer': 'Câu hỏi chưa rõ (cần xem lại)',

    'quiz.titre': 'Quiz của tôi', 'quiz.nouveau': 'Quiz mới', 'quiz.importer': 'Nhập tệp',
    'quiz.n': '{n} câu hỏi', 'quiz.meilleur': 'kỷ lục {s}%', 'quiz.maitrise': 'Mức thành thạo: {s}%', 'quiz.arevoir': '{n} câu cần ôn',
    'quiz.jouer': 'Chơi', 'quiz.modifier': 'Sửa quiz', 'quiz.partager': 'Chia sẻ', 'quiz.exporter': 'Tải về (.json)', 'quiz.suppr': 'Xóa',
    'quiz.suppr.q': 'Xóa quiz “{t}” cùng thống kê của nó?', 'quiz.supprime': 'Đã xóa quiz.',
    'quiz.invite': 'Bạn đang ôn tập với tư cách khách.', 'quiz.invite.l': 'Tạo tài khoản để giữ quiz riêng.',
    'quiz.vide': 'Chưa có quiz nào', 'quiz.vide.t': 'Thả bài học vào, Quizzeria sẽ soạn những câu hỏi đầu tiên cho bạn.',
    'quiz.historique': 'Các lượt chơi gần đây', 'quiz.importes': 'Đã thêm {n} quiz.',
    'quiz.ajouter.doc': 'Thêm câu hỏi', 'quiz.ajouter.doc.t': 'Lấy thêm tối đa 10 câu hỏi mới từ cùng tài liệu.', 'quiz.plus': 'Thêm câu hỏi', 'quiz.plus.ok': '{n} câu hỏi mới.',

    'partage.titre': 'Chia sẻ quiz này', 'partage.t': 'Ai mở đường dẫn này đều có thể thêm một bản sao quiz vào danh sách của họ (không kèm thống kê của bạn).',
    'partage.lien': 'Đường dẫn chia sẻ', 'partage.copier': 'Sao chép đường dẫn', 'partage.copie': 'Đã sao chép!',
    'partage.long': 'Quiz này dài: một số ứng dụng nhắn tin có thể cắt mất đường dẫn. Tệp .json an toàn hơn.',
    'partage.recu': 'Có người chia sẻ quiz với bạn', 'partage.ajouter': 'Thêm vào quiz của tôi', 'partage.ajoute': 'Đã thêm quiz!', 'partage.erreur': 'Đường dẫn chia sẻ này bị thiếu hoặc hỏng.',

    'prep.maitrise': 'thành thạo', 'prep.parties': 'lượt chơi', 'prep.meilleur': 'kỷ lục', 'prep.arevoir': 'cần ôn',
    'prep.flous': 'Có {n} câu được đánh dấu là chưa rõ.', 'prep.flous.l': 'Sửa ngay',
    'prep.mode': 'Chế độ', 'prep.forme': 'Hình thức trả lời', 'prep.nombre': 'Số câu hỏi', 'prep.toutes': 'Tất cả ({n})',
    'prep.minuteur': 'Hẹn giờ', 'prep.sans': 'Không', 'prep.aleatoire': 'Trộn câu hỏi', 'prep.go': 'Bắt đầu',
    'prep.rien': 'Không còn gì để ôn: lần trước bạn đúng hết! 🎉',
    'mode.entrainement': 'Luyện tập', 'mode.entrainement.d': 'Chấm điểm và giải thích sau mỗi câu.',
    'mode.examen': 'Thi thử', 'mode.examen.d': 'Không gợi ý trong lúc làm, chấm điểm ở cuối. Có thể hẹn giờ.',
    'mode.cartes': 'Thẻ ghi nhớ', 'mode.cartes.d': 'Trả lời trong đầu, lật thẻ và tự đánh giá xem mình có biết không.',
    'mode.revoir': 'Ôn lại', 'mode.revoir.d': 'Chỉ những câu đã sai hoặc chưa từng gặp.',
    'forme.mixte': 'Kết hợp', 'forme.mixte.d': 'Vừa trắc nghiệm, vừa tự viết.',
    'forme.choix': 'Trắc nghiệm', 'forme.choix.d': 'Nhận ra đáp án đúng giữa nhiều lựa chọn.',
    'forme.ecrite': 'Tự viết đáp án', 'forme.ecrite.d': 'Tự viết ra: khó hơn nhưng nhớ lâu hơn.',

    'jeu.quitter': 'Thoát', 'jeu.quitter.q': 'Dừng lượt chơi và xem kết quả?', 'jeu.temps': 'Hết giờ!',
    'jeu.saisie.ph': 'Câu trả lời của bạn…', 'jeu.liste.ph': 'Mỗi dòng một ý (hoặc phân cách bằng dấu phẩy). Ctrl + Enter để nộp.',
    'jeu.passer': 'Tôi không biết', 'jeu.passee': 'đã bỏ qua', 'jeu.valider': 'Nộp', 'jeu.monter': 'Lên', 'jeu.descendre': 'Xuống',
    'jeu.asso.tout': 'Hãy nối hết các thuật ngữ trước khi nộp.',
    'jeu.bonne': 'Đáp án:', 'jeu.enfait': 'Câu đúng là:', 'jeu.explication': 'Bài học của bạn viết',
    'jeu.forcer': 'Tôi trả lời đúng mà', 'jeu.force': 'được tính là đúng', 'jeu.flou': 'Câu hỏi chưa rõ?', 'jeu.suivant': 'Tiếp', 'jeu.resultats': 'Kết quả',
    'verdict.juste': 'Chính xác!', 'verdict.presque': 'Gần đúng…', 'verdict.faux': 'Chưa đúng',
    'note.accents': 'chú ý dấu thanh', 'note.orthographe': 'chú ý chính tả', 'note.incomplet': 'còn thiếu một phần',
    'note.essentiel': 'bạn đã nêu được ý chính', 'note.ordre': 'một phần đúng thứ tự', 'note.partiel': 'một số cặp nối đúng',
    'cartes.retourner': 'Lật thẻ', 'cartes.question': 'Bạn có biết không?', 'cartes.non': 'Không', 'cartes.hesite': 'Một nửa', 'cartes.oui': 'Có',
    'flou.titre': 'Câu hỏi chưa rõ', 'flou.t': 'Viết chưa rõ, mơ hồ hay sai? Bạn có thể đánh dấu để xem sau, sửa ngay hoặc bỏ nó khỏi quiz.',
    'flou.marquer': 'Đánh dấu để xem sau', 'flou.modifier': 'Sửa ngay', 'flou.suppr': 'Bỏ khỏi quiz',
    'flou.marquee': 'Đã đánh dấu câu hỏi chưa rõ.', 'flou.corrigee': 'Đã sửa câu hỏi.',

    'fin.m4': 'Xuất sắc! 🏆', 'fin.m3': 'Rất tốt! 🎉', 'fin.m2': 'Khởi đầu tốt 👍', 'fin.m1': 'Cố lên nào! 💪',
    'fin.m4.t': 'Bạn đã nắm vững bài này. Vài ngày nữa hãy quay lại để chắc chắn mình vẫn nhớ.',
    'fin.m3.t': 'Gần như đầy đủ rồi. Xem lại vài lỗi bên dưới nhé.',
    'fin.m2.t': 'Bạn đã thuộc một nửa. Làm lại các câu sai ngay bây giờ, rồi ngày mai.',
    'fin.m1.t': 'Lúc đầu là bình thường: mỗi lỗi được sửa sẽ nhớ lâu hơn một trang đọc lại.',
    'fin.score': '{s} điểm trên {n}', 'fin.erreurs': 'Làm lại {n} câu sai', 'fin.rejouer': 'Chơi lại', 'fin.detail': 'Đáp án chi tiết', 'fin.ta': 'Bạn trả lời:',
    'fin.conseil.m4': 'Để nhớ lâu, hãy giãn cách việc ôn: làm lại quiz này sau 3 ngày, rồi sau một tuần.',
    'fin.conseil.m3': 'Tối nay chỉ làm lại các câu sai, rồi làm cả quiz sau 2–3 ngày.',
    'fin.conseil.m2': 'Thử chế độ “Tự viết đáp án”: tự nhớ lại không có gợi ý giúp ghi nhớ sâu hơn.',
    'fin.conseil.m1': 'Đọc lại đoạn bài học của từng câu sai, giải thích thành tiếng, rồi làm lại các câu sai.',

    'conseils.titre': 'Mẹo và phương pháp học', 'conseils.chapo': 'Những phương pháp đã được nghiên cứu về trí nhớ và việc học chứng minh, giải thích đơn giản kèm cách áp dụng.',
    'conseils.pourquoi': 'Vì sao hiệu quả', 'conseils.comment': 'Cách làm',
    'cat.tout': 'Tất cả', 'cat.memoriser': 'Ghi nhớ', 'cat.comprendre': 'Hiểu bài', 'cat.organiser': 'Sắp xếp', 'cat.examen': 'Ngày thi', 'cat.bienetre': 'Thân và tâm',
    'outils.titre': 'Công cụ',
    'pomo.titre': 'Đồng hồ Pomodoro', 'pomo.t': 'Tập trung làm việc, rồi nghỉ ngơi thật sự. Sau 4 chu kỳ, hãy nghỉ dài hơn.',
    'pomo.travail': 'Học (phút)', 'pomo.pause': 'Nghỉ (phút)', 'pomo.demarrer': 'Bắt đầu', 'pomo.pause.btn': 'Tạm dừng', 'pomo.raz': 'Đặt lại',
    'pomo.cycles': 'Đã xong {n} chu kỳ 🍅', 'pomo.fin.travail': 'Giỏi lắm! Đến giờ nghỉ rồi.', 'pomo.fin.pause': 'Hết giờ nghỉ: học tiếp thôi!',
    'plan.titre': 'Lịch ôn tập giãn cách', 'plan.t': 'Nhập ngày thi và các chương: mỗi chương được học một lần, rồi ôn lại sau 1, 3, 7, 14 và 30 ngày.',
    'plan.date': 'Ngày thi', 'plan.chapitres': 'Các chương (mỗi dòng một chương)', 'plan.chapitres.ph': 'Chương 1 — Tế bào\nChương 2 — Quang hợp',
    'plan.go': 'Lập lịch', 'plan.imprimer': 'In', 'plan.etudier': 'Học:', 'plan.revoir': 'Làm quiz:', 'plan.blanc': 'Thi thử toàn bộ chương trình', 'plan.exam': 'Ngày thi — chúc may mắn!',
    'plan.erreur.chap': 'Hãy thêm ít nhất một chương.', 'plan.erreur.date': 'Chọn một ngày cách hôm nay ít nhất hai ngày.',

    'compte.titre': 'Đăng nhập', 'compte.chapo': 'Tài khoản giúp giữ riêng quiz, lịch sử và tiến độ của bạn. Không bắt buộc: bạn có thể dùng mọi thứ với tư cách khách.',
    'compte.connexion': 'Đăng nhập', 'compte.code': 'Mã bí mật', 'compte.code.min': 'ít nhất 4 ký tự', 'compte.seconnecter': 'Đăng nhập',
    'compte.aucun': 'Chưa có tài khoản nào trên thiết bị này.', 'compte.creer': 'Tạo tài khoản', 'compte.pseudo': 'Biệt danh', 'compte.avatar': 'Ảnh đại diện', 'compte.creer.btn': 'Tạo tài khoản',
    'compte.invite': 'Chế độ khách', 'compte.invite.t': 'Bạn đang dùng Quizzeria không cần tài khoản ({n} quiz). Mọi thứ được lưu trong trình duyệt này.',
    'compte.local': 'Tài khoản được lưu trong trình duyệt, trên thiết bị này: không có dữ liệu nào được gửi lên Internet. Để dùng quiz trên thiết bị khác, hãy tải bản sao lưu về rồi nhập vào đó.',
    'compte.choisir': 'Chọn tài khoản của bạn.', 'compte.erreur.code': 'Sai mã.', 'compte.erreur.code2': 'Mã mới phải có ít nhất 4 ký tự.',
    'compte.erreur.pseudo': 'Hãy chọn một biệt danh.', 'compte.erreur.existe': 'Biệt danh này đã có trên thiết bị.',
    'compte.bienvenue': 'Chào mừng {p}! 🍕', 'compte.rebonjour': 'Rất vui được gặp lại {p}!',
    'compte.recup.q': 'Chuyển {n} quiz đã tạo khi là khách vào tài khoản này?', 'compte.recup': 'Có {n} quiz tạo khi là khách có thể chuyển vào tài khoản này.', 'compte.recup.btn': 'Chuyển vào',
    'compte.bonjour': 'Xin chào', 'compte.s.quiz': 'quiz', 'compte.s.questions': 'câu đã trả lời', 'compte.s.moyenne': 'điểm trung bình',
    'compte.profil': 'Hồ sơ', 'compte.changer': 'Đổi mã', 'compte.ancien': 'Mã hiện tại', 'compte.nouveau': 'Mã mới', 'compte.code.ok': 'Đã đổi mã.', 'compte.maj': 'Đã cập nhật hồ sơ.',
    'compte.sauvegarde': 'Sao lưu', 'compte.sauvegarde.t': 'Tải tất cả quiz và tiến độ về một tệp, để giữ an toàn hoặc mở trên thiết bị khác.',
    'compte.exporter': 'Tải bản sao lưu', 'compte.importer': 'Nhập tệp',
    'compte.session': 'Phiên làm việc', 'compte.deconnecter': 'Đăng xuất', 'compte.supprimer': 'Xóa tài khoản',
    'compte.supprimer.q': 'Xóa tài khoản này cùng quiz và tiến độ? Không thể hoàn tác (nên tải bản sao lưu trước).', 'compte.supprime': 'Đã xóa tài khoản.', 'compte.au.revoir': 'Hẹn gặp lại!',

    'erreur.court': 'Tài liệu quá ngắn: cần ít nhất khoảng mười lăm từ.', 'erreur.types': 'Hãy chọn ít nhất một dạng câu hỏi.',
    'erreur.rien': 'Không tìm thấy câu hỏi nào. Hãy viết định nghĩa dạng “Thuật ngữ: định nghĩa” hoặc câu hoàn chỉnh.',
    'erreur.doc': 'Không đọc được định dạng .doc cũ: hãy lưu lại thành .docx hoặc PDF.', 'erreur.format': 'Định dạng không được hỗ trợ. Hãy dùng PDF, .docx hoặc .txt.',
    'erreur.vide': 'Không tìm thấy chữ trong tệp này (PDF scan?). Hãy sao chép rồi dán văn bản.', 'erreur.lecture': 'Không đọc được tệp này.',
    'erreur.ia': 'Claude chưa viết được câu hỏi. Hãy thử lại hoặc dùng bộ tạo tự động.', 'erreur.ia.refus': 'Chưa được phép dùng Claude.',
    'erreur.import': 'Tệp này không phải quiz của Quizzeria.', 'erreur.plein': 'Bộ nhớ trình duyệt đã đầy: hãy xóa hoặc tải về các quiz cũ.',
    'erreur.paires': 'Cần ít nhất hai cặp “thuật ngữ = định nghĩa”.', 'erreur.elements': 'Cần ít nhất hai ý.',
    'erreur.consigne': 'Hãy viết câu hỏi.', 'erreur.reponse': 'Hãy nhập đáp án đúng.',

    'exemple.titre': 'Sinh học — Tế bào và quang hợp',
    'exemple.texte': `# Tế bào

Tế bào là đơn vị cơ bản của mọi sinh vật. Năm 1665, Robert Hooke lần đầu quan sát thấy tế bào trong một lát bần mỏng. Năm 1839, Theodor Schwann và Matthias Schleiden đưa ra học thuyết tế bào.

Từ vựng
Nhân tế bào: bào quan chứa ADN và điều khiển mọi hoạt động của tế bào.
Màng sinh chất: lớp màng bao quanh tế bào, kiểm soát sự trao đổi chất với môi trường.
Ti thể: bào quan diễn ra hô hấp tế bào, tạo ra năng lượng.
Lục lạp: bào quan của tế bào thực vật, nơi diễn ra quang hợp.
Tế bào chất: chất keo lấp đầy tế bào và chứa các bào quan.

Tế bào thực vật có:
- thành tế bào bằng xenlulôzơ
- lục lạp
- không bào lớn

# Quang hợp

Quang hợp là quá trình cây xanh tạo ra chất hữu cơ nhờ ánh sáng. Quá trình này sử dụng khí cacbonic và nước, đồng thời thải ra khí ôxi. Diệp lục là sắc tố màu xanh có khả năng hấp thụ năng lượng ánh sáng. Khoảng 50% lượng ôxi trên Trái Đất do thực vật phù du ở đại dương tạo ra.

Các giai đoạn của quang hợp:
1. Diệp lục hấp thụ năng lượng ánh sáng.
2. Nước bị phân li và giải phóng khí ôxi.
3. Khí cacbonic được biến đổi thành glucôzơ.`,
  };

  QZ.TEXTES = { fr, en, vi };
  QZ.langue = 'fr';
  QZ.t = function (cle, vars) {
    const s = (QZ.TEXTES[QZ.langue] || fr)[cle];
    const v = s != null ? s : fr[cle] != null ? fr[cle] : cle;
    return vars ? v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : '')) : v;
  };
  QZ.langueNavigateur = function () {
    const l = (navigator.language || 'fr').slice(0, 2).toLowerCase();
    return ['fr', 'en', 'vi'].includes(l) ? l : 'en';
  };

  // Logo : une part de pizza en forme de point d'interrogation.
  QZ.logo = function (taille) {
    return `<svg viewBox="0 0 64 64" width="${taille}" height="${taille}" role="img" aria-label="Quizzeria">
      <path d="M32 60 L6 12 Q32 -2 58 12 Z" fill="var(--pate, #f6c453)"/>
      <path d="M32 60 L9 16 Q32 4 55 16 Z" fill="var(--sauce, #ffe08a)"/>
      <path d="M6 12 Q32 -2 58 12 L55 16 Q32 4 9 16 Z" fill="var(--croute, #d98a3a)"/>
      <circle cx="22" cy="22" r="4.2" fill="var(--accent)"/>
      <circle cx="43" cy="21" r="3.6" fill="var(--accent)"/>
      <circle cx="33" cy="45" r="3" fill="var(--accent)"/>
      <path d="M27 26 q0 -6 6 -6 q6 0 6 5.5 q0 3.5 -4 5 q-2 1 -2 4" fill="none" stroke="#3b2414" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="33" cy="38.6" r="2" fill="#3b2414"/>
    </svg>`;
  };
})();
