# vix::files::Path::filename

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::optional<Path> filename() const;
```

Renvoie la partie nom de fichier du chemin.

Le dernier composant du nom de fichier, ou `std::nullopt` s’il n’est pas disponible.

Le nom de fichier est renvoyé comme `Path`, pas comme chaîne.

Utilisez `to_utf8()` pour obtenir du texte UTF-8.

Le `Path` renvoyé possède le composant et peut donc survivre au chemin d’origine. L’extraction est lexicale et n’interroge pas le système de fichiers. Le fournisseur POSIX actuel ignore les séparateurs `/` finaux lorsqu’il cherche le dernier composant ; le fournisseur Windows utilise `std::filesystem::path::filename()`, dont le comportement avec un séparateur final peut différer. Ne déduisez pas de l’existence du composant renvoyé que le fichier existe.

## Exemple

Étant donné un `Path path` :

```cpp
auto component = path.filename();

if (component)
{
    auto text = component->to_utf8();
    // Check text before using the filename.
}
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L400)
- [FilesPosix.cpp : extraction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L218)
- [FilesWindows.cpp : extraction Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L251)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
