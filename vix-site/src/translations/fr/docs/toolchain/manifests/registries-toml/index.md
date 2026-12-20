# `registries.toml`

Le CLI lit la configuration de routage et de confiance du Registre depuis `$XDG_CONFIG_HOME/vix/registries.toml` ou, si `XDG_CONFIG_HOME` n'est pas défini, `$HOME/.config/vix/registries.toml`. `VIX_REGISTRY_CONFIG` remplace ce chemin. Il s'agit d'une configuration utilisateur pour l'acquisition des paquets, distincte des exigences du projet et du fichier de verrouillage généré. La racine du format 1 n'accepte que `format`, `registry`, `trusted-key` et `recovery-key`.

Chaque entrée `[[registry]]` exige un identifiant logique `id`, un `authority-id` et un tableau `locations` non vide. Chaque emplacement est une adresse de base de métadonnées HTTPS ou locale `file:` prise en charge. L'identifiant d'autorité relie le routage aux clés qui authentifient les métadonnées ; un miroir n'est pas considéré comme fiable indépendamment au seul motif qu'il sert les mêmes octets. Les routes en double ou ambiguës sont refusées.

Chaque entrée `[[trusted-key]]` exige `authority-id`, `key-id`, `algorithm = "ed25519"` et une `public-key` hexadécimale minuscule de 64 caractères. Chaque entrée `[[recovery-key]]` exige `authority-id`, `algorithm = "ed25519"` et sa propre clé publique sous le même encodage. Une clé de récupération est une autorité indépendante épinglée pour autoriser les changements de clé de signature ; la clé de signature active ne peut pas autoriser son propre remplacement. Configurez de vraies clés obtenues par un canal d'opérateur authentifié. Ne copiez jamais les clés d'exemple ou de test dans la configuration de confiance de production.

Dans Vix 3.0.2, l'absence du fichier laisse disponibles la route officielle intégrée et son ancre publique vérifiée de confiance pour la récupération. Aucune adresse ne peut contourner la vérification des signatures. Un fichier mal formé provoque un échec au lieu de supprimer silencieusement une ancre de confiance ou de revenir à l'autorité implicite. Le CLI conserve également l'état authentifié du cycle de vie et de la confiance ; supprimer un objet local ou passer hors ligne n'efface pas une révocation définitive authentifiée auparavant. Consultez le [guide du Registre](/docs/toolchain/registry/) pour les règles de confiance et d'actualité.

La distribution officielle Vix 3.0.2 contient déjà l'ancre publique de récupération du Registre `vix` et de l'autorité `vix-authority`. Aucun fichier utilisateur n'est nécessaire pour cette route. Une configuration utilisateur explicite conserve son autorité et peut sélectionner une autre autorité de confiance ou un Registre privé. Vérifiez les clés personnalisées indépendamment avant de les installer : une adresse de Registre ne peut pas établir à elle seule la fiabilité d'une clé qu'elle renvoie sans authentification. Vix 3.0.1 ne contenait pas l'ancre officielle de récupération et exigeait une configuration manuelle de la confiance.

La vérification des certificats TLS constitue un contrôle de connexion distinct fondé sur la configuration des autorités de certification de l'hôte. Un certificat valide ne remplace pas la vérification des métadonnées signées et une clé Ed25519 ne répare pas une chaîne de certificats TLS incorrecte. Sous Linux, Vix 3.0.2 découvre un ensemble utilisable d'autorités de certification système si ni `SSL_CERT_FILE` ni `SSL_CERT_DIR` n'est défini ; les réglages explicites restent prioritaires. Ces variables ne sont pas des champs de ce manifeste. Ne désactivez aucune des deux couches de vérification pour résoudre une erreur de configuration.

| Table | Champs obligatoires | Rôle |
| --- | --- | --- |
| Racine | `format = 1` | Sélectionne la grammaire de configuration. |
| `[[registry]]` | `id`, `authority-id`, `locations` | Associe un Registre logique à une autorité de signature et à un ou plusieurs emplacements. |
| `[[trusted-key]]` | `authority-id`, `key-id`, `algorithm`, `public-key` | Épingle une clé Ed25519 de signature des métadonnées. |
| `[[recovery-key]]` | `authority-id`, `algorithm`, `public-key` | Épingle une autorité indépendante de récupération Ed25519. |

Tous les noms de tables et de champs ci-dessus sont littéraux. Les valeurs des clés sont des clés publiques ; le matériel privé de signature ou de récupération ne doit jamais figurer dans ce fichier client. Une route ne constitue pas, à elle seule, une ancre de confiance.

<!-- version-history:official-registry-bootstrap:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions du démarrage du Registre officiel" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Concerne</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.1</td><td>Route officielle implicite sans configuration utilisateur de la confiance</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Le CLI connaissait l'adresse officielle, mais ne pouvait pas authentifier les métadonnées des paquets avant la configuration manuelle d'une clé publique de confiance vérifiée.</td><td>La configuration explicite d'un Registre privé prenait déjà en charge ses propres clés.</td></tr><tr><td>3.0.2</td><td>Route officielle implicite dans les CLI hôtes publiés</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Résolu</span></td><td>Le CLI comprend l'ancre publique officielle de récupération et authentifie les clés opérationnelles au moyen de son manifeste de confiance signé par la clé de récupération.</td><td>La configuration utilisateur explicite reste prioritaire. Les Registres privés exigent toujours des clés vérifiées indépendamment.</td></tr></tbody></table></div>

Source du comportement ci-dessus : [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/PackageCommandRuntime.cpp) · [Vix 3.0.2](https://github.com/vixcpp/cli/blob/15c38163654edce4d7616e5342d67db317cc3a9a/src/project/native/PackageCommandRuntime.cpp). Les exemples d'exécution ailleurs sur cette page conservent les versions qu'ils indiquent.
<!-- version-history:official-registry-bootstrap:end -->

## Recherche par chemin de champ

| Chemin du champ | Valeur | Contrat |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | entier | Version obligatoire `1` de la grammaire de routage et de confiance. |
| <a id="field-recovery-key-algorithm"></a>[`recovery-key.algorithm`](#field-recovery-key-algorithm) | `ed25519` | Algorithme obligatoire de signature de récupération. |
| <a id="field-recovery-key-authority-id"></a>[`recovery-key.authority-id`](#field-recovery-key-authority-id) | chaîne | Autorité dont cette clé indépendante peut autoriser les changements de clé de signature. |
| <a id="field-recovery-key-public-key"></a>[`recovery-key.public-key`](#field-recovery-key-public-key) | 64 caractères hexadécimaux minuscules | Clé publique de récupération épinglée ; le matériel privé appartient ailleurs. |
| <a id="field-registry-authority-id"></a>[`registry.authority-id`](#field-registry-authority-id) | chaîne | Autorité de signature qui doit authentifier les métadonnées de cette route. |
| <a id="field-registry-id"></a>[`registry.id`](#field-registry-id) | chaîne | Identité unique du Registre logique utilisée par les exigences des paquets. |
| <a id="field-registry-locations"></a>[`registry.locations`](#field-registry-locations) | tableau non vide de chaînes | Adresses de base des métadonnées HTTPS ou locales `file:`, dans l'ordre de la route. |
| <a id="field-trusted-key-algorithm"></a>[`trusted-key.algorithm`](#field-trusted-key-algorithm) | `ed25519` | Algorithme obligatoire de signature des métadonnées. |
| <a id="field-trusted-key-authority-id"></a>[`trusted-key.authority-id`](#field-trusted-key-authority-id) | chaîne | Autorité à laquelle appartient cette clé de signature. |
| <a id="field-trusted-key-key-id"></a>[`trusted-key.key-id`](#field-trusted-key-key-id) | chaîne | Identité de la clé de signature utilisée par les métadonnées authentifiées. |
| <a id="field-trusted-key-public-key"></a>[`trusted-key.public-key`](#field-trusted-key-public-key) | 64 caractères hexadécimaux minuscules | Clé publique épinglée de signature des métadonnées. |

## Code source

- [PackageCommandRuntime.cpp : chargement de la configuration du Registre pour les commandes de paquets](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)

## Documentation associée

- [Référence des manifestes](/docs/toolchain/manifests/)
