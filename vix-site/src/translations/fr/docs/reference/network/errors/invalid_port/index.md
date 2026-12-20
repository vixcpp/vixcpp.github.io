# vix::network::invalid_port

**En-tête :** `<vix/network/Address.hpp>` · **Domaine :** `vix.network` · **Code :** `2`

```cpp
inline constexpr auto invalid_port = vix::ErrorIdentity::define<"vix.network">(2);
```

`Endpoint::create()` a rejeté un port supérieur à 65535. Une tentative de connexion peut aussi rejeter le port zéro, qui désigne la sélection automatique d’un port local pour un socket d’écoute, et non une destination distante.

## Traitement

Utilisez une valeur comprise entre 0 et 65535 pour construire un point de terminaison. Réservez le port zéro à un socket d’écoute local qui doit recevoir un port attribué par le système d’exploitation ; examinez ensuite son point de terminaison local.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `address` est une `Address` numérique analysée auparavant. La valeur invalide est rejetée avant la création d’un socket.

```cpp
auto endpoint = vix::network::Endpoint::create(address, 65536);
if (!endpoint && endpoint.error().identity() == vix::network::invalid_port)
{
    // Select a port within the valid range.
}
```

## Code source

- [Address.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp#L66)
- [Address.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
