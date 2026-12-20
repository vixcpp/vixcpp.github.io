# vix::files::errors::not_same_filesystem

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_same_filesystem = ErrorIdentity::define<"vix.files">(21);
```

Les chemins se trouvent sur des systèmes de fichiers différents.

Cette identité concerne les opérations qui exigent que les deux chemins appartiennent au même système de fichiers.

Domaine : `vix.files`. Code : `21`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

`rename_replace()` exige un seul système de fichiers. Une copie suivie d’une suppression constitue une autre procédure, non atomique, avec des effets d’échec distincts.

L’implémentation POSIX associe explicitement `EXDEV` à cette identité pour `rename_replace()`. Windows y associe les erreurs natives et standard de système de fichiers correspondantes. Cette identité signale l’échec d’une condition requise pour le renommage, pas un déplacement réussi entre systèmes de fichiers.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Traitez un renommage qui ne peut pas franchir la limite d’un système de fichiers :

```cpp
auto renamed = vix::files::rename_replace(
    source,
    destination,
    vix::files::RenameOptions::replace());

if (!renamed && renamed.error().identity() == vix::files::errors::not_same_filesystem)
{
    // Choose a different workflow if cross-filesystem transfer is required.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L238)
- [FilesPosix.cpp : renommage entre systèmes de fichiers](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L530)
- [FilesWindows.cpp : traduction Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L69)
- [FilesWindows.cpp : renommage Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L576)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
