# Types de Files

[Référence de l’API Files](/docs/reference/files/)

Ces onze types publics représentent les chemins, les ressources de fichiers et de répertoires possédées, les métadonnées et les politiques d’opération. Une valeur de politique n’effectue aucune opération sur le système de fichiers ; l’opération associée l’applique plus tard. Consultez la référence de chaque type pour connaître ses règles de propriété et ses états valides.

- [`vix::files::Path`](/docs/reference/files/types/path/) : représente un chemin de système de fichiers.
- [`vix::files::File`](/docs/reference/files/types/file/) : donne un accès contrôlé à un fichier ouvert.
- [`vix::files::OpenOptions`](/docs/reference/files/types/openoptions/) : configure l’ouverture d’un fichier.
- [`vix::files::ReadLimit`](/docs/reference/files/types/readlimit/) : définit le nombre maximal d’octets autorisés lors d’une lecture.
- [`vix::files::WriteOptions`](/docs/reference/files/types/writeoptions/) : configure le traitement de la destination lors de l’écriture d’un fichier.
- [`vix::files::CopyOptions`](/docs/reference/files/types/copyoptions/) : configure le traitement de la destination lors de la copie d’un fichier.
- [`vix::files::RenameOptions`](/docs/reference/files/types/renameoptions/) : configure le remplacement lors d’un renommage.
- [`vix::files::RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/) : configure le traitement d’un chemin absent lors d’une suppression récursive.
- [`vix::files::FileInfo`](/docs/reference/files/types/fileinfo/) : décrit les métadonnées d’un objet du système de fichiers.
- [`vix::files::DirectoryEntry`](/docs/reference/files/types/directoryentry/) : représente une entrée découverte pendant le parcours d’un répertoire.
- [`vix::files::DirectoryIterator`](/docs/reference/files/types/directoryiterator/) : parcourt les entrées d’un répertoire.

## Code source

- [En-têtes publics de Files : déclarations des types](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files)

## Documentation associée

- [Domaine Files](/docs/domains/files/)
- [Fonctions Files](/docs/reference/files/functions/)
