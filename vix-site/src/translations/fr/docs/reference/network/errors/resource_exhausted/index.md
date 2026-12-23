# vix::network::resource_exhausted

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `17`

```cpp
inline constexpr auto resource_exhausted = vix::ErrorIdentity::define<"vix.network">(17);
```

Un socket, un réacteur, un travailleur, un état d’opération ou une ressource native associée n’a pas pu être alloué. Cette identité peut être produite pendant la création du fournisseur, la préparation d’un socket d’écoute ou d’une connexion, ou la préparation et l’exécution asynchrones d’une opération.

## Traitement

Bornez les connexions simultanées et les opérations en cours. Libérez les ressources terminées et appliquez une politique d’admission applicative avant de réessayer. Cette identité ne désigne pas une limite de ressources universelle unique ; conservez le message d’erreur et le contexte de l’opération concernée.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

La création d’un fournisseur peut échouer avant le démarrage de toute opération Network.

```cpp
auto created = vix::network::Provider::create();
if (!created && created.error().identity() == vix::network::resource_exhausted)
{
    // Reduce resource demand before trying another provider.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L98)
- [Engine.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
