# vix::network::permission_denied

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `23`

```cpp
inline constexpr auto permission_denied = vix::ErrorIdentity::define<"vix.network">(23);
```

Le système d’exploitation a refusé une opération de socket. L’association à une adresse ou à un port local restreint est une cause possible ; la politique réseau native peut refuser d’autres opérations. L’erreur dépend de la plateforme et de l’environnement.

## Traitement

Examinez le point de terminaison sélectionné et le contexte de l’erreur native. Utilisez une adresse et un port autorisés par l’environnement de déploiement de l’application. Ne supposez pas qu’un point de terminaison numériquement valide est autorisé pour l’association ou la connexion.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `provider` et `endpoint` sont des objets existants. L’exemple ne prépare qu’un socket d’écoute local.

```cpp
auto opened = provider.listen(endpoint);
if (!opened && opened.error().identity() == vix::network::permission_denied)
{
    // Select a permitted local endpoint or correct the deployment policy.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L233)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
