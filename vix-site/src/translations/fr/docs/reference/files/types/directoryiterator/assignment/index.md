# vix::files::DirectoryIterator::operator=

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Déclaré dans `<vix/files/DirectoryIterator.hpp>`

```cpp
DirectoryIterator &operator=(const DirectoryIterator &) = delete;

DirectoryIterator &operator=(DirectoryIterator &&) = delete;
```

Les affectations par copie et par déplacement sont supprimées. Un itérateur possède l’état d’un parcours de répertoire et ne peut pas remplacer cet état par affectation. La construction par déplacement est l’opération prévue pour transférer cette propriété.

## Exemple

Les propriétés du type expriment ces deux restrictions d’affectation :

```cpp
static_assert(!std::is_copy_assignable_v<vix::files::DirectoryIterator>);
static_assert(!std::is_move_assignable_v<vix::files::DirectoryIterator>);
```

Incluez `<type_traits>` pour cet extrait.

## Code source

- [DirectoryIterator.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/DirectoryIterator.hpp#L152)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/)
