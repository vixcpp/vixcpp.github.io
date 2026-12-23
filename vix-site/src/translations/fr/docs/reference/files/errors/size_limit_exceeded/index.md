# vix::files::errors::size_limit_exceeded

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto size_limit_exceeded = ErrorIdentity::define<"vix.files">(10);
```

Les données du fichier dépassent une limite de taille autorisée.

Cette identité peut survenir lors d’une lecture soumise à un `ReadLimit` explicite.

Domaine : `vix.files`. Code : `10`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

`read_all()` et `read_utf8()` signalent cette identité lorsque le contenu accepté dépasserait `ReadLimit`. Augmentez délibérément la limite de l’application ou traitez les octets progressivement.

L’implémentation actuelle de la lecture complète lit par blocs et vérifie la limite avant d’ajouter chaque bloc au tampon renvoyé. Le dépassement de la limite produit une erreur, pas un contenu tronqué. Le bloc de lecture temporaire consomme lui aussi de la mémoire ; la limite configurée pour le contenu ne borne donc pas toutes les allocations effectuées par l’opération.

## Exemple

Définissez un budget explicite pour le contenu d’une lecture complète :

```cpp
auto content = vix::files::read_all(path, vix::files::ReadLimit{1024 * 1024});

if (!content && content.error().identity() == vix::files::errors::size_limit_exceeded)
{
    // Keep the limit or choose incremental reading for larger files.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L147)
- [FilesCommon.cpp : lecture complète bornée](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp#L50)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
