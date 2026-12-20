# vix::network::OperationOptions

**En-tête :** `<vix/network/Operation.hpp>` · **Espace de noms :** `vix::network`

Options agrégées appliquées à une opération asynchrone au démarrage.

## Déclaration publique et membres

```cpp
struct OperationOptions
{
    vix::CancellationToken cancellation{};
    std::optional<vix::Deadline> deadline{};
};
```

| Membre | Contrat observable |
| --- | --- |
| [`vix::CancellationToken cancellation{}`](#cancellation) | Le jeton par défaut ne porte aucune demande d’annulation. Une demande peut produire un achèvement `Cancelled` après progression du fournisseur. |
| [`std::optional<vix::Deadline> deadline{}`](#deadline) | Absente par défaut. L’expiration peut produire `Failure` avec `timed_out` ; elle ne limite pas la durée de vie de la connexion. |

### Annulation

```cpp
vix::CancellationToken cancellation{};
```

Le jeton par défaut ne porte aucune demande d’annulation. Une demande peut produire un achèvement `Cancelled` après progression du fournisseur.

### Échéance

```cpp
std::optional<vix::Deadline> deadline{};
```

Absente par défaut. L’expiration peut produire `Failure` avec `timed_out` ; elle ne limite pas la durée de vie de la connexion.

## Portée

Ces options s’appliquent individuellement à une opération de connexion, d’acceptation, de réception ou d’envoi démarrée. Elles ne ferment pas la ressource et n’annulent pas les octets déjà acceptés. Un fournisseur coopératif doit progresser pour que les demandes et échéances deviennent observables. L’achèvement natif, l’annulation et l’échéance peuvent coïncider ; l’heure mesurée par une horloge murale ne permet pas à elle seule de déduire l’ordre des issues.


## Exemple

La source doit rester valide si l’application prévoit de demander l’annulation ultérieurement :

```cpp
vix::CancellationSource source;

vix::network::OperationOptions options;
options.cancellation = source.token();
options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
```

Passez `options` à une opération de connexion, d’acceptation, d’envoi ou de réception. L’échéance borne cette opération, pas la durée de vie de la connexion. Voir [échéances et annulation](/docs/domains/network/cancellation-and-deadlines/).

## Code source

- [Operation.hpp: déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Operation.hpp#L172)
- [Network.cpp : implémentation des opérations publiques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp : progression des opérations et arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/cancellation-and-deadlines/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
