# vix::network::connection_reset

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `27`

```cpp
inline constexpr auto connection_reset = vix::ErrorIdentity::define<"vix.network">(27);
```

Le système d’exploitation a rapporté la réinitialisation d’une connexion TCP établie pendant la communication. Il s’agit d’une erreur, contrairement à la fin ordonnée du flux représentée par une réception réussie de zéro octet dans un tampon non vide. Un envoi peut avoir transféré un préfixe avant l’échec.

## Traitement

Terminez la connexion concernée selon son contrat d’opération. Cette identité ne révèle pas combien de données l’application distante a reçues ou traitées ; le protocole applicatif doit déterminer si une nouvelle tentative est sûre.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est le résultat d’une opération d’E/S TCP attendue.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::connection_reset)
{
    // Retire the interrupted connection.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L321)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
