# vix::files::File::close

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<void> close();
```

Ferme le fichier et libère son descripteur.

Réussite si la fermeture réussit, ou une `Error` si l’opération native de fermeture échoue.

La fermeture libère la propriété du descripteur natif.

L’opération est idempotente :

- La fermeture d’un fichier ouvert tente la fermeture native.

- La fermeture d’un fichier déjà fermé réussit si aucune erreur de fermeture antérieure n’a été enregistrée.

- Si une tentative de fermeture précédente a échoué, les appels suivants renvoient l’erreur conservée.

Après une tentative de fermeture, le `File` ne possède plus le descripteur, même si l’opération native a signalé une erreur.

Vérifiez explicitement les erreurs de fermeture lorsqu’elles importent à l’application.

N’appelez pas `read_some()`, `write_some()`, `seek()`, `tell()` ou `flush()` après la fermeture du fichier.

`close()` est synchrone et peut signaler une erreur provenant de l’appel natif. Ensuite, `is_open()` vaut `false` même si la fermeture a échoué ; le même `File` ne peut pas réessayer de fermer ce descripteur. La méthode exige un accès exclusif à l’objet ; ne la faites entrer en concurrence avec aucun autre appel de membre ni avec la destruction.

## Exemple

Observez le résultat de la fermeture avant la destruction de l’objet :

```cpp
auto closed = file.close();

if (!closed)
{
    // Preserve closed.error() for reporting.
}
```

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/File.hpp#L492)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L291)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L324)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
