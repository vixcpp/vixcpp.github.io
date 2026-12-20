# Énumérations de Files

[Référence de l’API Files](/docs/reference/files/)

- [`vix::files::FileAccess`](/docs/reference/files/enums/fileaccess/) : définit les opérations autorisées sur un fichier ouvert.
- [`vix::files::OpenDisposition`](/docs/reference/files/enums/opendisposition/) : définit comment un fichier est ouvert ou créé.
- [`vix::files::SeekOrigin`](/docs/reference/files/enums/seekorigin/) : définit la position de référence pour un déplacement dans un fichier.
- [`vix::files::DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/) : définit la manière dont une opération traite sa destination.
- [`vix::files::MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/) : définit le traitement d’une cible absente lors d’une suppression.
- [`vix::files::FileType`](/docs/reference/files/enums/filetype/) : classe un objet du système de fichiers.
- [`vix::files::DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/) : fournit une indication approximative du type d’une entrée de répertoire.

Les valeurs de ces énumérations configurent les opérations ou classent l’état observé du système de fichiers. Une indication de type issue du parcours d’un répertoire fait moins autorité qu’une requête de métadonnées distincte. Le contenu du système de fichiers peut changer entre l’une ou l’autre observation et une opération ultérieure.

## Code source

- [Options.hpp : politiques d’accès, d’ouverture, de positionnement, de destination et de chemin absent](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp)
- [FileInfo.hpp : énumérations du type d’objet et de l’indication de type d’une entrée de répertoire](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp)

## Documentation associée

- [Référence de l’API Files](/docs/reference/files/)
- [Métadonnées et entrées de répertoire](/docs/domains/files/metadata/)
- [Ouverture des fichiers](/docs/domains/files/opening-files/)
