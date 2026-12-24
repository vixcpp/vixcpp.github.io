## Positionnement dans un fichier {#file-positioning}

Un `File` ouvert possède une position courante exprimée en octets. Une lecture réussie avance cette position du nombre d’octets lus ; une écriture ordinaire commence à la position courante et l’avance du nombre d’octets écrits. Utilisez `seek()` pour changer de position sans transférer de données et `tell()` pour la consulter.

Le positionnement sert à travailler avec des formats binaires, à lire une section précise d’un fichier, à revenir sur des données déjà lues ou à modifier un champ de taille fixe sans réécrire le fichier entier. La position est mesurée en octets, pas en caractères, lignes ou enregistrements.

```cpp
#include <vix/files/Files.hpp>
```

Les opérations de positionnement sont membres de `vix::files::File` :

```cpp
[[nodiscard]] vix::Result<std::uint64_t> seek(std::int64_t offset, SeekOrigin origin);

[[nodiscard]] vix::Result<std::uint64_t> tell() const;
```

Toutes deux exigent un fichier ouvert. Elles peuvent être utilisées en lecture seule, en écriture seule ou en lecture et écriture. Appeler l’une de ces méthodes sur un `File` fermé ou déplacé termine le processus. Les échecs natifs du positionnement sont renvoyés sous forme d’erreurs.

### Décalages et origines {#file-positioning--offsets-and-origins}

`SeekOrigin` détermine le point de référence auquel s’applique le décalage signé.

| Origine | Point de référence | Exemple |
| --- | --- | --- |
| `SeekOrigin::begin` | Début du fichier | `seek(12, SeekOrigin::begin)` choisit l’octet 12. |
| `SeekOrigin::current` | Position courante du fichier | `seek(-4, SeekOrigin::current)` recule de quatre octets. |
| `SeekOrigin::end` | Fin courante du fichier | `seek(-8, SeekOrigin::end)` choisit le début des huit derniers octets, si le fichier est assez grand. |

Une recherche réussie renvoie la position absolue résultante, quelle que soit l’origine utilisée. Les positions commencent à zéro. Pour un fichier inchangé de cinq octets, les positions des octets vont de 0 à 4 ; la position 5 désigne la fin du fichier.

```text
Position    0   1   2   3   4   5
            A   B   C   D   E   EOF
```

Un décalage négatif est valide si la position résultante l’est. Par exemple, `seek(-2, SeekOrigin::end)` choisit la position 3 dans le fichier ci-dessus. `seek(-1, SeekOrigin::begin)` demande une position avant le début du fichier et échoue sous Linux. Un décalage de zéro avec `SeekOrigin::current` laisse la position inchangée ; `tell()` permet de la consulter plus directement.

Le décalage signé est un `std::int64_t`, tandis que la position renvoyée est un `std::uint64_t`. Cette distinction permet de reculer sans représenter les positions valides par des nombres négatifs. Ces types ne garantissent pas que le système de fichiers natif accepte tous les décalages représentables. Avant de passer à `seek()` un décalage non signé obtenu à partir de métadonnées ou d’un format externe, vérifiez qu’il tient dans un `std::int64_t`. Vérifiez aussi les opérations arithmétiques sur les décalages et les longueurs avant de les effectuer ; la recherche native ne peut pas détecter un débordement déjà survenu dans le programme appelant.

### Se placer à une position {#file-positioning--seeking-to-a-position}

Le programme suivant se place deux octets avant la fin de `input.txt` et affiche la position obtenue. Créez un fichier de cinq octets avant de l’exécuter.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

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
    auto position = file.seek(-2, SeekOrigin::end);
    if (!position)
    {
        return 1;
    }

    auto current = file.tell();
    if (!current)
    {
        return 1;
    }
    if (!file.close())
    {
        return 1;
    }

    return vix::print("Position:", current.value()) ? 0 : 1;
}
```

```console
$ printf ABCDE > input.txt
$ vix main.cpp
Position: 3
```

Pour un fichier de cinq octets, la position est 3. Se déplacer dans le fichier ne lit aucun octet et ne change pas sa taille. Le fichier peut changer entre cette opération et une lecture ultérieure ; la position ne réserve donc pas la région choisie.

### Modifier des octets en place {#file-positioning--updating-bytes-in-place}

Ouvrir un fichier existant avec `OpenOptions::existing(FileAccess::write)` ou `FileAccess::read_write` ne demande pas sa troncature. Une écriture à une position choisie remplace les octets à cette position ; elle n’insère aucun octet et ne décale pas le contenu restant. Une écriture qui dépasse l’ancienne fin peut agrandir le fichier.

Le programme suivant crée `ABCDE`, se place à l’octet 1 et remplace cet octet. La création exclusive évite qu’une deuxième exécution écrase le fichier d’exemple.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("position-example.bin");
    if (!path)
    {
        return 1;
    }

    auto initial = write_utf8(path.value(), "ABCDE", WriteOptions::create_new());
    if (!initial)
    {
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::existing(FileAccess::read_write));
    if (!opened)
    {
        return 1;
    }

    auto file = opened.take();
    if (auto position = file.seek(1, SeekOrigin::begin); !position)
    {
        return 1;
    }

    const std::array<std::byte, 1> replacement{std::byte{0x78}};
    auto written = file.write_some(replacement);
    if (!written || written.value() != replacement.size())
    {
        return 1;
    }

    if (auto closed = file.close(); !closed)
    {
        return 1;
    }

    auto contents = read_utf8(path.value(), ReadLimit{5});
    if (!contents)
    {
        return 1;
    }
    return vix::print(contents.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
AxCDE
```

La sortie est `AxCDE`. Le fichier contient toujours cinq octets. Après l’écriture, la position du fichier ouvert était 2 ; la lecture intégrale suivante ouvre une ressource distincte et lit depuis le début.

Une modification en place n’est pas transactionnelle. Si une erreur survient après l’écriture de certains octets, l’ancien champ n’est pas restauré. Si l’application exige une mise à jour atomique ou persistante, elle doit utiliser un protocole de stockage adapté plutôt qu’une suite de changements de position et d’écritures. Voir [Écriture des fichiers](/docs/domains/files/#writing-files) pour la distinction entre écriture, synchronisation et fermeture.

### Se placer au-delà de la fin {#file-positioning--seeking-beyond-the-end}

Se placer au-delà de la fin d’un fichier ordinaire ne change pas en soi sa taille. Une lecture à cette position, avec un tampon non vide et un fichier inchangé, renvoie zéro octet. Une écriture ultérieure à cette position peut agrandir le fichier, sous réserve des limites natives et des ressources disponibles.

Par exemple, pour un fichier de trois octets, un appel réussi à `seek(8, SeekOrigin::begin)` définit la position 8 sans agrandir le fichier. Écrire un octet à cet endroit porte sa taille logique à neuf octets. Sur le système de fichiers Linux utilisé pour la validation, les lectures de la région intermédiaire non écrite ont renvoyé des octets nuls. Le système de fichiers peut représenter cette région comme un trou dans un fichier creux plutôt que d’allouer des blocs physiques sur toute la longueur.

Files n’expose ni commande d’allocation creuse, ni énumération des trous, ni opération dédiée de troncature sur un `File` ouvert. Il ne garantit pas la quantité de stockage physique allouée par un déplacement suivi d’une écriture. En particulier, n’utilisez pas un décalage non vérifié provenant d’un format externe pour agrandir un fichier de destination : une petite écriture à un grand décalage peut créer un fichier de très grande taille logique.

L’API publique utilise des positions sur 64 bits. Dans le fournisseur POSIX, le décalage est converti en `off_t` natif et passé à `lseek()` ; le fournisseur Windows utilise `_lseeki64()`. L’implémentation POSIX ne vérifie pas explicitement que la conversion tient dans un `off_t` plus étroit. La plage représentable dépend donc aussi de l’ABI cible et du système de fichiers. Le positionnement et l’écriture au-delà de 4 Gio ont été vérifiés sous Linux x86-64 ; cela ne signifie pas que toutes les cibles configurées ou tous les formats de stockage acceptent cette taille.

### Positionnement en mode ajout {#file-positioning--positioning-in-append-mode}

`OpenOptions::append_existing()` et `OpenOptions::append_or_create()` dirigent les écritures vers la fin du fichier. Appeler `seek()` sur un fichier en mode ajout ne désactive pas cette politique. Un déplacement au début suivi d’une écriture ajoute les nouveaux octets à la fin au lieu de remplacer les premiers octets.

Le fournisseur POSIX utilise `O_APPEND` ; le fournisseur Windows configure le descripteur de la bibliothèque C avec `_O_APPEND`. Le contrat public du mode ajout ne garantit pas une atomicité portable pour une suite d’écritures ni pour un enregistrement applicatif complet. Utilisez une politique d’ouverture sans mode ajout pour les modifications en place. Voir [Ouverture des fichiers](/docs/domains/files/#opening-files) pour les combinaisons de modes d’accès et de dispositions.

### Positionnement et accès concurrents {#file-positioning--positioning-and-concurrent-access}

Une position appartient à une ressource native ouverte, pas à un `Path`. Des fichiers ouverts indépendamment ont normalement des positions indépendantes, même s’ils désignent le même objet sous-jacent. Déplacer un `File` transfère sa ressource et conserve la position native courante.

La position courante et la taille du fichier sont deux quantités différentes. `tell()` indique la première ; `info()` peut indiquer la seconde pour un chemin. Se placer à la fin peut également renvoyer une position de fin observée, mais cette opération change la position courante et ne fige pas la taille. Une écriture ultérieure par un autre processus peut rendre cette observation obsolète. Les métadonnées obtenues par chemin peuvent même désigner un autre objet que le fichier déjà ouvert si ce chemin a été remplacé.

Files n’expose pas de lecture ou d’écriture positionnée prenant un décalage absolu sans changer la position courante. Si plusieurs threads utilisent la même ressource ouverte, un déplacement suivi d’une lecture ou d’une écriture doit être coordonné comme une séquence unique au niveau de l’application. Des ressources natives distinctes ayant des positions indépendantes n’isolent pas, à elles seules, le contenu du fichier sous-jacent. Voir [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency) pour ces distinctions.

### Échecs de positionnement {#file-positioning--positioning-failures}

Les fournisseurs POSIX et Windows actuels traduisent un échec de recherche native avec `EINVAL` en `errors::invalid_offset`. Les autres échecs natifs suivent la traduction d’erreurs du fournisseur concerné, avec `errors::io_failure` comme repli pour les opérations de positionnement. `tell()` utilise la traduction native sans traitement spécial de `invalid_offset`. Une recherche échouée n’est pas une violation de contrat du seul fait que son décalage est invalide ; examinez le `Result` renvoyé et ne poursuivez pas un transfert dépendant comme si la position demandée avait été établie.

L’API ne garantit aucune latence maximale pour `seek()` et ne propose ni paramètre d’annulation ni échéance. Toutes les opérations de positionnement sont synchrones. Voir [Gestion des erreurs](/docs/domains/files/#error-handling) pour la distinction entre échecs opérationnels et utilisation invalide d’un objet, et [E/S en flux](/docs/domains/files/#streaming-io) pour les boucles de transfert correctes.

### Code source {#file-positioning--source-code}

- [File.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp) déclare `seek()` et `tell()` ; [Options.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp) déclare `SeekOrigin`.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent le positionnement natif.

### Documentation associée {#file-positioning--related-documentation}

- [File](/docs/reference/files/types/file/) définit le contrat complet du handle.
- [E/S en flux](/docs/domains/files/#streaming-io) traite des transferts partiels après un changement de position.
