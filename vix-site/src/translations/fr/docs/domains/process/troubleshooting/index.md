## Dépannage {#troubleshooting}

Un échec Process prend généralement la forme d’un [`Result`](/docs/reference/standard/types/result/) ou d’un [`Completion`](/docs/reference/standard/types/completion/) en échec, portant une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.process`. Les flux stdout et stderr de l’enfant sont des données distinctes des erreurs Vix ; ses codes de sortie suivent le contrat de l’enfant. La [référence des erreurs](/docs/reference/process/errors/) répertorie les 20 identités et les opérations qui les produisent. Aucune de ces erreurs d’exécution n’implique un code de diagnostic du Toolchain.

| Symptôme | Frontière probable | Correction |
| --- | --- | --- |
| Un nom est accepté par `search_path()`, mais le lancement échoue | La validation vérifie la syntaxe ; la résolution a lieu pendant `spawn()` avec le `PATH` effectif de l’enfant. | Examinez l’environnement de l’enfant et choisissez un chemin d’exécutable connu ou corrigez `PATH`. |
| Une entrée `PATH` relative échoue avec un répertoire enfant relatif sur POSIX | Le fournisseur actuel peut résoudre le candidat par rapport à un répertoire différent de celui utilisé au lancement. | Utilisez un répertoire de travail enfant absolu ou un chemin d’exécutable absolu. |
| Un chemin existe, mais ne peut pas être exécuté | Les permissions, le format, le chargeur d’exécution ou le répertoire de travail peuvent provoquer un échec pendant le lancement ou juste après. | Vérifiez les exigences de la plateforme pour les exécutables et distinguez l’erreur de `spawn()` d’un état de sortie non nul ultérieur. |
| Les arguments semblent regroupés ou développés | Un shell explicitement invoqué ou un analyseur propre à l’enfant peut interpréter les chaînes ; le lancement POSIX direct conserve les limites de `argv`. | Transmettez une valeur par `add_argument()` et évitez le shell si ses fonctionnalités ne sont pas nécessaires. |
| L’enfant écrit, mais le parent attend indéfiniment | Un tube peut être plein ; `wait()` ne le vide pas. | Lisez la sortie pendant l’exécution de l’enfant, y compris stderr, ou fusionnez-la ou redirigez-la. |
| Le lecteur n’atteint jamais la fin de flux | Une extrémité d’écriture est encore ouverte ou l’enfant attend d’autres entrées. | Fermez l’extrémité d’écriture du parent après les derniers octets du protocole. |
| L’attente expire, mais l’enfant continue | L’échéance ne contrôle que cette attente. | Décidez de continuer à attendre ou d’appeler `terminate()`, puis `wait()` pour confirmer. |
| Une sortie volumineuse consomme de la mémoire | `read_some()` n’impose aucune limite à la collecte ; l’accumulation par l’application croît. | Traitez la sortie progressivement ou imposez une limite en octets. |
| Un descendant subsiste après la terminaison | `terminate()` vise un seul enfant géré. | Appliquez une politique de hiérarchie propre à l’application ; Vix n’expose aucune API d’arborescence de processus. |

### Examiner une erreur Process {#troubleshooting--check-a-process-error}

Comparez l’[`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) avant de choisir une stratégie de récupération. Une même condition native ne produit pas nécessairement la même identité Process sur tous les fournisseurs ; consultez la référence liée et le contexte de l’erreur lorsqu’il est disponible.

| Identité ou symptôme | Vérification | Réaction pratique |
| --- | --- | --- |
| [`executable_not_found`](/docs/reference/process/errors/executable_not_found/) ou [`not_executable`](/docs/reference/process/errors/not_executable/) | Chemin sélectionné, `PATH` effectif de l’enfant, format et droit d’exécution. | Sélectionnez un programme installé par un chemin fiable ; ne répétez pas indéfiniment le même lancement invalide. |
| [`access_denied`](/docs/reference/process/errors/access_denied/) | Permissions natives de l’exécutable, du répertoire de travail et des fichiers configurés. | Corrigez la permission ou choisissez une ressource accessible à l’enfant. |
| [`invalid_argument`](/docs/reference/process/errors/invalid_argument/) ou [`invalid_environment`](/docs/reference/process/errors/invalid_environment/) | UTF-8, NUL incorporé, nom de variable et conversion propre à la plateforme. | Corrigez la configuration avant un nouveau lancement. |
| [`invalid_working_directory`](/docs/reference/process/errors/invalid_working_directory/) | Existence et accessibilité du répertoire de l’enfant. | Transmettez un répertoire accessible ; le succès du setter ne le validait pas. |
| [`invalid_stdio`](/docs/reference/process/errors/invalid_stdio/) | État ouvert et mode d’accès du handle Files emprunté. | Gardez un `files::File` compatible ouvert pendant `spawn()`. |
| [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/) ou [`pipe_already_transferred`](/docs/reference/process/errors/pipe_already_transferred/) | Politique du flux et appels précédents à `take_*()`. | Demandez un tube dans la spécification et transférez chaque extrémité une fois. |
| [`broken_pipe`](/docs/reference/process/errors/broken_pipe/) ou [`pipe_read_failed`](/docs/reference/process/errors/pipe_read_failed/) | Fermeture de l’extrémité distante et sortie éventuelle de l’enfant. | Traitez les données partielles selon le protocole applicatif ; fermez vos extrémités et observez l’enfant. |
| [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/) | Portée de l’échéance : attente plutôt que durée de vie de l’enfant. | Attendez de nouveau, ou demandez une terminaison puis observez la sortie. |
| [`wait_failed`](/docs/reference/process/errors/wait_failed/) ou [`observation_lost`](/docs/reference/process/errors/observation_lost/) | Capacité du parent à observer encore l’enfant géré. | Préservez le contexte du diagnostic ; ne déduisez pas le code de sortie de l’enfant. |
| [`termination_failed`](/docs/reference/process/errors/termination_failed/) ou [`already_exited`](/docs/reference/process/errors/already_exited/) | Sortie déjà observée de l’enfant ou échec de la terminaison native. | Vérifiez avec `wait()` lorsque possible ; une demande de terminaison n’est pas une sortie observée. |
| [`resource_exhausted`](/docs/reference/process/errors/resource_exhausted/) | Handles et tubes ouverts, nombre d’enfants et limites de l’hôte. | Libérez les ressources possédées et réduisez les lancements simultanés. |
| Composant SDK `Process` absent ou symbole Vix non résolu | Sélection SDK de la cible dans `vix.toml` et détails de [`L1001`](/docs/diagnostics/L1001/). | Ajoutez le composant requis à la cible, puis reconstruisez ; il s’agit d’un échec de la Toolchain, pas d’une identité d’erreur Process. |

Exécutez l’exemple complet suivant par [exécution directe du fichier source](/docs/toolchain/commands/run/). Il reproduit une validation d’entrée, un exécutable absent, un flux non relié à un tube et une demande de terminaison après observation de la sortie. Il vérifie les identités plutôt que le texte des messages d’erreur. Le nom relatif manquant désigne volontairement un chemin d’exemple local absent.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>
#include <utility>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (!arguments.empty() && arguments[0] == "--child")
    {
        return 0;
    }
    using namespace vix::process;
    auto invalid = Executable::search_path("bad/name");
    bool bad_name = !invalid && invalid.error().identity() == errors::invalid_argument;

    auto missing_path = vix::files::Path::from_utf8("definitely-not-a-process-example-program");
    if (!missing_path)
    {
        return 1;
    }
    auto missing_executable = Executable::path(missing_path.take());
    if (!missing_executable)
    {
        return 2;
    }
    ProcessSpec missing_spec(missing_executable.take());
    auto missing = spawn(std::move(missing_spec));
    bool not_found = !missing && missing.error().identity() == errors::executable_not_found;

    auto self_path = vix::files::Path::from_utf8(argv[0]);
    if (!self_path)
    {
        return 3;
    }
    auto executable = Executable::path(self_path.take());
    if (!executable)
    {
        return 4;
    }
    ProcessSpec spec(executable.take());
    if (!spec.add_argument("--child"))
    {
        return 5;
    }
    auto started = spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto output = child.take_stdout();
    bool no_pipe = !output && output.error().identity() == errors::stdio_not_piped;
    auto status = child.wait();
    if (!status)
    {
        return 6;
    }
    auto terminated = child.terminate();
    bool already_exited = !terminated && terminated.error().identity() == errors::already_exited;
    return vix::print(bad_name, not_found, no_pipe, already_exited) ? 0 : 7;
}
```

```console
$ vix main.cpp
true true true true
```

Les quatre valeurs `true` correspondent à [`invalid_argument`](/docs/reference/process/errors/invalid_argument/), [`executable_not_found`](/docs/reference/process/errors/executable_not_found/), [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/) et [`already_exited`](/docs/reference/process/errors/already_exited/). Le texte exact des messages, le numéro d’erreur du système d’exploitation et l’identifiant de processus peuvent varier ; l’exemple n’affiche que les identités vérifiées. Le programme se termine avec le code zéro après avoir attendu son enfant.

Le système d’exploitation peut refuser la création d’un processus pour des raisons de permissions ou de ressources, même avec une spécification valide. Un programme peut échouer après le lancement si ses dépendances d’exécution sont indisponibles. La réussite répétée de tests ne prouve pas la sûreté de tous les entrelacements possibles entre l’enfant et le parent. Traitez séparément les décisions liées au lancement, à la communication, à l’attente et à l’issue de l’enfant lors de la gestion des erreurs.

### Code source {#troubleshooting--source-code}

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Documentation associée {#troubleshooting--related-documentation}

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/#platform-security)
