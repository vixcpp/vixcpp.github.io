# vix::concurrency::ReadySubscription

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. Résultat d’une vérification atomique de disponibilité ou d’une tentative d’enregistrement.

## Déclaration publique

```cpp
class ReadySubscription
{
public:
    ReadySubscription() noexcept = default;
    ReadySubscription(const ReadySubscription&) = delete;
    ReadySubscription& operator=(const ReadySubscription&) = delete;
    ReadySubscription(ReadySubscription&&) noexcept = default;
    ReadySubscription& operator=(ReadySubscription&&) noexcept = default;

    [[nodiscard]] bool already_ready() const noexcept;
    [[nodiscard]] Result<NotificationRegistration> take_registration();

private:
    // Readiness flag and optional registration omitted from this excerpt.
};
```

## Contrat

Déplaçable seulement. Si le travail est déjà prêt, le rappel est ignoré. Un enregistrement accepté doit être extrait avant la destruction de cet objet, faute de quoi RAII le désactive. Le rappel peut déjà s’être exécuté lorsque l’appelant examine cet objet. Le destructeur généré implicitement désactive un enregistrement non extrait par l’objet d’enregistrement possédé.

Aucune synchronisation publique ne protège les déplacements, la destruction et `take_registration()` concurrents sur la même instance ; l’appelant doit sérialiser ces accès. `already_ready()` décrit l’observation faite lors de l’enregistrement, pas l’état actuel du travail.

## Interface publique

| Membre | Déclaration |
| --- | --- |
| [`construction`](#construction) | Construction par défaut et par déplacement ; copie supprimée. |
| [`already_ready`](#already-ready) | `bool already_ready() const noexcept;` |
| [`take_registration`](#take-registration) | `Result<NotificationRegistration> take_registration();` |

## Contrats des membres

### Construction

La déclaration publique ci-dessus présente séparément chaque fonction membre spéciale.

La construction par défaut ne crée aucun enregistrement. Le déplacement transfère la propriété ; la copie est désactivée.

### Déjà prêt

`bool already_ready() const noexcept;`

Vrai si le travail était terminal au moment de l’enregistrement. Faux signifie que l’enregistrement a été accepté, pas que le travail est encore inachevé.

### Extraction de l’enregistrement

`Result<NotificationRegistration> take_registration();`

Transfère l’enregistrement une fois. Retourne [`invalid_notification_registration`](/docs/reference/concurrency/errors/invalid_notification_registration/) si le travail était déjà prêt ou si l’enregistrement a déjà été consommé.

## Exemple

Avec un résultat `on_ready()` réussi, conservez l’enregistrement uniquement si le travail n’était pas encore terminal :

```cpp
if (!subscription.already_ready())
{
    auto taken = subscription.take_registration();

    if (taken)
    {
        auto registration = taken.take();
        auto observed = registration.wait();
        // Inspect observed before discarding callback failure information.
    }
}
```

Le rappel peut se terminer avant le retour de `take_registration()`. Consultez [résultats et notifications](/docs/domains/concurrency/results-and-notifications/) pour l’ordre de propriété.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
