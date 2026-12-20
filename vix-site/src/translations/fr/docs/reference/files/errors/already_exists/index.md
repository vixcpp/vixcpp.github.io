# vix::files::errors::already_exists

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto already_exists = ErrorIdentity::define<"vix.files">(2);
```

Une entrée du système de fichiers existe déjà.

Cette identité concerne généralement une opération qui exige la création d’une nouvelle destination.

Domaine : `vix.files`. Code : `2`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une création exclusive peut signaler cette identité. Choisissez un autre nom ou traitez l’entrée existante selon la politique de l’application ; une vérification d’existence préalable ne peut pas réserver le nom.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Une ouverture exclusive peut échouer parce qu’une autre entrée porte déjà ce nom :

```cpp
auto opened = vix::files::open(
    path, vix::files::OpenOptions::create_new(vix::files::FileAccess::write));

if (!opened && opened.error().identity() == vix::files::errors::already_exists)
{
    // Choose a different destination or apply an explicit replacement policy.
}
```

Un appel préalable à `exists()` ne peut pas réserver le nom.

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L78)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L44)
- [FilesWindows.cpp : traduction des erreurs de la bibliothèque C](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L42)
- [FilesWindows.cpp : traduction des codes d’erreur du système de fichiers](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L63)
- [FilesWindows.cpp : traduction des erreurs Win32](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L82)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
