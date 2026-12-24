## Considérations de sécurité {#security}

Files agit avec les droits sur le système de fichiers du processus appelant. Il n’accorde pas de permissions supplémentaires, ne limite pas l’accès à un répertoire de l’application et ne distingue pas un chemin fourni par un composant de confiance d’un chemin fourni par un utilisateur externe. Ces distinctions relèvent de l’application et de son environnement d’exécution.

Le domaine fournit plusieurs mécanismes utiles pour appliquer une politique de sécurité : conversion validée des chemins, politiques explicites d’ouverture et de destination, lectures intégrales limitées, ressources possédées et erreurs structurées. Aucun ne remplace l’autorisation ou l’isolation du système de fichiers.

### Validation des chemins et autorisation {#security--path-validation-and-authorization}

`Path::from_utf8()` vérifie que son entrée est un UTF-8 valide, sans caractère NUL intégré. Une conversion réussie signifie que l’entrée satisfait le contrat de représentation de `Path`. Elle ne garantit ni que le système de fichiers autorise ce nom, ni que l’objet existe, ni que l’appelant devrait pouvoir y accéder.

`joined()`, `parent()` et `lexically_normal()` agissent sur les représentations des chemins. Ils ne résolvent pas les liens symboliques et n’examinent pas le système de fichiers. En particulier, un chemin relatif normalisé ne prouve pas qu’une opération ultérieure restera dans un répertoire désigné. La détection des chemins absolus et la comparaison des chemins sont également lexicales, pas des vérifications d’autorisation.

Si une application accepte un identifiant de ressource fourni par un appelant externe, envisagez d’associer cet identifiant à un chemin choisi par l’application plutôt que d’accepter un chemin arbitraire. Le déploiement doit lui-même contrôler le répertoire choisi. Une simple association ne peut empêcher un autre acteur disposant d’un accès au système de fichiers de modifier l’objet lié à un nom.

#### Choisir une ressource appartenant à l’application {#security--selecting-an-application-owned-resource}

Le programme suivant accepte l’un de deux identifiants et lit le document correspondant selon une association fixe. Il n’interprète pas l’argument comme un chemin du système de fichiers. L’exemple suppose que son répertoire de travail et les deux documents sont contrôlés par l’application et ne peuvent être modifiés par des acteurs non fiables. L’environnement d’exécution doit établir cette hypothèse ; le programme ne la vérifie pas.

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <cstdio>
#include <string_view>

int main(int argc, char *argv[])
{
    using namespace vix::files;
    const auto arguments = vix::args(argc, argv);

    if (arguments.size() != 1)
    {
        std::fputs("Usage: main <overview|help>\n", stderr);
        return 1;
    }

    const std::string_view id = arguments[0];
    std::string_view filename;

    if (id == "overview")
    {
        filename = "overview.txt";
    }
    else if (id == "help")
    {
        filename = "help.txt";
    }
    else
    {
        std::fputs("Unknown document\n", stderr);
        return 1;
    }

    auto path = Path::from_utf8(filename);
    if (!path)
    {
        std::fputs("Invalid configured document path\n", stderr);
        return 1;
    }

    auto content = read_utf8(path.value(), ReadLimit{4096});
    if (!content)
    {
        std::fputs("Cannot read document\n", stderr);
        return 1;
    }

    return vix::print(content.value()) ? 0 : 1;
}
```

```console
$ printf Overview > overview.txt
$ vix main.cpp -- overview
Overview
```

L’association est une politique de l’application, pas une fonction de Files. L’appelant doit toujours posséder l’autorisation appropriée pour accéder au document choisi. Un ensemble fixe d’identifiants n’établit pas l’identité des fichiers stockés sur disque.

L’exemple utilise un message d’échec général. Une application qui expose des opérations sur les fichiers à des appelants distants doit décider séparément quelles informations de diagnostic peuvent figurer dans un journal restreint et lesquelles peuvent être renvoyées à l’appelant.

### Permissions du système de fichiers {#security--filesystem-permissions}

Des modes comme `FileAccess::read` et `FileAccess::write` décrivent l’accès demandé pour un fichier ouvert. Ils ne modifient pas les permissions de l’objet sous-jacent. Le système d’exploitation décide si la demande est autorisée.

Sous POSIX, le fournisseur demande le mode `0666` lors de la création d’un fichier et `0777` lors de la création d’un répertoire. L’umask du processus, les contrôles d’accès hérités et les règles du système de fichiers déterminent les permissions effectives. Le fournisseur Windows s’appuie sur les attributs de sécurité natifs et l’héritage ; il n’expose aucune politique publique de configuration des ACL.

Files n’offre aucune interface publique pour affecter un propriétaire, définir les bits de permission ou gérer les ACL. Si les nouveaux fichiers contiennent des informations confidentielles, établissez des permissions adaptées avant d’exposer leur répertoire parent à d’autres acteurs. Ne supposez pas que `WriteOptions::create_new()` crée un fichier privé. Il exprime une politique de création exclusive, pas une politique de contrôle d’accès.

Exécutez les services avec les seuls droits sur les fichiers dont ils ont besoin. Lorsque des composants présentent des niveaux de confiance différents, une frontière de processus imposée par le système d’exploitation ou un environnement d’exécution restreint peut limiter les ressources accessibles à chacun.

### Liens symboliques et résolution native des chemins {#security--symbolic-links-and-native-path-resolution}

L’interface Files publique distingue les opérations qui suivent les liens symboliques de celles qui doivent agir sur l’entrée finale elle-même. Le tableau suivant décrit les contrats visés par l’API, pas une garantie de confinement.

| Opération | Traitement prévu des liens symboliques |
| --- | --- |
| `open()` en lecture seule, `read_all()`, `read_utf8()` | Peuvent suivre les liens. |
| `info()`, `exists()` | Suivent les liens jusqu’à leurs cibles. |
| `open()` avec écriture, `write_all()`, `write_utf8()` | Refusent un lien symbolique final. |
| `iterate()` | Exige un répertoire plutôt qu’un lien symbolique final. |
| `copy_file()` | Peut suivre un lien source ; refuse un lien final de destination. |
| `remove_file()` | Supprime un lien final comme entrée, pas sa cible. |
| `remove_tree()` | Sous POSIX, ne descend pas à travers les liens et refuse de franchir les limites des systèmes de fichiers ; ce n’est pas un bac à sable général. |

Le fournisseur POSIX utilise un indicateur natif d’ouverture sans suivi du lien pour les ouvertures permettant l’écriture. Le fournisseur Windows traite les points de réanalyse natifs et vérifie la ressource ouverte. Ces mécanismes ne garantissent pas que tous les composants d’un chemin restent dans un répertoire autorisé. Les points de réanalyse Windows comprennent aussi d’autres objets que les liens symboliques ; leur comportement ne doit pas être déduit des seules règles POSIX.

Plusieurs opérations fondées sur les chemins examinent l’état du système de fichiers séparément de l’opération qui l’utilise. Si un autre acteur peut modifier les entrées concernées, une observation antérieure ne garantit pas qu’une opération ultérieure touchera le même objet. L’API publique n’expose ni capacité relative à un répertoire ni mécanisme général de résolution préservant l’identité.

N’utilisez pas Files seul pour imposer le confinement de chemins non fiables. Appliquez une frontière du système de fichiers indépendante et adaptée au déploiement. Voir [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency) pour la distinction entre observation, chemin et ressource ouverte.

### Création, remplacement et suppression {#security--creation-replacement-and-removal}

Préférez la politique de destination la plus étroite qui satisfait l’application. `OpenOptions::create_new()` et `WriteOptions::create_new()` demandent une création exclusive au lieu de vérifier l’existence puis de choisir une opération de création distincte. Selon leur sémantique native, ils empêchent le remplacement ordinaire d’une destination existante, mais n’autorisent pas le répertoire parent et n’établissent aucune confidentialité.

Une politique de remplacement permet de modifier une destination existante. Un échec ultérieur de l’écriture peut laisser un contenu incomplet. Files ne fournit pas de transaction et ne restaure pas automatiquement les anciennes données. Une erreur ne prouve pas qu’une opération destructive a été sans effet.

Vix 3.0.1 corrige les défauts documentés de copie d’un même objet, de nettoyage de la destination et de parcours récursif POSIX. Ces opérations restent fondées sur les chemins et ne fournissent pas de frontière générale de confinement face aux modifications concurrentes. Utilisez des répertoires contrôlés par l’application et une politique de récupération indépendante si nécessaire. Voir [Copie et renommage](/docs/domains/files/#copying-and-renaming) et [Suppression des fichiers et des répertoires](/docs/domains/files/#removing) pour les contrats et restrictions des opérations.

La suppression n’efface pas les données de façon sûre. Les périphériques de stockage, les instantanés du système de fichiers, les sauvegardes et d’autres références à un objet peuvent en conserver le contenu après la suppression de son entrée de répertoire.

### Limites de ressources et contenu non fiable {#security--resource-limits-and-untrusted-contents}

`read_all()` et `read_utf8()` exigent un `ReadLimit`. Choisissez cette limite selon la taille d’entrée attendue par l’application, pas selon la taille maximale représentable par le type. Un appel réussi à `info()` ne remplace pas cette limite, car le fichier peut changer après l’observation de sa taille.

Une limite de lecture borne le contenu accepté, pas l’ensemble des allocations, le volume d’E/S natives, le temps écoulé ni la consommation totale de ressources de plusieurs demandes. Dans l’implémentation actuelle, `read_utf8()` conserve temporairement à la fois le contenu binaire et la chaîne résultante. Un échec d’allocation soumis à la politique de Standard peut terminer le processus plutôt que produire une erreur Files récupérable.

Pour les grands fichiers, une lecture incrémentale permet à l’application de contrôler la taille de son tampon. Elle doit encore établir les limites de taille totale, de concurrence et de traitement dont elle a besoin. Valider l’UTF-8 ne valide pas le format d’un document. Un fichier UTF-8 valide peut contenir des données invalides ou inadaptées à l’analyseur ou à l’application qui les consomme.

Les opérations Files sont synchrones et n’exposent ni annulation ni échéance. Le fournisseur POSIX demande une ouverture non bloquante lorsqu’elle est prise en charge, puis refuse les ressources non ordinaires. D’autres opérations sur le système de fichiers peuvent encore bloquer. Ne supposez pas que le contrat relatif aux fichiers ordinaires borne le temps d’ouverture. Pour les charges exigeant des limites strictes de ressources ou de durée, utilisez un mécanisme externe adapté.

Le parcours des répertoires consomme également des ressources. Une application qui parcourt une hiérarchie doit fixer ses propres limites de travail et de profondeur si nécessaire. L’API actuelle de suppression récursive n’expose pas de telles limites.

### Propriété des ressources et processus enfants {#security--resource-ownership-and-child-processes}

`File` et `DirectoryIterator` gèrent la durée de vie de leurs ressources natives par RAII. Ils ne rendent pas les objets sous-jacents exclusifs à l’application et n’établissent pas eux-mêmes d’isolation entre processus.

Vix 3.0.1 demande la fermeture à l’exécution pour les descripteurs de fichiers POSIX ordinaires lorsque l’hôte la prend en charge. Les applications qui lancent des processus enfants doivent encore tenir compte des autres ressources héritées et des règles natives de processus. Le fournisseur Windows demande des handles et des descripteurs CRT non héritables pour l’ouverture ordinaire des fichiers.

Ne supposez pas que les ressources ouvertes par Files sont automatiquement exclues de tous les processus enfants sur toutes les plateformes. Examinez la politique de lancement et limitez les droits et les ressources héritées des enfants. Aucune garantie générale d’héritage entre domaines n’est établie ici. Voir le [domaine Process](/docs/domains/process/).

### Diagnostics {#security--diagnostics}

Utilisez les identités de `<vix/files/Errors.hpp>` pour distinguer les échecs opérationnels. Par exemple, `errors::permission_denied` ne doit pas être interprété comme la preuve qu’un fichier n’existe pas. Un appel échoué à `exists()` est distinct d’un résultat réussi contenant `false`.

Les textes de diagnostic et les représentations des chemins peuvent divulguer des informations sur le déploiement ou les données traitées. `Path::display()` fournit une représentation de diagnostic, pas un échappement adapté à tous les formats de sortie. Échappez ou encodez les données pour leur destination réelle, comme un journal structuré ou un document HTML, et évitez de divulguer des détails sensibles du système de fichiers dans les réponses d’erreur publiques.

Vérifiez les résultats avant d’accéder à leurs valeurs et respectez les préconditions des objets propriétaires. Une violation de contrat peut terminer le processus ; elle ne suit pas le chemin ordinaire des erreurs `Result`. Voir [Gestion des erreurs](/docs/domains/files/#error-handling) pour les règles de récupération et de propagation.

### Environnements d’exécution restreints {#security--restricted-execution-environments}

L’accès au système de fichiers sous WASI Preview 2 dépend des capacités fournies par l’hôte. Le domaine Files ne crée aucun droit supplémentaire au-delà de cet environnement.

La configuration de l’hôte détermine ce qui est accessible. Les déploiements natifs dépendent eux aussi des permissions et mécanismes d’isolation de leur système d’exploitation. Files ne rend pas l’exécution native équivalente à une exécution WASI limitée par des capacités.

Files n’établit pas de frontière de confinement générale. Les points de réanalyse Windows et les autorisations de l’hôte WASI demandent une attention particulière ; voir [Plateformes prises en charge](/docs/domains/files/#platform-support) et [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) pour évaluer une cible de déploiement.

### Code source {#security--source-code}

- [Path.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp) déclare les opérations lexicales sur les chemins.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent l’ouverture et les opérations destructives.

### Documentation associée {#security--related-documentation}

- [Domaine Process](/docs/domains/process/) traite de la propriété des ressources des processus enfants.
- [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) présente les autres limites d’intégrité et de confinement.
