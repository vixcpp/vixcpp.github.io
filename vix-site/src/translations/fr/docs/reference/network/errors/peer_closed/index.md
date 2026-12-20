# vix::network::peer_closed

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `31`

```cpp
inline constexpr auto peer_closed = vix::ErrorIdentity::define<"vix.network">(31);
```

Une opération a utilisé une connexion, un socket d’écoute ou un transport fermé, ou le moteur natif a rapporté une fermeture. Cette identité ne représente pas toutes les fermetures distantes : une réception ordinaire dans un tampon non vide rapporte la fin du flux TCP comme un résultat réussi de zéro octet.

## Traitement

Cessez de soumettre du travail sur la ressource fermée. Déterminez si l’échec vient d’une fermeture locale ou d’une issue native du transport. N’établissez une nouvelle connexion que si le protocole applicatif le permet.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `listener` est un socket d’écoute TCP qui a peut-être été fermé.

```cpp
auto local = listener.local_endpoint();
if (!local && local.error().identity() == vix::network::peer_closed)
{
    // The closed listener has no usable local endpoint.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L408)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
