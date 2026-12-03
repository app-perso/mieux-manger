# Mon assiette — cahier des charges

Version Markdown du cahier des charges initial (PDF), complétée par les décisions prises avec Timothée lors de l'étape 1.

## 0. Règles de travail pour Claude Code

1. **Explique simplement.** Timothée ne sait pas coder : à chaque étape, 2-3 phrases sur ce qui a été fait et ce qu'il doit vérifier, sans jargon.
2. **100 % gratuit.** Aucun service, aucune API ni aucun abonnement payants. Sinon, proposer une alternative gratuite et demander.
3. **Petites étapes**, chacune testée sur iPhone avant la suivante ; commits en français.
4. **Aucune donnée personnelle dans le dépôt** (public). Repas, plaisirs, avis, photos personnelles restent sur le téléphone.
5. **Demander avant d'ajouter une dépendance** non listée au §5.
6. **Mobile d'abord** : iPhone (390 px), une main, cibles tactiles ≥ 44 px.
7. **Français partout**, nombres au format français.
8. **Ne jamais modifier le dépôt `appli-trail`** : on s'en inspire seulement.

## 1. Objectif et principes

Appli iPhone personnelle pour manger plus équilibré et apprendre à cuisiner avec plaisir, progressivement. **L'objectif n'est pas de perdre du poids.**

- 100 % gratuite.
- Style Apple : propre, peu chargé, interactif, **un seul vert**, barre d'onglets, police système de l'iPhone. **Pas de mode nuit.**
- Facile et pas exigeante : saisie par repas en gros, sans photo obligatoire.
- Calories secondaires (accessibles en un toucher, jamais mises en avant).
- Profil : étudiant sportif, gros appétit, pas de congélateur, anti-gaspi, peu d'ingrédients à acheter.

## 2. Écrans

Trois onglets : **Semaine, Idées, Progrès**.

### Semaine
- Équilibre en jauges : légumes et fruits, protéines, féculents, sucre.
- **Saisie d'un repas en quelques mots** (décision étape 1) : « pâtes au pesto, grosse assiette ». Un repas = **entrée, plat, dessert**, avec des cases « pas d'entrée » / « pas de dessert ». L'appli en déduit la qualité nutritive (portions de légumes, protéines, féculents, sucre ajouté, calories estimées) à partir d'un dictionnaire de plats et d'aliments intégré à l'appli (hors ligne, gratuit). Elle affiche ce qu'elle a compris ; un toucher permet de corriger. Mots inconnus : l'appli le signale et propose des choix rapides. Préciser maison / acheté.
- 2 ou 3 prochains repas proposés, avec ce qui manque à acheter (d'après la liste « placard », cochée par défaut avec les basiques, et les restes du frigo).
- Plaisirs : bouton +, choix du plaisir (soda, pain au chocolat, croissant, goûter, dessert, chocolat ou bonbons, goûter maison), liste de la semaine avec le jour, suppression possible.

### Idées (boîte à idées équilibrées)
- Filtres : Flemme, Normal, Envie, Sucré.
- Saisie des restes du frigo à finir en priorité.
- **Fiche recette présentée comme un grand site de recettes** : grande vraie photo, temps, difficulté, niveau, nombre de portions réglable, ingrédients à cocher (quantités pour un gros appétit), étapes une par une, technique apprise, repères d'équilibre, que faire des restes (sans congélateur : à finir sous 2 jours).
- Avis après cuisine : « j'ai adoré », « bof », « trop long » ; favoris.
- Découverte au départ : risotto à la courgette, riz sauté au poulet, poivrons et tomates aux œufs, banana bread peu sucré.
- Classiques : pesto amélioré, poulet riz courgette, tarte courgette tomate.
- **Une quinzaine de recettes simples en plus**, à valider par Timothée à l'étape 3.
- Recettes supplémentaires : aller-retour copier-coller avec Claude (aucune API payante).

### Progrès
- Évolution sur 4 semaines : légumes, protéines, sodas, plaisirs, plats maison, maison contre acheté.
- Niveaux : 1. bases (cuissons, découpe, assaisonnement), 2. plats (poêlées, gratins, tartes, sauces), 3. plaisir (pâtes fraîches, pain, desserts). **Rien n'est bloqué** : chaque recette cuisinée fait avancer la barre de son niveau.
- Carnet avec mes photos de plats.

## 3. Règles de calcul

| Type | Compte dans le quota de plaisirs |
|---|---|
| Plaisir acheté (soda, viennoiserie, biscuits) | 1 |
| Goûter maison sucré (banana bread, gâteau) | ½ |
| Goûter maison fruit et yaourt | 0 |

- Quota hebdomadaire réglable, 5 par défaut.
- La jauge sucre compte tout le sucre ajouté en entier, y compris fait maison.
- Qualité de l'alimentation lisible (légumes, protéines, sodas, plaisirs, plats maison), sans score opaque.
- Cuisiner n'est jamais pénalisé : chaque recette fait avancer le parcours.
- Les valeurs sont affichées comme des estimations (« ≈ »).
- **Jauges rapportées aux repas notés** : un repas non noté ne fait jamais baisser une jauge. Repère légumes et fruits réparti 1 au petit-déj, 2 au déjeuner, 2 au dîner ; protéines 1 par repas principal ; féculents 1 par repas ; sucre : maximum par jour × jours écoulés de la semaine.
- **Repères des jauges** (réglables), alignés sur les recommandations de santé publique (PNNS / Santé publique France, OMS), adaptés à un sportif à gros appétit : légumes et fruits ≥ 5 portions par jour ; une source de protéines à chaque repas principal ; un féculent à chaque repas (sans plafond, besoin accru du sportif) ; sucre ajouté : rester sous environ 50 g par jour (moins de 10 % de l'énergie, OMS).

### Estimation du sucre ajouté (décision étape 1)
Ciqual et Open Food Facts donnent surtout le sucre total. Estimation selon la source, toujours affichée « ≈ » :
1. Recettes maison : somme exacte des sucres ajoutés des ingrédients (sucre, miel, sirops, chocolat…) divisée par les portions.
2. Plaisirs achetés : valeur fixe par type (ex. canette de soda ≈ 35 g, pain au chocolat ≈ 10 g), modifiable.
3. Aliments de base (Ciqual) : fruits, légumes, lait et yaourt nature = 0 g ajouté (sucres naturels).
4. Produits emballés : estimation d'après leur nom (dictionnaire), pas de scan.
5. Saisie manuelle en secours.
6. Dessert sucré noté avec un repas (≥ 12 g) : proposé comme plaisir (acheté = 1, fait maison = ½) ; son sucre passe alors dans la liste des plaisirs, sans double compte.

## 4. Photos
- Recettes de départ : vraies photos libres de droits, **de bonne qualité** (vérifiées une à une), enregistrées dans le dépôt avec leur crédit. Si aucune photo libre n'est assez belle : proposer une autre solution avant de l'utiliser.
- Autres recettes : visuel d'attente soigné, puis la photo de Timothée.
- Photos personnelles réduites (~1 200 px) et stockées uniquement sur le téléphone.

## 5. Technique
- Même méthode que l'appli trail : PWA (React, TypeScript, Vite, vite-plugin-pwa), Dexie (IndexedDB), GitHub Pages via GitHub Actions, installation via Safari « Sur l'écran d'accueil ».
- Adresse : `https://app-perso.github.io/mieux-manger/` (même domaine que l'appli trail).
- Base IndexedDB nommée **`mon-assiette`** (distincte de `appli-trail`), clés de stockage préfixées.
- Export / import d'une sauvegarde JSON (photos incluses), rappel de sauvegarde au bout de 7 jours.
- Sucre : dictionnaire de plats et d'aliments intégré à l'appli (ordres de grandeur Ciqual / PNNS), saisie manuelle en secours (bouton « Corriger »).
- **Pas de scan de code-barres** (décision étape 1, option A) : le sucre des produits emballés est estimé à partir des mots (« céréales chocolatées »). Open Food Facts n'est pas utilisé pour l'instant.
- Mots inconnus : l'appli demande ce que c'est (plat complet, légumes, protéines, féculent, sucré, rien de tout ça) et s'en souvient (« mots appris », modifiables dans les Réglages).

## 6. Étapes
1. Plan et points ouverts, sans coder — **fait**.
2. Fondations et écran Semaine (repas en quelques mots, jauges, plaisirs). Les « prochains repas proposés » arrivent avec les recettes (étape 3).
3. Idées et fiches recettes.
4. Progrès et carnet.
5. Sauvegarde, rappel et finitions.
