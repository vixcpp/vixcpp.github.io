# vix::files::errors::permission_denied

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto permission_denied = ErrorIdentity::define<"vix.files">(3);
```

L’accès demandé au système de fichiers a été refusé.

Domaine : `vix.files`. Code : `3`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

L’ouverture native, le parcours, la consultation des métadonnées et les modifications peuvent signaler cette identité. Vérifiez les droits de l’application et les permissions de la cible au lieu de traiter cette situation comme une absence.

Le fournisseur POSIX actuel traduit `EACCES`, `EPERM` et, lorsqu’il existe, `ENOTCAPABLE`. Windows traduit les erreurs de refus d’accès et de privilèges. Cette identité ne distingue pas toutes les causes sous-jacentes liées aux permissions ou aux capacités ; le message d’erreur complet peut contenir un contexte natif utile.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Vérifiez le résultat de l’ouverture d’un fichier existant :

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (!opened && opened.error().identity() == vix::files::errors::permission_denied)
{
    // Report denied access without treating the file as absent.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L85)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L45)
- [FilesWindows.cpp : traduction Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L43)
- [FilesWindows.cpp : traductions du système de fichiers et de Win32](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L77)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
