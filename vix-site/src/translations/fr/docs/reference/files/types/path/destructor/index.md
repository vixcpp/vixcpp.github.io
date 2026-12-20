# vix::files::Path::~Path

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
~Path() = default;
```

Détruit la représentation du chemin possédée. Un `Path` ne possède aucun handle ouvert du système de fichiers ; sa destruction ne supprime donc aucune entrée et n’attend aucune opération sur le système de fichiers. La destruction exige un accès exclusif à cet objet ; les opérations qui lui empruntent une référence doivent avoir terminé.

## Exemple

Copiez une valeur lorsqu’elle doit survivre à un autre objet chemin :

```cpp
vix::files::Path saved{path};
```

La copie reste utilisable après la destruction de `path`.

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L135)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
