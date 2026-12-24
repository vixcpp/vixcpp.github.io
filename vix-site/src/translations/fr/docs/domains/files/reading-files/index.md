## Lecture des fichiers {#reading-files}

Files propose deux fonctions pour lire entièrement un fichier : `read_all()` pour les données binaires et `read_utf8()` pour le texte UTF-8. Toutes deux exigent un `ReadLimit`. Si l’application doit traiter un fichier sans conserver tout son contenu en mémoire, utilisez plutôt `File::read_some()`.

```cpp
#include <vix/files/Files.hpp>
```

Les fonctions de lecture sont déclarées dans `vix::files` :

```cpp
[[nodiscard]] vix::Result<std::vector<std::byte>> read_all(
    const Path& path, ReadLimit limit);

[[nodiscard]] vix::Result<std::string> read_utf8(
    const Path& path, ReadLimit limit);
```

Les deux fonctions ouvrent un fichier existant en lecture, gèrent en interne la durée de vie du fichier ouvert et renvoient une erreur si l’opération échoue. Elles ne créent pas un fichier absent. Une ouverture en lecture seule peut suivre des liens symboliques.

### Lire des données binaires {#reading-files--reading-binary-data}

`read_all()` renvoie un `std::vector<std::byte>` contenant les octets lus. Il n’interprète pas leur encodage et ne suppose pas que le contenu est du texte. Utilisez-le pour les formats binaires, les images, les données sérialisées et les autres entrées dont la représentation exacte en octets importe.

Le programme suivant lit `input.bin` et affiche son nombre d’octets. Il n’interprète ni ne modifie les données.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;
    auto path = Path::from_utf8("input.bin");
    if (!path)
    {
        return 1;
    }

    auto result = read_all(path.value(), ReadLimit{1024 * 1024});
    if (!result)
    {
        return 1;
    }

    return vix::print(result.value().size(), "bytes") ? 0 : 1;
}
```

```console
$ printf '\101\000\377\102' > input.bin
$ vix main.cpp
4 bytes
```

Une entrée contenant les quatre octets `41 00 ff 42` produit un résultat de quatre octets. L’octet nul et `ff` sont des données binaires ordinaires. La fonction charge le fichier entier ; utilisez `read_some()` si seule une petite partie est nécessaire.

### Lire du texte UTF-8 {#reading-files--reading-utf-8-text}

`read_utf8()` lit le fichier entier et vérifie que son contenu forme une séquence d’octets UTF-8 valide. Il renvoie une `std::string` en cas de réussite, ou `errors::invalid_utf8` si l’encodage est invalide. La fonction refuse les séquences incomplètes, les octets de continuation invalides, les encodages trop longs, les points de code de substitution encodés et les valeurs hors de la plage Unicode.

Une lecture réussie ne signifie pas que la chaîne est un JSON valide, un fichier de configuration valide ou une entrée valide pour un autre analyseur. La validation de l’encodage et celle du format sont deux opérations distinctes.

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

    auto text = read_utf8(path.value(), ReadLimit{64 * 1024});
    if (!text)
    {
        return 1;
    }

    return vix::print(text.value()) ? 0 : 1;
}
```

```console
$ printf ABC > input.txt
$ vix main.cpp
ABC
```

Files ne convertit pas les autres encodages en UTF-8. Une marque d’ordre des octets UTF-8, si elle existe, reste dans la chaîne. Les fins de ligne sont conservées, y compris CRLF sous Windows, où le fournisseur ouvre les descripteurs en mode binaire. Le comportement Windows découle de l’implémentation du fournisseur et n’a pas été vérifié par une exécution native sous Windows pour cet exemple.

À la différence d’un chemin construit avec `Path::from_utf8()`, le contenu UTF-8 d’un fichier peut contenir des octets NUL intégrés. Utilisez la taille de la chaîne lorsque vous transmettez ce contenu à un autre composant. Une API qui attend une chaîne C terminée par NUL peut n’interpréter que la partie précédant le premier NUL.

### Choisir une limite de lecture {#reading-files--choosing-a-read-limit}

`ReadLimit` est un maximum explicite d’octets de contenu. Il n’a pas de constructeur par défaut. Son membre `bytes()` renvoie la valeur configurée sous forme de `std::uint64_t`.

```cpp
constexpr auto config_limit = vix::files::ReadLimit{16 * 1024};
static_assert(config_limit.bytes() == 16384);
```

La limite est incluse. Un fichier contenant exactement 16 384 octets est accepté par `read_all()` avec cette limite, si la lecture et la fermeture réussissent. Un fichier contenant un octet supplémentaire est refusé avec `errors::size_limit_exceeded`. Avec `read_utf8()`, la validation de l’encodage doit également réussir.

Une limite de zéro n’autorise qu’un contenu vide. La lecture d’un fichier vide réussit et renvoie un vecteur ou une chaîne vide ; elle n’est pas assimilée à un fichier absent.

`ReadLimit::maximum()` construit une limite de `UINT64_MAX`. Elle supprime en pratique le plafond au niveau de l’application, mais n’augmente ni la mémoire disponible pour le processus, ni la taille maximale d’un conteneur, ni les limites du système de fichiers. Préférez une limite finie déterminée à partir du format d’entrée attendu ou des exigences de ressources de l’application.

La limite compte les octets, pas les points de code Unicode ni les caractères affichés. Par exemple, la représentation UTF-8 de `é` occupe deux octets bien qu’elle corresponde à un seul point de code.

#### Portée de la limite {#reading-files--what-the-limit-controls}

L’implémentation lit dans un tampon temporaire de 64 Kio et vérifie chaque nombre d’octets renvoyé par rapport à la limite restante avant d’ajouter ces octets au résultat. Elle ne s’appuie pas sur une consultation préalable de la taille du fichier. Un fichier qui grandit pendant sa lecture peut donc encore dépasser la limite.

Un dépassement produit une erreur, pas un vecteur ou une chaîne contenant le préfixe autorisé. L’implémentation peut lire au-delà de la limite de contenu demandée avant de détecter le dépassement. Même une limite de zéro entraîne l’ouverture du fichier et une tentative de lecture.

Pour un fichier à la fois trop grand et invalide en UTF-8, `read_utf8()` vérifie d’abord la taille par `read_all()`, puis valide l’encodage. Si la lecture rencontre d’abord l’erreur de limite, cette erreur est renvoyée à la place de `invalid_utf8`.

### Besoins en mémoire {#reading-files--memory-requirements}

Les lectures intégrales conservent le contenu en mémoire. `read_all()` accumule les données dans un vecteur dont la capacité peut dépasser la taille. Il alloue en plus un tampon temporaire de 64 Kio. `read_utf8()` obtient d’abord le vecteur d’octets, puis construit une chaîne : les deux représentations coexistent donc temporairement pendant la conversion et la validation.

Une limite de lecture n’est donc pas un budget mémoire. En particulier, accepter 64 Mio de contenu UTF-8 ne limite pas le pic de mémoire du processus à 64 Mio. Les échecs d’allocation pris en charge par la politique d’allocation de Standard terminent le processus au lieu de produire `size_limit_exceeded` ou une autre erreur Files récupérable.

Lorsque le fichier peut être traité progressivement, utilisez un tampon fourni par l’appelant. Par exemple, une boucle lisant 4 Kio à la fois n’a pas besoin de conserver les blocs précédents, sauf si l’application le décide. Voir [E/S en flux](/docs/domains/files/#streaming-io) pour des boucles de transfert complètes et [Mémoire et performances](/docs/domains/files/#memory-and-performance) pour les coûts de ressources de chaque approche.

### Lire depuis un fichier ouvert {#reading-files--reading-from-an-open-file}

`File::read_some()` est la primitive de lecture de niveau inférieur :

```cpp
[[nodiscard]] vix::Result<std::size_t> read_some(
    std::span<std::byte> buffer);
```

Elle exige un `File` ouvert avec `FileAccess::read` ou `FileAccess::read_write`. Elle avance la position du fichier du nombre d’octets lus. Une lecture réussie peut ne remplir qu’une partie du tampon ; seul le nombre d’octets renvoyé désigne les données nouvellement lues.

Une valeur de retour réussie de zéro indique la fin du fichier si le tampon est non vide. Un tampon vide renvoie aussi zéro, quelle que soit la position courante. Une lecture courte mais non nulle n’établit pas la fin du fichier et ne doit pas conduire à arrêter une boucle de lecture générale.

`read_some()` n’applique aucun `ReadLimit` et ne valide pas l’UTF-8. Lors d’un décodage progressif, une séquence UTF-8 de plusieurs octets peut s’étendre sur deux lectures. L’application doit conserver l’état nécessaire du décodeur entre ces lectures plutôt que de valider chaque tampon comme une chaîne indépendante.

Voir [Ouverture des fichiers](/docs/domains/files/#opening-files) pour les modes d’accès et [Positionnement dans un fichier](/docs/domains/files/#file-positioning) pour la lecture depuis un décalage choisi.

### Échecs de lecture {#reading-files--read-failures}

Une lecture intégrale peut échouer lors de l’ouverture, du transfert ou de la fermeture du fichier. `read_utf8()` peut aussi échouer pendant la validation de l’encodage. En cas d’échec, le `Result` ne contient aucun contenu partiel, même si certains octets ont été lus auparavant.

Quelques identités d’erreur pertinentes pour la lecture :

| Identité | Signification |
| --- | --- |
| `errors::not_found` | La cible demandée est introuvable. |
| `errors::permission_denied` | Le système a refusé l’accès demandé. |
| `errors::not_a_file` | La cible a été refusée parce qu’elle n’est pas un fichier ordinaire. |
| `errors::size_limit_exceeded` | Le contenu dépasse la limite de lecture demandée. |
| `errors::invalid_utf8` | Le contenu a échoué à la validation UTF-8. |
| `errors::interrupted` | Une opération a été interrompue, lorsque le fournisseur traduit cette condition. |
| `errors::resource_exhausted` | Une ressource native n’a pas pu être allouée, lorsque le fournisseur traduit cette condition. |

Cette liste n’est pas exhaustive. Les échecs natifs peuvent être associés à des identités plus précises ou à des erreurs de repli propres à l’opération. L’implémentation POSIX actuelle signale les lectures interrompues au lieu de les réessayer automatiquement. Voir [Gestion des erreurs](/docs/domains/files/#error-handling) pour la récupération et les diagnostics.

Sur le chemin d’un transfert réussi, `read_all()` ferme explicitement le fichier et propage un échec de cette fermeture. Si un transfert ou une vérification de taille échoue auparavant, le destructeur libère le fichier ; une éventuelle erreur distincte au moment de la fermeture n’est pas renvoyée avec l’erreur initiale.

### Lire un fichier qui change {#reading-files--reading-a-changing-file}

Les fonctions de lecture agissent sur une ressource native ouverte, pas sur un instantané immuable. Si un autre processus modifie le contenu pendant la lecture, les données renvoyées peuvent refléter ces changements. Une réussite signifie que l’opération a atteint la fin du fichier dans la limite donnée et s’est fermée correctement ; elle ne signifie pas que le contenu est resté stable pendant toute la lecture.

Un appel antérieur à `info()` ou `exists()` ne change rien à cette propriété. Utilisez le résultat réel de la lecture et établissez une politique de coordination distincte si l’application exige une version cohérente du fichier.

Files est synchrone. Une limite de lecture ne borne pas le temps nécessaire à l’opération, et l’API ne propose ni annulation ni échéance pour la lecture. Le fournisseur POSIX actuel peut aussi bloquer en ouvrant certains objets non ordinaires du système de fichiers avant de vérifier leur type. Limitez les entrées aux fichiers adaptés et ne comptez pas sur la limite de lecture pour imposer un budget de temps ou une isolation du système de fichiers.

Pour en savoir plus, voir [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency), [Plateformes prises en charge](/docs/domains/files/#platform-support) et [Garanties et limites](/docs/domains/files/#guarantees-and-limitations).

### Code source {#reading-files--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) déclare les opérations de lecture intégrale.
- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp) implémente l’accumulation des octets et la validation UTF-8.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent les lectures natives.

### Documentation associée {#reading-files--related-documentation}

- [ReadLimit](/docs/reference/files/types/readlimit/) définit la limite de contenu accepté.
- [E/S en flux](/docs/domains/files/#streaming-io) explique la lecture progressive.
