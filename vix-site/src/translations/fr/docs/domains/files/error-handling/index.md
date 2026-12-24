## Gestion des erreurs {#error-handling}

Les opérations sur les fichiers échouent souvent pour des raisons indépendantes de l’application. Un fichier peut être absent, les permissions peuvent avoir changé ou un périphérique peut ne plus accepter les écritures. Files signale ces échecs opérationnels au moyen de `vix::Result` et utilise le modèle d’erreurs défini par Vix Standard.

### Vérifier une opération {#error-handling--checking-an-operation}

Un `Result<T>` contient soit une valeur réussie de type `T`, soit une `vix::Error`. Les opérations sans valeur produite, comme `create_directory()` et `write_utf8()`, renvoient `Result<void>`. Dans les deux cas, la conversion en booléen indique si l’opération a réussi.

Certaines valeurs réussies expriment aussi une absence. `exists()` renvoie par exemple `Result<bool>` : une réussite contenant `false` signifie que la cible n’a pas été trouvée. C’est différent d’un résultat échoué, où l’opération n’a pas pu déterminer si elle existe. De même, `DirectoryIterator::next()` renvoie une valeur facultative vide et réussie à la fin d’un répertoire ; une erreur de parcours donne au contraire un résultat échoué.

Le programme suivant distingue les trois issues de `exists()` pour `missing.txt`.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;
    auto path = Path::from_utf8("missing.txt");
    if (!path)
    {
        return 1;
    }

    auto present = exists(path.value());
    if (!present)
    {
        return 1;
    }

    return vix::print(present.value() ? "Found" : "Not found") ? 0 : 1;
}
```

```console
$ vix main.cpp
Not found
```

`Found` et `Not found` sont deux résultats normaux dans ce programme. Un chemin inaccessible n’est pas nécessairement absent. De plus, une vérification d’existence réussie ne garantit pas la réussite de l’opération suivante sur le chemin. Si l’application doit ouvrir le fichier, elle doit vérifier indépendamment le résultat de `open()`.

N’accédez à la valeur ou à l’erreur qu’après avoir vérifié le résultat. `value()` sur une lvalue emprunte la valeur réussie ; `take()` la transfère. Un résultat indique encore une réussite après `take()`, mais sa valeur n’est plus accessible. `Result<void>` ne possède aucune valeur à extraire. Voir [Propriété des ressources](/docs/domains/files/#resource-ownership) pour la relation entre les résultats et les ressources ouvertes.

### Identités d’erreur {#error-handling--error-identities}

Une `Error` possède une identité composée d’un domaine et d’un code numérique. Files définit ses identités dans `<vix/files/Errors.hpp>`, sous `vix::files::errors`. Elles appartiennent au domaine `vix.files`. Les identités publiées sont destinées à conserver leur domaine, leur code et leur signification entre versions compatibles.

Comparez l’identité complète pour décider de la récupération. Ne comparez pas seulement le code numérique : un autre domaine peut utiliser le même nombre pour une condition sans rapport. Les messages de diagnostic sont destinés aux personnes et peuvent varier selon la plateforme et la version.

Le programme suivant lit un texte UTF-8 facultatif. Il utilise une valeur par défaut uniquement si Files signale `not_found`. Un texte invalide, des permissions insuffisantes et les autres échecs sont renvoyés au lieu d’être assimilés à une absence.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <cstdio>
#include <string>

vix::Result<std::string> load_text(const vix::files::Path &path)
{
    using namespace vix::files;

    auto content = read_utf8(path, ReadLimit{4096});
    if (content)
    {
        return content.take();
    }

    if (content.error().identity() == errors::not_found)
    {
        return std::string{"default"};
    }

    return content.error().with_context({"path", path.display()});
}

int main()
{
    auto path = vix::files::Path::from_utf8("optional.txt");
    if (!path)
    {
        return 1;
    }

    auto text = load_text(path.value());
    if (!text)
    {
        const auto &error = text.error();
        const auto domain = error.identity().domain();
        std::fprintf(stderr, "%.*s:%u\n", static_cast<int>(domain.size()), domain.data(),
                     error.identity().code());

        for (const auto &context : error.contexts())
        {
            std::fprintf(stderr, "%s: %s\n", context.key.c_str(), context.value.c_str());
        }

        return 1;
    }

    return vix::print(text.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
default
```

Exécutez cet exemple dans un répertoire sans `optional.txt`. Il affiche `default` et réussit. Si le fichier existe et contient un UTF-8 valide dans la limite prévue, le programme affiche son contenu suivi d’une nouvelle ligne. Un fichier de plus de 4096 octets produit `errors::size_limit_exceeded`. L’exemple ne modifie pas le fichier.

L’appel à `with_context()` renvoie une erreur enrichie sans changer son identité ni sa cause. Ici, l’application choisit la clé `path` pour ses diagnostics ; Standard ne définit pas un jeu universel de clés de contexte. L’`Error` possède ces chaînes, mais les vues renvoyées par `message()` et `contexts()` ne doivent pas survivre au stockage sous-jacent.

### Erreurs signalées par Files {#error-handling--errors-reported-by-files}

Les identités suivantes sont déclarées dans l’en-tête public actuel. Leur présence ne signifie pas que chaque fournisseur peut distinguer toutes les conditions.

| Code | Identité dans `vix::files::errors` | Signification |
| --- | --- | --- |
| 1 | [`not_found`](/docs/reference/files/errors/not_found/) | Le fichier ou le répertoire demandé est introuvable. |
| 2 | [`already_exists`](/docs/reference/files/errors/already_exists/) | Une entrée existe déjà. |
| 3 | [`permission_denied`](/docs/reference/files/errors/permission_denied/) | L’accès a été refusé. |
| 4 | [`invalid_path`](/docs/reference/files/errors/invalid_path/) | Le chemin n’est pas accepté pour l’opération. |
| 5 | [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/) | Un chemin ne peut pas être représenté en UTF-8 valide. |
| 6 | [`symlink_not_allowed`](/docs/reference/files/errors/symlink_not_allowed/) | L’opération refuse le lien symbolique rencontré. |
| 7 | [`not_a_file`](/docs/reference/files/errors/not_a_file/) | La cible n’est pas le fichier attendu. |
| 8 | [`not_a_directory`](/docs/reference/files/errors/not_a_directory/) | La cible n’est pas un répertoire. |
| 9 | [`invalid_offset`](/docs/reference/files/errors/invalid_offset/) | La position demandée dans le fichier est invalide. |
| 10 | [`size_limit_exceeded`](/docs/reference/files/errors/size_limit_exceeded/) | Le contenu dépasse la limite de lecture demandée. |
| 11 | [`invalid_utf8`](/docs/reference/files/errors/invalid_utf8/) | Le contenu du fichier ou le texte fourni contient un UTF-8 invalide. |
| 12 | [`read_failed`](/docs/reference/files/errors/read_failed/) | Une lecture a échoué. |
| 13 | [`write_failed`](/docs/reference/files/errors/write_failed/) | Une écriture a échoué. |
| 14 | [`close_failed`](/docs/reference/files/errors/close_failed/) | La fermeture d’une ressource a échoué. |
| 15 | [`flush_failed`](/docs/reference/files/errors/flush_failed/) | La synchronisation des données du fichier a échoué. |
| 16 | [`create_failed`](/docs/reference/files/errors/create_failed/) | La création d’une entrée a échoué. |
| 17 | [`remove_failed`](/docs/reference/files/errors/remove_failed/) | La suppression d’une entrée a échoué. |
| 18 | [`rename_failed`](/docs/reference/files/errors/rename_failed/) | Le renommage d’une entrée a échoué. |
| 19 | [`copy_failed`](/docs/reference/files/errors/copy_failed/) | La copie d’un fichier a échoué. |
| 20 | [`cleanup_failed`](/docs/reference/files/errors/cleanup_failed/) | Le nettoyage après une opération a échoué. |
| 21 | [`not_same_filesystem`](/docs/reference/files/errors/not_same_filesystem/) | L’opération exige que les deux chemins soient sur le même système de fichiers. |
| 22 | [`resource_exhausted`](/docs/reference/files/errors/resource_exhausted/) | Une ressource système nécessaire est épuisée. |
| 23 | [`no_space`](/docs/reference/files/errors/no_space/) | L’espace disponible sur le système de fichiers est insuffisant. |
| 24 | [`read_only_filesystem`](/docs/reference/files/errors/read_only_filesystem/) | Un système de fichiers en lecture seule interdit la modification. |
| 25 | [`name_too_long`](/docs/reference/files/errors/name_too_long/) | Un chemin ou un nom dépasse une limite prise en charge. |
| 26 | [`quota_exhausted`](/docs/reference/files/errors/quota_exhausted/) | Un quota du système de fichiers est épuisé. |
| 27 | [`interrupted`](/docs/reference/files/errors/interrupted/) | Une opération sur le système de fichiers a été interrompue. |
| 28 | [`device_failure`](/docs/reference/files/errors/device_failure/) | Un périphérique a signalé un échec. |
| 29 | [`io_failure`](/docs/reference/files/errors/io_failure/) | Un échec général d’E/S du système de fichiers. |

#### Échecs natifs {#error-handling--native-failures}

Files traduit les erreurs de ses fournisseurs natifs en ces identités. Lorsqu’il n’existe pas de traduction précise d’une erreur native, le fournisseur utilise une valeur de repli propre à l’opération. Par conséquent, `close()` peut renvoyer une identité autre que `close_failed`, et `copy_file()` peut propager une erreur née pendant l’ouverture, la lecture, l’écriture ou la fermeture.

Par exemple, le fournisseur POSIX actuel associe `EACCES` et `EPERM` à `permission_denied`, `ENOSPC` à `no_space` et `EIO` à `device_failure`. Il associe aussi `EINTR` à `interrupted`. Les implémentations POSIX actuelles de lecture et d’écriture ne réessaient pas automatiquement un transfert natif interrompu. Une interruption n’est pas un résultat d’annulation Vix.

Le fournisseur Windows traduit des erreurs de Win32, de la bibliothèque C et de `std::filesystem`. Ses correspondances ne sont pas identiques à celles de POSIX ; le code Windows actuel n’a notamment pas de traduction dédiée pour chaque erreur de stockage ou de périphérique propre à POSIX. Les diagnostics natifs peuvent contenir le nom de l’opération et un message système ou un code d’erreur Windows numérique. Ce sont des détails de diagnostic, pas une interface structurée aux erreurs natives.

Traitez les identités précises pertinentes pour l’application, mais conservez toujours un chemin général d’échec. Les correspondances ci-dessus décrivent l’implémentation actuelle, pas une garantie exhaustive pour toutes les erreurs natives. Voir [Plateformes prises en charge](/docs/domains/files/#platform-support) pour les différences entre plateformes.

### Propager une erreur {#error-handling--propagating-an-error}

Une fonction renvoyant `Result<T>` ou `Result<void>` peut renvoyer directement une `Error`. Si une fonction de niveau supérieur expose les échecs Files dans son contrat, préservez l’identité d’origine, comme le fait `load_config()`. Ajoutez du contexte de diagnostic lorsqu’il aide l’appelant à comprendre l’opération échouée.

Lorsqu’une abstraction possède son propre vocabulaire d’erreurs, elle peut construire une erreur avec sa propre identité et conserver l’erreur de niveau inférieur comme cause. La fonction auxiliaire suivante appartient à une application, pas à Files :

```cpp
vix::Error configuration_error(const vix::Error& cause)
{
    constexpr auto load_failed =
        vix::ErrorIdentity::define<"example.config">(1);

    return vix::Error{
        load_failed,
        "Cannot load configuration",
        cause
    };
}
```

L’erreur renvoyée porte l’identité `example.config:1`. Sa méthode `cause()` pointe vers une copie immuable de l’erreur sous-jacente, qui conserve l’identité et les informations de diagnostic d’origine. `cause()` renvoie `nullptr` si aucune cause n’est présente. Ne conservez pas ce pointeur non propriétaire au-delà de la durée de vie de l’erreur qui le possède. Une routine de diagnostic peut parcourir la chaîne, mais la logique ordinaire de récupération devrait généralement dépendre des identités définies par l’abstraction appelée.

Files utilise lui-même ce mécanisme lorsqu’une copie échoue et que le nettoyage ultérieur de la destination échoue aussi. L’erreur `cleanup_failed` obtenue conserve l’erreur initiale de transfert ou de fermeture comme cause. Toutes les erreurs ne possèdent pas une cause ou un contexte, et l’erreur de nettoyage ne contient pas nécessairement tous les détails natifs de l’échec secondaire.

### Un échec n’implique pas un retour à l’état initial {#error-handling--failure-does-not-imply-rollback}

Un résultat échoué indique que l’opération ne s’est pas achevée avec succès. Il ne signifie pas, en général, que le système de fichiers est resté inchangé.

| Opération | Effets possibles en cas d’échec |
| --- | --- |
| `read_all()` / `read_utf8()` | Aucun contenu partiel n’est renvoyé ; une lecture ou une fermeture peut déjà avoir eu lieu. |
| `write_all()` / `write_utf8()` | La destination peut avoir été créée, tronquée ou partiellement écrite. Un UTF-8 invalide fourni à `write_utf8()` est refusé avant l’ouverture de la destination. |
| `create_directories()` | Certains répertoires absents peuvent déjà avoir été créés. |
| `copy_file()` | Un transfert échoué supprime son fichier intermédiaire lorsque c’est possible et préserve une destination préexistante ; la publication ou les modifications concurrentes des chemins doivent encore être examinées. |
| `remove_tree()` | Une partie de l’arborescence peut déjà avoir été supprimée. |
| `File::flush()` | La synchronisation a échoué ; le fichier reste ouvert, mais sa persistance n’est pas établie. |
| `File::close()` | L’objet libère sa propriété même si la fermeture native signale une erreur. |

Vix 3.0.1 corrige les défauts documentés relatifs à l’identité des fichiers lors de la copie, au nettoyage de la destination et au parcours récursif POSIX. Une erreur de copie ou de suppression peut néanmoins avoir des effets partiels, et les modifications concurrentes des chemins restent pertinentes. Voir [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) pour les autres frontières.

Les politiques de nouvel essai doivent tenir compte des effets de bord. Répéter une création échouée peut rencontrer l’entrée créée lors du premier essai. Répéter un remplacement peut tronquer de nouveau les données. Une écriture signalant un manque d’espace peut déjà avoir transféré des données ; l’ancien contenu n’est pas restauré. Files ne fournit ni récupération transactionnelle ni politique automatique de nouvel essai.

Si une lecture ou une écriture de niveau supérieur échoue avant sa fermeture explicite finale, la gestion automatique des ressources libère la ressource, mais une erreur de fermeture secondaire n’est pas nécessairement renvoyée. Lorsqu’une opération doit observer séparément la synchronisation et la fermeture, utilisez un `File` propriétaire, vérifiez `flush()` si nécessaire et vérifiez explicitement `close()`. Un `close()` échoué ne rend pas le descripteur initial disponible pour une autre tentative par le même objet ; les appels ultérieurs renvoient l’erreur enregistrée.

### Violations de contrat et échec d’allocation {#error-handling--contract-violations-and-allocation-failure}

Une erreur opérationnelle est distincte d’une faute de programmation. Appeler `error()` sur un résultat réussi, accéder à une valeur échouée ou consommée, lire un fichier fermé ou demander un accès incompatible avec son mode viole un contrat. L’implémentation actuelle appelle `std::terminate()` dans ces cas. Il n’y a ensuite aucun `Result` échoué à examiner.

L’épuisement du tas est également hors du modèle ordinaire d’erreurs de Files. Les allocations protégées par la politique interne de Standard terminent le processus en cas d’échec au lieu de produire une `Error`. Cela diffère de l’épuisement des descripteurs natifs, qui peut être signalé par `resource_exhausted`. Toutes les allocations C++ dans Files ou autour de lui ne sont pas couvertes par cette politique interne : l’interface fondée sur les résultats ne doit donc pas être interprétée comme une garantie universelle qu’aucune exception ne peut se propager ou que tous les échecs de ressources sont récupérables.

Choisissez un `ReadLimit` adapté aux lectures intégrales et utilisez des tampons fournis par l’appelant pour les entrées volumineuses ou imprévisibles. Voir [Mémoire et performances](/docs/domains/files/#memory-and-performance) pour les coûts et les limites de ces approches.

Les deux programmes complets de cette page s’exécutent avec Vix 3.0.2 sous Linux x86-64. La fonction d’erreur de l’application est un extrait destiné à la composition ; elle ne constitue pas un programme autonome. La traduction des erreurs natives peut différer entre fournisseurs ; voir [Plateformes prises en charge](/docs/domains/files/#platform-support).

### Code source {#error-handling--source-code}

- [Errors.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp) définit les identités d’erreur Files.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) traduisent les échecs natifs.

### Documentation associée {#error-handling--related-documentation}

- [Référence des erreurs Files](/docs/reference/files/errors/) présente chaque identité.
- [Résultats et erreurs](/docs/standard/results-errors/) explique le modèle commun de Standard.
