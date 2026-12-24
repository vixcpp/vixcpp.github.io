# vix::concurrency::WorkHandle<T>

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. Observateur et contrôleur copiable d’un travail accepté.

## Déclaration publique

```cpp
template <typename T>
class WorkHandle
{
public:
    WorkHandle() noexcept = default;
    WorkHandle(const WorkHandle&) noexcept = default;
    WorkHandle(WorkHandle&&) noexcept = default;
    WorkHandle& operator=(const WorkHandle&) noexcept = default;
    WorkHandle& operator=(WorkHandle&&) noexcept = default;
    ~WorkHandle() = default;

    [[nodiscard]] bool valid() const noexcept;
    [[nodiscard]] bool ready() const noexcept;
    [[nodiscard]] bool request_cancel() const noexcept;
    [[nodiscard]] Result<void> wait() const;
    [[nodiscard]] Result<std::optional<Completion<T>>> try_take_completion() const;
    [[nodiscard]] Result<Completion<T>> take_completion() const;

    template <typename F>
    [[nodiscard]] Result<ReadySubscription> on_ready(F&& callback) const;

private:
    // Shared work state and implementation access omitted from this excerpt.
};
```

## Contrat

La construction par défaut produit un handle invalide ; les copies partagent un état et un achèvement uniques. La destruction d’un handle n’annule pas le travail. L’achèvement peut être extrait une seule fois parmi toutes les copies. `T` peut être `void` ou une charge utile prise en charge et déplaçable sans lancer d’exception.

Les copies peuvent simultanément observer la disponibilité, demander l’annulation, attendre et tenter de consommer l’unique achèvement. L’état partagé synchronise la publication terminale. Le déplacement, l’affectation ou la destruction du même objet handle C++ ne doivent pas entrer en concurrence avec un appel de membre sur cet objet. `ready()` ou un `wait()` réussi établit la publication terminale, pas la réussite du travail.

## Interface publique

| Membre | Déclaration |
| --- | --- |
| [`construction`](#construction) | État vide par défaut ; handle d’observation partagé et copiable. |
| [`valid`](#valid) | `bool valid() const noexcept;` |
| [`ready`](#ready) | `bool ready() const noexcept;` |
| [`request_cancel`](#request-cancel) | `bool request_cancel() const noexcept;` |
| [`wait`](#wait) | `Result<void> wait() const;` |
| [`try_take_completion`](#try-take-completion) | `Result<std::optional<Completion<T>>> try_take_completion() const;` |
| [`take_completion`](#take-completion) | `Result<Completion<T>> take_completion() const;` |
| [`on_ready`](#on-ready) | `template <typename F> Result<ReadySubscription> on_ready(F&& callback) const;` |
| [`destruction`](#destruction) | `~WorkHandle() = default;` |

## Contrats des membres

### Construction

La déclaration publique ci-dessus présente séparément chaque fonction membre spéciale.

La construction par défaut produit un handle invalide. Les copies partagent l’état, les déplacements transfèrent un handle et la destruction ne libère que ce handle d’observation.

### Validité

`bool valid() const noexcept;`

Vrai si le handle désigne un travail accepté.

### Disponibilité

`bool ready() const noexcept;`

Vérifie sans blocage la publication terminale ; faux pour un handle invalide ou un travail inachevé. Ne consomme pas l’achèvement.

### Demande d’annulation

`bool request_cancel() const noexcept;`

Vrai uniquement si cet appel vient d’enregistrer l’annulation. Un travail en attente peut être annulé sans être appelé. Un travail en cours doit coopérer. Les rappels d’annulation synchrones de Standard peuvent bloquer cet appel.

### Attente

`Result<void> wait() const;`

Bloque jusqu’à la publication terminale sans consommer le résultat. Un handle invalide retourne [`invalid_work_handle`](/docs/reference/concurrency/errors/invalid_work_handle/) ; une attente dangereuse depuis un travailleur de la même ressource ou un rappel d’annulation retourne [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) si le travail est inachevé. Une attente réussie n’implique pas la réussite du travail.

### Tentative d’extraction de l’achèvement

`Result<std::optional<Completion<T>>> try_take_completion() const;`

Non bloquant. Retourne un optional vide si le travail est inachevé, l’achèvement terminal s’il est disponible ou une erreur [`invalid_work_handle`](/docs/reference/concurrency/errors/invalid_work_handle/) / [`completion_already_taken`](/docs/reference/concurrency/errors/completion_already_taken/). Consommable une seule fois parmi les copies.

### Extraction de l’achèvement

`Result<Completion<T>> take_completion() const;`

Attend la publication terminale et extrait l’achèvement une seule fois. Le `Result` retourné signale les erreurs de handle ; le `Completion<T>` contenu indique l’issue du travail.

### À la disponibilité

`template <typename F> Result<ReadySubscription> on_ready(F&& callback) const;`

Observe atomiquement la disponibilité ou réserve l’unique emplacement de rappel. Un travail déjà prêt n’appelle pas le rappel. Sinon, le rappel sans argument qui retourne `void` ou `Result<void>` s’exécute une fois sur un travailleur de la ressource après publication. L’échec du rappel est distinct de l’achèvement du travail ; les échecs de capacité et d’enregistrement retournent des erreurs.

### Destruction

`~WorkHandle() = default;`

Libère cette copie du handle sans annuler le travail accepté.

## Exemple

Un travail accepté possède un seul achèvement même si son handle est copié :

```cpp
auto other = handle;
auto observed = handle.wait();

if (observed)
{
    auto taken = other.take_completion();

    if (taken && taken.value().status() == vix::CompletionStatus::Success)
    {
        const auto value = taken.value().value();
        // Only one handle copy can take this completion.
    }
}
```

`wait()` n’affirme rien sur la réussite de la fonction. Consultez [résultats et notifications](/docs/domains/concurrency/results-and-notifications/) pour les résultats et les rappels.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
