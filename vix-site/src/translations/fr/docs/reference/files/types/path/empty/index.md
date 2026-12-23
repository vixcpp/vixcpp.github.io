# vix::files::Path::empty

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] bool empty() const noexcept;
```

Vérifie si le chemin est vide.

`true` si le chemin stocké ne contient aucun caractère, `false` sinon.

Un chemin vide est distinct du répertoire courant représenté par « . ».

La méthode n’examine que la représentation du chemin stockée et n’effectue aucune opération sur le système de fichiers. Elle n’établit pas l’existence d’une entrée. Un chemin vide peut être créé avec `from_utf8("")` ; certaines opérations peuvent le refuser.

## Exemple

```cpp
auto path = vix::files::Path::from_utf8("");

if (path && path.value().empty())
{
    // This value contains no path characters.
}
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L240)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L172)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L225)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
