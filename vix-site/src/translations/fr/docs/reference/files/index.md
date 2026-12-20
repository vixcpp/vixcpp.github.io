# Référence de l’API Files

Les déclarations correspondent à la [révision du code source Vix `bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c`](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files). Le SDK ou la CLI installés peuvent provenir d’une autre révision. Les en-têtes publics sous `vix/files/` sont `Files.hpp`, `Path.hpp`, `File.hpp`, `Options.hpp`, `Errors.hpp`, `FileInfo.hpp` et `DirectoryIterator.hpp`. Les en-têtes sous `detail/` servent à l’intégration et ne sont pas des API prises en charge pour les applications.

## Fonctions

- [`vix::files::open`](/docs/reference/files/functions/open/): Ouvre un fichier ordinaire avec des options d’accès explicites.
- [`vix::files::read_all`](/docs/reference/files/functions/read_all/): Lit le contenu complet d’un fichier sous forme d’octets.
- [`vix::files::read_utf8`](/docs/reference/files/functions/read_utf8/): Lit un fichier complet comme du texte UTF-8.
- [`vix::files::write_all`](/docs/reference/files/functions/write_all/): Écrit dans un fichier tous les octets fournis.
- [`vix::files::write_utf8`](/docs/reference/files/functions/write_utf8/): Écrit du texte UTF-8 dans un fichier.
- [`vix::files::info`](/docs/reference/files/functions/info/): Récupère les métadonnées associées à un chemin.
- [`vix::files::exists`](/docs/reference/files/functions/exists/): Vérifie si un chemin existe dans le système de fichiers.
- [`vix::files::create_directory`](/docs/reference/files/functions/create_directory/): Crée un seul répertoire.
- [`vix::files::create_directories`](/docs/reference/files/functions/create_directories/): Crée un répertoire et tous ses parents manquants.
- [`vix::files::iterate`](/docs/reference/files/functions/iterate/): Ouvre un répertoire pour le parcourir séquentiellement.
- [`vix::files::remove_file`](/docs/reference/files/functions/remove_file/): Supprime un fichier ou une entrée qui n’est pas un répertoire.
- [`vix::files::remove_directory`](/docs/reference/files/functions/remove_directory/): Supprime un répertoire vide.
- [`vix::files::remove_tree`](/docs/reference/files/functions/remove_tree/): Supprime récursivement une arborescence du système de fichiers.
- [`vix::files::copy_file`](/docs/reference/files/functions/copy_file/): Copie le contenu d’un fichier ordinaire.
- [`vix::files::rename_replace`](/docs/reference/files/functions/rename_replace/): Renomme ou déplace une entrée du système de fichiers avec remplacement.

## Types

- [`vix::files::Path`](/docs/reference/files/types/path/)
- [`vix::files::File`](/docs/reference/files/types/file/)
- [`vix::files::OpenOptions`](/docs/reference/files/types/openoptions/)
- [`vix::files::ReadLimit`](/docs/reference/files/types/readlimit/)
- [`vix::files::WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`vix::files::CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`vix::files::RenameOptions`](/docs/reference/files/types/renameoptions/)
- [`vix::files::RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`vix::files::FileInfo`](/docs/reference/files/types/fileinfo/)
- [`vix::files::DirectoryEntry`](/docs/reference/files/types/directoryentry/)
- [`vix::files::DirectoryIterator`](/docs/reference/files/types/directoryiterator/)

## Énumérations

- [`vix::files::FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`vix::files::OpenDisposition`](/docs/reference/files/enums/opendisposition/)
- [`vix::files::SeekOrigin`](/docs/reference/files/enums/seekorigin/)
- [`vix::files::DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
- [`vix::files::MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
- [`vix::files::FileType`](/docs/reference/files/enums/filetype/)
- [`vix::files::DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/)

## Identités d’erreur

- [`vix::files::errors::not_found`](/docs/reference/files/errors/not_found/): `1`
- [`vix::files::errors::already_exists`](/docs/reference/files/errors/already_exists/): `2`
- [`vix::files::errors::permission_denied`](/docs/reference/files/errors/permission_denied/): `3`
- [`vix::files::errors::invalid_path`](/docs/reference/files/errors/invalid_path/): `4`
- [`vix::files::errors::path_not_utf8`](/docs/reference/files/errors/path_not_utf8/): `5`
- [`vix::files::errors::symlink_not_allowed`](/docs/reference/files/errors/symlink_not_allowed/): `6`
- [`vix::files::errors::not_a_file`](/docs/reference/files/errors/not_a_file/): `7`
- [`vix::files::errors::not_a_directory`](/docs/reference/files/errors/not_a_directory/): `8`
- [`vix::files::errors::invalid_offset`](/docs/reference/files/errors/invalid_offset/): `9`
- [`vix::files::errors::size_limit_exceeded`](/docs/reference/files/errors/size_limit_exceeded/): `10`
- [`vix::files::errors::invalid_utf8`](/docs/reference/files/errors/invalid_utf8/): `11`
- [`vix::files::errors::read_failed`](/docs/reference/files/errors/read_failed/): `12`
- [`vix::files::errors::write_failed`](/docs/reference/files/errors/write_failed/): `13`
- [`vix::files::errors::close_failed`](/docs/reference/files/errors/close_failed/): `14`
- [`vix::files::errors::flush_failed`](/docs/reference/files/errors/flush_failed/): `15`
- [`vix::files::errors::create_failed`](/docs/reference/files/errors/create_failed/): `16`
- [`vix::files::errors::remove_failed`](/docs/reference/files/errors/remove_failed/): `17`
- [`vix::files::errors::rename_failed`](/docs/reference/files/errors/rename_failed/): `18`
- [`vix::files::errors::copy_failed`](/docs/reference/files/errors/copy_failed/): `19`
- [`vix::files::errors::cleanup_failed`](/docs/reference/files/errors/cleanup_failed/): `20`
- [`vix::files::errors::not_same_filesystem`](/docs/reference/files/errors/not_same_filesystem/): `21`
- [`vix::files::errors::resource_exhausted`](/docs/reference/files/errors/resource_exhausted/): `22`
- [`vix::files::errors::no_space`](/docs/reference/files/errors/no_space/): `23`
- [`vix::files::errors::read_only_filesystem`](/docs/reference/files/errors/read_only_filesystem/): `24`
- [`vix::files::errors::name_too_long`](/docs/reference/files/errors/name_too_long/): `25`
- [`vix::files::errors::quota_exhausted`](/docs/reference/files/errors/quota_exhausted/): `26`
- [`vix::files::errors::interrupted`](/docs/reference/files/errors/interrupted/): `27`
- [`vix::files::errors::device_failure`](/docs/reference/files/errors/device_failure/): `28`
- [`vix::files::errors::io_failure`](/docs/reference/files/errors/io_failure/): `29`

## Code source

- [En-têtes publics de Files : déclarations et contrats](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files)
- [Implémentations de Files : comportements commun, POSIX et Windows](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src)

## Documentation associée

- [Domaine Files](/docs/domains/files/)
- [Résultats et erreurs du Standard](/docs/standard/results-errors/)
