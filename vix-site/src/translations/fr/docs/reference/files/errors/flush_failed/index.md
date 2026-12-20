# vix::files::errors::flush_failed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto flush_failed = ErrorIdentity::define<"vix.files">(15);
```

Le vidage des données du fichier a échoué.

Domaine : `vix.files`. Code : `15`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

`File::flush()` peut signaler l’échec d’une demande de synchronisation native. La durabilité n’est alors pas établie ; le fichier reste ouvert et l’appelant doit le fermer.

Les fournisseurs actuels utilisent `fsync` sous POSIX et `_commit` sous Windows. Un échec natif reconnu peut recevoir une identité Files plus précise : traitez donc tout `Result` en échec, pas seulement cette identité de repli. L’appel de `flush()` sur un `File` ouvert en lecture seule réussit sans demande de synchronisation.

## Exemple

Vérifiez le résultat de la synchronisation avant de considérer les données écrites comme vidées :

```cpp
auto flushed = file.flush();

if (!flushed)
{
    if (flushed.error().identity() == vix::files::errors::flush_failed)
    {
        // The native synchronization request failed with this fallback identity.
    }

    // Handle other Files identities reported by the provider as well.
}
```

Voir [Écriture des fichiers](/docs/domains/files/writing-files/) pour les limites de durabilité des fichiers et des répertoires.

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L188)
- [FilesPosix.cpp : synchronisation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L284)
- [FilesWindows.cpp : synchronisation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L317)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
