# Fonctions de Files

[Référence de l’API Files](/docs/reference/files/)

Ces fonctions libres sont déclarées dans `<vix/files/Files.hpp>`. Elles opèrent sur des valeurs [`Path`](/docs/reference/files/types/path/) et renvoient des résultats [`vix::Result`](/docs/standard/results-errors/). Traitez chaque résultat au niveau de l’opération : une vérification préalable des métadonnées ou de l’existence d’un chemin ne peut pas réserver un objet du système de fichiers. Ces appels sont synchrones et leurs opérations natives sur le système de fichiers peuvent bloquer.

- [`vix::files::open`](/docs/reference/files/functions/open/) : ouvre un fichier ordinaire avec des options d’accès explicites.
- [`vix::files::read_all`](/docs/reference/files/functions/read_all/) : lit le contenu complet d’un fichier sous forme d’octets.
- [`vix::files::read_utf8`](/docs/reference/files/functions/read_utf8/) : lit un fichier complet comme du texte UTF-8.
- [`vix::files::write_all`](/docs/reference/files/functions/write_all/) : écrit dans un fichier tous les octets fournis.
- [`vix::files::write_utf8`](/docs/reference/files/functions/write_utf8/) : écrit du texte UTF-8 dans un fichier.
- [`vix::files::info`](/docs/reference/files/functions/info/) : récupère les métadonnées associées à un chemin.
- [`vix::files::exists`](/docs/reference/files/functions/exists/) : vérifie si un chemin existe dans le système de fichiers.
- [`vix::files::create_directory`](/docs/reference/files/functions/create_directory/) : crée un seul répertoire.
- [`vix::files::create_directories`](/docs/reference/files/functions/create_directories/) : crée un répertoire et tous ses parents manquants.
- [`vix::files::iterate`](/docs/reference/files/functions/iterate/) : ouvre un répertoire pour le parcourir séquentiellement.
- [`vix::files::remove_file`](/docs/reference/files/functions/remove_file/) : supprime un fichier ou une entrée qui n’est pas un répertoire.
- [`vix::files::remove_directory`](/docs/reference/files/functions/remove_directory/) : supprime un répertoire vide.
- [`vix::files::remove_tree`](/docs/reference/files/functions/remove_tree/) : supprime récursivement une arborescence du système de fichiers.
- [`vix::files::copy_file`](/docs/reference/files/functions/copy_file/) : copie le contenu d’un fichier ordinaire.
- [`vix::files::rename_replace`](/docs/reference/files/functions/rename_replace/) : renomme ou déplace une entrée du système de fichiers avec remplacement.

## Code source

- [Files.hpp : déclarations publiques](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp)
- [FilesCommon.cpp : implémentations des lectures et écritures complètes](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp)
- [FilesPosix.cpp : opérations POSIX sur le système de fichiers](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp)
- [FilesWindows.cpp : opérations Windows sur le système de fichiers](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp)

## Documentation associée

- [Concepts de Files](/docs/domains/files/)
- [Identités d’erreur Files](/docs/reference/files/errors/)
