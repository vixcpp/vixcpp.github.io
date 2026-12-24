# vix::tls::authentication_failed

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `1`

```cpp
inline constexpr auto authentication_failed = vix::ErrorIdentity::define<"vix.tls">(1);
```

Le fournisseur TLS a refusé la vérification du certificat du pair pendant une négociation client. Cette catégorie publique couvre les échecs de vérification autres qu’une discordance d’identité de référence DNS ou IP spécifiquement reconnue.

## Quand cette erreur est signalée

Cela peut survenir si la chaîne de certificats ne se vérifie pas selon les racines configurées ou si le fournisseur refuse une autre propriété du certificat. La négociation n’a pas établi de canal authentifié. Examinez la source de confiance et la chaîne du pair, puis conservez le contexte de l’erreur. Ne poursuivez pas la communication sans authentification ou en clair comme solution de repli.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

Aucun canal authentifié n’existe. Refusez les données applicatives et retirez le canal. Vérifiez l’autorité choisie indépendamment, la validité et la chaîne du certificat ; ne désactivez jamais la vérification pour faire réussir la connexion.

## Considérations de plateforme

Un échec de vérification peut provenir de plusieurs contrôles du fournisseur. Cette identité ne promet aucune correspondance univoque avec une erreur OpenSSL ou du système.

## Exemple

Après l’attente d’une opération TLS, `outcome` désigne son résultat `vix::Completion<T>` :

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::authentication_failed)
{
    // Handle this TLS failure; see the guidance below.
}
```

N’utilisez pas le canal pour des données applicatives ; corrigez la configuration de confiance ou de certificat avant une nouvelle tentative.

## Code source

- [Errors.hpp, lignes 7](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L7) déclare l’identité.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/OpenSslDriver.cpp#L294-L305) contient un chemin de signalement pertinent.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/OpenSslDriver.cpp#L376-L389) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
