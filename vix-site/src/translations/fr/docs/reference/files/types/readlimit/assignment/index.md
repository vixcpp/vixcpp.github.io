# vix::files::ReadLimit::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
ReadLimit &operator=(const ReadLimit &) = default;

ReadLimit &operator=(ReadLimit &&) noexcept = default;
```

Les affectations par copie et par déplacement sont générées par défaut. Toutes deux remplacent le nombre d’octets stocké, renvoient une référence à l’objet affecté et n’accèdent pas au système de fichiers. Synchronisez l’affectation avec les autres accès au même objet `ReadLimit`.

## Exemple

```cpp
vix::files::ReadLimit limit{4096};
limit = vix::files::ReadLimit{8192};
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L274)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Lecture des fichiers](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
