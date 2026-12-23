# vix::files::Path::is_absolute

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] bool is_absolute() const noexcept;
```

Vérifie si le chemin est absolu.

`true` si le chemin est absolu selon les règles de la plateforme.

Les chemins POSIX commençant par « / » sont absolus.

Windows reconnaît également les chemins pris en charge dont la racine est un lecteur, ainsi que les chemins commençant par un séparateur.

Il s’agit d’une classification lexicale, pas d’une vérification d’existence ou de sécurité. Le fournisseur Windows actuel renvoie `true` pour un chemin commençant par `/` ou `\`, même sans nom de lecteur ; il reconnaît également une lettre de lecteur suivie de `:` et d’un séparateur. Ne confondez pas ce résultat avec un chemin Windows canonique et entièrement qualifié.

## Exemple

Étant donné un `Path path` :

```cpp
if (path.is_absolute())
{
    // Apply the application's absolute-path policy.
}
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L256)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L173)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L226)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
