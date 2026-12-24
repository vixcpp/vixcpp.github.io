## Configuration et confiance {#configuration-and-trust}

[`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) et [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/) sont des structures valeur consommées par leurs fabriques `Config::create()` respectives. La construction valide les champs essentiels, charge les éléments nécessaires et crée un contexte OpenSSL. Les deux handles de configuration partagent un état de contexte immuable lorsqu’ils sont copiés. Les sessions existantes conservent leur contexte même si l’application modifie ensuite un fichier sur disque ; aucune opération publique de rechargement à chaud ou de renouvellement des certificats n’existe.

| Champ client | Type et valeur par défaut | Contrat |
| --- | --- | --- |
| [`expected_peer`](/docs/reference/tls/types/tlsclientoptions/#expected-peer) | `PeerIdentity`, vide par défaut | Identité de référence DNS ou IP numérique obligatoire. Les valeurs vides ou mal formées sont refusées. |
| [`ca_file`](/docs/reference/tls/types/tlsclientoptions/#ca-file) | `optional<string>`, absent | Fichier d’autorité de certification PEM. Ajoute de la confiance si les racines système sont activées ; fournit les seules racines configurées si elles sont désactivées. Les caractères NUL intégrés et les échecs de chargement sont refusés. |
| [`use_system_trust`](/docs/reference/tls/types/tlsclientoptions/#use-system-trust) | `bool`, `true` | Charge les chemins de vérification par défaut d’OpenSSL. Ne promet pas des magasins de confiance du système d’exploitation identiques sur toutes les plateformes. |
| [`server_name`](/docs/reference/tls/types/tlsclientoptions/#server-name) | `optional<string>`, absent | Valeur DNS SNI facultative. Prend par défaut la valeur DNS de `expected_peer` ; aucune valeur SNI par défaut pour une identité IP. Ne remplace pas la vérification d’identité. |
| [`minimum_version`](/docs/reference/tls/types/tlsclientoptions/#minimum-version), [`maximum_version`](/docs/reference/tls/types/tlsclientoptions/#maximum-version) | `TlsVersion`, 1.2 et 1.3 | Bornent la négociation. Une valeur d’énumération invalide ou une plage inversée fait échouer la configuration. |

### Choisir une politique de confiance {#configuration-and-trust--trust-policy}

La politique de confiance détermine quels *émetteurs* peuvent valider une chaîne ; [`expected_peer`](/docs/reference/tls/types/tlsclientoptions/#expected-peer) détermine encore quelle *identité de service* doit figurer dans le certificat terminal. Ces vérifications sont indépendantes.

| `use_system_trust` | `ca_file` | Source de confiance effective | Décision habituelle |
| --- | --- | --- | --- |
| `true` | Absent | Emplacements de vérification par défaut d’OpenSSL | Accepter les chaînes rattachées aux racines configurées dans l’environnement. |
| `true` | Fichier PEM | Emplacements par défaut et fichier | Ajouter une autorité privée choisie volontairement sans retirer les racines par défaut. |
| `false` | Fichier PEM | Fichier fourni seulement | Limiter la confiance à une autorité privée dont l’origine a été établie indépendamment. |
| `false` | Absent | Aucune | Rejeté avec [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/) ; cette combinaison ne désactive jamais la vérification. |

« Confiance système » est le nom de l’option ; les véritables emplacements de vérification dépendent de la compilation d’OpenSSL et de son environnement. N’en déduisez pas l’utilisation universelle du magasin natif de Windows ou macOS. Ajouter une autorité élargit l’ensemble des émetteurs acceptés et doit relever d’une décision de déploiement explicite. Le chargement réussi d’un fichier PEM lors de la configuration ne prouve pas que la chaîne et l’identité d’un pair particulier réussiront plus tard la négociation.

Pour un pair identifié par un nom DNS, le client doit fournir ce nom comme identité de référence. Les fragments suivants utilisent `<vix/tls/TlsConfig.hpp>` et supposent que `certs/ca.pem` contient une autorité choisie et jugée fiable par l’application :

```cpp
vix::tls::TlsClientOptions options;
options.expected_peer = {
    vix::tls::PeerIdentityKind::dns_name,
    "peer.example"
};
options.ca_file = "certs/ca.pem";
options.use_system_trust = false;

auto config = vix::tls::TlsClientConfig::create(options);
```

`create()` retourne un [`vix::Result<TlsClientConfig>`](/docs/reference/standard/types/result/). Vérifiez-le avant d’extraire la configuration. Il charge immédiatement le fichier de l’autorité ; construire `options` seul ne valide pas la confiance et ne contacte pas le pair. La valeur par défaut `true` de `use_system_trust` charge aussi les chemins de vérification par défaut d’OpenSSL. Une configuration réussie n’authentifie pas encore le pair : la vérification se produit pendant la négociation.

Pour une identité de référence IP, choisissez `PeerIdentityKind::ip_address` et fournissez l’adresse IP numérique. `server_name` commande séparément le SNI. Par exemple, une identité de référence DNS peut employer un nom SNI différent seulement si l’application a une raison précise de choisir cette configuration de serveur ; le certificat est toujours comparé à `expected_peer` :

```cpp
options.server_name = "service.example";
options.minimum_version = vix::tls::TlsVersion::tls_1_3;
options.maximum_version = vix::tls::TlsVersion::tls_1_3;
```

Les deux champs de version bornent la négociation. Les fixer tous deux à TLS 1.3 requiert la prise en charge de TLS 1.3 par le pair et le fournisseur ; cela ne force pas un pair incompatible à négocier cette version.

Le serveur exige des chemins non vides pour [`certificate_chain_file`](/docs/reference/tls/types/tlsserveroptions/#certificate-chain-file) et [`private_key_file`](/docs/reference/tls/types/tlsserveroptions/#private-key-file), sans caractère NUL intégré. OpenSSL charge une chaîne de certificats PEM et une clé privée PEM, puis vérifie qu’elles correspondent. La chaîne du chemin est copiée dans la fabrique ; le contenu du fichier devient un état de contexte géré par le fournisseur. Cette API publique ne fournit pas de rappel de mot de passe pour charger interactivement une clé chiffrée. Gardez les clés hors du contrôle de version et restreignez l’accès au système de fichiers.

```cpp
vix::tls::TlsServerOptions server_options;
server_options.certificate_chain_file = "certs/server-chain.pem";
server_options.private_key_file = "certs/server-key.pem";

auto server_config = vix::tls::TlsServerConfig::create(server_options);
```

Vérifiez `server_config` avant d’accepter des connexions sécurisées. Le certificat et la clé du serveur sont chargés pendant `create()` ; modifier ensuite l’un ou l’autre fichier n’actualise pas une configuration existante.

`TlsConfig.cpp` fixe le niveau de sécurité OpenSSL à 2, désactive la compression et la renégociation TLS, limite la liste de certificats à 64 KiB et configure des suites ECDHE AES-GCM/ChaCha20 pour TLS 1.2 ainsi que trois suites AES-GCM/ChaCha20 pour TLS 1.3. L’application ne peut pas remplacer les suites, groupes, algorithmes de signature, ALPN ou la politique de session par les options publiques Vix. Les suites configurées sont des **candidates** ; les propriétés négociées dépendent du pair et d’OpenSSL. Vix refuse la configuration si ces réglages ou l’entropie du fournisseur sont indisponibles. La plage de versions exposée est TLS 1.2 à 1.3 ; les versions antérieures et les plages invalides sont refusées. La [spécification actuelle de TLS 1.3](https://www.rfc-editor.org/info/rfc9846/) et les [recommandations de déploiement](https://www.rfc-editor.org/info/rfc9325/) aident à interpréter le protocole sans impliquer que Vix expose toutes ses fonctions.

Les chemins de vérification par défaut d’OpenSSL peuvent dépendre de sa compilation et de l’environnement. Fournir `ca_file` ne supprime pas automatiquement ces chemins tant que `use_system_trust` reste vrai. Pour n’utiliser qu’une racine privée, fixez explicitement `use_system_trust = false`, uniquement avec une racine dont l’origine est établie. Un chargement de confiance échoué retourne [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). L’exemple utilise une autorité jetable dans des fichiers locaux au projet, sans modifier le magasin de confiance global.

### Code source {#configuration-and-trust--source-code}

- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp)

### Documentation associée {#configuration-and-trust--related-documentation}

- [Peer identity and sni](/docs/domains/tls/#peer-identity-and-sni)

### Spécifications et références externes {#configuration-and-trust--specifications-and-external-references}

- [RFC 9325](https://www.rfc-editor.org/info/rfc9325/)
