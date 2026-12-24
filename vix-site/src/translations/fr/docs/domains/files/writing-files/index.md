## Écriture des fichiers {#writing-files}

Utilisez `write_all()` pour écrire une séquence complète d’octets et `write_utf8()` pour écrire du texte UTF-8. Les deux fonctions exigent une valeur `WriteOptions` qui précise ce qui doit se passer si la destination existe déjà. Elles ouvrent et ferment le fichier en interne. Si l’application produit sa sortie progressivement ou doit synchroniser un fichier ouvert avant de le fermer, utilisez plutôt `open()` et les opérations de `File`.

```cpp
#include <vix/files/Files.hpp>
```

Les deux fonctions d’écriture sont déclarées dans `vix::files` :

```cpp
[[nodiscard]] vix::Result<void> write_all(
    const Path& path,
    std::span<const std::byte> data,
    WriteOptions options);

[[nodiscard]] vix::Result<void> write_utf8(
    const Path& path,
    std::string_view text,
    WriteOptions options);
```

Le `span` et la vue de chaîne désignent une mémoire possédée par l’appelant. Gardez cette mémoire valide et inchangée pendant tout l’appel. Aucune des fonctions ne conserve de référence aux données après son retour.

### Choisir une politique de destination {#writing-files--choosing-a-destination-policy}

Il n’existe pas de `WriteOptions` par défaut. L’appelant doit décider si l’opération peut créer un fichier, remplacer son contenu ou faire l’un et l’autre.

| Politique | Destination absente | Destination existante, fichier ordinaire accessible en écriture |
| --- | --- | --- |
| `WriteOptions::create_new()` | Crée un fichier. | Échoue. |
| `WriteOptions::replace_existing()` | Échoue. | Tronque et écrit le fichier. |
| `WriteOptions::create_or_replace()` | Crée un fichier. | Tronque et écrit le fichier. |

Ces résultats restent soumis aux permissions, aux restrictions du système de fichiers et aux autres échecs opérationnels. En particulier, un répertoire existant n’est pas une destination valide pour l’écriture d’un contenu de fichier.

Utilisez `create_new()` si écraser un fichier existant serait une erreur. Il n’est pas nécessaire d’appeler d’abord `exists()` : la politique de création exclusive est transmise à l’opération native d’ouverture. Une vérification d’existence séparée ne garantit pas que la destination restera absente jusqu’à l’opération suivante.

`replace_existing()` est utile lorsque l’absence d’un fichier doit être traitée comme une erreur au lieu d’entraîner silencieusement sa création. `create_or_replace()` convient à une sortie pouvant être régénérée, à condition que l’application accepte la perte de l’ancien contenu si une écriture ultérieure échoue.

En interne, ces trois politiques correspondent respectivement à `OpenOptions::create_new(FileAccess::write)`, `OpenOptions::truncate_existing()` et `OpenOptions::create_or_truncate()`. `WriteOptions::destination_policy()` expose la valeur `DestinationPolicy` choisie.

Aucune des politiques de remplacement n’ajoute de données en fin de fichier. Toutes deux suppriment le contenu antérieur lors de l’ouverture, avant le transfert des octets fournis.

### Écrire des données binaires {#writing-files--writing-binary-data}

`write_all()` n’interprète pas son entrée. Les octets peuvent représenter du texte, un format binaire ou des données arbitraires, y compris des octets nuls. Le programme suivant crée un fichier de quatre octets et refuse de remplacer une destination existante.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("sample.bin");
    if (!path)
    {
        return 1;
    }

    const std::array<std::byte, 4> bytes{std::byte{0x41}, std::byte{0x00}, std::byte{0xff},
                                         std::byte{0x42}};

    auto written = write_all(path.value(), bytes, WriteOptions::create_new());
    if (!written)
    {
        return 1;
    }

    return vix::print("Wrote", bytes.size(), "bytes") ? 0 : 1;
}
```

```console
$ vix main.cpp
Wrote 4 bytes
```

Exécutez le programme dans un répertoire où `sample.bin` n’existe pas encore. Le fichier contient exactement les octets hexadécimaux `41 00 ff 42`. Une nouvelle exécution dans le même répertoire échoue parce que la destination existe déjà. Elle n’écrase pas les quatre octets de la première exécution.

Si les octets représentent un format binaire structuré, l’appelant est responsable de la sérialisation, de l’ordre des octets, du remplissage et du versionnement. Files ne sérialise pas les objets C++ et ne définit pas leur représentation portable sur disque.

### Écrire du texte UTF-8 {#writing-files--writing-utf-8-text}

`write_utf8()` vérifie toute la chaîne fournie avant d’ouvrir la destination. Si elle contient un UTF-8 invalide, la fonction renvoie `errors::invalid_utf8` sans créer ni tronquer le fichier. Un texte valide est transmis à `write_all()` sous forme d’octets.

Le programme suivant remplace le contenu d’un fichier `sample.txt` existant. Créez un fichier temporaire de ce nom avant de l’exécuter.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("sample.txt");
    if (!path)
    {
        return 1;
    }

    auto written = write_utf8(path.value(), "new text", WriteOptions::replace_existing());
    if (!written)
    {
        return 1;
    }

    return vix::print("Replaced sample.txt") ? 0 : 1;
}
```

```console
$ printf old > sample.txt
$ vix main.cpp
Replaced sample.txt
```

Après une exécution réussie, le fichier contient :

```text
new text
```

Tout ancien contenu est supprimé, y compris les octets situés au-delà de la fin du nouveau texte. Si `sample.txt` est absent, le programme échoue au lieu de le créer.

La validation UTF-8 ne vérifie pas le sens du texte. Les applications restent responsables des règles de format et de contenu dont elles ont besoin.

Les octets NUL intégrés sont autorisés dans le contenu UTF-8. Si le `std::string_view` fourni les contient, ils sont écrits avec les autres octets. Files n’ajoute pas de terminateur NUL ni de marque d’ordre des octets, ne normalise pas Unicode et ne convertit pas les fins de ligne. Le fournisseur Windows utilise des descripteurs en mode binaire ; l’implémentation y préserve donc également LF et CRLF. Ce comportement n’a pas été validé par une exécution native sous Windows pour cette page.

Un `std::string_view` C++ décrit des octets, pas nécessairement de l’UTF-8. Assurez-vous que la source de la chaîne utilise l’UTF-8 si elle contient des caractères non ASCII.

### Écrire un contenu vide {#writing-files--writing-empty-content}

Un `span` ou une chaîne vide est une entrée valide. La politique de destination s’applique néanmoins, même si aucun octet n’est transféré. Par exemple :

```cpp
auto result = write_utf8(path, "", WriteOptions::replace_existing());
```

Si l’opération réussit, le fichier existant a une longueur de zéro. Avec `create_new()`, un fichier vide n’est créé que si la destination est absente. Avec `create_or_replace()`, l’opération crée un fichier vide ou tronque un fichier existant.

Ne traitez pas une entrée vide comme une demande de laisser le système de fichiers inchangé. Si telle est la politique souhaitée, vérifiez l’entrée avant d’appeler la fonction d’écriture.

### Écrire dans un fichier ouvert {#writing-files--writing-through-an-open-file}

L’écriture intégrale est pratique lorsque toute la sortie est déjà disponible. Elle n’impose pas de limite de contenu analogue à `ReadLimit` et n’a pas besoin d’allouer un autre tampon contenant toute la sortie. Si l’application génère des enregistrements, reçoit des blocs ou doit écrire à des décalages précis, elle peut garder un `File` ouvert et transférer les octets au fur et à mesure.

```cpp
[[nodiscard]] vix::Result<std::size_t> write_some(
    std::span<const std::byte> buffer);
```

`File::write_some()` exige un fichier ouvert en écriture ou en lecture et écriture. Il renvoie le nombre d’octets transférés, qui peut être inférieur à la taille du tampon fourni. Pour un tampon non vide, les fournisseurs actuels signalent une erreur si l’écriture native ne progresse pas. Un tampon vide renvoie zéro sans effectuer d’écriture native, mais les préconditions d’accès et de durée de vie s’appliquent toujours.

La fonction de niveau supérieur `write_all()` traite les écritures partielles en interne en passant la partie restante du `span` aux appels successifs à `write_some()`. Elle ne réessaie pas automatiquement après une erreur. Lorsque l’application écrit directement dans un `File`, elle doit elle-même tenir compte des transferts partiels. Voir [E/S en flux](/docs/domains/files/#streaming-io) pour des boucles complètes.

Pour ajouter des données, ouvrez le fichier avec `OpenOptions::append_existing()` ou `OpenOptions::append_or_create()`. `WriteOptions` ne possède pas de politique d’ajout. Avec une disposition d’ajout, ne supposez pas qu’un enregistrement composé de plusieurs appels d’écriture est indivisible vis-à-vis des autres écrivains. Voir [Ouverture des fichiers](/docs/domains/files/#opening-files) et [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency).

### Erreurs et fichiers partiellement écrits {#writing-files--errors-and-partially-written-files}

Une erreur peut survenir pendant l’ouverture de la destination, le transfert des octets ou la fermeture du fichier. `write_utf8()` peut aussi échouer lors de la vérification initiale de l’encodage. Quelques identités pertinentes :

| Identité | Signification |
| --- | --- |
| `errors::already_exists` | La création exclusive a été refusée parce qu’une destination existe, si le fournisseur signale ce cas. |
| `errors::not_found` | La destination requise ou un composant du chemin est introuvable. |
| `errors::invalid_utf8` | Le texte fourni a échoué à la validation UTF-8. |
| `errors::permission_denied` | L’accès demandé a été refusé. |
| `errors::no_space` | Le système a signalé un espace de stockage insuffisant. |
| `errors::quota_exhausted` | Un quota de stockage est épuisé, si le fournisseur traduit ce cas. |
| `errors::interrupted` | Une opération native a été interrompue, si le fournisseur traduit ce cas. |

D’autres erreurs sont possibles, notamment les pannes de périphérique et les erreurs propres à l’ouverture, à l’écriture ou à la fermeture. Utilisez l’identité renvoyée au lieu de supposer qu’une écriture échouée produit toujours `errors::write_failed`. Voir [Gestion des erreurs](/docs/domains/files/#error-handling).

Supposons que l’on remplace un fichier de neuf octets par une autre séquence de neuf octets. Si la destination est tronquée avec succès, mais que le périphérique n’accepte que les trois premiers nouveaux octets avant de signaler une erreur, l’ancien contenu est déjà perdu. La destination peut ne contenir que ces trois octets. Un fichier nouvellement créé peut aussi rester présent avec un contenu incomplet après un échec d’écriture.

`write_all()` ne renvoie aucun nombre d’octets transférés avant une erreur et ne supprime pas une nouvelle destination incomplète ni ne restaure l’ancien contenu. En cas d’échec du transfert, il renvoie cette erreur et libère le fichier au moyen de son destructeur. Si le transfert réussit, il appelle explicitement `close()` et renvoie son résultat. Une erreur de fermeture ne signifie pas qu’aucun octet n’a été écrit.

Ces effets font partie du contrat d’écriture non transactionnelle. Ils diffèrent du refus d’un UTF-8 invalide, qui intervient avant l’ouverture de la destination. Ne recommencez pas aveuglément une écriture destructive après une erreur ; déterminez la récupération adaptée à l’application et à la politique de destination choisie.

### Synchronisation et persistance {#writing-files--synchronization-and-durability}

Une réussite de `write_all()` ou `write_utf8()` signifie que les octets fournis ont été transférés et que le fichier a été fermé correctement. Aucune des deux fonctions n’appelle `File::flush()`. Les données acceptées par le système d’exploitation peuvent encore être dans un tampon plutôt que dans le stockage persistant.

Lorsque l’application doit demander explicitement une synchronisation, gardez un `File` accessible en écriture ouvert, terminez tous les transferts, vérifiez le résultat de `flush()`, puis celui de `close()`. `flush()` utilise `fsync()` sous POSIX et `_commit()` sous Windows. Il exige un fichier ouvert ; avec un fichier en lecture seule, il réussit sans demander de synchronisation native. Un échec de synchronisation laisse le `File` ouvert afin que l’application garde le contrôle de sa durée de vie.

Une demande de synchronisation réussie ne constitue pas un protocole complet de récupération après panne. Par exemple, la persistance d’une entrée de répertoire nouvellement créée peut exiger d’autres opérations propres au système de fichiers. Files n’expose ni synchronisation de répertoire ni mise à jour transactionnelle. Si l’ancienne version d’un fichier doit survivre à une mise à jour interrompue, concevez et validez un protocole distinct plutôt que de vous fier à `create_or_replace()` ou `replace_existing()`.

### Chemins de destination et comportement selon la plateforme {#writing-files--destination-paths-and-platform-behavior}

L’écriture suit les permissions et les règles de résolution des chemins de l’environnement natif. Sous POSIX, les nouveaux fichiers demandent le mode `0666`, soumis à l’`umask` du processus et aux autres règles du système de fichiers. `WriteOptions` n’expose aucune politique de permissions ou d’ACL. Sous Windows, le fournisseur demande le partage natif pour la lecture, l’écriture et la suppression ; il n’établit pas d’accès exclusif à un fichier ouvert.

Le contrat public d’écriture refuse un lien symbolique final comme destination. Le fournisseur POSIX demande `O_NOFOLLOW` pour les ouvertures permettant l’écriture. Le fournisseur Windows ouvre en traitant les points de réanalyse, puis vérifie le handle obtenu après l’ouverture native. Ces mécanismes ne garantissent pas le confinement dans un répertoire ni l’impossibilité de modifier les composants intermédiaires du chemin. L’ordre des vérifications et des ouvertures natives destructives sous Windows nécessite encore une validation native.

Remplacer le contenu avec `write_all()` n’est pas la même opération que remplacer une entrée de répertoire avec `rename_replace()`. La distinction importe lorsque d’autres chemins ou ressources ouvertes désignent la destination. Voir [Copie et renommage](/docs/domains/files/#copying-and-renaming) pour cette dernière opération, ainsi que [Considérations de sécurité](/docs/domains/files/#security) et [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) pour les frontières du contrat d’écriture.

### Code source {#writing-files--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) déclare les opérations d’écriture intégrale.
- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp) implémente l’écriture binaire et la validation UTF-8.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent l’écriture et la synchronisation natives.

### Documentation associée {#writing-files--related-documentation}

- [WriteOptions](/docs/reference/files/types/writeoptions/) définit les politiques de destination.
- [E/S en flux](/docs/domains/files/#streaming-io) explique les écritures partielles gérées par l’appelant.
