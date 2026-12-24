# vix::tls::protocol_failure

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `3`

```cpp
inline constexpr auto protocol_failure = vix::ErrorIdentity::define<"vix.tls">(3);
```

Le fournisseur TLS a classé un problème de négociation, de traitement d’enregistrement ou d’arrêt comme violation du protocole.

## Quand cette erreur est signalée

Cette identité ne précise pas une cause unique sur le réseau. Le fournisseur actuel lui associe un résultat `SSL_ERROR_SSL` lorsqu’aucune catégorie de vérification de certificat ne s’applique. L’arrêt peut également la signaler si le fournisseur observe un état de fermeture incompatible. Une négociation ou une opération de protocole échouée n’a ni établi ni préservé un échange sécurisé réussi.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

L’échange courant ne constitue plus un flux authentifié utilisable après cet échec. Retirez le canal ; ne considérez pas les octets déjà transmis comme une transaction applicative complète sans délimitation ni accusé de réception.

## Considérations de plateforme

Le fournisseur classe les erreurs de protocole ; cette identité ne représente pas une correspondance stable pour toutes les alertes TLS ou erreurs natives.

## Exemple

Après l’attente d’une opération TLS, `outcome` désigne son résultat `vix::Completion<T>` :

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::protocol_failure)
{
    // Handle this TLS failure; see the guidance below.
}
```

Libérez le canal concerné, conservez le contexte de l’erreur et examinez la compatibilité du protocole et le comportement du pair avant d’établir un nouveau canal.

## Code source

- [Errors.hpp, lignes 9](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L9) déclare l’identité.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/OpenSslDriver.cpp#L346-L389) contient un chemin de signalement pertinent.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1270-L1292) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
