# vix::files::errors::close_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto close_failed = ErrorIdentity::define<"vix.files">(14);
```

La fermeture d’une ressource du système de fichiers a échoué.

Domaine : `vix.files`. Code : `14`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une fermeture explicite peut signaler une erreur native après que l’enveloppe a abandonné la propriété de la ressource. Le même `File` ne peut pas réessayer de fermer le descripteur.

## Exemple

Une fermeture explicite rend observable une erreur native de fermeture :

```cpp
auto closed = file.close();

if (!closed && closed.error().identity() == vix::files::errors::close_failed)
{
    // Record the failure; this File no longer owns the descriptor.
}
```

La destruction ne peut pas signaler les erreurs de fermeture. Voir [Propriété des ressources](/docs/domains/files/resource-ownership/).

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L181)
- [FilesPosix.cpp : échec de fermeture explicite](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L144)
- [FilesWindows.cpp : échec de fermeture explicite](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L172)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
