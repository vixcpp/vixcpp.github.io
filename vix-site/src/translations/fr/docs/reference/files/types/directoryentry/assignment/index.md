# vix::files::DirectoryEntry::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Déclaré dans `<vix/files/FileInfo.hpp>`

```cpp
DirectoryEntry &operator=(const DirectoryEntry &) = default;

DirectoryEntry &operator=(DirectoryEntry &&) noexcept = default;
```

L’affectation par copie remplace le chemin et l’indication de type stockés par les valeurs de la source. L’affectation par déplacement les transfère. Les deux surcharges renvoient une référence à l’entrée affectée et n’accèdent pas au système de fichiers. Ne lisez pas et n’affectez pas simultanément la même entrée sans synchronisation.

Une source déplacée reste un objet C++ valide, mais son chemin ne doit pas être utilisé comme une entrée découverte sans lui affecter une nouvelle valeur.

## Exemple

Étant donné deux valeurs `DirectoryEntry` :

```cpp
entry = other;
auto hint = entry.type_hint();
```

## Code source

- [FileInfo.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L306)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/)
