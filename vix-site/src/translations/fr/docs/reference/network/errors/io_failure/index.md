# vix::network::io_failure

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `18`

```cpp
inline constexpr auto io_failure = vix::ErrorIdentity::define<"vix.network">(18);
```

Une opération native de socket, du réacteur ou d’E/S réseau a échoué sans identité Network plus précise. Cette catégorie opérationnelle est large ; le message d’erreur associé et l’opération concernée apportent le contexte nécessaire.

## Traitement

Conservez l’`Error` retournée et examinez l’opération échouée. Cette identité seule ne permet pas de conclure qu’aucun octet n’a été transféré, surtout après le démarrage d’un envoi ou d’une réception. Le nettoyage des ressources suit le contrat de la connexion ou du fournisseur concernés.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est une issue d’E/S TCP attendue. Un `Result` de préparation distinct peut également rapporter cette identité.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::io_failure)
{
    // Keep the returned Error with the operation context.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L120)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
