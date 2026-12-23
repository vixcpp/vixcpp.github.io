# vix::files::File::read_some

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<std::size_t> read_some(std::span<std::byte> buffer);
```

Lit des octets à partir de la position courante du fichier.

`buffer` : tampon accessible en écriture qui reçoit les données.

Le nombre d’octets lus en cas de réussite, ou une `Error` si la lecture échoue.

Lit au plus `buffer.size()` octets et avance la position du fichier du nombre d’octets effectivement lus.

Une lecture réussie peut renvoyer moins d’octets que demandé.

Une valeur de retour de zéro signifie soit :

- La fin du fichier a été atteinte.

- Le tampon fourni est vide.

Le fichier doit être ouvert en mode `read` ou `read_write`.

Lire un `File` fermé ou ouvert en écriture seule termine le processus.

Cette opération ne garantit pas de remplir entièrement le tampon demandé.

L’appel est synchrone et emprunte la plage de mémoire accessible en écriture jusqu’à son retour ; gardez la mémoire vivante et n’y accédez pas simultanément. En cas de réussite, seuls les premiers octets jusqu’au nombre renvoyé sont nouvellement écrits par cet appel. Avec un tampon non vide, zéro indique la fin du fichier au moment de cette observation ; le fichier peut ensuite grandir. Un `Result` échoué ne fournit aucun nombre d’octets. Ne faites pas se chevaucher les lectures et ne faites pas entrer une lecture en concurrence avec un changement de position, une fermeture, un déplacement ou la destruction du même `File` sans coordination.

## Exemple

Ne traitez que le nombre d’octets indiqué par une lecture réussie :

```cpp
std::array<std::byte, 256> buffer{};
auto received = file.read_some(buffer);

if (received)
{
    const auto count = received.value();
    // Process buffer.data()[0] through buffer.data()[count - 1].
}
```

Incluez `<array>` pour cet extrait.

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L276)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L253)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L286)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
