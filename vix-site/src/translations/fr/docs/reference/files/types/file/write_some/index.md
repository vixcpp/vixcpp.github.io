# vix::files::File::write_some

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<std::size_t> write_some(std::span<const std::byte> buffer);
```

Écrit des octets à la position courante du fichier.

`buffer` : tampon en lecture seule contenant les données.

Le nombre d’octets écrits en cas de réussite, ou une `Error` si l’écriture échoue.

Tente d’écrire au plus `buffer.size()` octets.

Une écriture réussie peut transférer moins d’octets que demandé.

Les applications qui exigent une sortie complète doivent traiter les écritures partielles.

Un tampon vide réussit avec un nombre d’octets égal à zéro.

En mode ajout, les écritures sont dirigées vers la fin du fichier.

Le fichier doit être ouvert en mode `write` ou `read_write`.

Écrire dans un `File` fermé ou ouvert en lecture seule termine le processus.

Un échec opérationnel d’écriture peut survenir après l’écriture de certains octets.

L’appel est synchrone et emprunte la mémoire désignée par la plage jusqu’à son retour ; gardez-la vivante et inchangée pendant l’appel. Un nombre d’octets renvoyé en cas de réussite signifie que l’opération native d’écriture a accepté ces octets, et non qu’ils sont persistants. Pour un tampon non vide, les fournisseurs actuels renvoient un nombre positif en cas de réussite. Un résultat échoué ne fournit aucun nombre d’octets transférés ; des appels antérieurs peuvent déjà avoir modifié le fichier. Coordonnez les écritures qui se chevauchent, les changements de position, la fermeture, le déplacement et la destruction du même `File`.

## Exemple

Avancez dans les données d’entrée uniquement du nombre d’octets renvoyé en cas de réussite :

```cpp
auto written = file.write_some(bytes);

if (written)
{
    bytes = bytes.subspan(written.value());
}
```

Ici, `bytes` est un `std::span<const std::byte>` mutable. Répétez l’opération selon le traitement environnant tant qu’il n’est pas vide, et traitez les échecs séparément.

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L331)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L261)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L294)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
