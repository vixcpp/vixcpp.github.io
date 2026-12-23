# vix::files::errors::read_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto read_failed = ErrorIdentity::define<"vix.files">(12);
```

Une opération de lecture du fichier a échoué.

Domaine : `vix.files`. Code : `12`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une lecture peut échouer après des transferts antérieurs réussis. Conservez la progression de l’application et déterminez s’il convient de réessayer.

`File::read_some()` utilise cette identité comme valeur de repli lorsqu’une lecture native échoue. Une erreur native reconnue peut être traduite en une identité plus précise, comme [`interrupted`](/docs/reference/files/errors/interrupted/) sous POSIX. Un appel en échec ne renvoie pas de nombre d’octets ; les appels précédents réussis restent observables dans leurs propres résultats.

## Exemple

Vérifiez chaque lecture avant de traiter son tampon :

```cpp
auto received = file.read_some(buffer);

if (!received && received.error().identity() == vix::files::errors::read_failed)
{
    // Report or handle this native read failure.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L164)
- [FilesPosix.cpp : lecture POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L252)
- [FilesWindows.cpp : lecture Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L287)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
