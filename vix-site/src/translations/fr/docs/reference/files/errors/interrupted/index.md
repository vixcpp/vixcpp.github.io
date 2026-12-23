# vix::files::errors::interrupted

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto interrupted = ErrorIdentity::define<"vix.files">(27);
```

Une opération sur le système de fichiers a été interrompue.

Cette identité ne représente pas un achèvement par annulation Vix.

Domaine : `vix.files`. Code : `27`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une opération native a été interrompue. Files ne réessaie pas automatiquement les lectures ou écritures POSIX ; déterminez pour chaque opération s’il est sûr de réessayer.

Le fournisseur POSIX peut traduire un appel natif interrompu en cette identité. Le fournisseur Windows n’établit pas de correspondance équivalente pour chaque opération. Une identité de repli propre à l’opération peut être signalée à la place.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Examinez une lecture avant de décider s’il faut la réessayer :

```cpp
auto received = file.read_some(buffer);

if (!received && received.error().identity() == vix::files::errors::interrupted)
{
    // Decide whether a new read is appropriate for this workflow.
}
```

Ne considérez pas cette identité comme la confirmation qu’une procédure comportant plusieurs opérations n’a produit aucun effet de bord.

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L285)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L59)
- [FilesPosix.cpp : appels de lecture et d’écriture](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L252)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
