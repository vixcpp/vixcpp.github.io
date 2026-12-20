# vix::files::errors::resource_exhausted

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto resource_exhausted = ErrorIdentity::define<"vix.files">(22);
```

Une ressource système nécessaire est épuisée.

Domaine : `vix.files`. Code : `22`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

L’épuisement des handles ou des descripteurs natifs peut empêcher une ouverture ou un parcours. Libérez les ressources possédées et appliquez une limite de concurrence définie par l’application.

Les fournisseurs traduisent les conditions reconnues d’épuisement des handles ouverts. Cette identité ne définit pas une limite Vix fixe pour tout le processus et n’implique pas qu’une nouvelle tentative immédiate réussira.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Traitez l’échec d’une ouverture au moment de l’admission des ressources :

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (!opened && opened.error().identity() == vix::files::errors::resource_exhausted)
{
    // Release unused file resources or reduce concurrent opens.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L245)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L52)
- [FilesWindows.cpp : traduction Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L44)
- [FilesWindows.cpp : traduction Win32](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L77)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
