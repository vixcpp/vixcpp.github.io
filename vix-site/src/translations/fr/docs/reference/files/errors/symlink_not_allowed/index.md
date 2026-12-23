# vix::files::errors::symlink_not_allowed

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto symlink_not_allowed = ErrorIdentity::define<"vix.files">(6);
```

L’opération n’autorise pas un lien symbolique.

La politique de l’opération relative aux liens symboliques interdit le lien rencontré.

Domaine : `vix.files`. Code : `6`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

L’ouverture en écriture, le parcours d’un répertoire ou la copie vers un lien final peuvent signaler cette identité. Définissez la politique de chemins de l’application avant de réessayer ; une vérification préalable n’empêche pas les courses dans l’espace des noms.

Le fournisseur POSIX actuel traduit `ELOOP` ; les deux fournisseurs refusent aussi explicitement certains liens symboliques finaux ou points d’analyse lors de l’ouverture en écriture, du parcours et de la copie vers une destination. Les vérifications exactes varient selon l’opération et la plateforme. Cette identité ne garantit pas que chaque composant du chemin a été protégé contre le suivi des liens.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Traitez le refus d’une destination d’écriture comme un échec de la politique de chemins :

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::create_or_truncate());

if (!opened && opened.error().identity() == vix::files::errors::symlink_not_allowed)
{
    // Choose a destination that satisfies this operation's link policy.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L114)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L49)
- [FilesWindows.cpp : vérification du point d’analyse final](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L342)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
