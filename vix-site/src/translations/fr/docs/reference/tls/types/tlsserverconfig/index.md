# vix::tls::TlsServerConfig

**En-tête :** `<vix/tls/TlsConfig.hpp>` · **Espace de noms :** `vix::tls`

Configuration TLS serveur validée et copiable. Elle possède un état de contexte partagé du fournisseur, chargé à partir des fichiers de certificat et de clé privée, puis se transmet à `TlsChannel::create_server()` avant la négociation.

## Interface et membres publics

Les déclarations publiques figurent ci-dessous. L’état interne du fournisseur est omis.

```cpp
class TlsServerConfig final
{
public:
    static vix::Result<TlsServerConfig> create(TlsServerOptions);

    TlsServerConfig(const TlsServerConfig &) noexcept = default;
    TlsServerConfig(TlsServerConfig &&) noexcept = default;
    TlsServerConfig &operator=(const TlsServerConfig &) noexcept = default;
    TlsServerConfig &operator=(TlsServerConfig &&) noexcept = default;

private:
    // Provider state is private.
};
```

| Membre | Contrat observable |
| --- | --- |
| [`static vix::Result<TlsServerConfig> create(TlsServerOptions);`](#create) | Reçoit les options serveur par valeur, valide les chemins et limites de version, charge le certificat PEM et la clé, puis vérifie leur correspondance. N’accepte pas de connexion et ne négocie pas de session. |
| [`TlsServerConfig(const TlsServerConfig &) noexcept = default;`](#copy-constructor) | Partage l’état de contexte immuable. |
| [`TlsServerConfig(TlsServerConfig &&) noexcept = default;`](#move-constructor) | Transfère un handle de contexte partagé. |
| [`TlsServerConfig &operator=(const TlsServerConfig &) noexcept = default;`](#copy-assignment) | Remplace ce handle par un autre contexte partagé. |
| [`TlsServerConfig &operator=(TlsServerConfig &&) noexcept = default;`](#move-assignment) | Déplace ici un autre handle de contexte partagé. |

### Création

```cpp
static vix::Result<TlsServerConfig> create(TlsServerOptions);
```

Reçoit les options serveur par valeur, valide les chemins et limites de version, charge le certificat PEM et la clé, puis vérifie leur correspondance. N’accepte pas de connexion et ne négocie pas de session.

### Constructeur de copie

```cpp
TlsServerConfig(const TlsServerConfig &) noexcept = default;
```

Partage l’état de contexte immuable.

### Constructeur de déplacement

```cpp
TlsServerConfig(TlsServerConfig &&) noexcept = default;
```

Transfère un handle de contexte partagé.

### Affectation par copie

```cpp
TlsServerConfig &operator=(const TlsServerConfig &) noexcept = default;
```

Remplace ce handle par un autre contexte partagé.

### Affectation par déplacement

```cpp
TlsServerConfig &operator=(TlsServerConfig &&) noexcept = default;
```

Déplace ici un autre handle de contexte partagé.

## Contrat

`create()` exige des chemins non vides pour la chaîne et la clé privée, des éléments PEM correspondants et une plage de versions valide. Il retourne `invalid_configuration` pour des options ou un chargement d’identifiants refusés, `backend_failure` pour un échec de préparation du fournisseur et `resource_limit` pour un échec d’allocation traité. Une configuration réussie n’authentifie pas un client ; les options serveur publiques n’exigent aucun certificat client.

Les copies partagent le même contexte du fournisseur. L’API publique ne permet pas de le modifier. Un handle déplacé reste affectable et destructible, mais ne peut servir à créer un canal avant de recevoir une configuration valide. Affecter un handle pendant qu’un autre thread accède au même handle exige une synchronisation applicative. Les canaux conservent le contexte du fournisseur nécessaire. Remplacer les fichiers de certificat ou de clé ne renouvelle pas un contexte ou une session existants.

## Considérations de sécurité

La chaîne de certificats et la clé privée correspondante sont chargées à la création. Un chargement réussi ne prouve pas qu’un client approuve la chaîne ou accepte son identité. L’API publique n’expose ni rechargement automatique ni authentification par certificat client. Faites tourner les identifiants en créant une nouvelle configuration pour les nouveaux canaux ; coordonnez séparément le retrait des sessions existantes.

## Propriété et sécurité des threads

Les constructions et affectations par copie et déplacement sont explicitement `noexcept` ; la destruction est implicite. Les copies partagent un état de contexte immuable ; un canal conserve ce dont il a besoin après la destruction du handle. Un handle déplacé peut être détruit ou affecté, mais ne peut créer de canal avant restauration. Les copies indépendantes peuvent être lues simultanément ; l’affectation d’un handle pendant l’utilisation de ce même handle exige une synchronisation.

## Disponibilité selon la plateforme

Le chargement des identifiants et les permissions dépendent de l’hôte et de la construction OpenSSL liée. La fabrique exige un SDK natif disposant de TLS et des fichiers PEM accessibles.

## Exemple

Avec des `TlsServerOptions options` contenant une chaîne PEM et une clé correspondantes :

```cpp
auto created = vix::tls::TlsServerConfig::create(options);

if (created)
{
    vix::tls::TlsServerConfig config = created.take();
    vix::tls::TlsServerConfig shared = config;
}
```

Vérifiez un résultat en échec avant d’accepter des connexions. Les copies partagent l’état de contexte chargé ; consultez [configuration et confiance](/docs/domains/tls/configuration-and-trust/).

## Code source

- [TlsConfig.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp#L75-L89)
- [TlsConfig.cpp : création de la configuration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L171-L207)

## Documentation associée

- [Concepts de TLS](/docs/domains/tls/configuration-and-trust/)
- [Référence API de TLS](/docs/reference/tls/)
- [TlsServerOptions](/docs/reference/tls/types/tlsserveroptions/)
- [TlsChannel](/docs/reference/tls/types/tlschannel/)
- [Identités d’erreur TLS](/docs/reference/tls/errors/)
