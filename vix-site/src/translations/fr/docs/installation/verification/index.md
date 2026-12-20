# Vérifier une version de Vix.cpp

Les archives de distribution actuelles de Vix.cpp figurent dans un manifeste de version signé par une autorité Ed25519. La page des [téléchargements](/downloads/) fournit l’identifiant et la clé publique actuels, le manifeste, la signature, les empreintes et les liens vers les archives. Obtenez la clé publique par un canal de confiance indépendant avant de vous fier à un site ou un script fraîchement téléchargé. Une empreinte provenant de la même source non fiable que l’archive détecte une corruption accidentelle, mais n’établit pas l’authenticité de l’éditeur.

## Archives hôtes complètes signées

Téléchargez l’archive, `release-manifest.toml` et `release-signature.toml` de la même version publiée. Le [vérificateur autonome](/downloads/verify.mjs) nécessite Node.js 20 ou une version plus récente. Il vérifie la signature Ed25519 sur les octets exacts du manifeste, compare la version et l’URL de l’archive demandées, puis vérifie la taille signée et l’empreinte SHA-256 de l’archive.

Vous pouvez télécharger les fichiers avec un navigateur ou un client en ligne de commande. Si vous utilisez `curl`, copiez les URL directes exactes du même relevé de version :

```console
$ curl -fL -o verify.mjs https://vixcpp.com/downloads/verify.mjs
$ curl -fL -o release-manifest.toml "$MANIFEST_URL"
$ curl -fL -o release-signature.toml "$SIGNATURE_URL"
$ curl -fL -o "$ARCHIVE_FILENAME" "$ARCHIVE_URL"
```

Examinez le vérificateur avant de l’exécuter. Son code source est public, mais son téléchargement depuis le même site que la clé n’établit pas une ancre de confiance indépendante. Fournissez une clé publique dont vous avez vérifié séparément l’identité :

```console
$ node verify.mjs KEY_ID PUBLIC_KEY_HEX VERSION \
  release-manifest.toml release-signature.toml ARCHIVE_FILENAME
```

Remplacez les valeurs en majuscules par l’identifiant de la clé, la clé publique vérifiée indépendamment, la version sans son `v` initial et le nom de fichier exact affiché pour cette version. Le vérificateur n’extrait ni n’installe l’archive. Gardez ensemble la CLI et le SDK de la même distribution hôte ; ne substituez pas un SDK cible à une archive hôte.

Le manifeste actuel de Vix 3.0.2 porte le numéro de séquence 195 et identifie cinq archives hôtes complètes. Chacune contient un SDK natif et les SDK cibles Android ARM64 API 21, Android x86-64 API 21 et WASI Preview 2. Les SDK cibles sont couverts par l’empreinte signée de l’archive qui les contient ; ils ne constituent pas des téléchargements de version distincts. Le fichier `SHA256SUMS` publié aide à vérifier les octets téléchargés. L’identité de construction et la provenance de la version apportent d’autres éléments, sans remplacer la vérification de la signature du manifeste.

## Correction d’une publication et métadonnées historiques

La publication initiale 3.0.0 limitée à Linux a été remplacée. Son manifeste d’origine portait le numéro de séquence 192 ; la publication finale complète et multiplateforme de Vix 3.0.0 porte le numéro 193 et utilise un nom de fichier Linux x86-64 terminé par `-r2`. Vérifiez cette version historique avec son propre manifeste et sa propre signature, pas avec les fichiers de Vix 3.0.2. Ne supposez pas que les archives 3.0.0 initiale et de remplacement contiennent les mêmes octets. Les éléments de vérification historiques sont conservés dans le [relevé d’ingénierie de la version](https://github.com/vixcpp/vix/tree/0495c068097356a360ceb19d80aab8733117845b/.github/release-history/v3.0.0-initial) ; ils ne forment pas un catalogue de distribution actif.

## Archives GitHub du code source

Les liens vers les archives du code source `.tar.gz` et `.zip` sont générés par GitHub à partir du tag de version. Il ne s’agit pas d’artefacts de distribution signés par Vix, et le manifeste signé ne leur attribue ni taille ni empreinte d’archive Vix. Si l’identité du code source compte pour votre travail, utilisez le dépôt au tag indiqué et la provenance propre à GitHub.

Pour les versions de la génération précédente, utilisez les instructions et la clé de signature de l’[archive des versions](/downloads/archive/). N’appliquez pas cette ancienne clé à une version actuelle.
