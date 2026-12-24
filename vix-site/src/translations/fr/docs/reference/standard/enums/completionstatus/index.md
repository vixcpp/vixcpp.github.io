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

L’énumération expose exactement trois énumérateurs : `Success`, `Failure` et `Cancelled`. Cette classification fortement typée n'est ni un état en attente, ni un code de sortie de processus, ni un format de sérialisation numérique stable. Comparer les valeurs nommées ou traiter explicitement les trois dans un `switch` sans branche générale.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Valeurs | `Success` indique une réussite, avec valeur pour `Completion<T>` avant consommation ou sans valeur pour `Completion<void>` ; `Failure` contient une [`Error`](/fr/docs/reference/standard/types/error/) ; `Cancelled` ne contient ni l'une ni l'autre. |
| Signification | Tous les états sont terminaux. L’énumération ne représente pas un travail en attente. |
| Consultation | Renvoyée par `Completion<T>::status()` et `Completion<void>::status()`. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`success`](#success) | `CompletionStatus::Success` : l'opération a réussi ; la valeur d'un `Completion<T>` peut déjà avoir été consommée. |
| [`failure`](#failure) | `CompletionStatus::Failure` : une `Error` est présente. |
| [`cancelled`](#cancelled) | `CompletionStatus::Cancelled` : aucune valeur ni erreur n’est présente. |

## Contrats des membres

### Success

`CompletionStatus::Success`

L'opération a atteint son objectif. `Completion<T>` possède une valeur sauf si elle a ensuite été consommée ; `Completion<void>` n'en possède aucune. Le statut reste `Success` après `take()`.

### Failure

`CompletionStatus::Failure`

Une [`Error`](/fr/docs/reference/standard/types/error/) opérationnelle est présente et accessible par `error()`. Ce statut ne décrit ni une exception C++ ni une violation de contrat.

### Cancelled

`CompletionStatus::Cancelled`

Il n'y a ni valeur ni Error. La politique d'annulation de l'opération détermine les éventuels effets de bord conservés. Cet énumérateur ne demande pas l'annulation d'un travail en cours.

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

Ici, `completion` est un `vix::Completion<int>`. Le chapitre [Achèvement et annulation](/docs/standard/completion/) explique le modèle d’opération.

## Code source

- [Completion.hpp : déclaration publique et implémentation en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Completion.hpp#L39)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence de l’API Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/completion/)
