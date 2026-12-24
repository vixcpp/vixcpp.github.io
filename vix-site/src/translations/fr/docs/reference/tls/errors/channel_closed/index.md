# vix::tls::channel_closed

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `7`

```cpp
inline constexpr auto channel_closed = vix::ErrorIdentity::define<"vix.tls">(7);
```

Le canal TLS ou son transport est indisponible pour l’opération demandée.

## Quand cette erreur est signalée

Une lecture, une écriture ou un arrêt soumis avant la fin de la négociation, après l’invalidation du canal ou après le début de l’arrêt peut produire cette identité. Le canal peut aussi la signaler lorsque son bail de transport est vide. Il s’agit d’un état local de l’opération ; il ne dit pas si le pair a reçu des données applicatives antérieures.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

L’opération de flux demandée ne peut pas progresser. Si la négociation n’a jamais réussi, établissez un nouveau canal authentifié ; après invalidation ou fermeture, ne réutilisez pas ce handle pour les données applicatives.

## Considérations de plateforme

Un TlsChannel déplacé ne permet que destruction, affectation et close() ; les autres appels violent sa restriction publique d’utilisation.

## Exemple

Après l’attente d’une opération TLS, `outcome` désigne son résultat `vix::Completion<T>` :

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::channel_closed)
{
    // Handle this TLS failure; see the guidance below.
}
```

Ne réutilisez pas ce canal indisponible pour un échange applicatif. Terminez l’observation des opérations restantes et établissez un nouveau canal authentifié si une communication supplémentaire est nécessaire.

## Code source

- [Errors.hpp, lignes 13](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L13) déclare l’identité.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1268-L1282) contient un chemin de signalement pertinent.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1390-L1534) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
