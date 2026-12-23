# vix::files::errors::no_space

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto no_space = ErrorIdentity::define<"vix.files">(23);
```

L’espace libre du système de fichiers est insuffisant.

Domaine : `vix.files`. Code : `23`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une écriture ou une création peut avoir des effets partiels avant que l’épuisement du stockage soit signalé. Libérez de l’espace et examinez la destination avant de réessayer.

Les fournisseurs POSIX et Windows actuels traduisent en cette identité les erreurs natives reconnues de manque d’espace. Cette identité n’indique pas combien d’octets une opération de haut niveau en échec a pu écrire.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Vérifiez chaque écriture avant de poursuivre une boucle de transfert de fichier :

```cpp
auto written = file.write_some(bytes);

if (!written && written.error().identity() == vix::files::errors::no_space)
{
    // Inspect the destination before deciding whether to retry the workflow.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L252)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L53)
- [FilesWindows.cpp : traduction Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L45)
- [FilesWindows.cpp : traductions du système de fichiers et de Win32](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L77)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
