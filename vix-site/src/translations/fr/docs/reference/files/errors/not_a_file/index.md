# vix::files::errors::not_a_file

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_a_file = ErrorIdentity::define<"vix.files">(7);
```

La cible n’est pas un fichier du type attendu.

Domaine : `vix.files`. Code : `7`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

L’ouverture ou la copie d’une source qui n’est pas un fichier ordinaire peut signaler cette identité. Choisissez un fichier ordinaire ou une autre opération.

`open()` vérifie qu’un descripteur ouvert avec succès désigne un fichier ordinaire. La traduction native associe aussi `EISDIR` sous POSIX et les erreurs correspondantes sous Windows à cette identité. Cette vérification ne transforme pas une ressource d’un autre type en `File` utilisable.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Vérifiez le résultat de l’ouverture d’un fichier existant :

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (!opened && opened.error().identity() == vix::files::errors::not_a_file)
{
    // Select a regular file for this operation.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L121)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L51)
- [FilesWindows.cpp : traduction Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L66)
- [FilesPosix.cpp : vérification du fichier ordinaire](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L310)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
