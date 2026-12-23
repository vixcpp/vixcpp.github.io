# vix::files::DirectoryIterator::~DirectoryIterator

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Déclaré dans `<vix/files/DirectoryIterator.hpp>`

```cpp
~DirectoryIterator();
```

Détruit l’itérateur et libère ses ressources.

Tout parcours de répertoire encore ouvert est fermé pendant la destruction.

Le nettoyage par le destructeur ne signale pas les erreurs de fermeture opérationnelles.

Utilisez explicitement `close()` lorsque ces erreurs importent.

La destruction exige un accès exclusif à l’objet. Ne détruisez pas un itérateur pendant qu’un autre thread appelle `next()`, `close()` ou `is_open()` sur lui. Atteindre la fin du parcours ne libère pas la ressource avant la destruction ou une fermeture explicite.

## Exemple

Étant donné un itérateur renvoyé par `iterate()` :

```cpp
auto closed = iterator.close();

if (!closed)
{
    // Report the close error before the destructor runs.
}
```

## Code source

- [DirectoryIterator.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp#L187)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L374)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L432)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/)
