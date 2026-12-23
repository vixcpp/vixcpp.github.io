# vix::files::errors::not_found

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_found = ErrorIdentity::define<"vix.files">(1);
```

Le fichier ou répertoire demandé est introuvable.

Domaine : `vix.files`. Code : `1`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

La recherche d’un chemin ou une politique exigeant un fichier existant peut signaler cette identité. Ne traitez cette absence comme facultative que si l’opération appelée autorise cette réponse.

Les fournisseurs actuels traduisent les erreurs natives reconnues indiquant un fichier ou un chemin absent en cette identité. À l’inverse, `exists()` renvoie `false` pour une absence ordinaire. Une opération distincte peut tout de même échouer après une vérification d’existence réussie, car l’état du système de fichiers peut changer entre les appels.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Traitez un fichier d’entrée facultatif au niveau de l’opération :

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (!opened && opened.error().identity() == vix::files::errors::not_found)
{
    // Apply the application's missing-input policy.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L68)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L43)
- [FilesWindows.cpp : traduction Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L41)
- [FilesWindows.cpp : traductions du système de fichiers et de Win32](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L77)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
