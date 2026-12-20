# vix::http::invalid_session_state

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

```cpp
inline constexpr auto invalid_session_state = vix::ErrorIdentity::define<"vix.http">(12);
```

L’opération demandée n’est pas valide dans la phase actuelle de la session, ou la session est vide. Par exemple, une session limitée à une requête ne peut pas envoyer une réponse avant d’avoir reçu sa requête, et une session persistante ne peut pas commencer une nouvelle requête tant que l’échange courant est inachevé. Il s’agit d’une erreur locale d’état de l’opération, non d’un statut retourné par le pair.

Comparez cette identité à [`vix::Error::identity()`](/docs/reference/standard/types/error/) après avoir vérifié que le résultat contient une erreur.

## Traitement

Examinez la séquence de la session et n’appelez l’opération que dans sa phase documentée. Un appel invalide ne prouve pas, à lui seul, qu’une requête ou réponse précédente a été transmise. N’utilisez pas une session après sa fermeture ou son déplacement.

## Exemple

Dans ce fragment, `error` est une référence `const vix::Error&` issue d’une opération HTTP échouée.

```cpp
if (error.identity() == vix::http::invalid_session_state)
{
    // Correct the operation order or discard the empty session.
}
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L22): interface prise en charge.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
