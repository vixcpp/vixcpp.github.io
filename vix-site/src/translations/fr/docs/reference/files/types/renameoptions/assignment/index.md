# vix::files::RenameOptions::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
RenameOptions &operator=(const RenameOptions &) = default;

RenameOptions &operator=(RenameOptions &&) noexcept = default;
```

Les affectations par copie et par déplacement sont générées par défaut. Toutes deux renvoient une référence à la destination. `RenameOptions` possède actuellement une seule politique publique, `replace()` ; l’affectation n’accède pas au système de fichiers. Coordonnez l’affectation avec les autres accès au même objet.

## Exemple

```cpp
auto options = vix::files::RenameOptions::replace();
options = vix::files::RenameOptions::replace();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L476)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
