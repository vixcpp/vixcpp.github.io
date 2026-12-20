# vix::files::errors::io_failure

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto io_failure = ErrorIdentity::define<"vix.files">(29);
```

Une opération d’entrée ou de sortie du système de fichiers a échoué.

Identifie un échec d’entrée ou de sortie lorsque le Domaine signale cette identité d’erreur générale.

Domaine : `vix.files`. Code : `29`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Un échec natif sans correspondance plus précise peut utiliser cette identité. Prévoyez le traitement d’un échec général au lieu de présumer une seule cause native.

Les fournisseurs POSIX et Windows l’utilisent comme valeur de repli pour plusieurs opérations natives, notamment le positionnement et les requêtes de métadonnées. Un fournisseur peut traduire une condition native reconnue en une identité Files plus précise. Cette identité seule ne détermine ni l’appel natif en échec ni sa cause ; conservez l’`Error` complète lorsque vous signalez un échec.

## Exemple

Traitez une requête de position en échec sans présumer que chaque échec porte cette identité de repli :

```cpp
auto position = file.tell();

if (!position)
{
    if (position.error().identity() == vix::files::errors::io_failure)
    {
        // The provider reported a general positioning failure.
    }

    // Preserve position.error() for reporting or further classification.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L302)
- [FilesPosix.cpp : identité de repli du positionnement](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L277)
- [FilesWindows.cpp : identité de repli du positionnement](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L311)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
