# vix::files::errors::not_a_directory

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_a_directory = ErrorIdentity::define<"vix.files">(8);
```

La cible n’est pas un répertoire.

Domaine : `vix.files`. Code : `8`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Le parcours ou la création de répertoires, ainsi que la résolution native d’un chemin, peuvent signaler cette identité. Examinez les composants requis du chemin avant de réessayer.

`create_directories()` la signale lorsqu’un composant existant n’est pas un répertoire. Une opération native sur un chemin peut aussi la signaler si elle rencontre un tel composant pendant le parcours. Sous POSIX, `exists()` peut plutôt renvoyer `false` pour `ENOTDIR` ; une vérification d’absence n’établit donc pas que tous les composants parents sont des répertoires.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Vérifiez la création du répertoire avant d’utiliser le chemin comme répertoire :

```cpp
auto created = vix::files::create_directories(path);

if (!created && created.error().identity() == vix::files::errors::not_a_directory)
{
    // Inspect the existing path components.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L128)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L50)
- [FilesWindows.cpp : traduction Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L65)
- [FilesPosix.cpp : création de répertoire](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L340)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
