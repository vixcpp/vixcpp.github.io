# Identités d’erreur Files

[Référence de l’API Files](/docs/reference/files/)

Ces 29 identités sont déclarées dans `<vix/files/Errors.hpp>`, dans l’espace de noms `vix::files::errors`. Lorsque vous traitez un `vix::Result` en échec, comparez l’identité `vix::ErrorIdentity` complète, domaine compris. Après la traduction d’une erreur native, une identité générale propre à l’opération peut être remplacée par une identité plus précise. Une identité ne prouve pas à elle seule qu’une opération en plusieurs étapes n’a laissé aucun effet partiel sur le système de fichiers.

- [`vix::files::errors::not_found`](/docs/reference/files/errors/not_found/): Le fichier ou répertoire demandé est introuvable.
- [`vix::files::errors::already_exists`](/docs/reference/files/errors/already_exists/): Une entrée du système de fichiers existe déjà.
- [`vix::files::errors::permission_denied`](/docs/reference/files/errors/permission_denied/): Les permissions du système de fichiers ont refusé l’accès.
- [`vix::files::errors::invalid_path`](/docs/reference/files/errors/invalid_path/): Un chemin de système de fichiers fourni est invalide.
- [`vix::files::errors::path_not_utf8`](/docs/reference/files/errors/path_not_utf8/): Un chemin ne peut pas être représenté en UTF-8 valide.
- [`vix::files::errors::symlink_not_allowed`](/docs/reference/files/errors/symlink_not_allowed/): L’opération n’autorise pas un lien symbolique.
- [`vix::files::errors::not_a_file`](/docs/reference/files/errors/not_a_file/): La cible n’est pas un fichier du type attendu.
- [`vix::files::errors::not_a_directory`](/docs/reference/files/errors/not_a_directory/): La cible n’est pas un répertoire.
- [`vix::files::errors::invalid_offset`](/docs/reference/files/errors/invalid_offset/): Un décalage demandé dans le fichier est invalide.
- [`vix::files::errors::size_limit_exceeded`](/docs/reference/files/errors/size_limit_exceeded/): Les données du fichier dépassent une limite de taille autorisée.
- [`vix::files::errors::invalid_utf8`](/docs/reference/files/errors/invalid_utf8/): Les données contiennent une séquence UTF-8 invalide.
- [`vix::files::errors::read_failed`](/docs/reference/files/errors/read_failed/): Une opération de lecture du fichier a échoué.
- [`vix::files::errors::write_failed`](/docs/reference/files/errors/write_failed/): Une opération d’écriture dans le fichier a échoué.
- [`vix::files::errors::close_failed`](/docs/reference/files/errors/close_failed/): La fermeture d’une ressource du système de fichiers a échoué.
- [`vix::files::errors::flush_failed`](/docs/reference/files/errors/flush_failed/): Le vidage des données du fichier a échoué.
- [`vix::files::errors::create_failed`](/docs/reference/files/errors/create_failed/): La création d’une entrée du système de fichiers a échoué.
- [`vix::files::errors::remove_failed`](/docs/reference/files/errors/remove_failed/): La suppression d’une entrée du système de fichiers a échoué.
- [`vix::files::errors::rename_failed`](/docs/reference/files/errors/rename_failed/): Le renommage d’une entrée du système de fichiers a échoué.
- [`vix::files::errors::copy_failed`](/docs/reference/files/errors/copy_failed/): La copie d’un fichier a échoué.
- [`vix::files::errors::cleanup_failed`](/docs/reference/files/errors/cleanup_failed/): Le nettoyage d’une ressource du système de fichiers a échoué.
- [`vix::files::errors::not_same_filesystem`](/docs/reference/files/errors/not_same_filesystem/): Les chemins se trouvent sur des systèmes de fichiers différents.
- [`vix::files::errors::resource_exhausted`](/docs/reference/files/errors/resource_exhausted/): Une ressource système nécessaire est épuisée.
- [`vix::files::errors::no_space`](/docs/reference/files/errors/no_space/): L’espace libre du système de fichiers est insuffisant.
- [`vix::files::errors::read_only_filesystem`](/docs/reference/files/errors/read_only_filesystem/): Le système de fichiers n’autorise pas les modifications.
- [`vix::files::errors::name_too_long`](/docs/reference/files/errors/name_too_long/): Un chemin ou un nom dépasse une limite prise en charge.
- [`vix::files::errors::quota_exhausted`](/docs/reference/files/errors/quota_exhausted/): Un quota de stockage du système de fichiers est épuisé.
- [`vix::files::errors::interrupted`](/docs/reference/files/errors/interrupted/): Une opération sur le système de fichiers a été interrompue.
- [`vix::files::errors::device_failure`](/docs/reference/files/errors/device_failure/): Un périphérique du système de fichiers a signalé un échec.
- [`vix::files::errors::io_failure`](/docs/reference/files/errors/io_failure/): Une opération d’entrée ou de sortie du système de fichiers a échoué.

## Code source

- [Errors.hpp : les 29 identités d’erreur publiques de Files](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp)
- [FilesPosix.cpp : traduction des erreurs natives POSIX](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp)
- [FilesWindows.cpp : traduction des erreurs natives Windows](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp)

## Documentation associée

- [Gestion des erreurs Files](/docs/domains/files/error-handling/)
- [Résultats et erreurs du Standard](/docs/standard/results-errors/)
