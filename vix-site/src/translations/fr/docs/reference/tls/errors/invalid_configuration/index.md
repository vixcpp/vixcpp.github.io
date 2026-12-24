# vix::tls::invalid_configuration

**En-tête :** `<vix/tls/Errors.hpp>`

**Espace de noms :** `vix::tls`

**Domaine d’erreur :** `vix.tls`

**Code :** `10`

```cpp
inline constexpr auto invalid_configuration = vix::ErrorIdentity::define<"vix.tls">(10);
```

Les options TLS ou les éléments d’identification fournis ont échoué à la validation ou au chargement.

## Quand cette erreur est signalée

La configuration client exige une identité DNS ou IP attendue valide et une source de confiance utilisable. La plage de versions configurée doit être valide. La configuration serveur exige une chaîne de certificats lisible et une clé privée correspondante. L’implémentation actuelle signale aussi sous cette identité l’échec du chargement des racines configurées ou d’un fichier d’autorité de certification. Aucune configuration utilisable n’a été créée.

Il s’agit d’une identité d’erreur à l’exécution, pas d’un diagnostic du Toolchain. Vérifiez le statut d’un `Completion` avant d’accéder à son erreur ; l’annulation est un statut distinct. Une échéance d’opération peut plutôt signaler l’identité Network [`timed_out`](/docs/reference/network/errors/timed_out/). L’identité de l’erreur ne confirme pas à elle seule l’échange d’une notification de fermeture TLS.

## Sécurité et réaction

Aucune configuration n’a été créée. Corrigez l’entrée ou les identifiants, puis créez une nouvelle configuration ; ne contournez ni la vérification de chaîne ni celle d’identité. Une configuration réussie n’authentifie toujours pas un pair.

## Considérations de plateforme

Les chemins de confiance par défaut d’OpenSSL et la disponibilité des fichiers varient selon le déploiement. Un échec de chargement ne prouve pas que le certificat distant est invalide.

## Exemple

Dans une fonction qui traite un `vix::Result<T>` en échec provenant de la configuration TLS ou de la création du canal, `result` désigne ce résultat :

```cpp
if (!result && result.error().identity() == vix::tls::invalid_configuration)
{
    // Handle this TLS failure; see the guidance below.
}
```

Corrigez l’identité, la source de confiance, les limites de version, la chaîne ou la clé indiquées par le contexte `Error`. N’affaiblissez pas la vérification pour faire réussir la création.

## Code source

- [Errors.hpp, lignes 16](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L16) déclare l’identité.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L117-L149) contient un chemin de signalement pertinent.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L171-L195) contient un autre chemin de signalement ou de classification pertinent.

## Documentation associée

- [Identités d’erreur TLS](/docs/reference/tls/errors/)
- [Dépannage TLS](/docs/domains/tls/troubleshooting/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Canal TLS](/docs/reference/tls/types/tlschannel/)
