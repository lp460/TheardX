# Translation locale — prototype de développement, non validé pour production

Branche d'intégration basée sur le développement Google Drive. Ne pas fusionner ni publier avant les contrôles ci-dessous. Le moteur historique reste le comportement par défaut. Le prototype Bergamot est opt-in et ne requiert ni clé API ni abonnement.

## Essayer le moteur local

```sh
npm ci
npm run prepare:translation
VITE_THEARDX_LOCAL_TRANSLATION=1 npm run build
VITE_THEARDX_LOCAL_TRANSLATION=1 npm run build:web
npm run validate
```

Le script embarque uniquement le runtime JS/WASM et un manifeste de métadonnées figé (SHA-256, tailles, paires). Les modèles sont téléchargés à la demande depuis le miroir Hugging Face à révision immuable, contrôlés avant utilisation et conservés dans Cache Storage si le navigateur le permet. Le ZIP n'embarque plus les poids par défaut. Aucun script ou WASM n'est téléchargé à l'exécution. Le mode --bundle-models permet un test de laboratoire avec poids embarqués ; passer les paires souhaitées pour limiter sa taille.

Le moteur tourne dans un Worker statique et local. Pas de Blob, pas d'API de traduction distante dans ce mode pour une paire locale. Hugging Face reçoit uniquement les requêtes des fichiers de modèle, donc les métadonnées réseau et les paires demandées, pas les textes ni les jetons. Les anciennes traductions Dexie restent lisibles. Les nouvelles traductions conservent les segments, les liens, le gras, l'italique et les listes. Les annotations restent attachées au texte original. Après téléchargement validé, les poids sont réutilisables hors ligne sous réserve des limites de stockage du navigateur. Les requêtes externes utilisent credentials: omit ; la CSP web autorise uniquement les domaines de téléchargement HF en plus de la liste existante. Les erreurs CORS ou stockage sur Safari/Brave restent à tester.

## Licences et provenance

- Bergamot : https://github.com/browsermt/bergamot-translator (MPL-2.0 ; vérifier également les licences des dépendances du runtime).
- Modèles : https://github.com/mozilla/translations et https://huggingface.co/midudev/firefox-translations (MPL-2.0).
- Adaptation du worker et métadonnées du catalogue : https://github.com/midudev/runonweb.ai ; licence MIT du projet dans docs/third-party/runonweb-LICENSE.txt, worker dérivé de Bergamot sous MPL-2.0.
- Révision du miroir : 6f6acd72c26975a06a8e61b72d1fbacbd184c23f. Runtime annoncé 0.4.16. Avant diffusion, vérifier la provenance upstream, les notices et fournir les sources correspondantes selon les licences.

## Critères de sortie (non effectués)

1. Compiler, lint, Vitest, validation MV3. Si le glue Emscripten contient eval/new Function, ne pas affaiblir le validateur : reconstruire un runtime sans exécution dynamique.
2. Exécuter npm run test:translation:real (Chromium/WebKit, sans mock), puis tester en vrai sur Chrome, Brave, Arc, Edge et PWA Safari macOS/iOS : chinois simplifié/traditionnel, japonais, coréen vers français ; comparer sur des articles longs et un corpus technique. Tester WebAssembly SIMD, mémoire, arrêt, réouverture et offline.
3. Détection fiable et choix manuel de la langue source ; contrôler les posts mixtes et la qualité du pivot. Les heuristiques améliorées restent imparfaites. Ajouter un détecteur dédié et un vrai contrôle utilisateur.
4. Production : valider téléchargement, intégrité, CORS, stockage/cache, limites du ZIP et de Vercel ; ajouter une commande utilisateur pour vider les modèles et une politique d'éviction. Ne pas précacher tous les poids. Aucun changement de production automatique.
5. Intégration Google Drive : OAuth réel, migration avec export préalable, ID extension, concurrence, rétention, sauvegardes chiffrées et standard clairement distinguées, partage/révocation, isolation des comptes. Se reporter à docs/GOOGLE-DRIVE.md et PR #7. Maintenir GitHub sans changement de données.
6. Revoir cache de traduction après modification du contenu original, annulation côté lecteur, téléchargement sur mobile, contrôle manuel des langues, accès aux annotations dans les deux vues, parcours responsive. Tests WebKit ne remplacent pas un iPhone réel.
