# vix::files::Path::Path

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
Path() = delete;

Path(const Path &);

Path(Path &&) noexcept;
```

La construction par défaut est supprimée. Utilisez [`from_utf8()`](/docs/reference/files/types/path/from_utf8/) pour créer un chemin à partir d’un texte UTF-8 validé, ou obtenez-en un depuis une opération Files. La construction par copie crée une valeur de chemin indépendante ; la construction par déplacement transfère sa représentation et porte `noexcept`. Aucun de ces constructeurs n’interroge le système de fichiers.

## Exemple

Étant donné un `Path path` valide :

```cpp
vix::files::Path copy{path};
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L100)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L149)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L201)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
