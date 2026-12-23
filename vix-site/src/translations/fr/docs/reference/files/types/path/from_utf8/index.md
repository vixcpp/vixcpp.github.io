# vix::files::Path::from_utf8

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] static vix::Result<Path> from_utf8(std::string_view value);
```

Crée un chemin à partir d’un texte UTF-8.

`value` : chaîne de chemin encodée en UTF-8.

Un `Path` en cas de réussite, ou une `Error` si le chemin fourni ne peut pas être accepté.

L’entrée doit contenir un UTF-8 valide et ne doit comporter aucun caractère NUL intégré.

Sous Windows, le chemin doit également pouvoir être converti dans la représentation native des chemins Windows.

Une chaîne vide est acceptée.

Cette fonction ne vérifie pas si le chemin existe.

La vue d’entrée n’est empruntée que pendant l’appel ; le `Path` renvoyé possède sa représentation. Il s’agit d’une construction lexicale, pas d’une vérification des permissions, de l’existence ou du confinement. Un NUL intégré est signalé par [`invalid_path`](/docs/reference/files/errors/invalid_path/) ; un UTF-8 invalide par [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/). L’opération ultérieure sur le système de fichiers peut encore échouer.

## Exemple

```cpp
auto parsed = vix::files::Path::from_utf8("notes/report.txt");

if (parsed)
{
    vix::files::Path path = parsed.take();
    // The value owns its path text; no filesystem access has occurred.
}
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L170)
- [FilesPosix.cpp : validation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L160)
- [FilesWindows.cpp : validation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L212)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
