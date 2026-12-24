# vix::tls::backend_failure

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `9`

```cpp
inline constexpr auto backend_failure = vix::ErrorIdentity::define<"vix.tls">(9);
```

Le fournisseur TLS ou son intégration dans Vix a échoué sans catégorie publique plus précise.

## Quand cette erreur est signalée

L’implémentation actuelle peut notamment rencontrer un échec lors de la création du contexte ou de la session du fournisseur, de la préparation du BIO ou de l’allocation de l’état d’opération. Cette identité ne signifie pas qu’un certificat a été refusé. Elle n’encode pas la condition précise du fournisseur ; conservez donc le message `Error` associé pour le diagnostic.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

Cette identité n’établit ni authentification ni fermeture réussies. Si elle survient après l’entrée d’une opération dans le fournisseur, retirez le canal ; conservez le contexte de l’erreur sans journaliser de secrets.

## Considérations de plateforme

Les échecs de préparation, d’entropie, d’allocation et de session varient selon l’hôte et la construction OpenSSL. Aucune correspondance native universelle n’est promise.

## Exemple

Dans une fonction qui traite un `vix::Result<T>` en échec provenant de la configuration TLS ou de la création du canal, `result` désigne ce résultat :

```cpp
if (!result && result.error().identity() == vix::tls::backend_failure)
{
    // Handle this TLS failure; see the guidance below.
}
```

Libérez un canal dont l’opération de protocole a échoué et examinez le contexte signalé ainsi que la disponibilité du fournisseur avant de réessayer avec un nouveau canal.

## Code source

- [Errors.hpp, lignes 15](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L15) déclare l’identité.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L134-L143) contient un chemin de signalement pertinent.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.cpp#L63-L105) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
