# vix::files::errors::write_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto write_failed = ErrorIdentity::define<"vix.files">(13);
```

Une opération d’écriture dans le fichier a échoué.

Un échec d’écriture ne signifie pas nécessairement qu’aucun octet n’a été écrit.

Domaine : `vix.files`. Code : `13`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une écriture peut échouer après que des octets précédents ont modifié la destination. Examinez ou supprimez la destination partielle selon la politique de l’application.

`File::write_some()` utilise cette identité comme valeur de repli après un échec d’écriture native. Une erreur native reconnue peut être traduite en une identité plus précise. Un appel en échec ne renvoie pas de nombre d’octets ; des appels antérieurs réussis peuvent déjà avoir modifié le fichier. L’opération de plus haut niveau `write_all()` peut elle aussi laisser une destination partielle après un résultat en échec.

## Exemple

Vérifiez chaque écriture de bas niveau avant d’avancer dans la vue sur les données d’entrée :

```cpp
auto written = file.write_some(bytes);

if (!written && written.error().identity() == vix::files::errors::write_failed)
{
    // Apply the application's partial-destination policy.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L174)
- [FilesPosix.cpp : écriture POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L260)
- [FilesWindows.cpp : écriture Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L295)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
