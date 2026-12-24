## Propriété des ressources {#resource-ownership}

`File` et `DirectoryIterator` possèdent des ressources obtenues auprès du système d’exploitation. Un `File` possède un descripteur de fichier natif, et un `DirectoryIterator` possède l’état nécessaire au parcours d’un répertoire. Tous deux libèrent leurs ressources lors de leur destruction. C’est le modèle d’acquisition des ressources à l’initialisation, ou RAII, utilisé dans Vix.

À l’inverse, un `Path` représente un nom du système de fichiers. Conserver un chemin ne garde pas le fichier désigné ouvert. Un `DirectoryEntry` contient lui aussi un chemin et une indication de type, pas un fichier ouvert.

### Obtenir une ressource {#resource-ownership--obtaining-a-resource}

Utilisez `open()` pour obtenir un `File` et `iterate()` pour obtenir un `DirectoryIterator`. Aucun de ces types ne peut être construit par défaut. Les deux fonctions renvoient un `Result`, car l’acquisition de la ressource peut échouer.

Un `Result<File>` réussi possède déjà un fichier par sa valeur stockée. Appeler `value()` sur un résultat lvalue emprunte cet objet ; appeler `take()` le transfère à l’appelant. Il n’est pas nécessaire d’extraire la valeur uniquement pour garantir la fermeture du fichier lorsque le résultat sort de portée.

La fonction suivante effectue une lecture dans un tampon fourni par l’appelant tout en laissant le fichier dans le résultat.

```cpp
vix::Result<std::size_t> read_prefix(const vix::files::Path &path, std::span<std::byte> buffer)
{
    using namespace vix::files;

    auto opened = open(path, OpenOptions::existing(FileAccess::read));
    if (!opened)
    {
        return opened.error();
    }

    auto count = opened.value().read_some(buffer);
    if (!count)
    {
        return count.error();
    }

    auto closed = opened.value().close();
    if (!closed)
    {
        return closed.error();
    }

    return count.take();
}
```

La fonction ne remplit pas nécessairement le tampon. Si la lecture échoue, la destruction de `opened` ferme le fichier sans signaler une éventuelle erreur de fermeture secondaire. Si la lecture réussit, la fonction vérifie la fermeture avant de renvoyer le nombre d’octets. Le tampon de l’appelant peut déjà contenir des données si la fermeture échoue.

Une référence obtenue par `value()` ne doit pas survivre à l’objet stocké. Ne renvoyez pas de référence à un fichier possédé par un résultat local.

### Transférer la propriété {#resource-ownership--transferring-ownership}

Aucun des deux types de ressource ne prend en charge la copie ou l’affectation. Tous deux peuvent être construits par déplacement, ce qui transfère la propriété sans ouvrir une deuxième ressource native.

| Opération | `File` | `DirectoryIterator` |
| --- | --- | --- |
| Construction par défaut | Supprimée | Supprimée |
| Construction par copie | Supprimée | Supprimée |
| Affectation par copie | Supprimée | Supprimée |
| Construction par déplacement | `noexcept` | `noexcept` |
| Affectation par déplacement | Supprimée | Supprimée |

Le programme suivant ouvre `input.txt`, extrait le fichier de son résultat et transfère sa propriété. Créez un fichier d’entrée de trois octets avant de l’exécuter.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>
#include <utility>

int main()
{
    using namespace vix::files;
    auto path = Path::from_utf8("input.txt");
    if (!path)
    {
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::existing(FileAccess::read));
    if (!opened)
    {
        return 1;
    }

    auto file = opened.take();
    auto reader = std::move(file);

    if (!vix::print("Original owner open:", file.is_open()))
    {
        return 1;
    }
    if (!vix::print("New owner open:", reader.is_open()))
    {
        return 1;
    }

    std::array<std::byte, 16> buffer{};
    auto count = reader.read_some(buffer);
    if (!count)
    {
        return 1;
    }

    if (!vix::print("Bytes read:", count.value()))
    {
        return 1;
    }

    auto closed = reader.close();
    if (!closed)
    {
        return 1;
    }

    return vix::print("Open after close:", reader.is_open()) ? 0 : 1;
}
```

```console
$ printf ABC > input.txt
$ vix main.cpp
Original owner open: false
New owner open: true
Bytes read: 3
Open after close: false
```

`take()` transfère le fichier hors de `opened`. La transcription montre l’ancien et le nouveau propriétaire après le déplacement.

Deux états distincts interviennent ici. `opened` conserve le résultat réussi de l’ouverture initiale après `take()`. Sa valeur de réussite a été consommée : appeler à nouveau `opened.value()` ou `opened.take()` termine donc le processus. En revanche, `file` est un `File` déplacé dont `is_open()` renvoie `false`. Le descripteur appartient désormais à `reader`. Le déplacement d’un fichier conserve sa position native, son mode d’accès et sa disposition d’ouverture.

Lorsque vous passez un fichier à une autre fonction, utilisez `File&` pour emprunter un fichier dont l’appelant conserve la propriété. Le passage par valeur avec `std::move(file)` transfère la propriété à la fonction appelée. Une référence ne prolonge pas la durée de vie du propriétaire. Une fonction qui emprunte un fichier doit préciser si elle peut changer sa position ou le fermer.

### Fermer un fichier {#resource-ownership--closing-a-file}

Le destructeur ferme un descripteur si le `File` le possède encore. Il ne signale pas les erreurs de fermeture à l’appelant et n’appelle pas d’abord `flush()`. Le nettoyage à la sortie de portée est utile lors des retours anticipés et du déroulement normal de la pile C++, mais ne remplace pas la vérification du résultat d’une opération de sortie importante.

`File::close()` renvoie `Result<void>`. Dès qu’une fermeture native a été tentée, `is_open()` renvoie `false`, même si une erreur est signalée. L’objet ne possède plus le descripteur. Les appels répétés sur le même objet fermé renvoient une réussite si la première fermeture a réussi, ou l’erreur conservée si elle a échoué. Ils ne réessaient pas la fermeture native. Un `File` déplacé ne possède plus non plus de descripteur ; ne vous fiez pas à l’état d’erreur conservé auparavant après le déplacement.

L’identité de l’erreur n’est pas nécessairement `errors::close_failed`. Le fournisseur peut traduire une erreur native en une identité plus précise, comme `errors::device_failure` sous POSIX. Voir [Gestion des erreurs](/docs/domains/files/#error-handling).

Pour un fichier accessible en écriture, `flush()` demande une synchronisation au moyen de l’API native (`fsync()` sous POSIX et `_commit()` sous Windows). Un fichier en lecture seule renvoie une réussite sans effectuer cet appel. Si `flush()` échoue, le fichier reste ouvert. Sa fermeture ultérieure n’annule pas l’échec et ne restaure pas l’ancien contenu. Ni la réussite de la synchronisation ni celle de la fermeture, prise isolément, ne garantit une transaction ou une récupération générale après panne.

Les fonctions de niveau supérieur `read_all()` et `write_all()` gèrent un `File` local en interne. Elles vérifient la fermeture finale lorsque le transfert réussit ; un échec antérieur peut à la place entraîner un nettoyage par le destructeur. `read_utf8()` et `write_utf8()` reposent sur ces opérations. Voir [Écriture des fichiers](/docs/domains/files/#writing-files) pour leur sémantique de modification.

### Durée de vie d’un parcours de répertoire {#resource-ownership--directory-traversal-lifetime}

`DirectoryIterator` suit le même modèle de construction par déplacement et de destruction, mais ses états fermé et déplacé ont des contrats différents. Atteindre la fin d’un répertoire ne signifie pas fermer l’itérateur. Un `next()` réussi avec une valeur facultative vide signifie qu’il n’y a plus d’entrées ; l’itérateur reste logiquement ouvert jusqu’à une fermeture explicite ou sa destruction.

Le programme suivant compte les entrées immédiates d’un répertoire `entries`. Il transfère l’itérateur avant le parcours et le ferme explicitement.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <cstddef>
#include <utility>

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

    auto original = opened.take();
    auto iterator = std::move(original);
    std::size_t count = 0;

    while (true)
    {
        auto next = iterator.next();
        if (!next)
        {
            return 1;
        }

        if (!next.value())
        {
            break;
        }

        ++count;
    }

    if (!vix::print("Entries:", count))
    {
        return 1;
    }
    if (!vix::print("Original owner open:", original.is_open()))
    {
        return 1;
    }
    if (!vix::print("Open at end:", iterator.is_open()))
    {
        return 1;
    }

    auto closed = iterator.close();
    if (!closed)
    {
        return 1;
    }

    return vix::print("Open after close:", iterator.is_open()) ? 0 : 1;
}
```

```console
$ mkdir entries
$ vix main.cpp
Entries: 0
Original owner open: false
Open at end: true
Open after close: false
```

Créez d’abord un répertoire `entries` vide. Le nombre exclut les entrées spéciales `.` et `..`.

Les appels répétés à `close()` sur un itérateur valide et fermé sont autorisés. Sous POSIX, une erreur de fermeture native est conservée et renvoyée de nouveau lors des appels suivants. En revanche, appeler `close()` sur un itérateur déplacé viole le contrat et termine le processus. Appeler `next()` sur un itérateur fermé ou déplacé termine aussi le processus.

Le fournisseur Windows libère actuellement son `std::filesystem::directory_iterator` sans mécanisme permettant de signaler une erreur de fermeture native. Bien que le contrat public autorise les erreurs de fermeture, les applications ne doivent pas supposer que ce fournisseur peut les observer. L’état logique de l’itérateur ne prouve pas non plus qu’un handle natif de répertoire est encore alloué à la fin du parcours.

### Opérations valides après une fermeture ou un déplacement {#resource-ownership--valid-operations-after-closing-or-moving}

| Opération | `File` ouvert | `File` fermé | `File` déplacé |
| --- | --- | --- | --- |
| `is_open()` | `true` | `false` | `false` |
| `close()` | Tente la fermeture | Renvoie le résultat conservé | Aucune fermeture native |
| `access()`, `disposition()` | Valides | Violation de contrat | Violation de contrat |
| `read_some()`, `write_some()` | Exigent un accès compatible | Violation de contrat | Violation de contrat |
| `seek()`, `tell()`, `flush()` | Valides | Violation de contrat | Violation de contrat |
| Destruction | Ferme le descripteur | Aucune fermeture native | Aucune fermeture native |

| Opération | Itérateur ouvert (y compris après la fin) | Itérateur fermé | Itérateur déplacé |
| --- | --- | --- | --- |
| `is_open()` | `true` | `false` | `false` |
| `next()` | Valide | Violation de contrat | Violation de contrat |
| `close()` | Libère le parcours | Renvoie le résultat conservé | Violation de contrat |
| Destruction | Libère les ressources restantes | Valide | Valide |

Une violation de contrat termine le processus ; ce n’est pas une erreur renvoyée par `Result`. Vérifier `is_open()` ne valide pas à lui seul le mode d’accès. Passer un tampon vide ne rend pas valide la lecture d’un fichier fermé ou ouvert en écriture seule.

### Propriété et système de fichiers {#resource-ownership--ownership-and-the-filesystem}

La propriété exclusive d’un descripteur n’est pas la propriété exclusive du fichier sous-jacent. D’autres objets ou processus peuvent avoir ouvert le même fichier. Fermer un `File` ne supprime pas le fichier du système de fichiers. Sous Linux, un descripteur ouvert peut continuer à désigner un objet après la suppression ou le remplacement de son nom. Le comportement des opérations sur les fichiers ouverts dépend aussi des règles natives de partage et du système de fichiers.

L’API publique Files n’expose pas le descripteur natif possédé pour une manipulation arbitraire. Elle ne fournit ni verrou de fichier ni synchronisation pour les opérations concurrentes sur le même `File` ou `DirectoryIterator`. Coordonnez les accès, les transferts de propriété et la destruction lorsqu’un objet est partagé entre threads. Des propriétaires distincts ne suppriment pas le besoin de coordination au niveau de l’application s’ils accèdent au même objet du système de fichiers.

La propriété des ressources est également distincte de l’héritage des descripteurs. Vix 3.0.1 demande `O_CLOEXEC` lors de l’ouverture des fichiers sous POSIX lorsque l’hôte le prend en charge, ce qui empêche la transmission de ces descripteurs à un processus enfant exécuté. Les applications doivent néanmoins examiner les autres ressources héritées et le comportement de lancement propre à la plateforme. Le fournisseur Windows utilise `_O_NOINHERIT` lors de la construction de son descripteur CRT. Voir [Considérations de sécurité](/docs/domains/files/#security) et [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency) pour ces frontières.

Les règles de propriété présentées ici s’appliquent à Vix 3.0.2. Les diagnostics natifs de fermeture diffèrent selon le fournisseur ; voir [Plateformes prises en charge](/docs/domains/files/#platform-support).

### Code source {#resource-ownership--source-code}

- [File.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp) déclare la propriété du descripteur, les déplacements et la fermeture.
- [DirectoryIterator.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp) déclare la propriété et la fermeture du parcours.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent le nettoyage natif.

### Documentation associée {#resource-ownership--related-documentation}

- [File](/docs/reference/files/types/file/) et [DirectoryIterator](/docs/reference/files/types/directoryiterator/) définissent les états valides des objets.
- [Considérations de sécurité](/docs/domains/files/#security) traite de l’héritage des descripteurs.
