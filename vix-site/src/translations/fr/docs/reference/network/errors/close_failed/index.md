# vix::network::close_failed

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `19`

```cpp
inline constexpr auto close_failed = vix::ErrorIdentity::define<"vix.network">(19);
```

Le système d’exploitation a rapporté un échec lors de la fermeture du socket d’une connexion TCP ou d’un socket d’écoute possédé. L’appel explicite à `close()` retourne cette identité ; le nettoyage ordinaire par destructeur ne peut pas rapporter son résultat à l’appelant.

## Traitement

L’implémentation conserve l’échec de fermeture : un nouvel appel à `close()` sur le même état retourne cette erreur conservée. Le handle du socket a déjà été retiré de l’enveloppe avant que le résultat de la fermeture native soit rapporté. Conservez l’erreur pour le diagnostic ; ne supposez pas qu’un nouvel appel à `close()` répète la fermeture native.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) qui l’accompagne au lieu de comparer le texte du message.

## Exemple

Ici, `connection` est une `TcpConnection` possédée, sans lecture ni écriture active. Si une opération est active, `close()` peut plutôt rapporter `operation_in_progress`.

```cpp
auto closed = connection.close();
if (!closed && closed.error().identity() == vix::network::close_failed)
{
    // Record the native close failure.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L140)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp#L115)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
