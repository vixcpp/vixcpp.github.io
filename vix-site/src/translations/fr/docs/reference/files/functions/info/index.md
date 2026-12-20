# vix::files::info

[Référence des API](/docs/reference/) / [Files](/docs/reference/files/) / [Fonctions](/docs/reference/files/functions/)

Déclaré dans `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<FileInfo> info(
    const Path &path);
```

Observe le type de l’objet ainsi que sa taille et sa date de modification lorsqu’elles sont disponibles. Suit les liens symboliques. Les métadonnées ne réservent pas l’objet et ne constituent pas un instantané stable.

## Paramètres

- `path`: Chemin à examiner.

## Valeur de retour

[`FileInfo`](/docs/reference/files/types/fileinfo/) en cas de réussite, ou `Error` si la récupération des métadonnées échoue. Le type indique la cible résolue, une taille facultative pour un fichier ordinaire et une date de modification facultative. Sous Windows, un échec de récupération de la date de modification peut laisser ce champ vide malgré la réussite de `info()` ; l’impossibilité d’obtenir la taille d’un fichier ordinaire produit une erreur.

L’appel est synchrone et emprunte `path` jusqu’à son retour. Le `FileInfo` renvoyé possède ses valeurs de métadonnées, mais ni handle actif ni réservation du chemin. Un autre acteur peut modifier le système de fichiers immédiatement après l’observation.

## Exemple

Vérifiez la récupération des métadonnées avant de consulter le type enregistré :

```cpp
auto metadata = vix::files::info(path);

if (metadata)
{
    auto type = metadata.value().type();
    // Use the observed type according to the application's policy.
}
```

## Code source

- [Files.hpp : déclaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L365)
- [FilesPosix.cpp : implémentation POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L318)
- [FilesWindows.cpp : implémentation Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L379)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Métadonnées](/docs/domains/files/metadata/)
- [`Path`](/docs/reference/files/types/path/)
- [`FileInfo`](/docs/reference/files/types/fileinfo/)
- [`vix::Result`](/docs/standard/results-errors/)
