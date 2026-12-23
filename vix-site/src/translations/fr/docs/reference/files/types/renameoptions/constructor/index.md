# vix::files::RenameOptions::RenameOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
RenameOptions() = delete;

RenameOptions(const RenameOptions &) = default;

RenameOptions(RenameOptions &&) noexcept = default;
```

La construction par défaut est supprimée. Les constructions par copie et par déplacement sont générées par défaut et préservent la valeur de politique de `RenameOptions` ; construire ou copier une option n’accède pas au système de fichiers.

Utilisez `replace()` pour obtenir la seule politique actuellement prise en charge. Copier ou déplacer cette petite valeur d’option ne réserve aucun chemin de destination et n’effectue aucun renommage.

## Exemple

```cpp
auto original = vix::files::RenameOptions::replace();
vix::files::RenameOptions copy{original};
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L461)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
