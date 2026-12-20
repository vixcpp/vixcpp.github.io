# vix::files::File::disposition

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
[[nodiscard]] OpenDisposition disposition() const noexcept;
```

Renvoie la disposition d’ouverture du fichier.

La valeur `OpenDisposition` utilisée pour ouvrir le fichier.

Le fichier doit être ouvert.

Appeler `disposition()` sur un `File` fermé ou déplacé termine le processus.

La valeur renvoyée est la [`OpenDisposition`](/docs/reference/files/enums/opendisposition/) fournie à l’ouverture. Elle ne consulte pas l’état actuel du système de fichiers et ne prouve pas que le fichier existe encore sous le même chemin. Ne faites pas entrer cet appel en concurrence avec la fermeture, le déplacement ou la destruction du même objet.

## Exemple

Étant donné un `File file` ouvert :

```cpp
if (file.disposition() == vix::files::OpenDisposition::existing)
{
    // This handle was opened using the existing-file policy.
}
```

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/File.hpp#L224)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L252)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L285)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
