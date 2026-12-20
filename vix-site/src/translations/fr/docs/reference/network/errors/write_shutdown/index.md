# vix::network::write_shutdown

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `33`

```cpp
inline constexpr auto write_shutdown = vix::ErrorIdentity::define<"vix.network">(33);
```

Un envoi a démarré après l’arrêt du sens d’écriture local par `TcpConnection::shutdown_write()`. Cette fermeture partielle n’arrête pas nécessairement les lectures venant du pair. L’identité diffère d’une réinitialisation distante ou d’une fermeture de la connexion entière.

## Traitement

Ne soumettez plus d’envoi sur cette connexion. Poursuivez les réceptions permises si le protocole applicatif le demande, ou établissez une nouvelle connexion pour continuer à envoyer. L’opération d’envoi qui rapporte cette identité n’a pas rouvert le sens d’écriture.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est l’issue d’une opération `TcpConnection::send()` attendue.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::write_shutdown)
{
    // Stop sending on this half-closed connection.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L458)
- [Network.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
