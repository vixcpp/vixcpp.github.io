# vix::files::errors::invalid_utf8

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto invalid_utf8 = ErrorIdentity::define<"vix.files">(11);
```

Les données contiennent une séquence UTF-8 invalide.

Cette identité concerne les opérations qui exigent un contenu de fichier en UTF-8 valide.

Domaine : `vix.files`. Code : `11`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

`read_utf8()` la signale lorsque le contenu du fichier est invalide ; `write_utf8()` refuse un texte fourni invalide avant d’ouvrir la destination. Utilisez les entrées et sorties en octets lorsque l’interprétation du contenu comme texte ne convient pas.

Cette identité concerne le contenu d’un fichier. Un texte UTF-8 invalide fourni à `Path::from_utf8()` est signalé par [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/).

## Exemple

Examinez le résultat d’une lecture de texte avant d’en utiliser le contenu :

```cpp
auto content = vix::files::read_utf8(path, vix::files::ReadLimit{1024 * 1024});

if (!content && content.error().identity() == vix::files::errors::invalid_utf8)
{
    // Treat this file as bytes or report that it is not valid UTF-8 text.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L157)
- [FilesCommon.cpp : validation UTF-8 des fichiers](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp#L72)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
