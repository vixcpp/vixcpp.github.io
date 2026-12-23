# vix::network::address_in_use

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `34`

```cpp
inline constexpr auto address_in_use = vix::ErrorIdentity::define<"vix.network">(34);
```

`Provider::listen()` n’a pas pu associer l’adresse locale et le port sélectionnés, car cette combinaison est en conflit avec un socket existant. Le conflit dépend de l’état et des options des sockets du système d’exploitation ; cette identité ne désigne pas le processus qui possède le port.

## Traitement

Si un port fixe n’est pas nécessaire, construisez le point de terminaison du socket d’écoute avec le port zéro, puis examinez `TcpListener::local_endpoint()` après une association réussie. Si un port fixe est exigé, libérez la ressource en conflit ou choisissez un autre point de terminaison permis. Répéter la même association sans changer les conditions n’apporte aucun bénéfice garanti.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) qui l’accompagne au lieu de comparer le texte du message.

## Exemple

Ici, `provider` et `endpoint` sont des objets Network existants. L’erreur est un résultat de préparation de `listen()` ; aucun socket d’écoute n’est donc retourné.

```cpp
auto opened = provider.listen(endpoint);
if (!opened && opened.error().identity() == vix::network::address_in_use)
{
    // Select another local endpoint before retrying.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L486)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp#L980)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
