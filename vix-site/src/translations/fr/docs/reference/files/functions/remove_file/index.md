# vix::files::remove_file

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> remove_file(
    const Path &path);
```

Supprime une entrée qui n’est pas un répertoire. Le contrat prévu supprime un lien symbolique final lui-même, pas sa cible. Aucune annulation des modifications n’est prévue.

## Paramètres

- `path`: Chemin de l’entrée à supprimer.

## Valeur de retour

Réussite lorsque la suppression est terminée, ou `Error` si elle échoue.

L’appel est synchrone et emprunte `path` jusqu’à son retour. POSIX vérifie l’entrée avec `lstat`, puis la supprime avec `unlink` ; Windows examine l’entrée finale avec `symlink_status` avant d’appeler `std::filesystem::remove`. Les deux fournisseurs refusent un répertoire. L’examen et la suppression distincts peuvent entrer en concurrence avec d’autres modifications de l’espace des noms ; coordonnez l’accès aux chemins si l’identité exacte de l’objet supprimé importe. La réussite n’implique ni effacement sécurisé ni durabilité après incident.

## Exemple

Vérifiez la suppression d’un fichier contrôlé par l’application :

```cpp
auto removed = vix::files::remove_file(path);

if (!removed)
{
    // Handle the failure without assuming the path is still unchanged.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L542)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L420)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L481)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Suppression](/docs/domains/files/removing/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
