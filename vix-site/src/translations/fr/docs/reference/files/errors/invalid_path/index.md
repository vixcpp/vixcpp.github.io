# vix::files::errors::invalid_path

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto invalid_path = ErrorIdentity::define<"vix.files">(4);
```

Un chemin de système de fichiers fourni est invalide.

Le chemin ne peut pas être accepté pour l’opération demandée.

Domaine : `vix.files`. Code : `4`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

La conversion du chemin ou un fournisseur peut refuser le chemin fourni. Vérifiez le chemin et les règles de la cible avant de réessayer.

`Path::from_utf8()` refuse les octets NUL intégrés avec les deux fournisseurs. Le parcours d’un répertoire refuse un chemin vide. Windows peut aussi signaler cette identité si le texte UTF-8 ne peut pas être converti en chemin natif. Un chemin contenant du texte UTF-8 invalide relève de l’identité distincte [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/).

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Vérifiez la conversion d’un chemin avant de transmettre sa valeur à une opération sur le système de fichiers :

```cpp
auto path = vix::files::Path::from_utf8(name);

if (!path && path.error().identity() == vix::files::errors::invalid_path)
{
    // Reject this path input.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L94)
- [FilesWindows.cpp : traduction Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L46)
- [FilesPosix.cpp : conversion des chemins](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L160)
- [FilesWindows.cpp : conversion des chemins](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L212)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
