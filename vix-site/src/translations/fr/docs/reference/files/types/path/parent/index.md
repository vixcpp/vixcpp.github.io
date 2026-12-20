# vix::files::Path::parent

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::optional<Path> parent() const;
```

Renvoie la partie parent du chemin.

Le `Path` parent, ou `std::nullopt` si aucune partie parent n’est disponible.

Un chemin réduit à un nom de fichier peut ne pas avoir de parent.

Le `Path` renvoyé, lorsqu’il existe, possède sa représentation. Cette extraction est lexicale ; elle n’examine ni n’ouvre le répertoire parent. Le traitement des séparateurs suit le fournisseur : ne supposez donc pas des résultats identiques pour toutes les écritures sous POSIX et Windows.

## Exemple

Étant donné un `Path path` :

```cpp
auto directory = path.parent();

if (directory)
{
    // The value owns the parent path text.
}
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L371)
- [FilesPosix.cpp : extraction POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L209)
- [FilesWindows.cpp : extraction Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L247)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
