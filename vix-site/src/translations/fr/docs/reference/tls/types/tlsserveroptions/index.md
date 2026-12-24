# vix::tls::TlsServerOptions

**En-tête :** `<vix/tls/TlsConfig.hpp>` · **Espace de noms :** `vix::tls`

Fichiers PEM du certificat et de la clé du serveur, et politique de versions.

## Déclaration et membres publics

```cpp
struct TlsServerOptions
{
    std::string certificate_chain_file;
    std::string private_key_file;
    TlsVersion minimum_version{TlsVersion::tls_1_2};
    TlsVersion maximum_version{TlsVersion::tls_1_3};
};
```

| Membre | Contrat observable |
| --- | --- |
| [`std::string certificate_chain_file;`](#certificate-chain-file) | Chemin obligatoire de la chaîne de certificats PEM ; contenu chargé lors de la création de configuration. |
| [`std::string private_key_file;`](#private-key-file) | Chemin obligatoire de la clé privée PEM ; la clé doit correspondre au certificat final. |
| [`TlsVersion minimum_version{TlsVersion::tls_1_2};`](#minimum-version) | Version négociée minimale ; TLS 1.2 par défaut. |
| [`TlsVersion maximum_version{TlsVersion::tls_1_3};`](#maximum-version) | Version négociée maximale ; TLS 1.3 par défaut. |

### Fichier de chaîne de certificats

```cpp
std::string certificate_chain_file;
```

Chemin obligatoire de la chaîne de certificats PEM ; contenu chargé lors de la création de configuration.

### Fichier de clé privée

```cpp
std::string private_key_file;
```

Chemin obligatoire de la clé privée PEM ; la clé doit correspondre au certificat final.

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

Cette valeur possède ses chaînes de chemins et peut être copiée ou déplacée. `TlsServerConfig::create()` la reçoit par valeur, valide les chemins non vides et la plage de versions, charge la chaîne de certificats PEM et la clé privée, puis vérifie que la clé correspond au certificat. Un échec de chargement ou une discordance retourne [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). Remplacer un fichier après la création de configuration n’actualise pas un contexte existant.

Les options serveur publiques n’exposent ni obligation de certificat client, ni configuration de confiance des clients, ni rappel de mot de passe pour une clé chiffrée. Protégez le fichier de clé séparément ; l’API ne garantit pas l’effacement sécurisé des éléments de clé.

## Considérations de sécurité

Les deux chemins d’identifiants sont vides par défaut et doivent désigner des fichiers utilisables lors de la création. La chaîne de certificats doit convenir à l’identité que les clients vérifieront ; la clé privée PEM doit lui correspondre. Un chargement réussi précède toute acceptation du certificat par un client distant. L’API ne demande pas de certificat client et n’expose pas de callback de mot de passe pour la clé.

## Propriété et sécurité des threads

La structure possède les deux chaînes de chemin et dispose des opérations de valeur implicites. `TlsServerConfig::create()` la reçoit par valeur et charge les fichiers synchroniquement ; une modification ultérieure des fichiers ne met pas à jour la configuration existante. Synchronisez la mutation concurrente d’une même instance.

## Exemple

Le serveur fournit une chaîne de certificats et la clé privée correspondante :

```cpp
vix::tls::TlsServerOptions options;
options.certificate_chain_file = "certs/server-chain.pem";
options.private_key_file = "certs/server-key.pem";

auto config = vix::tls::TlsServerConfig::create(std::move(options));
```

Vérifiez `config` avant usage. Les fichiers sont chargés lors de l’appel à `create()` ; gardez la clé privée hors du contrôle de version. Consultez [configuration et confiance](/docs/domains/tls/configuration-and-trust/).

## Code source

- [TlsConfig.hpp, lignes 51–57](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp#L51-L57) déclare les champs et les valeurs par défaut.
- [TlsConfig.cpp, lignes 171–207](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L171-L207) valide les chemins, charge les éléments d’identification et crée le contexte.

## Documentation associée

- [Concepts de TLS](/docs/domains/tls/configuration-and-trust/)
- [Référence API de TLS](/docs/reference/tls/)
- [TlsServerConfig](/docs/reference/tls/types/tlsserverconfig/)
- [TlsVersion](/docs/reference/tls/enums/tlsversion/)
