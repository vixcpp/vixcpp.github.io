# vix::Completion<void>

**En-tête :** `<vix/Completion.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
template <>
class Completion<void>
{
public:
    Completion() = delete;

    [[nodiscard]] static Completion success() noexcept;
    [[nodiscard]] static Completion cancelled() noexcept;

    Completion(const Error &error);
    Completion(Error &&error);
    Completion(const Result<void> &result);
    Completion(Result<void> &&result);

    Completion(const Completion &) = default;
    Completion(Completion &&) noexcept(
        std::is_nothrow_move_constructible_v<
            std::variant<success_tag, Error, detail::cancelled_completion_tag>>) = default;

    Completion &operator=(const Completion &) = delete;
    Completion &operator=(Completion &&) = delete;
    ~Completion() = default;

    [[nodiscard]] CompletionStatus status() const noexcept;

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

Issue finale sans valeur de réussite.

Une réussite ne comporte aucune valeur à consulter. Un échec possède une `Error` ; une annulation ne possède ni valeur ni erreur. Il n’existe ni constructeur par défaut ni affectation. `success_tag` et `detail::cancelled_completion_tag` figurent dans la spécification d’exception du constructeur de déplacement public, mais ce sont des types d’implémentation, pas des points d’extension.

## Contrat

| Aspect | Comportement |
| --- | --- |
| État | `success()`, une `Error` ou `cancelled()` établissent une issue finale. |
| Valeur de retour | `status()` classe l’issue. `error()` est disponible seulement dans l’état `Failure`. |
| Échec | Accéder à l’erreur dans le mauvais état termine le processus. Il n’existe aucune valeur de réussite. |
| Propriété | En cas d’échec, l’objet possède son erreur ; l’affectation est supprimée. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`success`](#success) | `static Completion<void> success() noexcept` : construit un état de réussite. |
| [`cancelled`](#cancelled) | `static Completion<void> cancelled() noexcept` : construit un état d’annulation. |
| [`construction`](#construction) | Construit un échec à partir d’une `Error`, ou une réussite ou un échec à partir d’un `Result<void>` ; aucune conversion n’introduit une annulation. |
| [`copy_move`](#copy-move) | Copie ou déplace l’issue finale ; l’affectation est supprimée. |
| [`status`](#status) | `CompletionStatus status() const noexcept` : examine l’état final. |
| [`error`](#error) | Les trois surcharges qualifiées par référence accèdent uniquement à l’erreur d’échec ; sinon elles terminent le processus. |

## Contrats des membres

### Success

`static Completion<void> success() noexcept`

Construit un état de réussite.

### Cancelled

`static Completion<void> cancelled() noexcept`

Construit un état d’annulation.

### Construction

```cpp
Completion(const Error &error);
Completion(Error &&error);
Completion(const Result<void> &result);
Completion(Result<void> &&result);
```

Construit un échec ou convertit un résultat.

### Copy Move

```cpp
Completion(const Completion &) = default;

Completion(Completion &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<success_tag, Error, detail::cancelled_completion_tag>>) = default;
```

La copie duplique l’état actif et son erreur éventuelle. Le déplacement suit le comportement de déplacement de l’alternative active.

### Status

`CompletionStatus status() const noexcept`

Examine l’état final.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

Accède à l’erreur uniquement dans l’état d’échec ; sinon termine le processus.

## Membres spéciaux

### Affectation

```cpp
Completion &operator=(const Completion &) = delete;

Completion &operator=(Completion &&) = delete;
```

L’affectation par copie et par déplacement est supprimée.

### Destructeur

`~Completion() = default;`

Détruit l’état final.

## Objets après déplacement

Un déplacement transfère l’issue finale stockée selon l’alternative active. Ne dépendez pas du contenu de l’erreur d’un achèvement après déplacement ; détruisez cet objet lorsque vous n’en avez plus besoin. L’affectation n’est pas disponible.

## Propriété et concurrence

L’achèvement possède une erreur en cas d’échec. Une référence obtenue par `error()` reste valide seulement tant que l’objet et son état d’échec restent en vie. Les lectures constantes concurrentes d’un objet stable ne le modifient pas ; déplacer ou détruire ce même objet pendant un autre accès exige une synchronisation externe. Ce type ne représente pas un travail en attente.

## Exemple

```cpp
auto completion = vix::Completion<void>::cancelled();
if (completion.status() == vix::CompletionStatus::Cancelled)
{
    // There is no success payload or Error to access.
}
```

Ce fragment construit une valeur finale ; il ne demande pas l’annulation d’une opération.

## Code source

- [Completion.hpp : spécialisation publique pour void et implémentation dans l’en-tête](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp#L544)

## Documentation associée

- [Présentation de Standard](/docs/standard/)
- [Référence API de Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/completion-cancellation/)
