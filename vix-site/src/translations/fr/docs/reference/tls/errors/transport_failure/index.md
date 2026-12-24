# vix::tls::transport_failure

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `11`

```cpp
inline constexpr auto transport_failure = vix::ErrorIdentity::define<"vix.tls">(11);
```

Un transport TCP Network pris en charge n’a pas pu être associé à un canal TLS.

## Quand cette erreur est signalée

La construction du canal retourne cette identité lorsque le transport pris en charge ne peut pas être associé. L’échec de la prise de propriété du transport peut au contraire conserver une identité d’erreur Network. Une connexion réseau réussie ne suffit pas à établir une session TLS. Le résultat retourné ne contient aucun canal TLS utilisable.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

La création n’a produit aucun canal TLS utilisable. Le transport peut avoir été acquis avant l’échec d’attachement ; ne supposez pas que le TcpConnection déplacé reste utilisable. Réétablissez TCP avant une autre tentative TLS.

## Considérations de plateforme

Les échecs d’acquisition peuvent conserver des identités Network. Ne substituez pas cette identité TLS à tous les échecs du transport.

## Exemple

Dans une fonction qui traite un `vix::Result<T>` en échec provenant de la configuration TLS ou de la création du canal, `result` désigne ce résultat :

```cpp
if (!result && result.error().identity() == vix::tls::transport_failure)
{
    // Handle this TLS failure; see the guidance below.
}
```

Examinez l’état du transport et le contexte de l’erreur retournée, puis établissez un nouveau canal avec un transport admissible. Ne lisez pas de données en clair sur un transport dont la propriété a été transférée.

## Code source

- [Errors.hpp, lignes 17](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L17) déclare l’identité.
- [TlsChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsChannel.cpp#L12-L69) contient un chemin de signalement pertinent.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp#L1268-L1292) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
