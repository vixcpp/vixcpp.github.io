# vix::tls::TlsClientConfig

**En-tête :** `<vix/tls/TlsConfig.hpp>` · **Espace de noms :** `vix::tls`

Configuration TLS client validée et copiable. Elle possède un état de contexte partagé du fournisseur et se transmet à `TlsChannel::create_client()` avant la négociation. La configuration n’est ni une connexion ni une session authentifiée.

## Interface et membres publics

Les déclarations publiques figurent ci-dessous. L’état interne du fournisseur est omis.

```cpp
class TlsClientConfig final
{
public:
    static vix::Result<TlsClientConfig> create(TlsClientOptions);

    TlsClientConfig(const TlsClientConfig &) noexcept = default;
    TlsClientConfig(TlsClientConfig &&) noexcept = default;
    TlsClientConfig &operator=(const TlsClientConfig &) noexcept = default;
    TlsClientConfig &operator=(TlsClientConfig &&) noexcept = default;

private:
    // Provider state is private.
};
```

| Membre | Contrat observable |
| --- | --- |
| [`static vix::Result<TlsClientConfig> create(TlsClientOptions);`](#create) | Consomme ou copie les options passées par valeur, valide l’identité, les sources de confiance et les limites de version, puis crée un contexte du fournisseur. Ne se connecte pas au pair et ne vérifie pas de certificat. |
| [`TlsClientConfig(const TlsClientConfig &) noexcept = default;`](#copy-constructor) | Partage l’état de contexte immuable. |
| [`TlsClientConfig(TlsClientConfig &&) noexcept = default;`](#move-constructor) | Transfère un handle de contexte partagé. |
| [`TlsClientConfig &operator=(const TlsClientConfig &) noexcept = default;`](#copy-assignment) | Remplace ce handle par un autre contexte partagé. |
| [`TlsClientConfig &operator=(TlsClientConfig &&) noexcept = default;`](#move-assignment) | Déplace ici un autre handle de contexte partagé. |

### Création

```cpp
static vix::Result<TlsClientConfig> create(TlsClientOptions);
```

Consomme ou copie les options passées par valeur, valide l’identité, les sources de confiance et les limites de version, puis crée un contexte du fournisseur. Ne se connecte pas au pair et ne vérifie pas de certificat.

### Constructeur de copie

```cpp
TlsClientConfig(const TlsClientConfig &) noexcept = default;
```

Partage l’état de contexte immuable.

### Constructeur de déplacement

```cpp
TlsClientConfig(TlsClientConfig &&) noexcept = default;
```

Transfère un handle de contexte partagé.

### Affectation par copie

```cpp
TlsClientConfig &operator=(const TlsClientConfig &) noexcept = default;
```

Remplace ce handle par un autre contexte partagé.

### Affectation par déplacement

```cpp
TlsClientConfig &operator=(TlsClientConfig &&) noexcept = default;
```

Déplace ici un autre handle de contexte partagé.

## Contrat

`create()` exige une identité DNS ou IP numérique attendue valide et une source de confiance utilisable. Il retourne `invalid_configuration` pour des options ou un chargement de confiance refusés, `backend_failure` pour un échec de préparation du fournisseur et `resource_limit` pour un échec d’allocation traité. Un résultat réussi possède un contexte du fournisseur initialisé ; il n’établit pas l’authentification du pair.

Les copies partagent le même état de contexte. L’API publique ne permet pas de le modifier. Un handle déplacé reste affectable et destructible, mais ne peut servir à créer un canal avant de recevoir une configuration valide. Affecter un handle pendant qu’un autre thread accède à ce même handle exige une synchronisation applicative. Un canal créé depuis une configuration conserve le contexte du fournisseur nécessaire ; libérer le handle de configuration ne termine pas ce canal. Remplacer les fichiers de confiance n’actualise pas les contextes existants.

## Exemple

Avec des `TlsClientOptions options` configurées, créez un contexte et copiez son handle pour une autre connexion :

```cpp
auto created = vix::tls::TlsClientConfig::create(options);

if (created)
{
    vix::tls::TlsClientConfig config = created.take();
    vix::tls::TlsClientConfig shared = config;
}
```

Les deux handles désignent le même état de contexte immuable. La création du handle ne négocie pas la session ; consultez [configuration et confiance](/docs/domains/tls/configuration-and-trust/).

## Code source

- [TlsConfig.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp#L59-L73)
- [TlsConfig.cpp : création de la configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp#L117-L168)

## Documentation associée

- [Concepts de TLS](/docs/domains/tls/configuration-and-trust/)
- [Référence API de TLS](/docs/reference/tls/)
- [TlsClientOptions](/docs/reference/tls/types/tlsclientoptions/)
- [TlsChannel](/docs/reference/tls/types/tlschannel/)
- [Identités d’erreur TLS](/docs/reference/tls/errors/)
