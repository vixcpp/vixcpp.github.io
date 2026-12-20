# vix::files::Path::display

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::string display() const;
```

Renvoie une représentation affichable du chemin.

Une chaîne adaptée à l’affichage dans les diagnostics.

Les octets situés hors de l’ASCII imprimable sont représentés par des séquences d’échappement hexadécimales.

Cela permet d’afficher le contenu d’un chemin natif sans exiger un UTF-8 valide.

La représentation d’affichage ne sert pas à reconstruire un chemin ni à effectuer des opérations sur le système de fichiers.

Utilisez `to_utf8()` lorsque vous avez besoin du texte réel du chemin en UTF-8.

La chaîne `std::string` renvoyée possède ses octets. Cette opération n’interroge pas le système de fichiers. Sa représentation échappée sert aux diagnostics ; ne la repassez pas à `from_utf8()` comme si elle désignait le même chemin.

## Exemple

Étant donné un `Path path` :

```cpp
std::string label = path.display();
```

Incluez `<string>` pour cet extrait.

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L228)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L171)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L224)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
