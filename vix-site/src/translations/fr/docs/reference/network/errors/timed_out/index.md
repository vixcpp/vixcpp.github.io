# vix::network::timed_out

**En-tête :** `<vix/network/Errors.hpp>` · **Domaine :** `vix.network` · **Code :** `21`

```cpp
inline constexpr auto timed_out = vix::ErrorIdentity::define<"vix.network">(21);
```

Une opération Network a atteint son échéance configurée avant une issue de réussite acceptée, ou la couche native des sockets a rapporté une expiration. Une échéance expirée produit un achèvement `Failure`, pas `Cancelled`. Cette identité seule ne distingue pas ces deux sources. Un envoi expiré peut déjà avoir transféré des octets.

## Traitement

Observez l’achèvement terminal avant de réutiliser ses tampons. Une expiration ne ferme pas automatiquement la connexion TCP. Décidez séparément de conserver ou de fermer la ressource ; ne supposez pas que le pair n’a reçu aucune donnée.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un diagnostic du Toolchain. Conservez le contexte de l’[`Error`](/docs/reference/standard/types/error/) associée au lieu de comparer le texte du message.

## Exemple

Ici, `completion` est une issue d’E/S TCP attendue. Son échec n’implique pas un transfert nul.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::timed_out)
{
    // Decide whether the connection and application exchange can continue.
}
```

## Code source

- [Errors.hpp: identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L191)
- [Engine.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)
- [PosixSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp : comportement natif ou des opérations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/WindowsSocket.cpp)

## Documentation associée

- [Concepts de Network](/docs/domains/network/troubleshooting/)
- [Référence API de Network](/docs/reference/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
