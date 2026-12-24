# vix::tls::resource_limit

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `6`

```cpp
inline constexpr auto resource_limit = vix::ErrorIdentity::define<"vix.tls">(6);
```

Une allocation liée à la configuration TLS, au canal ou au fournisseur n’a pas pu être satisfaite, ou une limite de tampon TLS borné a été atteinte.

## Quand cette erreur est signalée

La construction de la configuration et du canal transforme certains échecs d’allocation en cette identité. Le pilote TLS l’utilise aussi pour un échec de tampon borné. Elle ne définit pas une limite universelle de mémoire pour le processus ou la session. Selon l’endroit où elle est retournée, l’échec peut précéder la communication sécurisée ou survenir pendant une opération de canal.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

Un envoi trop grand refusé n’est pas entré dans le moteur TLS et le canal peut rester utilisable en l’absence d’autre échec. D’autres échecs d’allocation peuvent survenir pendant la configuration, la création ou une opération ; examinez la couche avant de réessayer avec une taille bornée.

## Considérations de plateforme

La limite de 32 Kio concerne chaque envoi non vide, pas la mémoire totale du processus. OpenSSL et l’application réalisent d’autres allocations.

## Exemple

Dans une fonction qui traite un `vix::Result<T>` en échec provenant de la configuration TLS ou de la création du canal, `result` désigne ce résultat :

```cpp
if (!result && result.error().identity() == vix::tls::resource_limit)
{
    // Handle this TLS failure; see the guidance below.
}
```

Réduisez si possible la taille ou le nombre d’opérations concurrentes, libérez les ressources inutilisées et conservez le contexte de l’erreur. Ne réessayez pas aveuglément un message applicatif interrompu.

## Code source

- [Errors.hpp, lignes 12](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L12) déclare l’identité.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L152-L205) contient un chemin de signalement pertinent.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1270-L1292) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
