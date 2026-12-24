# vix::tls::peer_closed

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `8`

```cpp
inline constexpr auto peer_closed = vix::ErrorIdentity::define<"vix.tls">(8);
```

Le fournisseur TLS a observé l’alerte de fermeture TLS du pair.

## Quand cette erreur est signalée

Une lecture peut signaler cette identité si le pair a déjà envoyé `close_notify`, et le fournisseur classe `SSL_ERROR_ZERO_RETURN` comme `peer_closed` pendant les entrées et sorties. L’alerte du pair ferme sa direction d’envoi ; elle ne prouve pas à elle seule que le côté local a envoyé sa propre alerte ou que l’échange applicatif est terminé.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

L’alerte close_notify du pair a été observée, mais l’alerte locale et la complétude applicative sont distinctes. Vérifiez la délimitation applicative et appelez shutdown() si une fermeture bidirectionnelle authentifiée est nécessaire.

## Considérations de plateforme

Une réception de longueur zéro réussit sans lecture ; elle ne prouve pas peer_closed.

## Exemple

Après l’attente d’une opération TLS, `outcome` désigne son résultat `vix::Completion<T>` :

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::peer_closed)
{
    // Handle this TLS failure; see the guidance below.
}
```

Considérez les entrées ultérieures comme terminées. Appliquez la règle d’achèvement du protocole applicatif, puis utilisez l’opération d’arrêt prise en charge si une fermeture locale authentifiée est nécessaire.

## Code source

- [Errors.hpp, lignes 14](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L14) déclare l’identité.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.cpp#L346-L372) contient un chemin de signalement pertinent.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp#L1400-L1427) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
