# vix::network::host_unreachable

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `30`

```cpp
inline constexpr auto host_unreachable = vix::ErrorIdentity::define<"vix.network">(30);
```

Le système d’exploitation a rapporté que l’hôte de destination sélectionné est inaccessible. Cela peut se produire même lorsqu’une route existe pour le réseau environnant. Cette identité reflète un résultat natif, et non une preuve de l’état de l’application distante.

## Traitement

Vérifiez le point de terminaison numérique et les conditions du réseau local. Ne confondez pas cette identité avec `network_unreachable`, qui indique un échec de routage au niveau du réseau. Une tentative ultérieure peut avoir une autre issue.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est le résultat d’une opération `Provider::connect()` attendue.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::host_unreachable)
{
    // Report that this connection attempt could not reach the host.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L383)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
