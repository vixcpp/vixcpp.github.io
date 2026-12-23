# vix::process::WaitOptions

**En-tête :** `<vix/process/Process.hpp>` · **Espace de noms :** `vix::process`

Valeur contenant un jeton d’annulation et une échéance facultative pour `Process::wait`. Leurs valeurs par défaut correspondent à une attente sans restriction.

## Déclaration

Extrait de l’interface publique ; les deux valeurs d’option conservées sont privées.

```cpp
class WaitOptions
{
public:
    WaitOptions(
        vix::CancellationToken cancellation = {},
        std::optional<vix::Deadline> deadline = std::nullopt) noexcept;
};
```

## Opérations publiques

| Déclaration | Contrat |
| --- | --- |
| [`WaitOptions(vix::CancellationToken cancellation = {}, std::optional<vix::Deadline> deadline = std::nullopt) noexcept`](#waitoptions-vix-cancellationtoken-cancellation-std-optional-vix-deadline-deadline-std-nullopt-noexcept) | Contrôle une attente. L’annulation et l’expiration interrompent seulement l’observation ; elles ne terminent pas l’enfant. |


### `WaitOptions(vix::CancellationToken cancellation = {}, std::optional<vix::Deadline> deadline = std::nullopt) noexcept`

Contrôle une attente. L’annulation et l’expiration interrompent seulement l’observation ; elles ne terminent pas l’enfant.

## Propriété, échec et concurrence

`WaitOptions` est une valeur copiable contenant un jeton d’annulation et une échéance facultative. Sa copie conserve le lien du jeton avec son état d’annulation et copie l’échéance. Une attente annulée ou expirée ne termine pas l’enfant et ne libère pas un tube transféré. Observez ou terminez l’enfant séparément. La valeur des options doit rester valide uniquement pendant que l’appel synchrone `wait(options)` la copie ; modifier simultanément le même objet C++ exige une coordination.

## Portée de la restriction

Une valeur `WaitOptions` contient un jeton d’annulation et une [`vix::Deadline`](/docs/reference/standard/types/deadline/) facultative. `Process::wait(options)` les utilise seulement pour interrompre l’attente de l’appelant. Aucune de ces options n’envoie de signal, ne ferme de flux ou ne modifie l’exécution de l’enfant. L’annulation produit `CompletionStatus::Cancelled` ; l’expiration produit un achèvement en échec portant [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/). Dans les deux cas, le `Process` reste utilisable pour une autre attente ou une demande explicite de terminaison. L’appelant doit conserver le handle et choisir sa politique de nettoyage. La précision de l’échéance dépend des vérifications périodiques du fournisseur et de l’ordonnancement du système d’exploitation ; aucune heure de réveil exacte n’est garantie.

## Exemple

```cpp
vix::process::WaitOptions options{
    {},
    vix::Deadline::after(vix::Duration::milliseconds(1000))
};
```

Passez `options` à `Process::wait()` pour borner cette attente. Si l’échéance expire, l’enfant peut encore s’exécuter ; voir [annulation et échéances](/docs/domains/process/cancellation-and-deadlines/).

## Code source

- [Process.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp#L96)
- [Fournisseur POSIX: Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows: handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Contrat conceptuel](/docs/domains/process/cancellation-and-deadlines/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
