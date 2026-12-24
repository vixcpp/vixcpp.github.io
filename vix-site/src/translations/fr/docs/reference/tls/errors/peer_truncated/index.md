# vix::tls::peer_truncated

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `4`

```cpp
inline constexpr auto peer_truncated = vix::ErrorIdentity::define<"vix.tls">(4);
```

Le transport sous-jacent s’est terminé pendant une négociation TLS ou avant l’observation de la notification de fermeture TLS requise.

## Quand cette erreur est signalée

Une fin de flux TCP ordinaire ne prouve pas une fermeture TLS authentifiée. Cette identité peut être signalée pendant que la négociation, la lecture, l’écriture ou l’arrêt exige encore une progression du protocole TLS. Des données applicatives peuvent déjà avoir été transférées avant l’échec ; l’identité seule ne fournit aucune limite de message applicatif.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

Aucune alerte de fermeture authentifiée du pair n’a été établie. Considérez une trame incomplète comme incomplète et retirez le canal. Une lecture antérieure réussie ne transforme pas la fin TCP ultérieure en fermeture authentifiée.

## Considérations de plateforme

Une fin TCP et une réinitialisation peuvent être normalisées à la frontière TLS ; leurs identités natives ne remplacent pas cette classification de façon portable.

## Exemple

Après l’attente d’une opération TLS, `outcome` désigne son résultat `vix::Completion<T>` :

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::peer_truncated)
{
    // Handle this TLS failure; see the guidance below.
}
```

Traitez un échange applicatif incomplet comme incomplet, conservez toute progression déjà observée et libérez le canal après l’achèvement de l’opération.

## Code source

- [Errors.hpp, lignes 10](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L10) déclare l’identité.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp#L600-L627) contient un chemin de signalement pertinent.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp#L810-L850) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
