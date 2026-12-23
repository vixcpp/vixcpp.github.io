# vix::files::errors::name_too_long

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto name_too_long = ErrorIdentity::define<"vix.files">(25);
```

Un chemin ou un nom dépasse une limite prise en charge.

Domaine : `vix.files`. Code : `25`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Un composant du chemin ou le chemin complet a dépassé une limite native. Choisissez un nom plus court ; les limites dépendent de la plateforme et du système de fichiers.

Cette identité traduit `ENAMETOOLONG` sous POSIX et les erreurs correspondantes de la bibliothèque C, du système de fichiers standard ou de Win32 sous Windows. `Path::from_utf8()` ne garantit pas qu’un chemin respecte toutes les limites natives des systèmes de fichiers ; une opération ultérieure peut échouer.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Examinez le résultat d’une requête de métadonnées avant d’utiliser le chemin :

```cpp
auto metadata = vix::files::info(path);

if (!metadata && metadata.error().identity() == vix::files::errors::name_too_long)
{
    // Choose a name that fits the target filesystem.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L268)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L55)
- [FilesWindows.cpp : traductions du système de fichiers et de Win32](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L77)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
