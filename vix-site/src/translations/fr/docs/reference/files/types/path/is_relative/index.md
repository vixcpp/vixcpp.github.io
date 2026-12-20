# vix::files::Path::is_relative

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] bool is_relative() const noexcept;
```

Vérifie si le chemin est relatif.

`true` si le chemin n’est pas absolu.

Un chemin vide est considéré comme relatif.

Pour les fournisseurs actuels, cette méthode est le complément logique de [`is_absolute()`](/docs/reference/files/types/path/is_absolute/). Il s’agit d’un test lexical ; il ne résout pas le répertoire de travail du processus et n’établit aucun confinement. Un chemin relatif contenant `..` peut sortir d’un répertoire de base après une jonction.

## Exemple

Étant donné un `Path path` :

```cpp
if (path.is_relative())
{
    // Check any additional path policy before using this value.
}
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L268)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L174)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L235)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
