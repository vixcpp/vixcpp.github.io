# vix::Completion<T>

**En-tête :** `<vix/Completion.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
template <typename T>
class Completion
{
public:
    Completion() = delete;

    Completion(const T &value);
    Completion(T &&value);
    Completion(const Error &error);
    Completion(Error &&error);
    Completion(const Result<T> &result);
    Completion(Result<T> &&result);

    [[nodiscard]] static Completion cancelled() noexcept;

    Completion(const Completion &) = default;
    Completion(Completion &&) noexcept(
        std::is_nothrow_move_constructible_v<
            std::variant<T, Error, detail::cancelled_completion_tag>>) = default;

    Completion &operator=(const Completion &) = delete;
    Completion &operator=(Completion &&) = delete;
    ~Completion() = default;

    [[nodiscard]] CompletionStatus status() const noexcept;

    [[nodiscard]] T &value() &;
    [[nodiscard]] const T &value() const &;
    [[nodiscard]] T &&value() &&;
    [[nodiscard]] T take() noexcept(std::is_nothrow_move_constructible_v<T>);

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

Issue finale de réussite, d’échec ou d’annulation.

`T` suit les mêmes restrictions de valeur que `Result<T>`. La déclaration publique rejette les types `void`, références, qualifiés `cv`, tableaux et `Error`. `detail::cancelled_completion_tag` apparaît dans la spécification d’exception du constructeur de déplacement, mais ne constitue pas un point d’extension public. `Completion` n’est pas un futur. Accéder à l’état incorrect ou appeler `take()` plusieurs fois termine le processus. Après `take()`, l’état reste `Success`, mais la valeur est consommée. L’affectation est supprimée.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Paramètre de modèle | `T` n’est ni `void`, ni une référence, ni qualifié `cv`, ni un tableau, ni `Error` ; `Completion<void>` est une spécialisation distincte. |
| État | Exactement une valeur de réussite, une `Error` d’échec ou un marqueur d’annulation. Un `Result<T>` se convertit seulement en réussite ou en échec. |
| Retour et durée de vie | `value()` et `error()` empruntent le stockage actif lorsqu’elles sont appelées sur une lvalue ; `take()` déplace une fois la valeur de réussite. |
| Préconditions | Examinez `status()` avant un accès propre à un état. Accéder au mauvais état ou à une valeur consommée termine le processus. |
| Exceptions | Construire ou déplacer `T` suit le comportement de `T` ; `take()` consomme la valeur avant de tenter son déplacement. |
| Sûreté entre threads | L’observation concurrente dépend du type contenu ; déplacer ou détruire le même achèvement exige une synchronisation. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`construction`](#construction) | Construit une réussite à partir de `T`, un échec à partir d’`Error`, ou l’un ou l’autre à partir de `Result<T>` ; la conversion ne produit pas d’annulation. |
| [`cancelled`](#cancelled) | `static Completion<T> cancelled() noexcept` : construit l’état annulé sans valeur ni erreur. |
| [`copy_move`](#copy-move) | Copie si le type de valeur le permet, ou déplace ; l’affectation est supprimée. |
| [`status`](#status) | `CompletionStatus status() const noexcept` : examine l’état final. |
| [`value`](#value) | Les trois surcharges qualifiées par référence accèdent seulement à la valeur de réussite ; l’accès sur une rvalue la consomme. |
| [`take`](#take) | `T take()` : déplace une fois la valeur de réussite. |
| [`error`](#error) | Les trois surcharges qualifiées par référence accèdent seulement à l’erreur d’échec. |

## Contrats des membres

### Construction

```cpp
Completion(const T &value);
Completion(T &&value);
Completion(const Error &error);
Completion(Error &&error);
Completion(const Result<T> &result);
Completion(Result<T> &&result);
```

Construit une réussite ou un échec ; la conversion depuis `Result<T>` ne produit pas d’annulation.

### Cancelled

`static Completion<T> cancelled() noexcept`

Construit l’état annulé sans valeur ni erreur.

### Copy Move

```cpp
Completion(const Completion &) = default;

Completion(Completion &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<T, Error, detail::cancelled_completion_tag>>) = default;
```

Copie si le type de valeur le permet, ou déplace ; l’affectation est supprimée.

### Status

`CompletionStatus status() const noexcept`

Examine l’état final.

### Value

```cpp
[[nodiscard]] T &value() &;
[[nodiscard]] const T &value() const &;
[[nodiscard]] T &&value() &&;
```

Accède seulement à la valeur de réussite.

### Take

`T take() noexcept(std::is_nothrow_move_constructible_v<T>)`

Déplace une fois la valeur de réussite.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

Accède seulement à l’erreur d’échec.

## Membres spéciaux

### Affectation

```cpp
Completion &operator=(const Completion &) = delete;

Completion &operator=(Completion &&) = delete;
```

L’affectation par copie et par déplacement est supprimée.

### Destructeur

`~Completion() = default;`

Détruit l’état final actif.

## Objets après déplacement

Un déplacement transfère la valeur ou l’erreur active stockée dans l’objet de destination. Ne dépendez pas de la valeur de l’achèvement déplacé ; détruisez cet objet lorsque vous n’en avez plus besoin. L’affectation n’est pas disponible.

## Exemple

```cpp
vix::Completion<int> completion = 42;
if (completion.status() == vix::CompletionStatus::Success)
{
    int value = completion.take();
    // completion still reports Success, but its payload is consumed.
}
```

Ce fragment ne lance aucune exécution asynchrone. Le fournisseur de l’opération décide quelle issue finale construire si l’achèvement et l’annulation entrent en concurrence.

## Code source

- [Completion.hpp : modèle public et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp#L147)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/completion-cancellation/)
