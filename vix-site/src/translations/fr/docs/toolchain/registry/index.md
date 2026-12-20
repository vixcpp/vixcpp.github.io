# Registre

Le [Registre officiel Vix](https://registry.vixcpp.com/) est le catalogue public des paquets et le service de publication. Un paquet est identifié par son Registre logique, son éditeur et son nom. Le site aide les développeurs à découvrir les paquets ; le CLI Vix résout les versions à partir de métadonnées authentifiées du Registre et vérifie le contenu acquis par rapport à son empreinte enregistrée. Une page de catalogue ne constitue pas à elle seule une ancre de confiance.

## Sélectionner et acquérir un paquet

[`vix add`](/docs/toolchain/commands/add/) ajoute une dépendance racine au `vix.toml` d'un projet natif et la résout dans `vix.lock`. Sans version explicite, la commande choisit la publication stable admissible la plus récente et enregistre un minimum compatible. Un sélecteur `exact=<version>` demande une publication précise, y compris une préversion si elle est nommée explicitement. [`vix install`](/docs/toolchain/commands/install/) compare le verrou au manifeste, vérifie le contenu verrouillé et le matérialise. [`vix build`](/docs/toolchain/commands/build/) construit les cibles des paquets nécessaires au projet.

Le nom d'exportation d'un paquet est distinct de son identité éditeur/paquet et de l'alias local au projet. Associez une exportation à une cible avec [`[[targets.package-uses]]`](/docs/toolchain/manifests/vix-toml/#field-targets-package-uses) lorsque Vix ne peut pas déduire une association sans ambiguïté. Le [guide des dépendances](/docs/toolchain/dependencies/) explique le graphe et le modèle de verrouillage.

## Routage, confiance envers les signatures et TLS

Vix 3.0.2 intègre dans le CLI l'ancre publique vérifiée de confiance pour la récupération du Registre officiel. Une nouvelle installation authentifie le manifeste de confiance signé par la clé de récupération et les clés de signature opérationnelles qu'il autorise, sans [`registries.toml`](/docs/toolchain/manifests/registries-toml/) créé par l'utilisateur. La clé opérationnelle initiale n'est pas épinglée de manière permanente ; les contrôles de rotation authentifiée et de retour en arrière restent actifs. Vix 3.0.1 exigeait la configuration manuelle d'une clé avant l'acquisition depuis le Registre officiel. Une clé renvoyée par une réponse non authentifiée du Registre ne peut pas établir sa propre fiabilité.

Pour un Registre privé ou une configuration qui remplace explicitement la configuration par défaut, `registries.toml` relie un identifiant de Registre logique à des emplacements de métadonnées et à une autorité. `[[trusted-key]]` épingle une clé de signature Ed25519 ; une clé `[[recovery-key]]` épinglée indépendamment peut authentifier les changements de clé de signature. Obtenez les clés publiques personnalisées auprès d'un opérateur par un canal authentifié indépendant. Une configuration utilisateur mal formée échoue au lieu de revenir silencieusement à l'autorité officielle implicite.

La vérification des certificats HTTPS protège la connexion à l'adresse du Registre et contrôle l'identité de son hôte. Elle est distincte de la vérification Ed25519 des métadonnées de publication et de la vérification SHA-256 du contenu des paquets. Sous Linux, le CLI Vix 3.0.2 choisit un ensemble lisible d'autorités de certification système lorsque ni `SSL_CERT_FILE` ni `SSL_CERT_DIR` n'est configuré. Les réglages explicites des certificats restent prioritaires. L'absence d'un magasin d'autorités utilisable entraîne un échec sans contourner la vérification ; ce comportement n'a pas été qualifié sur toutes les distributions Linux. Résolvez les erreurs de certificat en corrigeant l'adresse ou la chaîne d'autorités de confiance, pas en désactivant la vérification. Une connexion TLS valide ne rend pas à elle seule une clé de signature du Registre digne de confiance.

<!-- version-history:linux-registry-ca:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions de la configuration CA du Registre sous Linux" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Concerne</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.1</td><td>CLI Linux avec OpenSSL intégré, sans configuration de certificat explicite et sans chemins CA disponibles à la compilation</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>L'autorisation ou l'acquisition HTTPS depuis le Registre pouvait échouer jusqu'à la sélection par l'utilisateur d'un ensemble CA utilisable avec SSL_CERT_FILE.</td><td>L'échec dépendait de l'organisation du magasin de confiance de l'hôte ; la vérification TLS n'était pas désactivée.</td></tr><tr><td>3.0.2</td><td>CLI Linux lorsque ni SSL_CERT_FILE ni SSL_CERT_DIR n'est configuré</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Résolu</span></td><td>Le CLI localise un ensemble lisible d'autorités de certification système avant une connexion HTTPS sortante. Les réglages explicites des certificats restent prioritaires.</td><td>Un magasin de confiance utilisable reste nécessaire. Les chaînes non fiables et les noms d'hôte incorrects échouent ; toutes les distributions Linux n'ont pas été qualifiées.</td></tr></tbody></table></div>

Sources du comportement ci-dessus : [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/main.cpp) · [Vix 3.0.2](https://github.com/vixcpp/cli/blob/15c38163654edce4d7616e5342d67db317cc3a9a/src/main.cpp). Les exemples d'exécution ailleurs sur cette page conservent les versions qu'ils indiquent.
<!-- version-history:linux-registry-ca:end -->

## Cycle de vie des versions

Une version publiée participe normalement à la résolution. Une version dépréciée reste disponible avec un avertissement. Une version retirée de la sélection ordinaire en est exclue ; le comportement d'une exigence exacte ou verrouillée dépend de la politique authentifiée du cycle de vie. Une version révoquée est refusée dès que le client authentifie cet état, même si l'objet du paquet est en cache et que le verrou la désigne toujours. Un verrou épingle la sélection et le contenu, pas une autorisation permanente d'utiliser une publication révoquée.

L'installation en ligne actualise les métadonnées authentifiées pertinentes du cycle de vie avant d'accepter un contenu verrouillé du Registre. La construction, l'exécution et les tests natifs préparent aussi les paquets nécessaires et peuvent échouer avant la compilation ou l'exécution si la publication sélectionnée a été révoquée. Hors ligne, le client ne peut découvrir une révocation qu'il n'a jamais reçue, mais il applique toujours l'état de révocation authentifié déjà conservé localement. [`vix update`](/docs/toolchain/commands/update/) ne peut sélectionner une autre publication admissible que si l'exigence déclarée le permet ; une version exacte épinglée peut nécessiter une modification délibérée. Examinez les changements de paquet, puis reconstruisez et testez après un remplacement.

Un paquet inconnu, une version demandée absente, un paquet ne contenant que des préversions et une version révoquée sont des situations différentes. Le diagnostic générique des paquets [`error[P0000]`](/docs/diagnostics/P0000/) peut signaler chacune d'elles avec un message et des notes distincts. Build et run peuvent envelopper les échecs de préparation des paquets dans [`error[B0000]`](/docs/diagnostics/B0000/) et [`error[R0000]`](/docs/diagnostics/R0000/). Lisez les éléments joints au diagnostic au lieu d'attribuer une cause unique à un code générique.

## Publication et autorisation

[`vix publish`](/docs/toolchain/commands/publish/) prépare un paquet à partir de `vix.package.toml`, calcule son identifiant de contenu et demande au Registre d'accepter une version. Pour publier de façon interactive dans le Registre officiel, le CLI lance une autorisation de courte durée par navigateur. L'éditeur ouvre la [page d'autorisation](https://registry.vixcpp.com/authorize), se connecte si nécessaire, examine l'éditeur, le paquet, la version et l'empreinte du contenu, puis approuve ou refuse explicitement. Le CLI attend la décision et ne soumet qu'après une autorisation à usage unique approuvée. La permission de publier est nécessaire ; un nom de dépôt correspondant ou une simple connexion au compte ne suffisent pas.

L'automatisation utilise un jeton limité délivré par le Registre et fourni hors du contrôle de version. La signature des paquets, l'intégrité du contenu, l'autorisation de l'éditeur et la sûreté du code sont des questions distinctes. Un paquet correctement vérifié n'a pas pour autant été audité quant à ses défauts ou à son adéquation.

## Code source

- [PackageCommandRuntime.cpp: acheminement vers le Registre, configuration de confiance et sélection des versions](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)
- [RegistryMetadataSource.cpp: vérification des métadonnées signées et du cycle de vie](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/RegistryMetadataSource.cpp)
- [NativePackageInstallCommand.cpp: vérification en ligne des versions verrouillées](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp)
- [PackagePublication.cpp: autorisation et envoi de la publication](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp)

## Documentation associée

- [Registre officiel Vix](https://registry.vixcpp.com/)
- [Dépendances](/docs/toolchain/dependencies/)
- [`registries.toml`](/docs/toolchain/manifests/registries-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix add`](/docs/toolchain/commands/add/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix publish`](/docs/toolchain/commands/publish/)
- [Diagnostics](/docs/diagnostics/)
