# vix::files::create_directory

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> create_directory(
    const Path &path);
```

Crée le dernier composant du répertoire. Les parents doivent déjà exister et une cible existante constitue une erreur.

## Paramètres

- `path`: Chemin du répertoire à créer.

## Valeur de retour

Réussite lorsque la création est terminée, ou `Error` si elle échoue.

L’appel est synchrone et emprunte `path` jusqu’à son retour. Il ne crée pas les parents manquants. Les permissions natives, l’état du système de fichiers et les modifications concurrentes de l’espace des noms peuvent influencer le résultat. Un appel réussi ne garantit pas la durabilité de la nouvelle entrée de répertoire après un incident.

## Exemple

Vérifiez le résultat avant d’utiliser le nouveau répertoire :

```cpp
auto created = vix::files::create_directory(path);

if (!created)
{
    // An existing entry or missing parent is one possible cause.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L429)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L335)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L401)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
