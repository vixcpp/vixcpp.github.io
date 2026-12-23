# vix::files::DirectoryIterator::DirectoryIterator

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Déclaré dans `<vix/files/DirectoryIterator.hpp>`

```cpp
DirectoryIterator() = delete;

DirectoryIterator(const DirectoryIterator &) = delete;

DirectoryIterator(DirectoryIterator &&) noexcept;
```

Les constructions par défaut et par copie sont supprimées. Obtenez un itérateur avec [`vix::files::iterate()`](/docs/reference/files/functions/iterate/), puis prélevez la valeur propriétaire du résultat. La construction par déplacement transfère l’état du répertoire. L’itérateur déplacé renvoie `false` avec `is_open()`, mais appeler `next()` ou `close()` sur lui viole le contrat.

## Exemple

Étant donné un `DirectoryIterator iterator` valide :

```cpp
vix::files::DirectoryIterator moved{std::move(iterator)};
```

Incluez `<utility>` pour `std::move`. Fermez explicitement `moved` si son résultat de fermeture importe.

## Code source

- [DirectoryIterator.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp#L140)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L372)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L430)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/)
