# vix::files::Path::to_utf8

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] vix::Result<std::string> to_utf8() const;
```

Convertit le chemin en texte UTF-8.

Le chemin sous forme de chaîne UTF-8, ou une `Error` si une conversion sans perte est impossible.

Cette opération sert à obtenir une représentation UTF-8 valide du chemin.

Un chemin obtenu du système de fichiers peut contenir des noms natifs impossibles à représenter en UTF-8.

La chaîne renvoyée possède son texte et peut survivre au `Path`. Cet appel n’interroge pas le système de fichiers ; il convertit la représentation stockée. Lorsque la conversion est impossible, les fournisseurs actuels signalent [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/). [`display()`](/docs/reference/files/types/path/display/) fournit un texte de diagnostic, mais ne permet pas un aller-retour équivalent.

## Exemple

Étant donné un `Path path` :

```cpp
auto text = path.to_utf8();

if (text)
{
    std::string name = text.take();
    // Use the valid UTF-8 text.
}
```

Incluez `<string>` pour cet extrait.

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L198)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L166)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L219)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`vix::Result`](/docs/standard/results-errors/)
