## Ouverture des fichiers {#opening-files}

Utilisez `open()` lorsqu’une application doit garder un fichier ouvert pendant plusieurs opérations. Contrairement à `read_all()` et `write_all()`, qui gèrent la durée de vie du fichier en interne, `open()` renvoie un `File` dont l’appelant devient propriétaire. Celui-ci peut lire, écrire, changer de position, synchroniser et fermer le fichier selon le mode d’accès choisi.

```cpp
#include <vix/files/Files.hpp>
```

La fonction est déclarée dans l’espace de noms `vix::files` :

```cpp
[[nodiscard]] vix::Result<File> open(const Path& path, OpenOptions options);
```

Ouvrir un fichier exige deux décisions : ce que l’application pourra faire avec le fichier ouvert, et ce qui doit se passer si le chemin existe déjà ou s’il est absent. `OpenOptions` représente ces deux décisions. Il n’a pas de constructeur par défaut ; utilisez l’une de ses fonctions de fabrique nommées.

### Modes d’accès {#opening-files--access-modes}

`FileAccess` détermine si le fichier renvoyé peut être lu, écrit ou les deux.

| Accès | `read_some()` | `write_some()` |
| --- | --- | --- |
| `FileAccess::read` | Oui | Non |
| `FileAccess::write` | Non | Oui |
| `FileAccess::read_write` | Oui | Oui |

Ces modes décrivent l’accès au moyen du `File` renvoyé, pas les permissions de l’objet dans le système de fichiers. Demander l’accès en écriture ne modifie pas les permissions d’un fichier existant. Le système d’exploitation peut refuser la demande.

Une ouverture réussie en écriture seule ne suffit pas pour appeler `read_some()`. Appeler une méthode de transfert avec un mode d’accès incompatible viole le contrat de `File` et termine le processus au lieu de renvoyer une erreur de permission. Vérifiez le mode souhaité au moment de l’ouverture.

`File::access()` et `File::disposition()` indiquent le mode d’accès et la disposition utilisés pour l’ouverture. Tous deux exigent un `File` ouvert. Ils ne consultent pas les permissions de l’objet sous-jacent et ne disent pas s’il vient d’être créé.

### Dispositions d’ouverture {#opening-files--opening-dispositions}

La disposition précise comment traiter la destination au moment de l’ouverture. Pour un fichier ordinaire, les politiques sont les suivantes. Les permissions, les restrictions du système de fichiers et d’autres échecs opérationnels peuvent encore empêcher une opération autrement autorisée.

| Fabrique | Fichier absent | Fichier existant | Accès |
| --- | --- | --- | --- |
| [`existing(access)`](/docs/reference/files/types/openoptions/existing/) | Échec | Ouverture sans troncature | Choisi par l’appelant |
| [`open_or_create(access)`](/docs/reference/files/types/openoptions/open_or_create/) | Création | Ouverture sans troncature | Choisi par l’appelant |
| [`create_new(access)`](/docs/reference/files/types/openoptions/create_new/) | Création | Échec | Choisi par l’appelant |
| [`truncate_existing()`](/docs/reference/files/types/openoptions/truncate_existing/) | Échec | Troncature | Écriture seule |
| [`create_or_truncate()`](/docs/reference/files/types/openoptions/create_or_truncate/) | Création | Troncature | Écriture seule |
| [`append_existing()`](/docs/reference/files/types/openoptions/append_existing/) | Échec | Ouverture en mode ajout | Écriture seule |
| [`append_or_create()`](/docs/reference/files/types/openoptions/append_or_create/) | Création | Ouverture en mode ajout | Écriture seule |

Les trois premières fabriques prennent un argument `FileAccess`. Les quatre autres choisissent elles-mêmes `FileAccess::write`. Aucune fabrique publique ne combine ajout ou troncature avec `FileAccess::read_write`.

`OpenOptions::existing(FileAccess::write)` ne tronque pas le fichier. À l’inverse, `truncate_existing()` supprime le contenu existant à l’ouverture, avant que l’application n’appelle `write_some()`. Ce sont deux opérations distinctes, même si elles renvoient toutes deux un fichier en écriture seule.

Les options sont des valeurs. Leurs méthodes `access()` et `disposition()` peuvent être consultées sans ouvrir quoi que ce soit. L’énumération `OpenDisposition` correspondante contient `existing`, `open_or_create`, `create_new`, `truncate_existing`, `create_or_truncate`, `append_existing` et `append_or_create`.

Créer un fichier ne crée pas les répertoires parents absents. Utilisez séparément les opérations de création de répertoires si l’application doit établir une hiérarchie.

#### Ouvrir sans tronquer {#opening-files--opening-without-truncation}

Pour un fichier qui doit déjà exister, utilisez `existing()` :

```cpp
auto opened = open(path, OpenOptions::existing(FileAccess::read));
```

Ici et dans les courts extraits suivants, `path` est un `Path` déjà construit et les noms de `vix::files` sont dans la portée.

Utilisez `existing(FileAccess::read_write)` lorsqu’un programme doit examiner et modifier un fichier existant au moyen de la même ressource ouverte. Utilisez `open_or_create(FileAccess::read_write)` si un fichier absent doit au contraire être créé. Aucune de ces options n’efface un fichier existant, mais les écritures ultérieures peuvent remplacer son contenu à la position courante. Un remplacement plus court ne supprime pas automatiquement les anciens octets qui suivent la région écrite.

Les fabriques permettant la création acceptent aussi `FileAccess::read`. Cela ne signifie pas « lecture d’un fichier existant uniquement » : les options autorisent la création, et l’objet renvoyé reste en lecture seule. La création avec cette combinaison a été vérifiée sous Linux ; la plateforme native et ses permissions déterminent si elle réussit ailleurs. Pour lire sans créer, utilisez `existing(FileAccess::read)`.

#### Créer un nouveau fichier {#opening-files--creating-a-new-file}

`create_new()` demande au fournisseur de créer le fichier de manière exclusive. L’appelant n’a pas besoin de vérifier d’abord `exists()`. Sous Linux, un fichier ordinaire déjà existant produit `errors::already_exists`. Une vérification d’existence séparée n’équivaut pas à une création exclusive, car le système de fichiers peut changer entre la vérification et l’ouverture.

Le programme suivant crée un fichier `notes.txt` vide dans son répertoire de travail, puis le ferme. Exécutez-le dans un répertoire réservé à cet exemple.

```cpp
#include <vix/files/Files.hpp>

#include <cstdio>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("notes.txt");
    if (!path)
    {
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::create_new(FileAccess::write));
    if (!opened)
    {
        if (opened.error().identity() == errors::already_exists)
        {
            std::fputs("notes.txt already exists\n", stderr);
        }
        return 1;
    }

    auto file = opened.take();
    auto closed = file.close();
    if (!closed)
    {
        return 1;
    }
    return 0;
}
```

```console
$ vix main.cpp
```

Une première exécution dans un répertoire vide se termine avec le code `0` et crée un fichier de longueur nulle. Une deuxième affiche `notes.txt already exists` et se termine avec le code `1`, sans tronquer ce fichier. Le message est fourni par le programme, pas par le traducteur d’erreurs natif.

La création exclusive ne verrouille pas le fichier contre les accès ultérieurs d’autres processus. Elle régit l’opération de création, pas toutes les opérations futures sur l’objet.

#### Tronquer un fichier existant {#opening-files--truncating-an-existing-file}

Utilisez `truncate_existing()` si le fichier doit déjà exister et si son ancien contenu n’est plus nécessaire. Utilisez `create_or_truncate()` si l’opération doit aussi créer un fichier absent.

L’ouverture avec l’une ou l’autre option est destructive. Il n’existe pas de retour à l’état initial si l’ouverture parvient à tronquer le fichier avant un échec de validation native ultérieur, ou si une écriture suivante échoue. Fermer un fichier ouvert en mode troncature sans y écrire ne restaure pas son ancien contenu.

Pour remplacer un fichier entier, `write_all()` et `write_utf8()` exposent les politiques de destination correspondantes au moyen de `WriteOptions`. Voir [Écriture des fichiers](/docs/domains/files/#writing-files). Aucune de ces politiques n’établit une mise à jour transactionnelle.

### Ajout en fin de fichier {#opening-files--appending}

`append_existing()` et `append_or_create()` préservent le contenu existant et dirigent les écritures vers la fin du fichier. La première exige un fichier existant ; la seconde autorise sa création.

La position indiquée par `tell()` immédiatement après l’ouverture d’un fichier en mode ajout n’est pas un moyen portable de déterminer la fin. La politique d’ajout s’applique aux écritures et ne garantit pas la position initiale. Il reste possible d’appeler `seek()`, mais sous Linux une écriture suivante en mode ajout se fait à la fin au lieu de remplacer les données à la position choisie.

Le programme suivant ajoute une courte entrée à `events.log`. Il parcourt les octets restants dans une boucle, car `write_some()` peut ne transférer qu’une partie des données.

```cpp
#include <vix/files/Files.hpp>

#include <span>
#include <string_view>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("events.log");
    if (!path)
    {
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::append_or_create());
    if (!opened)
    {
        return 1;
    }

    auto file = opened.take();
    constexpr std::string_view entry = "started\n";
    auto remaining = std::as_bytes(std::span{entry.data(), entry.size()});

    while (!remaining.empty())
    {
        auto written = file.write_some(remaining);
        if (!written)
        {
            return 1;
        }
        remaining = remaining.subspan(written.value());
    }

    auto closed = file.close();
    if (!closed)
    {
        return 1;
    }
    return 0;
}
```

```console
$ vix main.cpp
```

Deux exécutions dans un répertoire initialement vide produisent le contenu suivant :

```text
started
started
```

Le mode ajout ne définit ni frontière d’enregistrement au niveau de l’application ni garantie portable d’atomicité entre plusieurs écrivains concurrents. Une entrée écrite en plusieurs appels peut être entrelacée avec d’autres écritures. Le fournisseur POSIX utilise le mode ajout natif ; le fournisseur Windows utilise l’indicateur d’ajout de la bibliothèque C. Il ne faut pas supposer que leur sémantique concurrente est identique. Les applications qui ont besoin d’un journal coordonné doivent fournir cette coordination séparément.

L’exemple ferme explicitement le fichier, mais n’appelle pas `flush()`. Une exécution réussie ne garantit pas que la nouvelle entrée survivra à une coupure de courant.

### Comportement natif du système de fichiers {#opening-files--native-filesystem-behavior}

Le fournisseur POSIX utilise les indicateurs natifs d’accès et de création, notamment la création exclusive, la troncature et l’ajout lorsqu’ils sont demandés. Les nouveaux fichiers sont demandés avec le mode `0666` (bits de permission de lecture et d’écriture) ; les permissions effectives dépendent de l’umask du processus et des règles du système de fichiers. `OpenOptions` n’expose pas de permissions de création personnalisées.

Le fournisseur Windows utilise `CreateFileW()` et convertit le handle obtenu en descripteur CRT en mode binaire. Il demande le partage pour la lecture, l’écriture et la suppression. Files n’expose ni politique de partage exclusif ni interface de configuration des descripteurs de sécurité Windows.

Files est destiné à ouvrir des fichiers ordinaires. Chez les deux fournisseurs, l’ouverture native précède la vérification finale du type. Lorsque l’indicateur est disponible, le fournisseur POSIX utilise `O_NONBLOCK` avant de vérifier que l’objet ouvert est un fichier ordinaire. Il refuse les tubes nommés et les périphériques après cette vérification sans attendre un autre processus. `open()` n’accepte aucun paramètre public de délai ou d’annulation.

Une ouverture permettant l’écriture doit refuser un lien symbolique final ; une ouverture en lecture seule peut suivre les liens. Cela ne garantit pas un confinement général du chemin. Les composants intermédiaires, le comportement des liens propre à la plateforme et les modifications concurrentes restent pertinents. Dans l’implémentation Windows, les vérifications du point de réanalyse final et du type de fichier interviennent après l’appel natif d’ouverture. Les effets des dispositions destructives dans ces cas n’ont pas été complètement validés sous Windows. Voir [Considérations de sécurité](/docs/domains/files/#security).

Lorsque `O_CLOEXEC` est disponible, Vix 3.0.1 demande la fermeture à l’exécution lors de l’ouverture des fichiers sous POSIX. Les programmes qui lancent des processus enfants doivent néanmoins définir leur politique d’héritage des ressources sur toutes les plateformes. Voir [Propriété des ressources](/docs/domains/files/#resource-ownership) pour les limites de durée de vie et d’héritage.

### Échecs d’ouverture {#opening-files--opening-failures}

Un `open()` échoué renvoie une `Error`. Les identités courantes comprennent `errors::not_found`, `errors::already_exists`, `errors::permission_denied`, `errors::not_a_file`, `errors::symlink_not_allowed` et `errors::resource_exhausted`. L’identité précise dépend de l’échec natif et de sa traduction par le fournisseur. Cette liste n’est pas exhaustive et ne garantit pas une classification identique du même échec partout.

Une erreur ne signifie pas que le système de fichiers est resté inchangé. La création ou la troncature peut avoir eu lieu avant l’échec d’une validation ou acquisition de ressource ultérieure. Réessayer une ouverture destructive sans examiner l’état et l’erreur d’origine peut donc avoir des conséquences imprévues.

Lorsque l’ouverture réussit, le `File` renvoyé possède le descripteur natif. Prélevez la valeur du résultat avec `take()` pour transférer la propriété, ou utilisez `value()` pour y accéder à travers le résultat. La destruction du propriétaire libère le descripteur ; appelez explicitement `close()` lorsque son résultat importe.

Les dispositions présentées ici s’appliquent à Vix 3.0.2. Leur effet dépend aussi du fournisseur natif et du système de fichiers. Voir [Plateformes prises en charge](/docs/domains/files/#platform-support) pour les restrictions propres aux cibles.

Voir aussi [Lecture des fichiers](/docs/domains/files/#reading-files), [E/S en flux](/docs/domains/files/#streaming-io), [Positionnement dans un fichier](/docs/domains/files/#file-positioning) et [Gestion des erreurs](/docs/domains/files/#error-handling).

### Code source {#opening-files--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) déclare `open()`.
- [Options.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp) définit les politiques d’accès et de disposition.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent l’ouverture native.

### Documentation associée {#opening-files--related-documentation}

- [OpenOptions](/docs/reference/files/types/openoptions/) définit chaque fabrique et chaque politique.
- [Propriété des ressources](/docs/domains/files/#resource-ownership) explique la durée de vie du `File` renvoyé.
