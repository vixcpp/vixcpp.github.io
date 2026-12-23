# vix::network::operation_in_progress

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `32`

```cpp
inline constexpr auto operation_in_progress = vix::ErrorIdentity::define<"vix.network">(32);
```

L’opération Network demandée entre en conflit avec l’état actuel de la ressource ou de l’exécution. Les exemples comprennent la fermeture d’une connexion pendant une E/S active, le lancement d’une autre écriture sur une connexion ayant déjà une écriture active, l’appel réentrant à `poll()` d’un fournisseur coopératif ou l’utilisation d’une ressource coopérative depuis un autre thread. Cette erreur n’autorise pas un accès simultané arbitraire à l’objet ; certaines violations de durée de vie peuvent terminer le programme.

## Traitement

Terminez et observez l’opération active, puis réessayez uniquement depuis un contexte permis. Ne remplacez pas l’attente de l’achèvement par une pause arbitraire. Consultez le contrat du fournisseur, de la connexion ou du socket d’écoute concerné pour savoir quelles opérations peuvent se chevaucher.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `connection` est une connexion TCP possédée. `close()` peut rapporter un conflit sans la fermer.

```cpp
auto closed = connection.close();
if (!closed && closed.error().identity() == vix::network::operation_in_progress)
{
    // Observe active I/O completion before closing again.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L435)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [Engine.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
