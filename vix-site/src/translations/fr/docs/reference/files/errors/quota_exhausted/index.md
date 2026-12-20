# vix::files::errors::quota_exhausted

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto quota_exhausted = ErrorIdentity::define<"vix.files">(26);
```

Un quota de stockage du système de fichiers est épuisé.

Domaine : `vix.files`. Code : `26`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Un quota de stockage a empêché l’achèvement. Une destination partiellement écrite peut subsister ; examinez-la avant de réessayer après la modification du quota.

Le fournisseur POSIX associe `EDQUOT` à cette identité lorsque la plateforme le définit. La traduction Windows actuelle n’établit aucune correspondance équivalente. Sur cette plateforme, une écriture en échec peut donc porter une autre identité.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Vérifiez le résultat d’une écriture avant de poursuivre un transfert :

```cpp
auto written = file.write_some(bytes);

if (!written && written.error().identity() == vix::files::errors::quota_exhausted)
{
    // Inspect the destination and available quota before retrying.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L275)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L57)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
