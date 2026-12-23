# vix::files::errors::device_failure

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto device_failure = ErrorIdentity::define<"vix.files">(28);
```

Un périphérique du système de fichiers a signalé un échec.

Domaine : `vix.files`. Code : `28`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

Une erreur native d’entrée ou de sortie du périphérique peut laisser des effets partiels ou un état de stockage incertain. Considérez les données concernées et le périphérique comme suspects.

Les traductions des erreurs natives pour cette révision figurent ci-dessous. D’autres échecs natifs peuvent utiliser une identité de repli propre à l’opération.

## Exemple

Une erreur de périphérique pendant une lecture se distingue d’un résultat de fin de fichier réussi avec zéro octet :

```cpp
std::array<std::byte, 256> buffer{};
auto read = file.read_some(buffer);

if (!read && read.error().identity() == vix::files::errors::device_failure)
{
    // Treat the read as failed; do not assume the storage is healthy.
}
```

D’autres échecs natifs peuvent porter une autre identité. Voir [Gestion des erreurs](/docs/domains/files/error-handling/).

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L292)
- [FilesPosix.cpp : traduction POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L60)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
