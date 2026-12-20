# vix::CompletionStatus

**En-tête :** `<vix/Completion.hpp>` · **Espace de noms :** `vix`

## Déclaration

```cpp
enum class CompletionStatus
{
    Success,
    Failure,
    Cancelled,
};
```

Classe l’état terminal d’un [`Completion<T>`](/docs/reference/standard/types/completion/) ou d’un [`Completion<void>`](/docs/reference/standard/types/completion-void/).

L’énumération expose exactement trois énumérateurs : `Success`, `Failure` et `Cancelled`. Elle classe l’issue d’une opération, sans représenter un état en attente.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Valeurs | `Success` indique la présence d’une valeur de réussite ou une réussite sans valeur ; `Failure` indique la présence d’une [`Error`](/docs/reference/standard/types/error/) ; `Cancelled` n’indique ni l’une ni l’autre. |
| Signification | Tous les états sont terminaux. L’énumération ne représente pas un travail en attente. |
| Consultation | Renvoyée par `Completion<T>::status()` et `Completion<void>::status()`. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`success`](#success) | `CompletionStatus::Success` : une valeur de réussite ou une réussite sans valeur est présente. |
| [`failure`](#failure) | `CompletionStatus::Failure` : une `Error` est présente. |
| [`cancelled`](#cancelled) | `CompletionStatus::Cancelled` : aucune valeur ni erreur n’est présente. |

## Contrats des membres

### Success

`CompletionStatus::Success`

Une valeur de réussite ou une réussite sans valeur est présente.

### Failure

`CompletionStatus::Failure`

Une `Error` est présente.

### Cancelled

`CompletionStatus::Cancelled`

Il n’y a ni valeur ni erreur.

## Exemple

Vérifiez l’état avant d’accéder à la valeur ou à l’erreur d’un achèvement :

```cpp
if (completion.status() == vix::CompletionStatus::Success)
{
    // Use completion.value().
}
else if (completion.status() == vix::CompletionStatus::Failure)
{
    // Inspect completion.error().
}
else
{
    // The operation was cancelled; there is no value or error.
}
```

Ici, `completion` est un `vix::Completion<int>`. Le chapitre [Achèvement et annulation](/docs/standard/completion-cancellation/) explique le modèle d’opération.

## Code source

- [Completion.hpp : déclaration publique et implémentation en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp#L39)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence de l’API Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/completion-cancellation/)
