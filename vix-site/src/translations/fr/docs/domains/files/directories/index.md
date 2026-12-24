## Répertoires {#directories}

Files propose deux opérations de création des répertoires et un itérateur séquentiel pour examiner leur contenu. `create_directory()` crée un seul répertoire, `create_directories()` crée aussi les parents absents, et `iterate()` ouvre un répertoire existant pour le parcourir.

Les trois opérations sont déclarées dans `<vix/files/Files.hpp>`, dans l’espace de noms `vix::files`.

```cpp
[[nodiscard]] vix::Result<void> create_directory(const Path &path);
[[nodiscard]] vix::Result<void> create_directories(const Path &path);
[[nodiscard]] vix::Result<DirectoryIterator> iterate(const Path &path);
```

### Créer un répertoire {#directories--creating-a-directory}

Utilisez `create_directory()` si le répertoire doit être nouveau. Son parent doit déjà exister. Si la destination est déjà présente, l’opération échoue au lieu d’accepter le répertoire existant comme une création réussie. C’est utile lorsqu’une application a besoin d’un nouveau répertoire de sortie et ne doit pas réutiliser par erreur celui d’une exécution précédente.

Utilisez `create_directories()` si l’exigence est qu’une hiérarchie de répertoires existe. Cette opération accepte les composants déjà présents qui sont des répertoires et crée ceux qui manquent. Un composant existant qui n’est pas un répertoire empêche sa réussite.

| Condition | `create_directory()` | `create_directories()` |
| --- | --- | --- |
| Destination absente, parent présent | Crée le répertoire | Crée le répertoire |
| Destination déjà présente comme répertoire | Échoue | Réussit |
| Un ou plusieurs parents sont absents | Échoue | Crée les parents absents |
| Un composant nécessaire est un fichier ordinaire | Échoue | Échoue |

Ces résultats supposent que le système de fichiers autorise les opérations nécessaires et que les chemins ne sont pas modifiés simultanément. `create_directories()` refuse explicitement un chemin vide avec `errors::invalid_path`.

Le programme suivant crée un répertoire, puis une hiérarchie sous celui-ci. Exécutez-le dans un répertoire de travail vide. Une seconde exécution échoue dès la première création parce que `example` existe déjà.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto root = Path::from_utf8("example");
    auto relative = Path::from_utf8("child/grandchild");
    if (!root || !relative)
    {
        return 1;
    }

    auto created = create_directory(root.value());
    if (!created)
    {
        return 1;
    }

    auto objects = root.value().joined(relative.value());
    auto prepared = create_directories(objects);
    if (!prepared)
    {
        return 1;
    }

    return vix::print(objects.display()) ? 0 : 1;
}
```

```console
$ vix main.cpp
example/child/grandchild
```

Pour accepter une hiérarchie existante lors des exécutions suivantes, utilisez `create_directories()` sur le chemin complet. Il n’est pas nécessaire d’appeler d’abord `exists()`. Une vérification d’existence ne réserve pas le chemin.

#### Permissions et création partielle {#directories--permissions-and-partial-creation}

Sous POSIX, le fournisseur demande le mode de répertoire `0777` lorsqu’il appelle `mkdir()`. Les permissions effectives dépendent de l’umask du processus, des paramètres de contrôle d’accès hérités et du système de fichiers. Windows utilise `std::filesystem::create_directory()` et `std::filesystem::create_directories()` avec les règles de permissions natives. Files n’expose aucune option publique pour choisir le mode, le propriétaire ou les ACL d’un répertoire.

La création d’une hiérarchie n’est pas une transaction. Si un répertoire intermédiaire est créé puis que la création d’un composant suivant échoue, le premier peut rester en place. L’opération signale un échec ; elle ne supprime pas les composants qu’elle a créés. Les applications ne doivent pas supposer que l’état initial du système de fichiers a été restauré ni supprimer récursivement le chemin demandé comme méthode de récupération générale.

Sous POSIX, `create_directories()` vérifie les composants existants avec `stat()`, qui suit les liens symboliques. La création de répertoires n’est pas un moyen de confiner l’accès à une racine donnée. Utilisez ces opérations sur des chemins dont l’emplacement et les permissions sont contrôlés par l’application. Voir [Considérations de sécurité](/docs/domains/files/#security).

### Ouvrir un répertoire pour le parcourir {#directories--opening-a-directory-for-traversal}

`iterate()` renvoie un `Result<DirectoryIterator>`. L’itérateur possède son état de parcours et renvoie les entrées immédiates du répertoire une par une. Il ne descend pas dans les sous-répertoires et exclut les entrées spéciales `.` et `..`. Aucun ordre n’est spécifié.

L’interface de parcours est déclarée dans `<vix/files/DirectoryIterator.hpp>` :

```cpp
[[nodiscard]] bool is_open() const noexcept;
[[nodiscard]] vix::Result<std::optional<DirectoryEntry>> next();
[[nodiscard]] vix::Result<void> close();
```

Un appel à `next()` peut avoir trois résultats :

| Résultat | Signification |
| --- | --- |
| Réussite contenant un `DirectoryEntry` | Une entrée a été obtenue. |
| Réussite contenant `std::nullopt` | Le parcours a atteint la fin. |
| Échec contenant une `Error` | Le parcours n’a pas pu continuer normalement. |

Vérifiez le `Result` avant d’examiner la valeur facultative. Un répertoire vide est un cas normal, pas un échec. Le premier appel à `next()` produit alors un résultat de fin réussi.

Le programme suivant énumère les entrées d’un répertoire `entries`. Il affiche chaque chemin et son indication de type sans ouvrir l’entrée elle-même.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;
    auto path = Path::from_utf8("entries");
    if (!path)
    {
        return 1;
    }

    auto opened = iterate(path.value());
    if (!opened)
    {
        return 1;
    }

    auto directory = opened.take();
    for (;;)
    {
        auto result = directory.next();
        if (!result)
        {
            return 1;
        }

        auto entry = result.take();
        if (!entry)
        {
            break;
        }

        const char *kind = "unknown";
        switch (entry->type_hint())
        {
        case DirectoryEntryTypeHint::regular:
            kind = "file";
            break;
        case DirectoryEntryTypeHint::directory:
            kind = "directory";
            break;
        case DirectoryEntryTypeHint::symlink:
            kind = "symlink";
            break;
        case DirectoryEntryTypeHint::other:
            kind = "other";
            break;
        case DirectoryEntryTypeHint::unknown:
            break;
        }

        if (!vix::print(kind, entry->path().display()))
        {
            return 1;
        }
    }

    auto closed = directory.close();
    if (!closed)
    {
        return 1;
    }

    return 0;
}
```

```console
$ mkdir entries
$ printf sample > entries/notes.txt
$ vix main.cpp
file entries/notes.txt
```

`vix::print()` sépare le type et le chemin par un espace. Avec plusieurs entrées, l’ordre n’est pas garanti et les indications de type dépendent du système de fichiers natif. Le programme ne descend pas dans les sous-répertoires.

### Entrées de répertoire {#directories--directory-entries}

Un `DirectoryEntry` est un objet valeur déclaré dans `<vix/files/FileInfo.hpp>`. Il stocke un `Path` et un `DirectoryEntryTypeHint`. Contrairement à l’itérateur, il ne possède aucune ressource de fichier ou de répertoire ouverte. Il peut être copié ou déplacé, puis conservé après la fermeture de l’itérateur.

```cpp
[[nodiscard]] const Path &path() const noexcept;
[[nodiscard]] DirectoryEntryTypeHint type_hint() const noexcept;
```

Le chemin identifie l’entrée découverte, pas seulement son dernier nom. Si le chemin du répertoire fourni est relatif, celui de l’entrée n’est pas automatiquement rendu absolu. Utilisez `entry.path().filename()` si seul le dernier composant est nécessaire. La référence renvoyée par `path()` n’est valide que pendant la durée de vie de l’entrée ; copiez le `Path` si vous devez le conserver indépendamment.

#### Indications de type {#directories--type-hints}

| Indication | Signification |
| --- | --- |
| `regular` | Semble être un fichier ordinaire. |
| `directory` | Semble être un répertoire. |
| `symlink` | Semble être un lien symbolique ; sert aussi aux points de réanalyse Windows. |
| `other` | Semble être un autre type d’objet. |
| `unknown` | Le fournisseur n’a pas pu classer l’entrée. |

Sous POSIX, l’indication provient du champ `d_type` de l’entrée native. Certains systèmes de fichiers renvoient `DT_UNKNOWN` ; ce n’est pas un échec du parcours. Windows consulte l’état de l’entrée et vérifie les points de réanalyse. Son implémentation peut donc effectuer des opérations supplémentaires sur le système de fichiers pour obtenir les entrées.

Utilisez `info()` si vous avez besoin de la taille, de l’heure de modification ou d’une classification actualisée. Gardez à l’esprit que `info()` suit les liens symboliques, alors que l’itérateur peut indiquer le lien lui-même. Les deux observations peuvent légitimement différer. Même une nouvelle consultation des métadonnées ne garantit pas que l’entrée restera inchangée avant une opération ultérieure. Voir [Métadonnées](/docs/domains/files/#metadata).

#### Noms de fichiers natifs {#directories--native-filenames}

Le fournisseur POSIX préserve les octets natifs des noms lors de la construction du chemin d’une entrée, même si le nom n’est pas valide en UTF-8. Le chemin reste utilisable par les opérations Files. `to_utf8()` peut échouer, tandis que `display()` fournit une représentation de diagnostic. Ne reconstruisez pas un chemin à partir de ce texte d’affichage.

Le fournisseur Windows convertit les chemins natifs des entrées en UTF-8. Si cette conversion ne peut pas représenter une entrée, `next()` peut renvoyer `errors::path_not_utf8` au lieu de l’entrée. Voir [Chemins](/docs/domains/files/#paths) pour les règles d’encodage.

### Terminer un parcours {#directories--ending-a-traversal}

Atteindre la fin ne ferme pas l’itérateur public. Appelez `close()` pour libérer explicitement le parcours, ou laissez le destructeur libérer les ressources restantes à la sortie de portée. Une fermeture explicite est utile si ses erreurs importent ou si l’itérateur resterait autrement vivant longtemps.

Sous POSIX, le premier `close()` appelle `closedir()` et enregistre une erreur native de fermeture si elle survient. Les fermetures répétées d’un itérateur valide renvoient l’erreur enregistrée ou réussissent s’il n’y en a pas. Le fournisseur Windows libère son itérateur de la bibliothèque standard sous-jacent, mais n’expose pas explicitement les erreurs natives de fermeture ; le contrat public de fermeture n’est donc pas entièrement implémenté par ce fournisseur dans le code actuel.

`DirectoryIterator` ne peut être ni construit par défaut, ni copié, ni affecté par déplacement. Sa construction par déplacement transfère son état. Appeler `next()` sur un itérateur fermé ou déplacé, ou `close()` sur un itérateur déplacé, viole le contrat et termine le processus. Utilisez `is_open()` pour observer si l’itérateur conserve un parcours ouvert. Voir [Propriété des ressources](/docs/domains/files/#resource-ownership).

Si `next()` échoue, n’interprétez pas cet échec comme la fin du répertoire. L’API ne promet pas qu’un nouvel essai reprendra à la même entrée ou rétablira le parcours. En particulier, l’implémentation Windows avance son itérateur natif avant de renvoyer une entrée convertie avec succès ; un échec de cette progression renvoie une erreur plutôt que cette entrée. L’exemple ci-dessus s’arrête au premier échec et laisse le destructeur libérer les ressources restantes.

### Parcourir un répertoire qui change {#directories--traversing-a-changing-directory}

Un itérateur de répertoire ne fournit pas d’instantané. Des entrées peuvent apparaître, disparaître ou changer pendant que le répertoire est ouvert. Files ne garantit ni l’observation des ajouts concurrents ni la validité durable des chemins déjà renvoyés. Un parcours exigeant un inventaire cohérent nécessite une coordination externe ou des moyens propres au système de fichiers.

Le contrat public refuse un lien symbolique final comme répertoire passé à `iterate()`. Les deux fournisseurs inspectent le chemin avant d’ouvrir le parcours natif, et Windows vérifie aussi les points de réanalyse. Ces vérifications ne constituent pas une validation atomique du répertoire ouvert. L’implémentation actuelle n’applique pas de façon fiable la restriction du lien final pour toutes les formes de chemins et toutes les modifications concurrentes. N’utilisez pas le parcours d’un répertoire comme frontière de sécurité.

Si un parcours récursif est nécessaire, l’application doit l’implémenter séparément. Elle doit décider comment traiter les liens, les entrées absentes, les échecs et la profondeur. `DirectoryIterator` ne fournit ni parcours récursif, ni filtrage, ni tri, ni détection des cycles, ni politique automatique de confinement. Les seules indications de type ne suffisent notamment pas à prouver qu’une récursion est sûre.

### Utilisation des ressources {#directories--resource-use}

L’itérateur ne construit pas un vecteur de toutes les entrées avant de renvoyer des résultats. Traiter puis écarter chaque entrée permet à l’application de parcourir un grand répertoire sans conserver tous ses noms. Il existe néanmoins des allocations pour l’état de l’itérateur, le parcours natif et les chemins. Le stockage d’un chemin dépend de sa longueur ; conserver ou trier les entrées augmente la mémoire utilisée par l’application.

L’énumération native peut mettre des entrées en tampon en interne. Ouvrir un répertoire consomme des ressources natives et obtenir une entrée peut bloquer. Files ne fournit ni annulation, ni échéance, ni nombre maximal d’entrées, ni budget mémoire pour un parcours. Sous POSIX, l’épuisement des descripteurs disponibles peut être signalé par `errors::resource_exhausted`. Les échecs d’allocation régis par Vix Standard ne sont pas des erreurs opérationnelles récupérables.

Une application dont les ressources sont limitées doit borner les entrées conservées, fermer rapidement les itérateurs et définir ses propres limites de profondeur et de travail. Ces limites importent particulièrement lors d’un parcours récursif qui garde plusieurs itérateurs ouverts simultanément.

Pour le traitement des échecs natifs et les identités d’erreur, voir [Gestion des erreurs](/docs/domains/files/#error-handling). Pour les opérations distinctes qui suppriment des répertoires, voir [Suppression des fichiers et des répertoires](/docs/domains/files/#removing).

### Code source {#directories--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) déclare la création et le parcours des répertoires.
- [DirectoryIterator.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp) déclare la propriété du parcours et ses opérations.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent les fournisseurs des plateformes.

### Documentation associée {#directories--related-documentation}

- [DirectoryIterator](/docs/reference/files/types/directoryiterator/) décrit les contrats de ses membres.
- [Métadonnées](/docs/domains/files/#metadata) explique les indications de type et les consultations d’état ultérieures.
