# vix::files::WriteOptions::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
WriteOptions &operator=(const WriteOptions &) = default;

WriteOptions &operator=(WriteOptions &&) noexcept = default;
```

Les affectations par copie et par déplacement remplacent la valeur [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/) stockée et renvoient une référence à l’objet affecté. Aucune des deux n’accède au système de fichiers. Synchronisez l’affectation avec les autres accès au même objet d’options.

## Exemple

```cpp
auto options = vix::files::WriteOptions::create_new();
options = vix::files::WriteOptions::replace_existing();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L362)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
