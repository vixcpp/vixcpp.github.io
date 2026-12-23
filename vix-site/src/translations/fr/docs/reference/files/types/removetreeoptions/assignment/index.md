# vix::files::RemoveTreeOptions::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
RemoveTreeOptions &operator=(const RemoveTreeOptions &) = default;

RemoveTreeOptions &operator=(RemoveTreeOptions &&) noexcept = default;
```

Les affectations par copie et par déplacement remplacent la valeur [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/) stockée et renvoient une référence à l’objet affecté. Aucune des deux n’accède au système de fichiers. Synchronisez l’affectation avec les autres accès au même objet d’options.

## Exemple

```cpp
auto options = vix::files::RemoveTreeOptions::require_existing();
options = vix::files::RemoveTreeOptions::ignore_missing();
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L534)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
