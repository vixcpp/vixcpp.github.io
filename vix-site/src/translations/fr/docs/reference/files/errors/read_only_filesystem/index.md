# vix::files::errors::read_only_filesystem

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto read_only_filesystem = ErrorIdentity::define<"vix.files">(24);
```

Le système de fichiers n’autorise pas les modifications.

Le système de fichiers cible est en lecture seule.

Domaine : `vix.files`. Code : `24`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Un système de fichiers en lecture seule a refusé une modification. Choisissez un espace de stockage accessible en écriture ou modifiez la configuration de déploiement.

Le fournisseur POSIX associe `EROFS` à cette identité. Le fournisseur Windows actuel n’établit pas de traduction équivalente ; une restriction d’écriture peut y être signalée par une autre identité Files.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Traitez le refus de créer un répertoire :

```cpp
auto created = vix::files::create_directory(path);

if (!created && created.error().identity() == vix::files::errors::read_only_filesystem)
{
    // Choose writable storage or report the deployment restriction.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L261)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L54)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
