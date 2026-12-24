# vix::tls::peer_identity_mismatch

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `2`

```cpp
inline constexpr auto peer_identity_mismatch = vix::ErrorIdentity::define<"vix.tls">(2);
```

La négociation client a échoué parce que le fournisseur a signalé que le certificat du pair ne correspondait pas au nom DNS ou à l’adresse IP numérique de référence configurés.

## Quand cette erreur est signalée

Le point de terminaison réseau, le nom SNI et l’identité de certificat attendue sont des valeurs distinctes. Une chaîne jugée fiable par le client ne suffit pas à satisfaire la vérification d’identité attendue. Cette identité est retournée pour les catégories de discordance de nom d’hôte ou d’IP du fournisseur ; les autres erreurs de vérification utilisent `authentication_failed`.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

Le client n’a pas authentifié le service voulu. Retirez le canal et corrigez l’identité de référence fiable ou le certificat déployé. SNI ne remplace pas la vérification d’identité.

## Considérations de plateforme

La comparaison précise est effectuée par le fournisseur configuré ; d’autres échecs de certificat peuvent produire authentication_failed.

## Exemple

Après l’attente d’une opération TLS, `outcome` désigne son résultat `vix::Completion<T>` :

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::peer_identity_mismatch)
{
    // Handle this TLS failure; see the guidance below.
}
```

Vérifiez l’identité de référence voulue et l’identité du certificat ; ne remplacez pas l’identité attendue par un nom non vérifié simplement pour achever la négociation.

## Code source

- [Errors.hpp, lignes 8](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L8) déclare l’identité.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.cpp#L376-L389) contient un chemin de signalement pertinent.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L117-L158) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
