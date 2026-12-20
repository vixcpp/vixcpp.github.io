# vix::network::network_unreachable

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `29`

```cpp
inline constexpr auto network_unreachable = vix::ErrorIdentity::define<"vix.network">(29);
```

Le système d’exploitation a rapporté l’absence de route vers le réseau de destination sélectionné. Cette identité diffère de `host_unreachable`, qui peut être retournée lorsqu’une route réseau existe mais que l’hôte de destination reste inaccessible.

## Traitement

Vérifiez le point de terminaison sélectionné ainsi que la configuration des routes ou interfaces locales. Une tentative ultérieure peut réussir si les conditions du réseau changent, mais cette identité ne garantit pas quand cela pourrait se produire.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est le résultat d’une tentative de connexion attendue.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::network_unreachable)
{
    // Report the native routing failure.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L362)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
