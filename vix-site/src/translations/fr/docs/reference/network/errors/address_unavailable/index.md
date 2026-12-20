# vix::network::address_unavailable

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `24`

```cpp
inline constexpr auto address_unavailable = vix::ErrorIdentity::define<"vix.network">(24);
```

Une opération native a refusé l’adresse sélectionnée comme indisponible. Une association locale peut demander une adresse non attribuée à cet hôte ; une connexion peut aussi recevoir l’équivalent propre à la plateforme. Cette identité diffère d’`address_in_use`, qui indique un conflit d’association.

## Traitement

Examinez la famille d’adresses et la configuration des interfaces de l’hôte, puis choisissez une adresse utilisable par celui-ci. Une valeur `Address` analysée avec succès ne garantit pas que le système d’exploitation peut l’utiliser pour une association ou une connexion.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) qui l’accompagne au lieu de comparer le texte du message.

## Exemple

Ici, `provider` et `endpoint` sont des objets Network existants. Cette identité peut aussi être observée dans d’autres opérations natives de socket.

```cpp
auto opened = provider.listen(endpoint);
if (!opened && opened.error().identity() == vix::network::address_unavailable)
{
    // Choose a local address available on this host.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L255)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
