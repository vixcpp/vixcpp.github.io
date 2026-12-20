# vix::files::errors::remove_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto remove_failed = ErrorIdentity::define<"vix.files">(17);
```

La suppression d’une entrée du système de fichiers a échoué.

Domaine : `vix.files`. Code : `17`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une suppression peut échouer après la suppression d’autres entrées. Examinez les entrées restantes ; aucune annulation des modifications ni aucun effacement sécurisé ne sont fournis.

`remove_file()`, `remove_directory()` et `remove_tree()` peuvent utiliser cette identité comme valeur de repli propre à l’opération. Une condition native reconnue peut recevoir une identité plus précise. Il faut particulièrement examiner une suppression récursive après son échec, car des descendants peuvent déjà avoir disparu.

## Exemple

Vérifiez le résultat d’une suppression récursive avant de présumer que l’arborescence a disparu :

```cpp
auto removed = vix::files::remove_tree(
    path,
    vix::files::RemoveTreeOptions::require_existing());

if (!removed && removed.error().identity() == vix::files::errors::remove_failed)
{
    // Inspect any remaining entries before deciding how to recover.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L202)
- [FilesPosix.cpp : suppression récursive](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L429)
- [FilesWindows.cpp : opérations de suppression](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L480)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
