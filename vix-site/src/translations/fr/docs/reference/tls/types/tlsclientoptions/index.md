# vix::tls::TlsClientOptions

**En-tête :** `<vix/tls/TlsConfig.hpp>` · **Espace de noms :** `vix::tls`

Politique de confiance, d’identité de référence, de SNI et de versions du client.

## Déclaration et membres publics

```cpp
struct TlsClientOptions
{
    PeerIdentity expected_peer;
    std::optional<std::string> ca_file;
    bool use_system_trust{true};
    std::optional<std::string> server_name;
    TlsVersion minimum_version{TlsVersion::tls_1_2};
    TlsVersion maximum_version{TlsVersion::tls_1_3};
};
```

| Membre | Contrat observable |
| --- | --- |
| [`PeerIdentity expected_peer;`](#expected-peer) | Obligatoire ; identité DNS ou IP numérique de référence vérifiée pendant la négociation. |
| [`std::optional<std::string> ca_file;`](#ca-file) | Fichier PEM d’autorité de certification facultatif ; complète les racines par défaut si elles sont activées, ou fournit seul les racines privées. |
| [`bool use_system_trust{true};`](#use-system-trust) | Charge par défaut les chemins de vérification d’OpenSSL ; faux exige `ca_file`. |
| [`std::optional<std::string> server_name;`](#server-name) | SNI DNS facultatif ; prend par défaut l’identité DNS attendue et ne remplace jamais la vérification. |
| [`TlsVersion minimum_version{TlsVersion::tls_1_2};`](#minimum-version) | Version négociée minimale ; TLS 1.2 par défaut. |
| [`TlsVersion maximum_version{TlsVersion::tls_1_3};`](#maximum-version) | Version négociée maximale ; TLS 1.3 par défaut. |

### Pair attendu

```cpp
PeerIdentity expected_peer;
```

Obligatoire ; identité DNS ou IP numérique de référence vérifiée pendant la négociation.

### Fichier CA

```cpp
std::optional<std::string> ca_file;
```

Fichier PEM d’autorité de certification facultatif ; complète les racines par défaut si elles sont activées, ou fournit seul les racines privées.

### Utilisation de la confiance système

```cpp
bool use_system_trust{true};
```

Charge par défaut les chemins de vérification d’OpenSSL ; faux exige `ca_file`.

### Nom du serveur

```cpp
std::optional<std::string> server_name;
```

SNI DNS facultatif ; prend par défaut l’identité DNS attendue et ne remplace jamais la vérification.

### Version minimale

```cpp
TlsVersion minimum_version{TlsVersion::tls_1_2};
```

Version négociée minimale ; TLS 1.2 par défaut.

### Version maximale

```cpp
TlsVersion maximum_version{TlsVersion::tls_1_3};
```

Version négociée maximale ; TLS 1.3 par défaut.

## Contrat

Cette structure possède ses chaînes et peut être copiée ou déplacée. `TlsClientConfig::create()` la reçoit par valeur, valide l’identité attendue et la plage de versions, puis charge les sources de confiance configurées. Une identité attendue vide, une valeur DNS ou IP mal formée, une source de confiance absente, une plage de versions inversée ou un fichier d’autorité inutilisable produit [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). Le fichier d’autorité facultatif est chargé à la création ; il n’est pas rechargé pour les configurations existantes.

L’identité attendue commande la vérification du certificat. `server_name` commande le SNI et doit être un nom DNS valide s’il est fourni. Par défaut, le SNI est l’identité DNS attendue ; une identité IP ne devient pas automatiquement un SNI. Désactiver la confiance système exige un fichier d’autorité explicite. La création de configuration peut échouer avant toute connexion de transport ou négociation.

## Considérations de sécurité

Les valeurs par défaut activent les emplacements de confiance d’OpenSSL, mais laissent `expected_peer.value` vide : une structure d’options par défaut ne forme pas une configuration cliente valide. `use_system_trust = false` exige `ca_file` ; il ne désactive pas la vérification. Un SNI explicite ne remplace pas l’identité attendue. Ne chargez pas un fichier CA reçu du pair non authentifié pour contourner un échec de vérification.

## Propriété et sécurité des threads

Cette structure possède ses chaînes optionnelles et dispose des opérations implicites de copie, déplacement et destruction. `create()` la reçoit par valeur et construit un contexte distinct. Synchronisez toute mutation concurrente du même objet ; des copies indépendantes peuvent être préparées séparément.

## Disponibilité selon la plateforme

Les chemins de vérification par défaut dépendent de la construction OpenSSL liée et de l’empaquetage de l’hôte. Le magasin choisi n’est pas garanti identique sous Linux, macOS et Windows. Un échec de chargement est signalé à la création de la configuration.

## Exemple

Pour faire confiance à un fichier d’autorité précis et vérifier une identité DNS :

```cpp
vix::tls::TlsClientOptions options;
options.expected_peer = {
    vix::tls::PeerIdentityKind::dns_name,
    "peer.example"
};
options.ca_file = "certs/ca.pem";
options.use_system_trust = false;

auto config = vix::tls::TlsClientConfig::create(std::move(options));
```

Vérifiez `config` avant d’accéder à sa valeur. Le chemin de l’autorité doit désigner des éléments fiables présents lors de l’appel à `create()`. Consultez [configuration et confiance](/docs/domains/tls/configuration-and-trust/).

## Code source

- [TlsConfig.hpp, lignes 35–49](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsConfig.hpp#L35-L49) déclare les champs et les valeurs par défaut.
- [TlsConfig.cpp, lignes 117–168](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L117-L168) valide les options et crée le contexte du fournisseur.

## Documentation associée

- [Concepts de TLS](/docs/domains/tls/configuration-and-trust/)
- [Référence API de TLS](/docs/reference/tls/)
- [TlsClientConfig](/docs/reference/tls/types/tlsclientconfig/)
- [PeerIdentity](/docs/reference/tls/types/peeridentity/)
- [TlsVersion](/docs/reference/tls/enums/tlsversion/)
