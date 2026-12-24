## Concurrence et cohérence {#concurrency-and-consistency}

L’état du système de fichiers est partagé avec les autres threads, processus et applications. Une opération réussie décrit ce qui s’est produit pendant cette opération ; elle ne garantit généralement pas que les mêmes conditions resteront vraies pour la suivante. Un fichier peut être renommé, remplacé ou modifié pendant qu’un programme utilise Files.

Files fournit des opérations synchrones et des types propriétaires de ressources. Il ne fournit ni verrouillage de fichiers, ni isolation par instantané, ni transactions. Les applications doivent coordonner les accès lorsque la correction de leur travail dépend de plusieurs opérations sur le système de fichiers.

### Chemins, objets et fichiers ouverts {#concurrency-and-consistency--paths-objects-and-open-files}

Un `Path` stocke un chemin du système de fichiers. Il ne conserve pas de référence ouverte à l’objet désigné. Chaque opération fondée sur un chemin résout à nouveau le nom auprès du système de fichiers natif.

Un `File`, en revanche, possède un descripteur natif ouvert. Une fois le fichier ouvert, `read_some()`, `write_some()`, `seek()` et `tell()` agissent sur ce descripteur au lieu de rechercher à nouveau le chemin d’origine.

Deux chemins peuvent désigner le même objet, par exemple par des liens matériels. Inversement, un seul chemin peut désigner différents objets à différents instants. `Path::operator==` compare les représentations des chemins ; il ne teste pas l’identité des objets. `FileInfo` n’expose pas non plus d’identifiant natif d’objet.

Sous Linux, renommer un fichier sur une destination existante peut laisser un descripteur ouvert auparavant associé à l’ancien objet de destination. Une nouvelle ouverture par le chemin de destination accède au remplacement. Supprimer un nom peut de même laisser le fichier déjà ouvert accessible par son descripteur. Il s’agit de la sémantique native du système de fichiers, pas de garanties supplémentaires de durée de vie fournies par Files. Windows applique ses propres règles de partage et de suppression.

#### Observer un remplacement sous Linux {#concurrency-and-consistency--observing-a-replacement-on-linux}

Le programme suivant illustre la distinction entre un chemin et un fichier ouvert. Exécutez-le dans un répertoire vide appartenant à l’application. Il crée deux fichiers d’exemple et remplace l’un d’eux en renommant l’autre. Les deux écritures initiales utilisent la création exclusive ; elles n’écrasent donc aucun fichier existant.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>
#include <string_view>

int main()
{
    using namespace vix::files;

    auto current = Path::from_utf8("current.txt");
    auto replacement = Path::from_utf8("replacement.txt");
    if (!current || !replacement)
    {
        return 1;
    }

    if (auto result = write_utf8(current.value(), "old", WriteOptions::create_new()); !result)
    {
        return 1;
    }
    if (auto result = write_utf8(replacement.value(), "new", WriteOptions::create_new()); !result)
    {
        return 1;
    }

    auto opened = open(current.value(), OpenOptions::existing(FileAccess::read));
    if (!opened)
    {
        return 1;
    }
    auto previous = opened.take();

    auto renamed = rename_replace(replacement.value(), current.value());
    if (!renamed)
    {
        return 1;
    }

    auto latest = read_utf8(current.value(), ReadLimit{64});
    if (!latest)
    {
        return 1;
    }

    std::array<std::byte, 16> buffer{};
    auto count = previous.read_some(buffer);
    if (!count)
    {
        return 1;
    }
    if (count.value() != 3)
    {
        return 1;
    }
    if (auto closed = previous.close(); !closed)
    {
        return 1;
    }

    if (!vix::print("Current path:", latest.value()))
    {
        return 1;
    }
    auto previous_text =
        std::string_view(reinterpret_cast<const char *>(buffer.data()), count.value());
    return vix::print("Previously opened file:", previous_text) ? 0 : 1;
}
```

```console
$ vix main.cpp
Current path: new
Previously opened file: old
```

Le programme laisse `current.txt` avec le contenu `new`. Il montre une observation de la sémantique native du renommage, pas un algorithme portable de publication atomique ou de récupération après panne. Le fournisseur Windows demande le partage en lecture, en écriture et en suppression à l’ouverture, mais cette demande ne supplante pas les restrictions imposées par d’autres handles ou par le système de fichiers. L’exemple n’a pas été validé sous Windows.

### Partager un File entre threads {#concurrency-and-consistency--sharing-a-file-between-threads}

`File` ne peut pas être copié. Cela empêche des enveloppes indépendantes de devenir propriétaires du même descripteur par une copie ordinaire, mais n’empêche pas plusieurs threads de référencer le même objet C++. La propriété exclusive d’un descripteur n’implique pas non plus un accès exclusif au contenu du fichier.

L’implémentation actuelle ne synchronise pas l’accès à l’état mutable d’un `File`. L’application doit notamment empêcher son déplacement, sa fermeture ou sa destruction pendant qu’un autre thread l’utilise. Ne supposez pas qu’une opération sûre au niveau du système d’exploitation rend sûre l’utilisation concurrente de l’enveloppe C++.

La solution la plus simple consiste à garder un `File` local à un worker et à ne transférer sa propriété qu’une fois que celui-ci a cessé de l’utiliser. Si plusieurs threads doivent partager un `File`, sérialisez les accès, y compris les opérations sur sa durée de vie, avec une synchronisation au niveau de l’application. Les tampons fournis aux lectures et écritures doivent aussi rester valides pendant l’appel et ne pas être utilisés simultanément de manière incompatible.

La portée de la synchronisation importe. Par exemple, un lecteur peut se placer à un décalage, puis lire un champ de taille fixe. Verrouiller chaque appel séparément laisserait encore un autre thread changer la position entre ces deux appels. Gardez le même verrou pendant toute la séquence, y compris une éventuelle boucle nécessaire pour achever un transfert partiel. Tous les participants qui partagent la ressource doivent utiliser ce verrou.

`DirectoryIterator` possède de même un état d’énumération mutable. Confinez-le à un worker ou synchronisez-le de l’extérieur. Renvoyer une entrée ne transfère pas à l’appelant la propriété d’un fichier ou d’un répertoire ouvert.

Un mutex interne au processus ne coordonne que les participants qui l’utilisent. Il ne peut empêcher un autre processus, un handle indépendant ou une application externe de modifier le système de fichiers.

### Ouvertures indépendantes et écritures concurrentes {#concurrency-and-consistency--independent-opens-and-concurrent-writes}

Ouvrir séparément le même fichier ordinaire crée normalement des positions natives indépendantes. Sous Linux, se déplacer avec un descripteur ne repositionne pas un autre descripteur ouvert indépendamment. Le contenu reste partagé ; les positions séparées n’empêchent ni les écritures qui se chevauchent ni les lectures incohérentes.

Une lecture peut observer des données modifiées par un autre écrivain. `read_all()` accumule les octets jusqu’à ce que la lecture native atteigne la fin du fichier, et `read_utf8()` valide la séquence obtenue. Aucune fonction ne vérifie que le fichier est resté inchangé pendant toute la lecture. Une validation UTF-8 réussie ne prouve pas que tous les octets proviennent de la même version d’un document.

Si l’application exige une vue cohérente, maintenez l’entrée immuable pendant sa lecture ou établissez un protocole de synchronisation ou d’instantané approprié en dehors de Files. Vérifier la taille et l’heure de modification avant et après peut détecter certains changements, mais des observations identiques ne prouvent pas que le contenu est resté inchangé.

#### Mode ajout {#concurrency-and-consistency--append-mode}

`OpenOptions::append_existing()` et `OpenOptions::append_or_create()` dirigent les écritures vers la fin du fichier. Le fournisseur POSIX utilise `O_APPEND` ; le fournisseur Windows définit `_O_APPEND` sur son descripteur CRT.

Sur les systèmes de fichiers POSIX qui implémentent la sémantique native d’ajout, le positionnement à la fin et une écriture native individuelle sont coordonnés par le système d’exploitation. N’étendez pas cette propriété à un enregistrement applicatif entier, à une suite d’appels ou à tous les systèmes de fichiers réseau. L’implémentation Windows n’établit pas de garantie portable équivalente pour les ajouts concurrents.

Un appel à `write_some()` peut transférer moins d’octets que demandé. Si un enregistrement exige plusieurs appels, un autre écrivain peut ajouter des données entre ces appels. Un `write_some()` réussi ne garantit pas non plus la persistance. Une application qui exige des enregistrements complets et non entrelacés doit désigner un seul écrivain ou coordonner tous les écrivains participants au moyen d’un mécanisme adapté au déploiement.

Files n’expose ni opération d’E/S positionnée acceptant un décalage indépendant de la position courante du fichier ouvert, ni API publique de verrouillage.

### Vérifier puis agir {#concurrency-and-consistency--checking-and-acting}

`exists()` et `info()` servent à observer l’état du système de fichiers. Ils ne réservent rien. Une opération ultérieure peut échouer malgré la réussite de l’observation ou agir sur un autre objet.

Lorsque la politique souhaitée consiste à créer un fichier seulement si son nom est libre, exprimez cette exigence au moyen de `OpenOptions::create_new()` ou `WriteOptions::create_new()`. Le fournisseur transmet la demande de création exclusive à l’ouverture native (`O_CREAT | O_EXCL` sous POSIX et `CREATE_NEW` sous Windows). Cela évite de séparer la vérification d’existence de la décision de création.

Le programme suivant utilise deux threads indépendants pour demander la création exclusive de `claim.txt`. Chaque thread possède son propre résultat ; le thread principal n’examine les résultats qu’après avoir rejoint les deux threads. Exécutez-le dans un répertoire vide contrôlé par l’application, sans autres écrivains ou acteurs qui suppriment des fichiers. L’exemple vérifie le comportement de la création native, pas un protocole de verrouillage distribué.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <barrier>
#include <string_view>
#include <thread>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("claim.txt");
    if (!path)
    {
        return 1;
    }

    const auto &target = path.value();
    const std::array<std::string_view, 2> contents{"first", "second"};
    enum class Outcome
    {
        created,
        already_present,
        failed
    };
    std::array<Outcome, 2> outcomes{Outcome::failed, Outcome::failed};
    std::barrier start{2};

    auto create = [&](std::size_t index)
    {
        start.arrive_and_wait();
        auto result = write_utf8(target, contents[index], WriteOptions::create_new());
        if (result)
        {
            outcomes[index] = Outcome::created;
        }
        else if (result.error().identity() == errors::already_exists)
        {
            outcomes[index] = Outcome::already_present;
        }
    };

    std::thread first(create, 0);
    std::thread second(create, 1);
    first.join();
    second.join();

    const bool first_won =
        outcomes[0] == Outcome::created && outcomes[1] == Outcome::already_present;
    const bool second_won =
        outcomes[1] == Outcome::created && outcomes[0] == Outcome::already_present;
    if (!first_won && !second_won)
    {
        return 1;
    }

    auto stored = read_utf8(target, ReadLimit{64});
    if (!stored || stored.value() != contents[first_won ? 0 : 1])
    {
        return 1;
    }

    return vix::print("One creation succeeded; the other was rejected.") ? 0 : 1;
}
```

```console
$ vix main.cpp
One creation succeeded; the other was rejected.
```

N’importe lequel des threads peut réussir ; aucun ordre n’est garanti. Le programme laisse le fichier gagnant dans le répertoire de travail. Exécutez-le avec `vix main.cpp` sur un hôte prenant en charge les threads C++20. Une construction externe doit aussi configurer les exigences de threads de la plateforme.

La création exclusive protège la décision de créer un nouveau nom selon la sémantique du système de fichiers natif concerné. Elle ne rend pas l’écriture du contenu transactionnelle. Si l’écrivain gagnant rencontre ensuite un échec d’écriture ou de fermeture, le nouveau fichier peut rester vide ou partiellement écrit. La création n’empêche pas non plus un autre processus d’ouvrir ou de supprimer le fichier ensuite. Ce n’est pas une recette générale de fichier de verrouillage.

Les chemins relatifs introduisent un autre état partagé : le répertoire de travail du processus. Construire un `Path` relatif ne capture pas ce répertoire. Évitez de le modifier pendant que d’autres threads effectuent des opérations relatives sur le système de fichiers. Un chemin absolu supprime cette dépendance particulière, mais n’établit toujours ni l’identité de l’objet ni une autorisation.

### Métadonnées et parcours des répertoires {#concurrency-and-consistency--metadata-and-directory-traversal}

`FileInfo` contient des observations du type, de la taille facultative et de l’heure de modification facultative d’un objet. Ces valeurs peuvent devenir immédiatement obsolètes. Le fournisseur POSIX les obtient par `stat()`, tandis que Windows utilise des consultations distinctes de l’état, de la taille et de l’heure de modification. Si le fichier change pendant l’inspection, ces consultations peuvent ne pas décrire le même état.

`DirectoryIterator::next()` renvoie des chemins et des indications de type, pas des références ouvertes aux entrées. L’itérateur conserve le chemin de base du parcours. Si un répertoire est renommé pendant l’énumération, un chemin renvoyé à l’application peut ne plus résoudre vers l’objet énuméré. Même un appel supplémentaire à `info()` ne réserve pas cet objet pour l’opération suivante.

L’ordre d’énumération et la stabilité de la vue d’un répertoire changeant ne sont pas garantis. Un programme qui construit un index ou une sauvegarde doit prévoir les entrées absentes, le contenu modifié et les échecs lors des ouvertures ultérieures. Si une vue complète et cohérente est nécessaire, coordonnez le parcours avec les écrivains ou utilisez une fonction d’instantané de l’environnement sous-jacent.

### Atomicité et persistance {#concurrency-and-consistency--atomicity-and-durability}

Le mot *atomique* exige une portée précise. Une décision de création exclusive, un renommage natif individuel, une mise à jour complète d’un fichier et une transaction applicative sont des opérations différentes. Une garantie pour l’une n’en implique aucune pour les autres.

| Opération | Portée et limites |
| --- | --- |
| Création exclusive | Décision native de créer si le nom est absent ; les écritures suivantes sont distinctes. |
| `write_all()` / `write_utf8()` | Transfèrent les octets demandés en cas de réussite ; les lecteurs peuvent observer des états intermédiaires. |
| `copy_file()` | Prépare le contenu avant publication, sans capturer une source immuable ni garantir un remplacement persistant après panne. |
| `rename_replace()` | Demande un renommage natif sur le même système de fichiers ; aucune garantie universelle de remplacement atomique entre plateformes. |
| `remove_tree()` | Plusieurs opérations destructives ; des modifications partielles peuvent subsister en cas d’échec. |
| `flush()` | Demande la synchronisation native d’un fichier accessible en écriture, pas l’isolation vis-à-vis des autres écrivains ni un protocole complet de validation. |

Le fournisseur POSIX appelle `rename()` et Windows utilise `MoveFileExW()` en demandant le remplacement. Files ne se rabat pas sur une copie pour déplacer un fichier entre systèmes de fichiers. Lorsqu’un système de fichiers natif assure la visibilité atomique d’un renommage, cette propriété concerne le changement de nom ; elle ne garantit pas la survie de l’ancien contenu ou des mises à jour de répertoire après une coupure de courant.

Une suite d’appels Files réussis n’est pas une transaction. Les applications exigeant la cohérence après panne ont besoin d’un protocole de publication et de récupération défini et testé indépendamment, y compris une éventuelle synchronisation des métadonnées de répertoire. Files n’expose aucune opération publique de synchronisation de répertoire.

### Restrictions connues de l’implémentation {#concurrency-and-consistency--known-implementation-restrictions}

Vix 3.0.1 corrige les défauts documentés de copie d’un même objet, de nettoyage après une copie échouée et de parcours récursif POSIX. Ces opérations ne garantissent toujours pas une protection générale face aux modifications concurrentes de l’espace de noms ou une récupération après panne.

Ne vous fiez pas à ces opérations pour des données critiques ou des arborescences sensibles pour la sécurité tant que les défauts pertinents n’ont pas été corrigés et validés. Une sérialisation au niveau de l’application peut réduire certaines courses entre participants coopérants, mais elle ne corrige pas les défauts sous-jacents de l’implémentation et ne protège pas des acteurs indépendants.

Voir [Copie et renommage](/docs/domains/files/#copying-and-renaming), [Suppression des fichiers et des répertoires](/docs/domains/files/#removing) et [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) pour les restrictions correspondantes. [Considérations de sécurité](/docs/domains/files/#security) décrit la frontière de confiance des opérations fondées sur les chemins.

### Code source {#concurrency-and-consistency--source-code}

- [File.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp) déclare le handle propriétaire et ses opérations mutables.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) implémente les opérations natives sous POSIX.
- [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémente les opérations natives sous Windows.

### Documentation associée {#concurrency-and-consistency--related-documentation}

- [Propriété des ressources](/docs/domains/files/#resource-ownership) traite de la durée de vie des descripteurs et itérateurs.
- [Considérations de sécurité](/docs/domains/files/#security) traite de la résolution des chemins et des modifications non fiables.
