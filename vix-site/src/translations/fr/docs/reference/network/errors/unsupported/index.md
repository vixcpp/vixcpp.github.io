# vix::network::unsupported

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `25`

```cpp
inline constexpr auto unsupported = vix::ErrorIdentity::define<"vix.network">(25);
```

La plateforme, le mode de fournisseur ou le moteur natif de sockets sélectionné n’offre pas l’opération demandée. Par exemple, les fournisseurs pilotés en arrière-plan sont indisponibles sur le moteur WASI actuel, tandis que `poll()` est une opération de fournisseur coopératif. Cette identité peut aussi correspondre à une famille d’adresses ou à un protocole natif non pris en charge.

## Traitement

Choisissez une capacité prise en charge par la plateforme et le mode du fournisseur cibles. La disponibilité d’une déclaration publique ne prouve pas que chaque moteur peut l’exécuter. Conservez le contexte de l’erreur pour identifier l’opération non prise en charge.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `provider` peut être piloté en arrière-plan ; `poll()` est défini pour les fournisseurs coopératifs.

```cpp
auto progress = provider.poll();
if (!progress && progress.error().identity() == vix::network::unsupported)
{
    // Choose the progress API for this provider mode.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L277)
- [Engine.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
