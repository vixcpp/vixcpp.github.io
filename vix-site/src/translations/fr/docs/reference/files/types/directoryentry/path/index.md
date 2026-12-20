# vix::files::DirectoryEntry::path

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] const Path &path() const noexcept
{
    return path_;
}
```

Renvoie le chemin de l’entrée dans le système de fichiers.

Référence en lecture seule au `Path` stocké.

Le chemin identifie l’entrée découverte et non seulement son nom de fichier final.

Utilisez `Path::filename()` pour obtenir le dernier composant du chemin.

La référence renvoyée ne doit pas survivre à cet objet `DirectoryEntry`.

Elle ne doit pas non plus être conservée après l’affectation ou la destruction de cette même entrée. Copiez le `Path` s’il doit survivre à l’entrée ; coordonnez les accès concurrents selon les règles ordinaires de synchronisation C++.

## Exemple

Étant donné un `DirectoryEntry entry` :

```cpp
vix::files::Path saved = entry.path();
```

`saved` possède une valeur de chemin après la destruction de `entry`.

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L333)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
