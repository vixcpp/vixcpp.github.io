# vix::network::transport_owned

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `35`

```cpp
inline constexpr auto transport_owned = vix::ErrorIdentity::define<"vix.network">(35);
```

Un emprunt de transport Network privé et exclusif possède une ressource TCP ; une opération ordinaire de `TcpConnection` ne peut donc pas y accéder. Cette identité peut aussi apparaître lorsqu’une opération préparée avant le transfert de propriété démarre après celui-ci. Le mécanisme d’emprunt sert aux intégrations de protocoles ; ce n’est pas une API publique de transfert de transport.

## Traitement

Utilisez l’interface de communication publique du propriétaire de niveau supérieur. Ne tentez pas d’E/S TCP ordinaires sur une connexion après son transfert. Il n’est pas garanti qu’une opération préparée auparavant reste utilisable à travers ce changement de propriété.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est une opération TCP ordinaire attendue dont le transport a déjà été transféré. Le fragment classe une erreur retournée ; il ne construit pas d’emprunt privé.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::transport_owned)
{
    // Use the protocol object that owns the transport instead.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L526)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
