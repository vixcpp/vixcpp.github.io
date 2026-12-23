# vix::files::DirectoryIterator::close

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Déclaré dans `<vix/files/DirectoryIterator.hpp>`

```cpp
[[nodiscard]] vix::Result<void> close();
```

Ferme l’itérateur de répertoire.

Réussite si la fermeture se termine, ou une `Error` si la fermeture native échoue.

Libère les ressources liées au parcours du répertoire.

La fermeture est idempotente pour un itérateur valide :

- Le premier appel libère ses ressources.

- Les appels suivants réussissent si aucune erreur de fermeture antérieure n’a été enregistrée.

- Une erreur de fermeture enregistrée est conservée.

Après la fermeture, `is_open()` renvoie `false`.

L’itérateur doit conserver un état de propriété valide.

Appeler `close()` sur un itérateur déplacé viole le contrat et termine le processus.

Appeler `next()` après `close()` viole le contrat de l’itérateur.

Fermer explicitement un itérateur permet à l’application d’observer les erreurs de fermeture qu’un destructeur ne peut pas signaler.

La fermeture exige un accès exclusif à cet itérateur. Ne l’appelez pas simultanément avec `next()`, un autre `close()`, un déplacement ou la destruction. Elle ne modifie ni ne supprime les entrées du système de fichiers. Une erreur renvoyée laisse néanmoins l’itérateur fermé localement ; les fermetures répétées renvoient l’erreur enregistrée.

## Exemple

```cpp
auto closed = iterator.close();

if (!closed)
{
    // Preserve closed.error() for reporting.
}
```

## Code source

- [DirectoryIterator.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp#L314)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L376)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L434)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`vix::Result`](/docs/standard/results-errors/)
