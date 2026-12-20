# vix::network::connection_aborted

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `28`

```cpp
inline constexpr auto connection_aborted = vix::ErrorIdentity::define<"vix.network">(28);
```

Le système d’exploitation a rapporté l’abandon d’une connexion TCP. Selon le moteur et l’erreur native, cela peut être observé pendant l’établissement ou la communication. Cette issue diffère d’une fin de flux ordinaire, qu’une réception dans un tampon non vide rapporte comme une réussite de zéro octet.

## Traitement

Terminez l’échange ou la connexion concernés selon le contrat de l’opération. Un envoi peut avoir transféré des données avant l’observation de l’abandon ; répéter un message exige donc un raisonnement au niveau de l’application.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) qui l’accompagne au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est le résultat d’une opération de connexion ou d’E/S TCP attendue. Vérifiez son état avant d’accéder à `error()`.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::connection_aborted)
{
    // Retire the interrupted connection.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L341)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
