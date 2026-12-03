# Mon assiette

Appli personnelle pour manger plus équilibré et apprendre à cuisiner avec plaisir (PWA, 100 % gratuite).

👉 **Appli en ligne : https://app-perso.github.io/mieux-manger/** 

- `CAHIER_DES_CHARGES.md` : tout ce que l'appli doit faire. **Claude Code : lis-le en entier avant de commencer.**
- Même méthode que l'appli trail (`app-perso/appli-trail`) : React + TypeScript + Vite, GitHub Pages, données uniquement sur le téléphone.

## Avancement

- [x] Étape 1 — Plan et points ouverts (validés)
- [x] Étape 2 — Fondations, écran Semaine et plaisirs (à tester sur iPhone)
- [ ] Étape 3 — Idées et fiches recettes
- [ ] Étape 4 — Progrès et carnet
- [ ] Étape 5 — Sauvegarde, rappel et finitions

## Pour un développeur

```bash
npm install
npm run dev      # appli locale sur http://localhost:5173/mieux-manger/
npm run build    # version finale dans dist/
```

- `src/lib/food/dictionary.ts` : plats et aliments reconnus (valeurs estimées par portion).
- `src/lib/food/parse.ts` : lecture d'un repas écrit en quelques mots.
- `src/lib/balance.ts` : jauges de la semaine ; `src/lib/treats.ts` : plaisirs et quota.
