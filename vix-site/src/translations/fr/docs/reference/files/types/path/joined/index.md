# vix::files::Path::joined

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Déclaré dans `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] Path joined(const Path &relative) const;
```

Joint ce chemin à un chemin relatif.

`relative` : chemin relatif à ajouter.

Un nouveau `Path` contenant le chemin joint.

Le chemin fourni doit être relatif.

Passer un chemin absolu viole le contrat et termine le processus.

Joindre un chemin relatif contenant `..` ne garantit pas le confinement dans le répertoire de base.

Cette fonction ne vérifie pas si le chemin résultant existe.

L’appel emprunte `relative` uniquement jusqu’à son retour et produit un `Path` possédé. La jonction suit les règles lexicales du fournisseur actuel. Sous Windows, être classé relatif ne signifie pas nécessairement que l’entrée est un simple composant de nom de fichier ; examinez le résultat si le comportement exact de la racine ou du lecteur importe. Ni le chemin de base ni le chemin résultant ne sont ouverts ou réservés.

## Exemple

Étant donné un `Path base` et un `Path child` connu comme relatif :

```cpp
vix::files::Path combined = base.joined(child);
```

## Code source

- [Path.hpp : déclaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L345)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L205)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L243)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Chemins](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
