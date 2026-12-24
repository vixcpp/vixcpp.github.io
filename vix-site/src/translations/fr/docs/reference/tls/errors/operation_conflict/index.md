# vix::tls::operation_conflict

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `5`

```cpp
inline constexpr auto operation_conflict = vix::ErrorIdentity::define<"vix.tls">(5);
```

L’opération TLS demandée entre en conflit avec une opération active ou avec la phase du cycle de vie du canal.

## Quand cette erreur est signalée

Le canal refuse une deuxième négociation, des lectures chevauchantes, des écritures chevauchantes et l’arrêt pendant une opération sur le flux. Le fournisseur peut aussi refuser une opération lancée dans une phase interne incompatible. Une lecture et une écriture indépendantes peuvent progresser ensemble selon le contrat du canal, sans autoriser des modifications ou destructions concurrentes sans restriction.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

L’opération conflictuelle est refusée ; l’opération active doit encore atteindre son achèvement terminal. Coordonnez les appels par direction et les transitions du cycle de vie avant de réessayer. Cette erreur ne certifie pas à elle seule l’état de l’opération active.

## Considérations de plateforme

Le déplacement, la destruction et les tampons applicatifs mutables exigent une synchronisation même lorsqu’une lecture et une écriture sont permises ensemble.

## Exemple

Après l’attente d’une opération TLS, `outcome` désigne son résultat `vix::Completion<T>` :

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::operation_conflict)
{
    // Handle this TLS failure; see the guidance below.
}
```

Coordonnez les opérations sur le même canal : terminez d’abord la négociation, ne gardez au plus qu’une lecture et une écriture actives, puis commencez l’arrêt après leur fin.

## Code source

- [Errors.hpp, lignes 11](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L11) déclare l’identité.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp#L1350-L1548) contient un chemin de signalement pertinent.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.cpp#L155-L192) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
