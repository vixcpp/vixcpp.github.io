# vix::files::DirectoryIterator::is_open

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Déclaré dans `<vix/files/DirectoryIterator.hpp>`

```cpp
[[nodiscard]] bool is_open() const noexcept;
```

Vérifie si l’itérateur est ouvert.

`true` si l’itérateur possède un parcours de répertoire ouvert, `false` sinon.

Renvoie `false` après `close()` ou après le transfert de propriété à un autre itérateur.

Atteindre la fin du parcours ne fait pas nécessairement renvoyer `false` à `is_open()`.

Cette valeur décrit la propriété locale de la ressource, pas la présence d’une autre entrée ni la réussite du prochain `next()`. Ne faites pas entrer cette lecture en concurrence avec une fermeture, un déplacement ou une destruction du même itérateur.

## Exemple

```cpp
if (iterator.is_open())
{
    // The iterator still owns an open traversal resource.
}
```

## Code source

- [DirectoryIterator.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp#L205)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L375)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L433)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
