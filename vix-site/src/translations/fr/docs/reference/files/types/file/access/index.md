# vix::files::File::access

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] FileAccess access() const noexcept;
```

Renvoie le mode d’accès configuré pour le fichier.

Le mode `FileAccess` choisi lors de l’ouverture du fichier.

Le fichier doit être ouvert.

Appeler `access()` sur un `File` fermé ou déplacé termine le processus.

L’appel n’interroge pas le système d’exploitation et ne vérifie pas que le fichier sous-jacent existe toujours. La valeur [`FileAccess`](/docs/reference/files/enums/fileaccess/) renvoyée est le mode choisi à l’ouverture. Ne faites pas entrer l’appel en concurrence avec la fermeture, le déplacement ou la destruction du même objet.

## Exemple

Étant donné un `File file` ouvert :

```cpp
if (file.access() == vix::files::FileAccess::read)
{
    // This handle was opened for reading.
}
```

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L209)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L251)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L284)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
