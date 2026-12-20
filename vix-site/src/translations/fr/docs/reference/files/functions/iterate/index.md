# vix::files::iterate

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<DirectoryIterator> iterate(
    const Path &path);
```

Ouvre un itérateur propriétaire non récursif. Le contrat rejette un lien symbolique à la fin du chemin ; cela ne constitue pas une garantie de confinement. L’ordre des entrées n’est pas spécifié. Voir [Répertoires](/docs/domains/files/directories/).

## Paramètres

- `path` : chemin du répertoire à parcourir.

## Valeur de retour

Un [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/) propriétaire en cas de réussite, ou une `Error` si l’ouverture échoue. L’itérateur possède la ressource du répertoire ; le `Path` n’est emprunté que pendant cet appel. Fermez explicitement l’itérateur renvoyé si vous devez observer une erreur de fermeture. Son destructeur libère la ressource sans communiquer de résultat de fermeture.

L’appel est synchrone et peut bloquer pendant l’ouverture du répertoire. Chaque `next()` est une opération distincte susceptible d’échouer. Le résultat ne capture pas un instantané du contenu : d’autres acteurs peuvent modifier le répertoire pendant l’itération. La vérification du dernier lien ne garantit pas le confinement général du chemin.

## Exemple

Ouvrez un itérateur et traitez séparément son résultat de fermeture :

```cpp
auto opened = vix::files::iterate(path);

if (opened)
{
    auto iterator = opened.take();
    // Call iterator.next() until it reports the end or an error.
    auto closed = iterator.close();
    if (!closed)
    {
        // Report the close error.
    }
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L510)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L406)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L465)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Répertoires](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/)
- [`vix::Result`](/docs/standard/results-errors/)
