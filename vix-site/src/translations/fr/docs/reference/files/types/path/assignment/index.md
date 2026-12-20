# vix::files::Path::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
Path &operator=(const Path &);

Path &operator=(Path &&) noexcept;
```

L’affectation par copie remplace la représentation du chemin stockée par une copie indépendante. L’affectation par déplacement transfère cette représentation et porte la spécification `noexcept`. Les deux surcharges renvoient une référence à la destination et n’effectuent aucune recherche dans le système de fichiers. Un `Path` déplacé reste valide, mais sa valeur n’est pas spécifiée par le contrat public ; affectez-lui un nouveau chemin avant de vous y fier.

Ne lisez pas et n’affectez pas simultanément le même `Path` sans synchronisation.

## Exemple

Étant donné deux chemins valides :

```cpp
destination = source;
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L122)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
