# vix::files::errors::copy_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto copy_failed = ErrorIdentity::define<"vix.files">(19);
```

La copie d’un fichier a échoué.

Depuis Vix 3.0.1, l’échec d’un transfert préparatoire préserve une destination préexistante. La publication ou le nettoyage peuvent toutefois échouer ; examinez l’erreur renvoyée et l’état du système de fichiers.

Domaine : `vix.files`. Code : `19`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une copie peut échouer pendant l’examen de la source, le transfert des octets ou la publication du résultat préparé. Les fournisseurs peuvent signaler une identité plus précise. Vix 3.0.0 possédait un chemin de nettoyage POSIX distinct qui pouvait supprimer une destination préexistante après un échec ; Vix 3.0.1 corrige ce comportement. Voir l’[historique de `copy_file()`](/docs/reference/files/functions/copy_file/#version-history).

## Exemple

Examinez l’identité renvoyée après l’échec d’une copie ; tous les échecs n’utilisent pas cette valeur de repli :

```cpp
auto copied = vix::files::copy_file(
    source, destination, vix::files::CopyOptions::create_new());

if (!copied && copied.error().identity() == vix::files::errors::copy_failed)
{
    // Inspect both paths before retrying or cleaning up.
}
```

Les limites actuelles de la copie sont décrites dans [Copie et renommage](/docs/domains/files/copying-and-renaming/).

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L219)
- [FilesPosix.cpp : préparation et transfert de la copie](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L474)
- [FilesWindows.cpp : préparation et transfert de la copie](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L526)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
