# vix::files::operator==

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
friend bool operator==(const Path &, const Path &) noexcept;
```

Compare deux chemins pour déterminer s’ils sont égaux.

`left` : premier chemin. `right` : second chemin.

`true` si leurs représentations stockées sont égales, `false` sinon.

L’égalité est lexicale et n’établit pas que deux chemins désignent le même objet du système de fichiers.

Cette comparaison ne résout ni les écritures équivalentes, ni les liens symboliques, ni les règles de casse du système de fichiers.

Les fournisseurs actuels comparent les représentations stockées octet par octet. L’appel n’interroge pas le système de fichiers. Deux chemins peuvent être inégaux tout en désignant le même objet, ou être égaux alors que l’objet portant ce nom change avec le temps.

## Exemple

Étant donné deux valeurs `Path` :

```cpp
bool same_spelling = (left == right);
```

Utilisez une opération tenant compte du système de fichiers lorsque l’identité de l’objet importe ; l’égalité lexicale est insuffisante.

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L451)
- [FilesPosix.cpp : comparaison POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L157)
- [FilesWindows.cpp : comparaison Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L209)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
