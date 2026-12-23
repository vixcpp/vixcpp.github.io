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

`SHA256SUMS` fournit une empreinte supplémentaire et la provenance décrit l’identité de construction. Aucun des deux ne remplace l’authentification du manifeste signé. Utilisez le manifeste et la signature liés depuis la [page de la version](/releases/) que vous vérifiez.

## Linux et macOS

Exécutez le vérificateur Node.js 20+ dans un terminal avec la commande ci-dessus. Après vérification, extrayez le `.tar.gz` choisi avec `tar`.

## Windows

Exécutez le même vérificateur Node.js 20+ dans PowerShell, avec le nom exact du `.zip` et les chemins des fichiers de manifeste et de signature téléchargés. Après vérification, extrayez avec `Expand-Archive`. `Get-FileHash -Algorithm SHA256` peut contrôler séparément l’empreinte de l’archive, mais le manifeste signé reste la source de l’empreinte attendue.

## Archives GitHub du code source

Les liens vers les archives du code source `.tar.gz` et `.zip` sont générés par GitHub à partir du tag de version. Il ne s’agit pas d’artefacts de distribution signés par Vix, et le manifeste signé ne leur attribue ni taille ni empreinte d’archive Vix. Si l’identité du code source compte pour votre travail, utilisez le dépôt au tag indiqué et la provenance propre à GitHub.

Pour les versions de la génération précédente, utilisez les instructions et la clé de signature de l’[archive des versions](/downloads/archive/). N’appliquez pas cette ancienne clé à une version actuelle.
