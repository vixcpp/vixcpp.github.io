# vix::files::DirectoryIterator::next

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Déclaré dans `<vix/files/DirectoryIterator.hpp>`

```cpp
[[nodiscard]] vix::Result<std::optional<DirectoryEntry>> next();
```

Obtient l’entrée suivante du répertoire.

Un `Result` contenant :

- Un `DirectoryEntry` si une entrée est disponible.

- `std::nullopt` lorsque le parcours est terminé.

- Une `Error` si le parcours échoue.

Avance dans le répertoire et renvoie une entrée à la fois.

L’entrée renvoyée contient son chemin et une classification approximative de son type.

Les entrées « . » et « .. » sont exclues.

L’itérateur doit être ouvert.

Appeler `next()` sur un itérateur fermé ou déplacé termine le processus.

Un résultat de fin de répertoire réussi n’est pas une erreur et ne ferme pas automatiquement l’itérateur.

L’ordre des entrées dépend de la plateforme.

`next()` est synchrone et peut bloquer pendant les opérations natives sur le répertoire. Chaque entrée obtenue avec succès est renvoyée comme valeur `DirectoryEntry` propriétaire. Un `Result` échoué est distinct d’un `std::nullopt` réussi ; traitez séparément les erreurs et la fin normale du parcours. N’appelez pas `next()` simultanément sur le même itérateur et ne le faites pas entrer en concurrence avec sa fermeture, son déplacement ou sa destruction.

## Exemple

```cpp
auto result = iterator.next();

if (!result)
{
    // Handle an iteration error.
}
else if (!result.value())
{
    // End of directory; close() is still needed to observe a close error.
}
else
{
    auto entry = result.take();
    // The DirectoryEntry owns its path value.
}
```

## Code source

- [DirectoryIterator.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/DirectoryIterator.hpp#L265)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L390)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L442)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/)
- [`vix::Result`](/docs/standard/results-errors/)
