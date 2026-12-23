# vix::files::remove_directory

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> remove_directory(
    const Path &path);
```

Supprime un répertoire vide. Ne supprime pas son contenu de manière récursive.

## Paramètres

- `path`: Chemin du répertoire à supprimer.

## Valeur de retour

Réussite lorsque la suppression est terminée, ou `Error` si elle échoue.

L’appel est synchrone et emprunte `path` jusqu’à son retour. POSIX utilise `rmdir` ; Windows vérifie l’entrée finale avant de la supprimer. La suppression d’un répertoire non vide échoue normalement. Aucun des deux fournisseurs ne garantit de manière générale qu’une vérification préalable du chemin reste valide au début de la suppression. L’opération retire une entrée de répertoire, pas son contenu, et ne fournit ni effacement sécurisé ni durabilité après incident.

## Exemple

Supprimez un répertoire vide et examinez le résultat :

```cpp
auto removed = vix::files::remove_directory(path);

if (!removed)
{
    // The directory may be non-empty, absent, or inaccessible.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L571)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L428)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L491)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
