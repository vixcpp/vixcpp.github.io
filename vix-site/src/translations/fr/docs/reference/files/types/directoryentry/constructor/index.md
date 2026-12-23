# vix::files::DirectoryEntry::DirectoryEntry

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
DirectoryEntry(Path path,
               DirectoryEntryTypeHint type_hint) noexcept;

DirectoryEntry(const DirectoryEntry &) = default;

DirectoryEntry(DirectoryEntry &&) noexcept = default;
```

Construit une entrée de répertoire.

`path` : chemin de l’entrée découverte. `type_hint` : type apparent de l’objet du système de fichiers.

Le `Path` fourni est stocké par valeur : l’entrée résultante possède donc son chemin indépendamment de l’appelant et de tout itérateur. L’indication de type est copiée. Les constructions par copie et par déplacement préservent les valeurs sans accéder au système de fichiers. L’interface publique de `DirectoryEntry` ne comporte pas de constructeur par défaut.

## Exemple

Étant donné un `Path path` valide :

```cpp
vix::files::DirectoryEntry entry{
    path,
    vix::files::DirectoryEntryTypeHint::regular};
```

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L288)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L237)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L274)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/)
- [`DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/)
