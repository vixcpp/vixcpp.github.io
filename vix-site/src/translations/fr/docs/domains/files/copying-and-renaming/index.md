## Copie et renommage {#copying-and-renaming}

`copy_file()` transfère le contenu d’un fichier ordinaire vers une destination. `rename_replace()` change le nom ou l’emplacement d’une entrée existante au moyen de l’opération native de renommage. Bien que les deux fonctions prennent un chemin source et un chemin de destination, elles ont des effets différents sur le système de fichiers. La copie ouvre deux fichiers et transfère des octets ; le renommage ne copie pas le contenu.

Les deux fonctions sont déclarées dans `<vix/files/Files.hpp>`, dans l’espace de noms `vix::files`.

```cpp
[[nodiscard]] vix::Result<void> copy_file(
    const Path& source,
    const Path& destination,
    CopyOptions options);

[[nodiscard]] vix::Result<void> rename_replace(
    const Path& source,
    const Path& destination,
    RenameOptions options = RenameOptions::replace());
```

> **Vix 3.0.1 :** `copy_file()` refuse les alias entre source et destination et prépare les octets transférés avant de rendre la destination visible. Un transfert échoué laisse une destination existante en place. Les modifications concurrentes de l’espace de noms et la persistance en cas de panne exigent encore une politique de l’application.

### Copier un fichier {#copying-and-renaming--copying-a-file}

La source doit désigner un fichier ordinaire. Le répertoire parent de la destination doit déjà exister ; `copy_file()` ne crée pas les répertoires absents. La fonction copie les octets sans interpréter leur encodage ni leur format : elle convient donc au texte comme aux fichiers binaires.

`CopyOptions` détermine le traitement de la destination. Il n’a pas de constructeur par défaut, et `copy_file()` n’a pas d’argument d’options par défaut.

| Politique | Destination absente | Destination existante, fichier ordinaire accessible en écriture |
| --- | --- | --- |
| `CopyOptions::create_new()` | Crée un fichier. | Échoue sans la remplacer. |
| `CopyOptions::replace_existing()` | Échoue. | Prépare une copie, puis remplace la destination. |
| `CopyOptions::create_or_replace()` | Crée un fichier. | Prépare une copie, puis remplace la destination. |

Le tableau décrit les politiques demandées pour des objets source et destination distincts dans des conditions ordinaires. Les permissions, les restrictions du système de fichiers et les erreurs d’E/S peuvent empêcher l’achèvement de l’opération. Examinez l’identité et le comportement des échecs ci-dessous avant de choisir une politique de remplacement.

La politique choisie est accessible par `CopyOptions::destination_policy()`, qui renvoie un `DestinationPolicy`. Elle détermine si la destination doit être absente, présente ou indifférente ; le fournisseur prépare un nouveau fichier avant de le rendre visible.

Préférez `create_new()` si la destination ne doit pas exister. La publication exclusive est demandée au moyen d’opérations natives du système de fichiers. Vérifier d’abord `exists()` puis utiliser `create_or_replace()` n’est pas équivalent : la destination peut apparaître entre la vérification et la copie.

Le programme suivant crée un fichier binaire et le copie vers une nouvelle destination. Exécutez-le dans un répertoire de travail vide contrôlé par l’application. Aucune des deux créations ne permet d’écraser un fichier existant.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>

int main()
{
    using namespace vix::files;

    auto source = Path::from_utf8("source.bin");
    auto destination = Path::from_utf8("backup.bin");
    if (!source || !destination)
    {
        return 1;
    }

    const std::array<std::byte, 4> bytes{std::byte{0x41}, std::byte{0x00}, std::byte{0xff},
                                         std::byte{0x42}};

    auto written = write_all(source.value(), bytes, WriteOptions::create_new());
    if (!written)
    {
        return 1;
    }

    auto copied = copy_file(source.value(), destination.value(), CopyOptions::create_new());
    if (!copied)
    {
        return 1;
    }

    auto content = read_all(destination.value(), ReadLimit{1024});
    if (!content)
    {
        return 1;
    }

    return vix::print("Copied", content.value().size(), "bytes") ? 0 : 1;
}
```

```console
$ vix main.cpp
Copied 4 bytes
```

La source reste présente après la copie. Les deux fichiers contiennent les mêmes quatre octets, y compris l’octet nul et l’octet qui n’est pas valide seul en UTF-8. Une seconde exécution échoue en tentant de recréer la source. L’exemple laisse ses fichiers dans le répertoire de travail pour inspection.

#### Contenu copié {#copying-and-renaming--what-is-copied}

`copy_file()` copie le contenu ; ce n’est ni une interface de clonage du système de fichiers ni une interface de sauvegarde. Il ne copie pas explicitement le propriétaire, les permissions, les horodatages, les ACL ou les attributs étendus de la source. Une nouvelle destination reçoit ses attributs selon les règles natives de création. Le remplacement d’un fichier ordinaire existant publie un objet préparé séparément ; il ne préserve pas l’objet destination d’origine et ne copie pas explicitement les métadonnées de la source.

Les implémentations POSIX et Windows transfèrent actuellement les données avec un tampon de 64 Kio. Chaque bloc est écrit entièrement avant la lecture du suivant. L’implémentation gère les écritures partielles en interne et n’a pas besoin d’un tampon assez grand pour contenir toute la source. La taille du tampon est un détail d’implémentation, pas une option configurable ni un budget mémoire total.

`copy_file()` n’accepte pas de paramètre `ReadLimit`. Il lit jusqu’à la fin du fichier ou jusqu’à un échec. Si l’application doit imposer une taille maximale de transfert ou traiter le contenu pendant la copie, utilisez les opérations progressives décrites dans [E/S en flux](/docs/domains/files/#streaming-io).

Les régions creuses sont lues comme des octets. L’implémentation actuelle ne préserve pas explicitement leur disposition ; une copie d’un fichier creux peut donc demander bien plus de stockage physique que la source.

#### Identité des fichiers et liens symboliques {#copying-and-renaming--file-identity-and-symbolic-links}

Un chemin source et un chemin de destination ne désignent pas nécessairement deux objets distincts. Des liens matériels peuvent désigner le même fichier sous-jacent, et des représentations différentes du chemin peuvent résoudre vers le même objet. Comparer deux valeurs `Path` ou leurs formes normalisées lexicalement ne prouve pas que les objets sont distincts.

La source d’une copie peut être un lien symbolique vers un fichier ordinaire. Le contrat public refuse un lien symbolique comme composant final de la destination ; l’implémentation Windows y vérifie également les points de réanalyse. Cela ne garantit pas l’absence de liens dans tout le chemin et n’établit pas de frontière de sécurité du système de fichiers.

Vix 3.0.1 compare les identités des objets source et destination avant le transfert, puis avant la publication. Une destination désignant le même objet, y compris par un alias de lien matériel, est refusée avec `errors::copy_failed`. Par exemple, si `original.txt` et `alias.txt` sont deux liens matériels vers le même inode, `copy_file(original, alias, CopyOptions::replace_existing())` échoue et le fichier partagé reste intact. Ce comportement est couvert par un test utilisant des fichiers temporaires. Des vérifications séparées ne peuvent empêcher toutes les modifications concurrentes de l’espace de noms ; limitez ces opérations à des chemins contrôlés par l’application. Voir [Considérations de sécurité](/docs/domains/files/#security) et [Garanties et limites](/docs/domains/files/#guarantees-and-limitations).

### Échecs de copie et nettoyage {#copying-and-renaming--copy-failures-and-cleanup}

Une copie réussie signifie que le transfert a atteint la fin du fichier, que tous les octets lus ont été écrits et que les deux fermetures explicites ont réussi. L’implémentation n’appelle pas explicitement `File::flush()` avant de fermer la destination. Une réussite n’implique ni la persistance après une coupure de courant ni un instantané cohérent d’une source modifiée simultanément.

Vix 3.0.1 écrit la copie dans un nouveau fichier intermédiaire du répertoire de destination. En cas d’erreur de lecture, d’écriture ou de fermeture, ce fichier est supprimé dans la mesure du possible et une destination préexistante reste inchangée. Le nom de destination n’est modifié qu’après la réussite du transfert et de la fermeture. Cela ne garantit pas une atomicité universelle ni la persistance en cas de panne.

Si le nettoyage du fichier intermédiaire échoue, `errors::cleanup_failed` conserve comme cause l’erreur antérieure de transfert ou de fermeture. Le chemin intermédiaire peut rester présent pour que l’application l’examine. Les erreurs survenant avant la préparation sont renvoyées directement.

Lors du nettoyage après échec, l’opération ne supprime que son propre chemin intermédiaire. Des modifications concurrentes des noms source ou destination peuvent encore entrer en concurrence avec l’opération ; les applications qui traitent des chemins non fiables ont besoin d’une politique de confinement indépendante.

Une copie peut échouer avec des identités telles que `errors::not_found`, `errors::already_exists`, `errors::permission_denied`, `errors::not_a_file`, `errors::no_space` ou `errors::cleanup_failed`. Ce sont des exemples, pas une liste exhaustive. Examinez l’identité renvoyée au lieu de supposer que tout échec vaut `errors::copy_failed`.

Ne réessayez pas une copie avec remplacement en supposant qu’aucun état n’a changé. La récupération dépend de ce que l’application sait de la destination et de l’échec. Voir [Gestion des erreurs](/docs/domains/files/#error-handling) pour la distinction entre identités, messages et causes d’erreur.

### Renommer une entrée {#copying-and-renaming--renaming-an-entry}

`rename_replace()` demande un renommage natif avec remplacement. La seule politique de renommage actuellement exposée est `RenameOptions::replace()`, qui est aussi la valeur par défaut. Il n’existe pas de politique publique de renommage seulement si la destination est absente.

La source peut être un fichier ordinaire ou une autre entrée acceptée par l’opération native. La destination n’a pas besoin d’exister, mais son parent doit exister. Si une destination est présente, son remplacement dépend des types d’entrées, des permissions, des règles de partage et des restrictions du système de fichiers. Ne supposez pas qu’un répertoire de destination non vide puisse être remplacé.

Le programme suivant crée un fichier temporaire et le renomme en `result.txt`. Exécutez-le dans un nouveau répertoire de travail vide. Le renommage est autorisé à remplacer un `result.txt` existant.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto staging = Path::from_utf8("result.tmp");
    auto destination = Path::from_utf8("result.txt");
    if (!staging || !destination)
    {
        return 1;
    }

    auto written = write_utf8(staging.value(), "Ready", WriteOptions::create_new());
    if (!written)
    {
        return 1;
    }

    auto renamed = rename_replace(staging.value(), destination.value(), RenameOptions::replace());
    if (!renamed)
    {
        return 1;
    }

    auto content = read_utf8(destination.value(), ReadLimit{1024});
    if (!content)
    {
        return 1;
    }

    return vix::print(content.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
Ready
```

Le programme affiche `Ready`. Après un renommage réussi, `result.tmp` est absent et `result.txt` contient ce texte. C’est un exemple de renommage natif, pas un protocole complet de mise à jour résistant aux pannes.

#### Déplacement entre systèmes de fichiers {#copying-and-renaming--moving-across-filesystems}

La source et la destination doivent se trouver sur le même système de fichiers. Le fournisseur POSIX traduit `EXDEV` en `errors::not_same_filesystem` ; le fournisseur Windows associe `ERROR_NOT_SAME_DEVICE` à la même identité. Aucun des deux ne se rabat sur une copie.

Une application qui doit déplacer un contenu entre systèmes de fichiers doit définir un traitement distinct. Copier puis supprimer la source sont deux opérations : si la suppression échoue, les deux noms peuvent rester, et si la copie échoue, la source ne doit pas être supprimée comme si elle avait réussi. La conservation des métadonnées et la persistance exigent leurs propres politiques. La copie ne rend toujours pas atomique l’ensemble « copier puis supprimer ».

#### Renommage et fichiers ouverts {#copying-and-renaming--renaming-and-open-files}

Sous POSIX, `rename_replace()` appelle `rename()`. Sous Windows, il appelle `MoveFileExW()` avec `MOVEFILE_REPLACE_EXISTING` et `MOVEFILE_WRITE_THROUGH`. Ces indicateurs demandent un comportement natif ; ils n’établissent pas un contrat universel de remplacement atomique ou persistant pour Vix.

Sous Linux, un `File` déjà ouvert peut continuer à accéder à son objet d’origine après le remplacement de son nom. Une nouvelle ouverture par le chemin de destination peut accéder à un autre objet. Un renommage ne modifie donc pas la cible des instances `File` existantes. D’autres plateformes peuvent imposer des restrictions de partage et de renommage différentes.

Il existe aussi des cas natifs où un renommage réussi ne supprime pas le nom source, notamment l’opération sans effet sous POSIX lorsque les deux noms désignent déjà le même objet. N’étendez pas les postconditions d’un renommage entre entrées distinctes à toutes les paires de chemins possibles.

### Atomicité et persistance {#copying-and-renaming--atomicity-and-durability}

Une mise à jour atomique de l’espace de noms, un transfert atomique des données et la persistance après une panne système sont trois propriétés distinctes. Sur un système de fichiers prenant en charge le remplacement atomique, un renommage natif peut changer le nom visible de destination sans exposer un contenu copié intermédiaire. `rename_replace()` ne promet pas cette propriété uniformément sur toutes les plateformes et tous les systèmes de fichiers pris en charge.

Écrire un fichier intermédiaire puis le renommer peut constituer une partie d’un protocole de mise à jour propre à l’application. Celle-ci doit aussi établir la propriété appropriée du fichier intermédiaire, la synchronisation, la récupération après échec et les hypothèses de plateforme. Files n’expose ni transaction complète ni interface de synchronisation des répertoires. La réussite d’une copie ou d’un renommage ne garantit pas qu’une mise à jour survivra à une coupure de courant immédiate.

Pour le comportement de la synchronisation des fichiers, voir [Écriture des fichiers](/docs/domains/files/#writing-files). Pour les modifications apportées par d’autres processus pendant ces opérations, voir [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency).

### Code source {#copying-and-renaming--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) déclare `copy_file()` et `rename_replace()`.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) implémente ces opérations sous POSIX.
- [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) les implémente sous Windows.

### Documentation associée {#copying-and-renaming--related-documentation}

- [Options de copie](/docs/reference/files/types/copyoptions/) et [options de renommage](/docs/reference/files/types/renameoptions/) définissent les politiques.
- [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) présente les autres frontières du contrat.
