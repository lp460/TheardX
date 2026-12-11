# Translation locale — prototype de développement, non validé pour production

Branche d'intégration basée sur le développement Google Drive. Ne pas fusionner ni publier avant les contrôles ci-dessous. Le moteur historique reste le comportement par défaut. Le prototype Bergamot est opt-in et ne requiert ni clé API ni abonnement.

## Essayer le moteur local

```sh
npm ci
node scripts/prepare-local-translation.mjs
VITE_THEARDX_LOCAL_TRANSLATION=1 npm run build
VITE_THEARDX_LOCAL_TRANSLATION=1 npm run build:web
npm run validate
```

Le script prépare le moteur et cinq modèles (zh-en, zh-Hant-en, ja-en, ko-en, en-fr) à partir d'une révision immuable du miroir Mozilla. Les fichiers sont vérifiés avec les identifiants de contenu Git/LFS et leur taille avant copie. Pour d'autres langues ou paires, passer explicitement leurs noms au script ; le modèle anglais-français doit être présent pour le pivot. Le prototype embarque les poids dans les artefacts : **c'est une solution de test, pas une stratégie de distribution publique**. Plusieurs centaines de Mo sont possibles. La production devra servir les poids comme données versionnées, téléchargées à la demande puis mises en cache, sans télécharger de JS/WASM distant dans l'extension.

Le moteur tourne dans un Worker statique et local. Pas de Blob, pas d'API de traduction distante dans ce mode pour une paire locale. Les requêtes de modèle lisent des fichiers locaux au site ou à l'extension, pas les textes. Les anciennes traductions Dexie restent lisibles. Les nouvelles traductions conservent les segments, les liens, le gras, l'italique et les listes. Les annotations restent attachées au texte original. Les poids sont chargés à la demande ; le service worker de la PWA les conserve dans son cache applicatif après un chargement réussi, sous réserve du quota et de l'éviction du navigateur. Les mises à jour peuvent nécessiter un nouveau téléchargement. Dans l'extension de test, les poids sont emballés dans le ZIP.

## Licences et provenance

- Bergamot : https://github.com/browsermt/bergamot-translator (MPL-2.0 ; vérifier également les licences des dépendances du runtime).
- Modèles : https://github.com/mozilla/translations et https://huggingface.co/midudev/firefox-translations (MPL-2.0).
- Adaptation du worker et métadonnées du catalogue : https://github.com/midudev/runonweb.ai ; licence MIT du projet dans docs/third-party/runonweb-LICENSE.txt, worker dérivé de Bergamot sous MPL-2.0.
- Révision du miroir : 6f6acd72c26975a06a8e61b72d1fbacbd184c23f. Runtime annoncé 0.4.16. Avant diffusion, vérifier la provenance upstream, les notices et fournir les sources correspondantes selon les licences.

## Critères de sortie (non effectués)

1. Compiler, lint, Vitest, validation MV3. Si le glue Emscripten contient eval/new Function, ne pas affaiblir le validateur : reconstruire un runtime sans exécution dynamique.
2. Test réel, sans mock, sur Chrome, Brave, Arc, Edge et PWA Safari macOS/iOS : chinois simplifié/traditionnel, japonais, coréen vers français ; comparer sur des articles longs et un corpus technique. Tester WebAssembly SIMD, mémoire, arrêt, réouverture et offline.
3. Détection fiable et choix manuel de la langue source ; contrôler les posts mixtes et la qualité du pivot. Les heuristiques améliorées restent imparfaites. Ajouter un détecteur dédié et un vrai contrôle utilisateur.
4. Production : téléchargement des poids à la demande, vérification cryptographique côté client, stockage/cache et politique d'éviction ; ne pas précacher l'ensemble dans le service worker. Contrôler les limites du ZIP et de Vercel. Aucun changement de production automatique.
5. Intégration Google Drive : OAuth réel, migration avec export préalable, ID extension, concurrence, rétention, sauvegardes chiffrées et standard clairement distinguées, partage/révocation, isolation des comptes. Se reporter à docs/GOOGLE-DRIVE.md et PR #7. Maintenir GitHub sans changement de données.
6. Revoir cache de traduction après modification du contenu original, annulation côté lecteur, téléchargement sur mobile, contrôle manuel des langues, accès aux annotations dans les deux vues, parcours responsive. Tests WebKit ne remplacent pas un iPhone réel.
