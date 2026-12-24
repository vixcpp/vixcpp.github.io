## Métadonnées {#metadata}

Utilisez `info()` pour examiner un objet du système de fichiers sans l’ouvrir en lecture ou en écriture. La fonction renvoie le type de l’objet, sa taille lorsqu’elle est disponible et l’heure de sa dernière modification lorsqu’elle est disponible. Utilisez `exists()` si la seule information nécessaire est la présence d’une cible.

Les deux fonctions agissent sur un `Path`. Elles suivent les liens symboliques et décrivent la cible plutôt que le lien lui-même. Aucune ne garde la cible ouverte ni n’empêche un autre processus de la modifier.

```cpp
#include <vix/files/Files.hpp>
```

Les fonctions sont déclarées dans `vix::files` :

```cpp
[[nodiscard]] vix::Result<FileInfo> info(const Path &path);
[[nodiscard]] vix::Result<bool> exists(const Path &path);
```

### Examiner un objet du système de fichiers {#metadata--inspecting-a-filesystem-object}

`info()` renvoie un `FileInfo` en cas de réussite. Cet objet stocke par valeur les métadonnées observées ; il ne possède aucun descripteur natif et ne propose aucune opération pour actualiser son contenu. Pour obtenir une nouvelle observation, appelez de nouveau `info()`.

Les accesseurs sont déclarés dans `<vix/files/FileInfo.hpp>` :

```cpp
[[nodiscard]] FileType type() const noexcept;
[[nodiscard]] const std::optional<std::uint64_t> &size() const noexcept;
[[nodiscard]] const std::optional<vix::WallInstant> &last_modified() const noexcept;
```

Les références renvoyées par `size()` et `last_modified()` ne doivent pas survivre à l’objet `FileInfo`. Copiez la valeur facultative si elle doit être conservée séparément. Une valeur facultative absente indique une métadonnée indisponible, pas l’échec du `Result`.

`FileType` possède trois valeurs :

| Valeur | Signification |
| --- | --- |
| `FileType::regular` | Un fichier ordinaire. |
| `FileType::directory` | Un répertoire. |
| `FileType::other` | Un autre type d’objet du système de fichiers. |

Par exemple, un tube nommé sous POSIX est classé `other`. Cette classification ne distingue pas tous les types natifs. Il n’existe pas de `FileType::symlink` : `info()` suit les liens pour obtenir les métadonnées.

Le programme suivant affiche les métadonnées d’un chemin fourni sur la ligne de commande. Il traite l’absence d’une métadonnée indépendamment d’un échec de la recherche et ne modifie pas le système de fichiers.

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main(int argc, char *argv[])
{
    using namespace vix::files;
    const auto arguments = vix::args(argc, argv);

    if (arguments.size() != 1)
    {
        return 1;
    }

    auto path = Path::from_utf8(arguments[0]);
    if (!path)
    {
        return 1;
    }

    auto result = info(path.value());
    if (!result)
    {
        return 1;
    }

    const auto &metadata = result.value();
    switch (metadata.type())
    {
    case FileType::regular:
        if (!vix::print("Type: regular file"))
        {
            return 1;
        }
        break;
    case FileType::directory:
        if (!vix::print("Type: directory"))
        {
            return 1;
        }
        break;
    case FileType::other:
        if (!vix::print("Type: other"))
        {
            return 1;
        }
        break;
    }

    if (metadata.size())
    {
        if (!vix::print("Size:", *metadata.size(), "bytes"))
        {
            return 1;
        }
    }
    else
    {
        if (!vix::print("Size: unavailable"))
        {
            return 1;
        }
    }

    return vix::print("Modified:", metadata.last_modified() ? "available" : "unavailable") ? 0 : 1;
}
```

```console
$ printf abc > probe.txt
$ vix main.cpp -- probe.txt
Type: regular file
Size: 3 bytes
Modified: available
```

La transcription utilise un fichier ordinaire de trois octets. Pour un répertoire, les fournisseurs actuels renvoient `FileType::directory` sans taille. La disponibilité de l’heure de modification dépend du fichier et du fournisseur.

### Taille du fichier {#metadata--file-size}

La taille d’un fichier ordinaire est exprimée en octets par un entier non signé de 64 bits. Un fichier ordinaire vide peut avoir une taille présente et égale à zéro. Cela diffère de `std::nullopt`, qui signifie qu’aucune taille n’a été obtenue. Les fournisseurs POSIX et Windows actuels ne renvoient pas la taille des répertoires ; n’interprétez pas cette absence comme la somme de leur contenu ni comme une preuve qu’ils sont vides.

La taille signalée est la longueur logique du fichier, pas l’espace occupé physiquement sur le disque. Un fichier creux peut avoir une grande longueur logique tout en n’occupant que peu de blocs de stockage. Files n’expose ni les informations d’allocation des blocs ni la taille récursive des répertoires.

La taille obtenue par `info()` peut servir à l’affichage ou à refuser une entrée déjà plus grande qu’une limite fixée par l’application. Elle ne remplace pas un `ReadLimit` : le fichier peut grandir après la consultation des métadonnées, ou le chemin peut être remplacé avant le début de la lecture. Passez la limite prévue à `read_all()` ou `read_utf8()` même si la taille observée était acceptable. Voir [Lecture des fichiers](/docs/domains/files/#reading-files).

La taille diffère aussi de la position d’un `File` ouvert. Un déplacement réussi au-delà de la fin courante n’agrandit pas le fichier avant une écriture ultérieure. Voir [Positionnement dans un fichier](/docs/domains/files/#file-positioning).

### Heure de modification {#metadata--modification-time}

`last_modified()` renvoie un `vix::WallInstant` facultatif, défini par Vix Standard dans `<vix/WallInstant.hpp>`. Il représente l’heure civile au moyen d’un nombre signé de nanosecondes sur 64 bits depuis l’époque Unix. Une valeur négative désigne un instant antérieur à cette époque. Un horodatage présent et égal à zéro est un instant valide, pas une marque d’absence de métadonnée.

Utilisez `unix_nanosecond_count()` pour obtenir l’horodatage numérique ou `to_chrono()` pour obtenir un `std::chrono::sys_time<std::chrono::nanoseconds>`. La représentation en nanosecondes n’implique pas que le système de fichiers enregistre les heures avec cette précision. L’intervalle représentable est fini, approximativement de 1677 à 2262.

Les heures de modification peuvent aider à décider si un fichier doit être examiné à nouveau. Elles ne prouvent pas l’identité de son contenu. Deux versions d’un fichier peuvent avoir le même horodatage, et celui-ci peut être défini indépendamment du contenu. Une application qui exige une détection plus forte des changements a besoin d’informations supplémentaires, par exemple d’une empreinte du contenu. Files ne calcule pas cette empreinte.

Les valeurs `WallInstant` peuvent être comparées directement. Le programme suivant compare les heures de modification enregistrées de deux chemins. Il s’arrête si l’un des objets n’est pas un fichier ordinaire ou si un horodatage manque.

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main(int argc, char *argv[])
{
    using namespace vix::files;
    const auto arguments = vix::args(argc, argv);

    if (arguments.size() != 2)
    {
        return 1;
    }

    auto source = Path::from_utf8(arguments[0]);
    auto output = Path::from_utf8(arguments[1]);
    if (!source || !output)
    {
        return 1;
    }

    auto source_info = info(source.value());
    if (!source_info)
    {
        return 1;
    }

    auto output_info = info(output.value());
    if (!output_info)
    {
        return 1;
    }

    const auto &a = source_info.value();
    const auto &b = output_info.value();
    if (a.type() != FileType::regular || b.type() != FileType::regular || !a.last_modified() ||
        !b.last_modified())
    {
        return 1;
    }

    return vix::print("First file is later:", *a.last_modified() > *b.last_modified()) ? 0 : 1;
}
```

```console
$ printf abc > probe.txt
$ printf def > other.txt
$ vix main.cpp -- probe.txt other.txt
First file is later: false
```

Le programme compare deux observations, pas le contenu actuel des fichiers. Des horodatages égaux ne prouvent pas que les contenus sont égaux.

L’heure civile n’est pas monotone et ne doit pas servir à mesurer une durée d’exécution ou à appliquer des échéances. L’arithmétique sur `WallInstant` est limitée par la plage représentable ; utilisez `try_add()` et `try_subtract()` pour ajuster une durée lorsque vous devez traiter un résultat non représentable au lieu de terminer le processus.

### Vérifier l’existence {#metadata--checking-existence}

`exists()` a trois issues. Un résultat réussi contenant `true` signifie que la cible a été trouvée ; un résultat réussi contenant `false` signifie qu’elle n’a pas été trouvée. Un résultat échoué indique que la recherche n’a pas pu être terminée. En particulier, une erreur de permission ne doit pas être interprétée comme une preuve d’absence.

```cpp
auto present = vix::files::exists(path);
if (!present)
{
    // Handle present.error().
}
else if (present.value())
{
    // The target was found.
}
else
{
    // The target was not found.
}
```

Ici, `path` est une valeur `vix::files::Path` existante. Tester seulement `if (present)` vérifie la réussite de la recherche, pas l’existence de la cible.

Sous POSIX, l’implémentation appelle `stat()` et renvoie `false` pour `ENOENT` ou `ENOTDIR`. Les autres échecs suivent la traduction des erreurs natives. Le fournisseur Windows utilise `std::filesystem::exists()` avec un code d’erreur. La traduction exacte des échecs de recherche dépend du fournisseur.

Un lien symbolique pendant peut donc produire `false` même si le lien lui-même existe. Ni `exists()` ni `info()` ne proposent d’option empêchant le suivi du lien pour examiner le lien lui-même. Pour créer un fichier seulement s’il n’existe pas, utilisez `OpenOptions::create_new()` ou `WriteOptions::create_new()` plutôt que de vérifier son existence puis de demander sa création séparément.

### Indications de type des entrées de répertoire {#metadata--directory-entry-hints}

Pendant le parcours d’un répertoire, `DirectoryEntry::type_hint()` peut fournir une classification légère sans consultation distincte des métadonnées. Son type est `DirectoryEntryTypeHint`, pas `FileType`.

L’indication peut valoir `regular`, `directory`, `symlink`, `other` ou `unknown`. Cette dernière valeur indique que le fournisseur n’a pas pu déterminer le type de l’entrée. Une indication de lien symbolique décrit l’entrée ; un `info(entry.path())` ultérieur décrit plutôt la cible du lien. Les deux classifications peuvent donc différer légitimement même si le répertoire n’a pas changé.

Utilisez ces indications pour l’affichage ou une classification préliminaire. Si les métadonnées actuelles de la cible sont nécessaires, appelez `info()`, traitez son échec et gardez à l’esprit que le résultat peut aussi devenir obsolète. Voir [Répertoires](/docs/domains/files/#directories) pour le parcours et la propriété.

### Cohérence et différences entre fournisseurs {#metadata--consistency-and-provider-differences}

Le fournisseur POSIX obtient le type, la taille et l’heure de modification d’un seul résultat `stat()`. Le fournisseur Windows interroge séparément l’état, la taille du fichier ordinaire et l’heure de dernière écriture. Sous Windows, un échec de consultation de l’état ou de la taille est une erreur opérationnelle ; un échec de consultation de l’heure produit plutôt un horodatage absent. Une recherche réussie peut donc contenir des métadonnées incomplètes. Les consultations séparées sous Windows signifient également que les champs ne décrivent pas nécessairement le même état d’un chemin modifié simultanément.

Sous POSIX, la conversion actuelle de l’horodatage vérifie que la partie en secondes tient dans la plage des nanosecondes signées sur 64 bits, mais ne vérifie pas complètement l’addition finale des nanosecondes fractionnaires. Les horodatages natifs extrêmes ne sont pas traités de façon fiable aux limites de représentation. La conversion Windows estime la relation entre l’horloge du système de fichiers et l’horloge système à partir de lectures distinctes ; la conversion exacte et le traitement des limites n’ont pas été établis pour ce fournisseur. Ne comptez pas sur un comportement exact aux limites ni sur une égalité à la nanoseconde entre plateformes dans l’implémentation actuelle.

Aucun des fournisseurs ne fournit d’instantané immuable d’un fichier. En particulier, si un chemin a été renommé ou remplacé depuis l’ouverture d’un `File`, `info(path)` peut décrire un autre objet que celui détenu par ce `File`. L’API actuelle ne propose aucune consultation publique des métadonnées à partir du descripteur de `File`.

Les consultations de métadonnées n’établissent aucune autorisation, ne vérifient pas l’intégrité du contenu et ne garantissent pas la réussite des opérations suivantes. Traitez séparément le résultat de chacune. Voir [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency) et [Considérations de sécurité](/docs/domains/files/#security) pour les contraintes correspondantes.

`FileInfo` n’expose ni identifiants de propriétaire, ni bits de permission, ni ACL, ni heures de création ou d’accès, ni attributs étendus, ni identités natives des objets, ni tailles d’allocation physique. Les applications qui en ont besoin doivent utiliser des moyens supplémentaires propres à la plateforme. La disponibilité et les échecs dépendent aussi du système de fichiers et de l’hôte ; voir [Plateformes prises en charge](/docs/domains/files/#platform-support) et [Gestion des erreurs](/docs/domains/files/#error-handling).

### Code source {#metadata--source-code}

- [FileInfo.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp) définit les valeurs de métadonnées et les indications de type des entrées.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent les consultations de métadonnées.

### Documentation associée {#metadata--related-documentation}

- [FileInfo](/docs/reference/files/types/fileinfo/) définit les accesseurs des métadonnées.
- [Répertoires](/docs/domains/files/#directories) explique les indications de type des entrées.
