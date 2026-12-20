# vix::Error

**En-tête :** `<vix/Error.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
class Error
{
public:
    struct Context
    {
        std::string key;
        std::string value;
    };

    Error() = delete;
    explicit Error(ErrorIdentity identity) noexcept;
    Error(ErrorIdentity identity, std::string message);
    Error(ErrorIdentity identity, Error cause);
    Error(ErrorIdentity identity, std::string message, Error cause);
    Error(const Error& other);
    Error(Error&&) noexcept = default;
    Error& operator=(const Error& other);
    Error& operator=(Error&&) noexcept = default;
    ~Error() = default;

    [[nodiscard]] constexpr const ErrorIdentity& identity() const noexcept;
    [[nodiscard]] std::string_view message() const noexcept;
    [[nodiscard]] bool has_message() const noexcept;
    [[nodiscard]] const Error* cause() const noexcept;
    [[nodiscard]] bool has_cause() const noexcept;
    [[nodiscard]] std::span<const Context> contexts() const noexcept;
    [[nodiscard]] Error with_context(Context context) const&;
    [[nodiscard]] Error with_context(Context context) &&;

private:
    // Representation and inline definitions omitted from this excerpt.
};
```

Valeur de diagnostic possédée pour un échec opérationnel récupérable.

Une erreur possède toujours une identité. Les chaînes du message et du contexte sont possédées ; les vues retournées empruntent l’`Error`. Une cause est possédée au moyen d’un pointeur partagé immuable et peut être absente. Une copie partage la cause et copie le message et le contexte. L’épuisement de mémoire lors d’une allocation de diagnostic contrôlée par Vix termine le processus. Les lectures constantes concurrentes sont sûres ; modifier ou déplacer simultanément le même objet exige une synchronisation.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Construction | Chaque erreur exige une `ErrorIdentity` ; les constructeurs acceptent facultativement un message possédé et une cause imbriquée. |
| Retour et durée de vie | `identity()` emprunte l’identité ; `message()` et `contexts()` empruntent le stockage de cet objet ; `cause()` est un pointeur pouvant être nul et non propriétaire. |
| Propriété | Les messages et les contextes sont possédés ; les copies partagent une cause immuable au moyen d’une propriété partagée. |
| Échecs et exceptions | L’épuisement de mémoire lors d’une allocation de diagnostic contrôlée par Vix termine le processus. La construction des chaînes par l’appelant suit le comportement C++ ordinaire. |
| Sûreté entre threads | Les lectures constantes concurrentes d’une erreur immuable sont sûres ; déplacer ou modifier le même objet exige une synchronisation. |
| Comparaison | Examinez l’identité pour la logique du programme. Le texte du message et du contexte est un détail de diagnostic, pas une identité. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | Construit avec une identité, un message facultatif et une cause imbriquée facultative. |
| [`copy_move`](#copy-move) | Copie ou déplace une erreur et ses données de diagnostic. |
| [`identity`](#identity) | `const ErrorIdentity& identity() const noexcept` : domaine et code stables. |
| [`message`](#message) | `std::string_view message() const noexcept` : emprunte le message de diagnostic, qui peut être vide. |
| [`has_message`](#has-message) | `bool has_message() const noexcept` : indique la présence d’un message non vide. |
| [`cause`](#cause) | `const Error* cause() const noexcept` : pointeur vers une cause immuable, ou nul. |
| [`has_cause`](#has-cause) | `bool has_cause() const noexcept` : indique la présence d’une cause imbriquée. |
| [`contexts`](#contexts) | `std::span<const Context> contexts() const noexcept` : emprunte les enregistrements de contexte ordonnés. |
| [`with_context`](#with-context) | Retourne une erreur enrichie sans changer son identité ; la surcharge pour lvalue copie cette erreur, celle pour rvalue la consomme. |

## Contrats des membres

### Construction

```cpp
explicit Error(ErrorIdentity identity) noexcept;

Error(ErrorIdentity identity, std::string message);

Error(ErrorIdentity identity, Error cause);

Error(ErrorIdentity identity, std::string message, Error cause);
```

Construit avec une identité, un message facultatif et une cause imbriquée facultative.

### Copy Move

```cpp
Error(const Error &other);

Error(Error &&) noexcept = default;

Error &operator=(const Error &other);

Error &operator=(Error &&) noexcept = default;
```

Copie ou déplace une erreur et ses données de diagnostic.

### Identity

`const ErrorIdentity& identity() const noexcept`

Domaine et code stables.

### Message

`std::string_view message() const noexcept`

Emprunte le message de diagnostic, qui peut être vide.

### Has Message

`bool has_message() const noexcept`

Indique la présence d’un message non vide.

### Cause

`const Error* cause() const noexcept`

Pointeur vers une cause immuable, ou nul.

### Has Cause

`bool has_cause() const noexcept`

Indique la présence d’une cause imbriquée.

### Contexts

`std::span<const Context> contexts() const noexcept`

Emprunte les enregistrements de contexte ordonnés.

### With Context

```cpp
[[nodiscard]] Error with_context(Context context) const &;

[[nodiscard]] Error with_context(Context context) &&;
```

Retourne une erreur enrichie sans changer son identité.

## Membres spéciaux

### Destructeur

`~Error() = default;`

Détruit le message et les contextes possédés et libère la part de propriété de la cause partagée.

## Exemple

```cpp
constexpr auto unavailable =
    vix::ErrorIdentity::define<"example.operation">(1);

const vix::Error failure(unavailable, "operation unavailable");
const auto detailed = failure.with_context({"operation", "read"});

if (detailed.identity() == unavailable)
{
    // Handle the stable identity; display message and context as diagnostics.
}
```

Pour un programme complet, voir [résultats et erreurs](/docs/standard/results-errors/).

## Code source

- [Error.hpp : déclaration publique et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Error.hpp#L95)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/results-errors/)
