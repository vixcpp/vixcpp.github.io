# vix::network::connection_refused

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `26`

```cpp
inline constexpr auto connection_refused = vix::ErrorIdentity::define<"vix.network">(26);
```

La destination a activement refusé une tentative de connexion TCP sortante. Il s’agit d’un échec de l’opération après la sélection d’un point de terminaison numérique, distinct d’un échec d’analyse d’adresse, de routage ou d’expiration d’échéance sans connexion.

## Traitement

Vérifiez l’adresse et le port de destination, ainsi que la présence d’un socket d’écoute chez le pair attendu. Une nouvelle tentative peut réussir si le pair devient disponible, mais cette identité ne permet pas de savoir quand ni même si cela se produira.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) qui l’accompagne au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est le résultat d’une opération `Provider::connect()` attendue.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::connection_refused)
{
    // Report that this connection attempt was refused.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L299)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
