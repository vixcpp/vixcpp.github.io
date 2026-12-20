# vix::files::Path::lexically_normal

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] Path lexically_normal() const;
```

Renvoie un chemin normalisé lexicalement.

Un nouveau `Path` dont les composants sont normalisés.

La normalisation lexicale simplifie l’écriture du chemin, notamment les séparateurs redondants et les composants « . » ou « .. » lorsque c’est applicable.

Le `Path` d’origine reste inchangé.

La normalisation n’accède pas au système de fichiers et ne résout pas les liens symboliques.

Un chemin normalisé n’est pas nécessairement sûr à utiliser dans un répertoire soumis à des restrictions.

Le `Path` renvoyé possède sa représentation ; l’original reste inchangé. Les fournisseurs POSIX et Windows appliquent des règles lexicales différentes, et aucun ne vérifie les liens symboliques ni l’identité des objets du système de fichiers. En particulier, il est dangereux de considérer une chaîne normalisée comme une preuve de confinement lorsque l’espace de noms peut changer.

## Exemple

Étant donné un `Path path` :

```cpp
vix::files::Path normalized = path.lexically_normal();
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L304)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L175)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L236)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
