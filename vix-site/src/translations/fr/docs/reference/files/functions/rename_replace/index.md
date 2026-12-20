# vix::files::rename_replace

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> rename_replace(
    const Path &source,
    const Path &destination,
    RenameOptions options = RenameOptions::replace());
```

Demande un renommage natif avec remplacement, sous réserve des restrictions de la plateforme. La source et la destination doivent se trouver sur le même système de fichiers. Aucun repli implicite par copie puis suppression, ni aucune garantie universelle d’atomicité ou de persistance, n’est prévu. Voir [Copie et renommage](/docs/domains/files/copying-and-renaming/).

## Paramètres

- `source` : chemin de l’entrée existante.
- `destination` : chemin cible.
- `options` : politique de remplacement lors du renommage.

## Valeur de retour

Réussite lorsque le renommage est terminé, ou une `Error` s’il échoue.

L’appel est synchrone et emprunte les deux chemins jusqu’à son retour. `RenameOptions` est passé par valeur ; l’omettre demande `replace()`. POSIX utilise `rename` ; Windows utilise `MoveFileExW` avec les indicateurs de remplacement et d’écriture immédiate. Ces appels sont soumis à des restrictions différentes selon le système de fichiers, et l’indicateur Windows ne constitue pas une garantie portable de persistance en cas de panne. Après un échec, l’état de la source et de la destination dépend de la plateforme ; examinez-les avant de réessayer.

## Exemple

L’argument par défaut demande le remplacement :

```cpp
auto renamed = vix::files::rename_replace(source, destination);

if (!renamed)
{
    // Inspect both paths before choosing a recovery action.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L719)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L530)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L576)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Copie et renommage](/docs/domains/files/copying-and-renaming/)
- [`Path`](/docs/reference/files/types/path/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
