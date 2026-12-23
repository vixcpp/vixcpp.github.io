# vix::files::operator!=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
friend bool operator!=(const Path &, const Path &) noexcept;
```

Compare deux chemins pour déterminer s’ils sont différents.

`left` : premier chemin. `right` : second chemin.

`true` si les représentations stockées des chemins diffèrent, `false` sinon.

L’implémentation renvoie la négation de l’[`operator==`](/docs/reference/files/types/path/equality/) lexical. Elle n’effectue aucune recherche dans le système de fichiers. Des écritures différentes peuvent désigner le même objet, et des écritures égales ne réservent pas cet objet.

## Exemple

Étant donné deux valeurs `Path` :

```cpp
bool different_spelling = (left != right);
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L464)
- [FilesPosix.cpp : comparaison POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L158)
- [FilesWindows.cpp : comparaison Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L210)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
