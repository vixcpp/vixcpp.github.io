# vix::files::errors::rename_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto rename_failed = ErrorIdentity::define<"vix.files">(18);
```

Le renommage d’une entrée du système de fichiers a échoué.

Domaine : `vix.files`. Code : `18`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Un renommage natif peut échouer sans garantie portable d’atomicité. Examinez les deux noms avant de décider de réessayer.

`rename_replace()` utilise cette identité comme valeur de repli après l’échec d’un renommage natif. Le fournisseur POSIX signale [`not_same_filesystem`](/docs/reference/files/errors/not_same_filesystem/) pour `EXDEV` ; les erreurs Windows reconnues peuvent aussi recevoir des identités plus précises. Un résultat en échec n’établit aucun état portable des deux chemins après l’opération.

## Exemple

Conservez les deux chemins afin de les examiner si le remplacement échoue :

```cpp
auto renamed = vix::files::rename_replace(
    source,
    destination,
    vix::files::RenameOptions::replace());

if (!renamed && renamed.error().identity() == vix::files::errors::rename_failed)
{
    // Inspect source and destination before retrying.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L209)
- [FilesPosix.cpp : renommage POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L530)
- [FilesWindows.cpp : renommage Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L576)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
