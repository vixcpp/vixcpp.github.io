# Référence de l’API

La [référence des symboles Files](/docs/reference/files/) consacre une page à chaque fonction, type, méthode, fabrique de politique, énumération et identité d’erreur publics. Chaque page présente la déclaration exacte de la révision du code source examinée et renvoie à son en-tête. Les pages des fonctions et méthodes renvoient à l’implémentation du fournisseur lorsqu’elle est définie hors de l’en-tête.

Commencez par l’[index des fonctions](/docs/reference/files/functions/) si vous connaissez l’opération, ou par l’[index des types](/docs/reference/files/types/) si vous disposez d’un `Path`, d’un `File`, d’une politique ou d’un itérateur de répertoire. L’[index des énumérations](/docs/reference/files/enums/) donne une adresse stable à chaque valeur. L’[index des identités d’erreur](/docs/reference/files/errors/) répertorie les 29 identités par nom qualifié et par code.

## En-têtes publics

| En-tête | Déclarations principales |
| --- | --- |
| `<vix/files/Files.hpp>` | [Fonctions du système de fichiers](/docs/reference/files/functions/) ; inclut les autres en-têtes publics de Files |
| `<vix/files/Path.hpp>` | [`Path`](/docs/reference/files/types/path/) |
| `<vix/files/File.hpp>` | [`File`](/docs/reference/files/types/file/) |
| `<vix/files/Options.hpp>` | [`OpenOptions`](/docs/reference/files/types/openoptions/), [`ReadLimit`](/docs/reference/files/types/readlimit/), [`WriteOptions`](/docs/reference/files/types/writeoptions/), [`CopyOptions`](/docs/reference/files/types/copyoptions/), [`RenameOptions`](/docs/reference/files/types/renameoptions/), [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/) et [énumérations des politiques](/docs/reference/files/enums/) |
| `<vix/files/FileInfo.hpp>` | [`FileInfo`](/docs/reference/files/types/fileinfo/), [`DirectoryEntry`](/docs/reference/files/types/directoryentry/), [`FileType`](/docs/reference/files/enums/filetype/) et [`DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/) |
| `<vix/files/DirectoryIterator.hpp>` | [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/) |
| `<vix/files/Errors.hpp>` | [Identités d’erreur Files](/docs/reference/files/errors/) |

Les deux en-têtes sous `vix/files/detail/` servent à l’intégration interne et ne font pas partie des en-têtes publics installés. Files exige C++20 et Vix Standard. Le Toolchain natif utilise le SDK installé ; les utilisateurs externes de CMake lient sa cible exportée `vix::vix_files`. La construction depuis le code source fournit également un alias `vix::files`. Voir [Premiers pas](/docs/domains/files/getting-started/) et [Plateformes prises en charge](/docs/domains/files/platform-support/) pour distinguer ces méthodes de construction.

## Lire la référence

Les fonctions qui renvoient un [`vix::Result`](/docs/standard/results-errors/) peuvent signaler des échecs opérationnels. Un résultat en échec n’implique généralement pas l’annulation des modifications déjà effectuées. La violation d’une précondition d’objet peut terminer le processus. Les fabriques de politiques construisent des valeurs ; les modifications du système de fichiers interviennent lorsqu’une opération telle que [`open()`](/docs/reference/files/functions/open/) ou [`write_all()`](/docs/reference/files/functions/write_all/) applique ces politiques.

La référence est liée à la révision publiée de Vix 3.0.1 `bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c`. Vérifiez la révision du SDK installé avant de présumer qu’il expose les mêmes déclarations. [Garanties et limites](/docs/domains/files/guarantees-and-limitations/) indique les limites actuelles et les différences entre les versions historiques. La [présentation de Files](/docs/domains/files/) revient aux chapitres conceptuels.

## Code source

- [Files.hpp](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp) déclare les opérations de l’espace de noms et inclut les autres en-têtes publics de Files.
- [Configuration CMake de Files](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/CMakeLists.txt) définit la bibliothèque et sa cible exportée.

## Documentation associée

- [Premiers pas](/docs/domains/files/getting-started/) présente les opérations publiques.
- [Garanties et limites](/docs/domains/files/guarantees-and-limitations/) explique les contrats actuels et les limites restantes ; les références concernées conservent l’historique de Vix 3.0.0.
