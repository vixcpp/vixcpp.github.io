# vix::concurrency::NotificationRegistration

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. Propriétaire unique d’un rappel d’achèvement à usage unique.

## Déclaration publique

```cpp
class NotificationRegistration
{
public:
    NotificationRegistration() noexcept = default;
    NotificationRegistration(const NotificationRegistration&) = delete;
    NotificationRegistration& operator=(const NotificationRegistration&) = delete;
    NotificationRegistration(NotificationRegistration&&) noexcept;
    NotificationRegistration& operator=(NotificationRegistration&&) noexcept;
    ~NotificationRegistration();

    [[nodiscard]] bool valid() const noexcept;
    void deactivate() noexcept;
    [[nodiscard]] Result<void> reset();
    [[nodiscard]] Result<void> wait() const;

private:
    // Owning notification state and implementation access omitted here.
};
```

## Contrat

Déplaçable seulement. Le rappel peut s’exécuter sur un travailleur de la ressource après la publication terminale du travail. Son résultat est distinct de l’achèvement du travail. Les objets référencés par les captures doivent survivre jusqu’à la fin du rappel. Les méthodes d’état peuvent se chevaucher sur un objet vivant ; le déplacement ou la destruction du même objet C++ ne doivent pas entrer en concurrence avec elles.

## Interface publique

| Membre | Déclaration |
| --- | --- |
| [`construction`](#construction) | État vide par défaut ; propriété unique transférable ; copie supprimée. |
| [`valid`](#valid) | `bool valid() const noexcept;` |
| [`deactivate`](#deactivate) | `void deactivate() noexcept;` |
| [`reset`](#reset) | `Result<void> reset();` |
| [`wait`](#wait) | `Result<void> wait() const;` |
| [`destruction`](#destruction) | `~NotificationRegistration();` |

## Contrats des membres

### Construction

La déclaration publique ci-dessus présente séparément chaque fonction membre spéciale.

La construction par défaut est invalide. Le déplacement transfère la propriété. L’affectation par déplacement retire d’abord l’enregistrement précédent et peut terminer le processus si cela exige une attente dangereuse sur soi-même.

### Validité

`bool valid() const noexcept;`

Vrai tant que l’objet conserve un état d’enregistrement ; il peut rester valide après la fin du rappel.

### Désactivation

`void deactivate() noexcept;`

Demande une désactivation non bloquante. Empêche si possible le démarrage d’un rappel encore inactif ; un rappel déjà en cours peut se terminer. Cette méthode ne permet pas de détruire sans risque les captures empruntées.

### Réinitialisation

`Result<void> reset();`

Désactive l’enregistrement, attend la fin du rappel et de la destruction des captures, puis invalide l’objet. Signale l’erreur du rappel ou [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) si elle est appelée depuis son propre rappel ; dans ce dernier cas, l’enregistrement reste détenu.

### Attente

`Result<void> wait() const;`

Attend la fin de l’exécution ou de la désactivation sans désactiver elle-même. Signale l’échec du rappel ou [`invalid_notification_registration`](/docs/reference/concurrency/errors/invalid_notification_registration/) / [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) selon le cas.

### Destruction

`~NotificationRegistration();`

Désactive et attend de l’extérieur la fin de toute activité ; le destructeur ne peut pas signaler l’échec du rappel. L’autodestruction depuis son propre rappel ne bloque pas. La destruction sur un travailleur de la ressource pendant l’exécution d’un autre rappel peut terminer le processus.

## Exemple

Un propriétaire peut désactiver une notification en attente, puis attendre la fin du rappel et du nettoyage des captures :

```cpp
if (registration.valid())
{
    auto quiesced = registration.reset();

    if (!quiesced)
    {
        // Inspect a callback failure or an unsafe-wait error.
    }
}
```

`reset()` peut bloquer. Consultez [résultats et notifications](/docs/domains/concurrency/results-and-notifications/) pour l’ordre des rappels et la durée de vie.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
