# vix::files::File::~File

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Déclaré dans `<vix/files/File.hpp>`

```cpp
~File();
```

Détruit le `File` et libère son descripteur.

Si le `File` est encore ouvert, son descripteur natif est fermé pendant la destruction.

Le nettoyage par le destructeur ne signale pas les erreurs de fermeture.

Utilisez explicitement `close()` lorsque le résultat de la fermeture doit être observé.

La destruction exige un accès exclusif à l’objet. Ne détruisez pas un `File` pendant qu’un autre thread lit, écrit, déplace le curseur, vide les données, ferme le fichier ou consulte son état. La destruction libère le descripteur local ; elle ne synchronise pas les autres utilisateurs du système de fichiers et ne rend pas les données persistantes.

## Exemple

Fermez explicitement le fichier avant la sortie de portée si une erreur de fermeture importe :

```cpp
auto closed = file.close();

if (!closed)
{
    // Report the close failure before destruction hides it.
}
```

## Code source

- [File.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/File.hpp#L179)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L249)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L282)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Propriété des ressources](/docs/domains/files/resource-ownership/)
- [`File`](/docs/reference/files/types/file/)
