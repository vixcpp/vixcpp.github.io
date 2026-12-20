# vix::files::Path::extension

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::optional<Path> extension() const;
```

Renvoie l’extension du nom de fichier.

L’extension sous forme de `Path`, ou `std::nullopt` si aucune extension n’existe.

L’extension inclut son point initial.

Un point initial seul n’indique pas nécessairement une extension.

L’extraction de l’extension est lexicale et n’examine pas le contenu du fichier.

Le `Path` renvoyé possède le suffixe extrait. Un nom commençant par un seul point, comme `.profile`, n’a pas d’extension pour les fournisseurs actuels ; un point final peut lui-même être renvoyé comme extension. Ni la présence ni l’absence d’un suffixe ne prouvent le format ou le type de contenu d’un fichier. La méthode n’accède pas au système de fichiers.

## Exemple

Étant donné un `Path path` :

```cpp
auto suffix = path.extension();

if (suffix)
{
    auto text = suffix->to_utf8();
    // Check text before using the suffix.
}
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L433)
- [FilesPosix.cpp : extraction POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L227)
- [FilesWindows.cpp : extraction Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L259)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
