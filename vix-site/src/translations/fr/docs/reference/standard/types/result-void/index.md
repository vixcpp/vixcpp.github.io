# vix::Result<void>

**En-tête :** `<vix/Result.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
template <>
class Result<void>
{
public:
    Result() = delete;

    [[nodiscard]] static Result success() noexcept;

    Result(const Error &error);
    Result(Error &&error);

    Result(const Result &) = default;
    Result(Result &&) noexcept(
        std::is_nothrow_move_constructible_v<
            std::variant<std::monostate, Error>>) = default;

    Result &operator=(const Result &) = delete;
    Result &operator=(Result &&) = delete;
    ~Result() = default;

    [[nodiscard]] explicit operator bool() const noexcept;

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

Réussite sans valeur, ou `Error` opérationnelle.

Il n’existe ni `value()` ni `take()`, ni constructeur par défaut ni affectation. L’erreur ne doit être consultée qu’après une conversion booléenne donnant `false`.

## Contrat

| Aspect | Comportement |
| --- | --- |
| État | `success()` construit une réussite ; une `Error` construit un échec. |
| Valeur de retour | La conversion booléenne vaut `true` pour une réussite. `error()` emprunte ou déplace l’objet d’échec. |
| Préconditions | N’appelez `error()` que si le résultat vaut `false`. |
| Échec | Accéder dans le mauvais état termine le processus ; aucune valeur de réussite ne peut être extraite. |
| Propriété | Un résultat échoué possède son `Error` ; aucune affectation n’est disponible. |
| Sûreté entre threads | Les lectures constantes concurrentes d’un résultat stable peuvent observer son issue ; déplacer ou détruire le même objet pendant un autre accès exige une synchronisation. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`success`](#success) | `static Result<void> success() noexcept` : construit une réussite sans valeur. |
| [`construction`](#construction) | Construit un échec à partir d’une erreur ; la construction par copie et par déplacement est prise en charge. |
| [`copy_move`](#copy-move) | Copie ou déplace l’issue stockée ; l’affectation est supprimée. |
| [`operator_bool`](#operator-bool) | `explicit operator bool() const noexcept` : vaut `true` pour une réussite. |
| [`error`](#error) | Les trois surcharges qualifiées par référence accèdent à l’échec ; un accès en état de réussite termine le processus. |

## Contrats des membres

### Success

`static Result<void> success() noexcept`

Construit une réussite sans valeur.

### Construction

```cpp
Result(const Error &error);

Result(Error &&error);
```

Construit un échec à partir d’une erreur ; la construction par copie et par déplacement est prise en charge.

### Copy Move

```cpp
Result(const Result &) = default;

Result(Result &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<std::monostate, Error>>) = default;
```

La copie duplique l’état actif et son erreur éventuelle. Le déplacement suit le comportement de déplacement de l’alternative stockée.

### Operator Bool

`explicit operator bool() const noexcept`

Vaut `true` pour une réussite.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

Accède à l’échec ; un accès en état de réussite termine le processus.

## Membres spéciaux

### Affectation

```cpp
Result &operator=(const Result &) = delete;

Result &operator=(Result &&) = delete;
```

L’affectation par copie et par déplacement est supprimée.

### Destructeur

`~Result() = default;`

Détruit l’état actif.

## Objets après déplacement

Un déplacement transfère l’état actif ou l’erreur dans l’objet de destination. Ne dépendez pas du contenu de l’erreur dans le résultat après déplacement ; détruisez cet objet lorsque vous n’en avez plus besoin. L’affectation n’est pas disponible.

## Exemple

```cpp
auto result = vix::Result<void>::success();
if (result)
{
    // The operation succeeded without returning a value.
}
```

Ce fragment construit une valeur résultat. Il n’exécute pas d’opération ; voir [résultats et erreurs](/docs/standard/results-errors/) pour les formes de propagation.

## Code source

- [Result.hpp : spécialisation publique pour void et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp#L442)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/results-errors/)
