# vix::files::errors::path_not_utf8

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Erreurs](/docs/reference/files/errors/)

Déclaré dans `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto path_not_utf8 = ErrorIdentity::define<"vix.files">(5);
```

Un chemin ne peut pas être représenté en UTF-8 valide.

Cette identité concerne la conversion d’un chemin natif du système de fichiers en texte UTF-8.

Domaine : `vix.files`. Code : `5`. Comparez l’`ErrorIdentity` complète ; les fournisseurs natifs peuvent signaler, pour une même opération, une identité plus précise ou une identité de repli.

`Path::from_utf8()` signale cette identité si le texte UTF-8 fourni est invalide. `Path::to_utf8()` la signale lorsque le chemin natif stocké ne peut pas être converti sans perte. Le parcours d’un répertoire Windows peut aussi la signaler si le nom natif d’une entrée ne peut pas être représenté en Unicode valide. Conservez un `Path` natif lorsque c’est possible ; le texte de diagnostic de `display()` ne permet pas un aller-retour fiable. La validation du contenu d’un fichier utilise l’identité distincte [`invalid_utf8`](/docs/reference/files/errors/invalid_utf8/).

## Exemple

Vérifiez la conversion avant d’utiliser la valeur d’un chemin :

```cpp
auto converted = vix::files::Path::from_utf8(name);

if (!converted && converted.error().identity() == vix::files::errors::path_not_utf8)
{
    // Reject or replace this invalid path text at the input boundary.
}
```

## Code source

- [Errors.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L104)
- [FilesPosix.cpp : conversion des chemins](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L160)
- [FilesWindows.cpp : conversion des chemins et des entrées de répertoire](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L212)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
