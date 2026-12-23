# vix::files::create_directories

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> create_directories(
    const Path &path);
```

Crée les composants de répertoire manquants et accepte ceux qui existent déjà. Un chemin vide est refusé. En cas d’échec, certains parents peuvent déjà avoir été créés.

## Paramètres

- `path`: Chemin du répertoire à créer.

## Valeur de retour

Réussite lorsque l’arborescence de répertoires existe, ou `Error` si la création échoue.

L’appel est synchrone et n’emprunte `path` que jusqu’à son retour. Les composants de répertoire existants sont acceptés. Un composant existant d’un autre type ou un parent inaccessible peut provoquer un échec. La création suit les règles du système de fichiers et de permissions de la plateforme ; l’appel ne fournit ni annulation des modifications ni mise à jour atomique de l’arborescence. Coordonnez les autres utilisateurs du même espace de noms si le chemin exact créé est important.

## Exemple

Créez une arborescence de répertoires en tenant compte d’un échec partiel :

```cpp
auto created = vix::files::create_directories(path);

if (!created)
{
    // Some parent directories may already have been created.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L462)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L341)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L408)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
