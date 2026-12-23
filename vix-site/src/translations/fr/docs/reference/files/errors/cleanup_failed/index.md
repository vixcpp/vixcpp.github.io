# vix::files::errors::cleanup_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto cleanup_failed = ErrorIdentity::define<"vix.files">(20);
```

Le nettoyage d’une ressource du système de fichiers a échoué.

Cette identité indique un échec pendant le nettoyage.

Domaine : `vix.files`. Code : `20`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

`copy_file()` la signale lorsque le transfert et la tentative de nettoyage de la destination ont tous deux échoué. L’erreur initiale de transfert est conservée comme cause ; examinez la destination avant de récupérer.

## Exemple

Une copie peut signaler un échec de nettoyage tout en conservant l’erreur initiale de transfert comme cause :

```cpp
auto copied = vix::files::copy_file(
    source, destination, vix::files::CopyOptions::create_new());

if (!copied && copied.error().identity() == vix::files::errors::cleanup_failed)
{
    const auto* original = copied.error().cause();
    // Inspect original and the destination before attempting recovery.
}
```

Voir [Échecs de copie et nettoyage](/docs/domains/files/copying-and-renaming/#copy-failures-and-cleanup) pour les limites actuelles.

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L228)
- [FilesPosix.cpp : signalement du nettoyage après échec de copie](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L525)
- [FilesWindows.cpp : signalement du nettoyage après échec de copie](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L572)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
