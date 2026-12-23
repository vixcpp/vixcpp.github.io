# vix::files::errors::create_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto create_failed = ErrorIdentity::define<"vix.files">(16);
```

La création d’une entrée du système de fichiers a échoué.

Domaine : `vix.files`. Code : `16`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

La création d’un répertoire peut échouer après celle de plusieurs répertoires parents. Examinez l’arborescence avant de réessayer ou de la nettoyer.

## Exemple

Une création récursive de répertoires peut avoir progressé partiellement :

```cpp
auto created = vix::files::create_directories(path);

if (!created && created.error().identity() == vix::files::errors::create_failed)
{
    // Check which ancestors now exist before retrying.
}
```

Voir [Répertoires](/docs/domains/files/directories/) pour le comportement de la création et du parcours.

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L195)
- [FilesPosix.cpp : échecs de création de répertoire](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L338)
- [FilesWindows.cpp : échecs de création de répertoire](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L405)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
