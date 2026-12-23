# vix::files::WriteOptions::WriteOptions

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Déclaré dans `<vix/files/Options.hpp>`

```cpp
WriteOptions() = delete;

WriteOptions(const WriteOptions &) = default;

WriteOptions(WriteOptions &&) noexcept = default;
```

La construction par défaut est supprimée. Les constructions par copie et par déplacement sont générées par défaut et préservent la valeur de politique de `WriteOptions` ; construire ou copier une option n’accède pas au système de fichiers.

Utilisez une fabrique nommée pour choisir la politique de destination. L’objet ne possède que cette valeur, ni fichier ni chemin. Après un déplacement, affectez une nouvelle valeur à la source avant de vous fier à sa politique.

## Exemple

```cpp
auto original = vix::files::WriteOptions::create_new();
vix::files::WriteOptions copy{original};
```

## Code source

- [Options.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L331)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Écriture des fichiers](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
