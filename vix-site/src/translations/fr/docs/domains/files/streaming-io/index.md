## E/S en flux {#streaming-io}

Utilisez `File::read_some()` et `File::write_some()` lorsque le contenu d’un fichier peut être traité par blocs. Contrairement à `read_all()` et `read_utf8()`, ces opérations n’accumulent pas le fichier entier dans un conteneur. L’application fournit la mémoire de chaque transfert et décide quoi faire des octets avant de réutiliser cette mémoire.

Les E/S en flux de Files sont synchrones. Un appel peut bloquer jusqu’à ce que le système d’exploitation termine l’opération. Aucun objet de flux asynchrone, worker en arrière-plan, jeton d’annulation ou échéance n’est associé à un `File`.

```cpp
#include <vix/files/Files.hpp>
```

Les deux opérations de transfert sont membres de `vix::files::File` :

```cpp
[[nodiscard]] vix::Result<std::size_t> read_some(std::span<std::byte> buffer);

[[nodiscard]] vix::Result<std::size_t> write_some(std::span<const std::byte> buffer);
```

Toutes deux renvoient le nombre d’octets effectivement transférés, pas le nombre demandé. Le fichier doit être ouvert avec le mode d’accès approprié. Appeler l’une des opérations sur un fichier fermé ou déplacé, ou avec un mode d’accès incompatible, termine le processus.

### Lire dans un tampon réutilisable {#streaming-io--reading-into-a-reusable-buffer}

Une lecture commence à la position courante du fichier. En cas de réussite, cette position avance du nombre d’octets lus, et seule cette partie du tampon contient de nouvelles données. Une lecture réussie de moins d’octets que demandé n’est pas une erreur et n’établit pas, à elle seule, que la fin du fichier est atteinte.

Le programme suivant compte les octets de `input.txt` avec un tampon réutilisable de 16 octets. Sa limite de 1024 octets fixée par l’application est vérifiée à l’arrivée de chaque bloc.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>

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

    std::array<std::byte, 16> buffer{};
    std::size_t total = 0;
    for (;;)
    {
        auto received = file.read_some(buffer);
        if (!received)
        {
            return 1;
        }
        if (received.value() == 0)
        {
            break;
        }
        if (received.value() > 1024 - total)
        {
            return 1;
        }
        total += received.value();
    }

    if (!file.close())
    {
        return 1;
    }
    return vix::print("Bytes:", total) ? 0 : 1;
}
```

```console
$ printf 'one\ntwo\n' > input.txt
$ vix main.cpp
Bytes: 8
```

La boucle examine le nombre d’octets transférés et continue après une lecture courte. Elle ne teste la fin du fichier qu’après avoir fourni un tampon non vide. Un `span` ne possède pas sa mémoire ; ne conservez pas de vue sur ce tampon après sa réutilisation pour une lecture ultérieure.

### Fin du fichier et lectures courtes {#streaming-io--end-of-file-and-short-reads}

Avec un tampon non vide, un résultat réussi de zéro indique que la lecture a atteint la fin du fichier à cet instant. Un tampon vide renvoie aussi zéro, sans effectuer de lecture native ; il ne permet donc pas de tester la fin du fichier.

| Résultat | Signification |
| --- | --- |
| Réussite, nombre égal à la taille du tampon | Le tampon entier a été rempli. La fin du fichier n’est pas encore établie. |
| Réussite, nombre positif inférieur à la taille du tampon | Des octets ont été reçus. Continuez à lire si d’autres sont nécessaires. |
| Réussite, zéro avec un tampon non vide | La fin du fichier a été observée. |
| Réussite, zéro avec un tampon vide | Aucun octet n’a été demandé. |
| Échec | L’opération a signalé une erreur. |

Pour un fichier dont la taille est un multiple exact de celle du tampon, une lecture supplémentaire est nécessaire pour observer la fin. Un fichier peut aussi grandir après l’observation de sa fin ; Files ne maintient pas d’état permanent de fin de flux. Une boucle de lecture n’est pas un instantané d’un fichier modifié simultanément.

### Terminer une écriture partielle {#streaming-io--completing-a-partial-write}

`write_some()` tente de transférer les octets fournis à la position courante, sauf en mode ajout, où les écritures sont dirigées vers la fin. L’appelant doit avancer dans le tampon selon le nombre renvoyé, pas selon le nombre demandé. Réessayer avec le `span` d’origine écrirait une deuxième fois les octets déjà transférés.

La fonction auxiliaire suivante écrit un `span` entier dans un fichier déjà ouvert. Elle n’ouvre, ne synchronise et ne ferme pas le fichier ; l’appelant en conserve la propriété.

```cpp
#include <vix/files/Files.hpp>

#include <span>
#include <utility>

vix::Result<void> write_chunk(vix::files::File &file, std::span<const std::byte> remaining)
{
    while (!remaining.empty())
    {
        auto written = file.write_some(remaining);
        if (!written)
        {
            return std::move(written).error();
        }

        remaining = remaining.subspan(written.value());
    }

    return vix::Result<void>::success();
}
```

Les fournisseurs actuels renvoient une erreur plutôt qu’une réussite avec zéro octet lorsqu’une écriture non vide ne progresse pas. Une écriture vide réussit avec zéro ; la boucle s’arrête donc avant d’en demander une. La fonction propage l’identité de l’erreur initiale et ses informations de diagnostic sans tenter de recommencer toute l’opération.

### Transférer des données entre deux fichiers {#streaming-io--transferring-between-two-files}

Un transfert entre fichiers requiert deux boucles : la boucle externe lit un bloc, et la boucle interne termine son écriture avant la réutilisation du tampon. L’exemple suivant utilise l’interface publique `File` plutôt que `copy_file()` pour illustrer ce schéma. Il crée une nouvelle destination et refuse d’écraser une entrée existante.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>
#include <span>

int main()
{
    using namespace vix::files;

    auto source = Path::from_utf8("input.bin");
    auto destination = Path::from_utf8("output.bin");
    if (!source || !destination)
    {
        return 1;
    }

    auto input_result = open(source.value(), OpenOptions::existing(FileAccess::read));
    if (!input_result)
    {
        return 1;
    }
    auto input = input_result.take();

    auto output_result = open(destination.value(), OpenOptions::create_new(FileAccess::write));
    if (!output_result)
    {
        return 1;
    }
    auto output = output_result.take();

    std::array<std::byte, 64 * 1024> buffer{};

    for (;;)
    {
        auto received = input.read_some(buffer);
        if (!received)
        {
            return 1;
        }

        if (received.value() == 0)
        {
            break;
        }

        std::span<const std::byte> remaining = std::span{buffer}.first(received.value());

        while (!remaining.empty())
        {
            auto written = output.write_some(remaining);
            if (!written || written.value() == 0)
            {
                return 1;
            }
            remaining = remaining.subspan(written.value());
        }
    }

    auto input_closed = input.close();
    auto output_closed = output.close();
    if (!input_closed || !output_closed)
    {
        return 1;
    }

    return vix::print("Transfer complete") ? 0 : 1;
}
```

```console
$ printf '\101\000\377\102' > input.bin
$ vix main.cpp
Transfer complete
```

La transcription crée une entrée binaire dans un répertoire temporaire. Un appel réussi à `cmp input.bin output.bin` ne produit aucune sortie et peut vérifier les octets après l’exécution. Le même programme fonctionne avec une entrée vide : la sortie nouvellement créée est vide. Il traite aussi les fichiers plus grands que son tampon, y compris un dernier bloc de moins de 64 Kio.

Si le transfert échoue après la création de la destination, l’exemple la laisse en place. Son contenu peut être incomplet. Il ne supprime pas le chemin après un échec, ne restaure pas l’ancien contenu, ne conserve pas les métadonnées de la source et ne synchronise pas durablement la destination. Le message de réussite n’est affiché qu’après la réussite des deux fermetures explicites. En cas d’erreur antérieure, la gestion automatique des ressources libère celles-ci, mais les destructeurs ne peuvent pas signaler les erreurs de fermeture secondaires.

C’est un exemple de transfert d’octets entre des fichiers contrôlés par l’application. Ce n’est ni un algorithme de copie transactionnelle ni un mécanisme d’accès à des chemins non fiables. Voir [Copie et renommage](/docs/domains/files/#copying-and-renaming) pour le contrat distinct de `copy_file()` et ses limites connues.

### Traiter les données aux frontières des tampons {#streaming-io--processing-data-across-buffer-boundaries}

Les limites des blocs dépendent du nombre d’octets renvoyé par chaque lecture, pas du format du fichier. Une séquence UTF-8, une ligne de texte ou un enregistrement binaire peut commencer dans un bloc et se terminer dans le suivant. Ne validez pas chaque bloc comme une chaîne UTF-8 indépendante, sauf si l’application a déjà établi des frontières valides.

Un décodeur progressif doit conserver les séquences incomplètes entre les lectures et vérifier son état final à la fin du fichier. De même, un analyseur d’enregistrements doit conserver assez d’état pour reconnaître les enregistrements répartis sur plusieurs blocs. Files assure les transferts d’octets ; il ne fournit ni décodeur UTF-8 incrémental ni interface de flux orientée enregistrements. `read_utf8()` valide plutôt l’ensemble du contenu accumulé.

### Mémoire, limites et blocage {#streaming-io--memory-limits-and-blocking-behavior}

Pour un transfert de N octets utilisant un tampon réutilisable de B octets, l’espace du tampon est O(B) plutôt que O(N). Les exemples conservent également peu d’état de traitement. Cette observation décrit la mémoire utilisée par l’algorithme de transfert, pas une limite stricte de la mémoire du processus, des tampons natifs, des allocations de diagnostic ou du stockage utilisé par un analyseur en aval.

Un tampon de taille fixe ne limite pas la taille totale de l’entrée. Contrairement à `read_all()` et `read_utf8()`, `read_some()` ne prend pas de `ReadLimit`. Une application qui doit s’arrêter après une quantité de travail bornée doit suivre sa progression totale et appliquer sa propre politique. Lorsque vous cumulez les nombres d’octets, vérifiez les débordements avant l’addition. Atteindre un budget d’octets ne prouve pas la fin du fichier tant que l’application n’a pas établi l’absence de données supplémentaires.

La taille du tampon influe sur le nombre d’appels natifs et la quantité de mémoire réservée par l’application. Les tampons de 16 octets et de 64 Kio des exemples sont des choix, ni des tailles imposées ni des valeurs optimales pour tous les cas. Un grand tampon automatique consomme notamment de la pile. Choisissez une taille adaptée à la mémoire disponible et mesurez des charges représentatives si les performances de transfert importent.

Sous POSIX, le fournisseur actuel appelle directement `read()` et `write()`. Sous Windows, il utilise `_read()` et `_write()` de la bibliothèque C, en limitant chaque nombre d’octets demandé à `UINT_MAX`. Ce détail d’implémentation ne garantit pas que le runtime acceptera un transfert de cette taille. Utilisez des blocs de taille raisonnable plutôt que de vous fier à la taille maximale représentable par un `span`.

Ces opérations n’ont aucune durée maximale de blocage. La taille du tampon contrôle la quantité de données demandée, pas le temps de réponse du système de fichiers. Files n’expose ni notification de disponibilité ni moyen d’annuler un appel natif en cours. Dans une application concurrente, coordonnez l’utilisation de chaque `File` et planifiez convenablement les opérations susceptibles de bloquer ; partager un objet ne synchronise pas ses opérations.

### Échecs de transfert et achèvement {#streaming-io--transfer-failures-and-completion}

Vérifiez le `Result` avant d’utiliser son nombre d’octets. Sous POSIX, le fournisseur actuel associe `EINTR` à `errors::interrupted` au lieu de réessayer automatiquement. Les applications qui choisissent de réessayer un transfert interrompu doivent distinguer cette opération d’un traitement complet qui peut déjà avoir modifié sa destination. D’autres erreurs natives peuvent être associées à des identités Files plus précises que `read_failed` ou `write_failed`.

Un échec n’annule pas les transferts réussis auparavant. Si la récupération dépend du nombre d’octets écrits, l’application doit conserver elle-même cette progression ; `write_some()` ne fournit pas de rapport cumulatif. Une suite d’écritures réussies n’implique pas non plus la persistance. Appelez explicitement `flush()` lorsqu’une synchronisation native est requise, vérifiez son résultat, puis vérifiez `close()`. Même cette suite n’est pas un protocole complet de récupération après panne.

Voir [Lecture des fichiers](/docs/domains/files/#reading-files) et [Écriture des fichiers](/docs/domains/files/#writing-files) pour les opérations sur les fichiers entiers, [Positionnement dans un fichier](/docs/domains/files/#file-positioning) pour les changements du décalage courant et [Mémoire et performances](/docs/domains/files/#memory-and-performance) pour le coût en ressources des différentes stratégies d’E/S.

### Code source {#streaming-io--source-code}

- [File.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp) déclare `read_some()` et `write_some()`.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent les transferts natifs.

### Documentation associée {#streaming-io--related-documentation}

- [Lecture des fichiers](/docs/domains/files/#reading-files) explique la fin du fichier et les limites de lecture.
- [Écriture des fichiers](/docs/domains/files/#writing-files) explique les écritures partielles et la persistance.
