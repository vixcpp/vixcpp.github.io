# vix::files::File::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
File &operator=(const File &) = delete;

File &operator=(File &&) = delete;
```

Les affectations par copie et par déplacement sont toutes deux supprimées. Un `File` possède exclusivement un descripteur natif ; un `File` déjà construit ne peut pas recevoir un autre descripteur par affectation. La construction par déplacement est l’opération prévue pour transférer cette propriété.

## Exemple

Les propriétés du type expriment ces deux restrictions :

```cpp
static_assert(!std::is_copy_assignable_v<vix::files::File>);
static_assert(!std::is_move_assignable_v<vix::files::File>);
```

Incluez `<type_traits>` pour cet extrait.

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L143)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`File`](/docs/reference/files/types/file/)
