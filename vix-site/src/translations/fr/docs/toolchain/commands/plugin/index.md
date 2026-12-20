# `vix plugin`

`vix plugin` gère les commandes fournies par les extensions exécutables installées. L'installateur actuel acquiert un dépôt Git, vérifie son [manifeste d'extension](/docs/toolchain/manifests/vix-plugin-toml/) et son projet natif, construit un exécutable en mode Release et enregistre cet exécutable comme commande pour l'utilisateur courant. L'appel de cette commande lance un processus distinct. L'extension n'est ni chargée dans le CLI Vix ni dotée de ses API privées.

Cette page a été vérifiée avec le dépôt Vix `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` et la source du CLI `076a8be52e91219d7ed5425770acf73f28750440`. L'exécutable installé annonçait `vix 3.0.0-dev.127227c`, une révision de développement différente. Les sessions terminal ont été exécutées avec cet exécutable sous Linux x86-64.

## Aide de la commande

`vix help plugin` et `vix plugin --help` ont affiché la même aide :

```console
$ vix plugin --help
Usage:
  vix plugin install <git-url> [--branch <name> | --tag <name> | --commit <full-id>]
  vix plugin update <name>
  vix plugin remove <name>
  vix plugin list

Install explicitly selected native executables from trusted source. Builds execute as your user.
```

Les quatre opérations publiques de gestion sont [install](#install), [update](#update), [remove](#remove) et [list](#list). `--help` et `-h` sont acceptés après `plugin`. Les opérations individuelles n'ont pas d'option d'aide distincte. Aucune opération `create`, `search`, `enable`, `disable` ou `info` n'est exposée.

## Modèle des extensions

L'installation part d'un dépôt Git contenant un [`vix.toml`](/docs/toolchain/manifests/vix-toml/) natif et un [`vix.plugin.toml`](/docs/toolchain/manifests/vix-plugin-toml/) à sa racine. Elle sélectionne un commit Git exact, valide les sources et les manifestes, résout et installe toutes les dépendances, construit l'exécutable déclaré, vérifie l'ensemble de ses bibliothèques nécessaires à l'exécution et enregistre son activation. Les appels ultérieurs à `vix <plugin-name>` vérifient l'empreinte de l'exécutable actif et le lancent comme processus enfant.

`vix plugin install` utilise le moteur de construction natif de Vix. L'inspection des dépendances nécessaires à l'exécution invoque aussi les outils natifs de CMake. L'installation d'extensions nécessite donc actuellement CMake, alors que les [constructions Vix natives](/docs/toolchain/commands/build/) ordinaires n'exigent ni CMake ni Ninja. La construction exige également un compilateur C++ compatible, un éditeur de liens, un SDK et les bibliothèques du système. L'installateur refuse une dépendance dynamique non fournie par le système au lieu de déployer des bibliothèques partagées arbitraires.

Une extension *développée avec Vix* est un projet exécutable natif ordinaire. Une extension *gérée par Vix* est l'exécutable installé et enregistré. Une [dépendance de paquet](/docs/toolchain/dependencies/) acquise par `vix add` relève d'un autre contrat ; ajouter une bibliothèque n'enregistre pas de commande du CLI. L'installateur géré accepte une source Git, pas un exécutable brut, un chemin de répertoire local ni un identifiant de paquet du Registre. Une URL Git `file://` a été utilisée dans les exemples isolés ci-dessous ; les URL Git HTTPS suivent la même grammaire publique de sélecteurs.

L'exécutable s'exécute avec les autorisations de l'utilisateur qui l'appelle. Vix n'isole pas son accès au système de fichiers ou au réseau. Les empreintes de la source et de l'exécutable identifient les octets acceptés et lancés ; elles ne certifient pas la sûreté du code.

## Créer et installer une extension

Ce dépôt Git minimal définit un exécutable natif. Le nom de commande public, `hello`, est différent du nom de la cible native, `hello_exe`.

```text
hello-source/
├── src/
│   └── main.cpp
├── vix.toml
└── vix.plugin.toml
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello from a Vix plugin!") ? 0 : 1;
}
```

**vix.toml**

```toml
format = 1

[project]
name = "hello-plugin"

[[targets]]
name = "hello_exe"
kind = "executable"
sources = ["src/main.cpp"]
```

**vix.plugin.toml**

```toml
format = 1
name = "hello"
target = "hello_exe"
```

Enregistrez ces fichiers dans un dépôt Git de confiance, puis installez-le par son URL Git. `vix plugin list` affiche le commit sélectionné et la commande enregistrée lance l'exécutable installé. L'appel observé utilisait le programme ci-dessus :

```console
$ vix hello
Hello from a Vix plugin!
```

Le commit Git enregistré sélectionne la source. Une empreinte distincte de l'exécutable protège l'artefact installé lors de la répartition de la commande. Une extension utilisant Vix Standard nécessite toujours les composants d'exécution compatibles impliqués par sa construction ; l'installateur vérifie les bibliothèques dynamiques nécessaires sur l'hôte d'installation.

### Manifeste d'extension

| Champ | Valeur requise et effet |
| --- | --- |
| [`format`](/docs/toolchain/manifests/vix-plugin-toml/#field-format) | Entier `1`, grammaire actuelle du manifeste. |
| [`name`](/docs/toolchain/manifests/vix-plugin-toml/#field-name) | Nom public de la commande. Commence par une lettre ASCII minuscule ; les autres caractères sont des lettres minuscules, des chiffres ou des traits d'union ; 48 caractères au maximum. Les noms intégrés et réservés sont refusés. |
| [`target`](/docs/toolchain/manifests/vix-plugin-toml/#field-target) | Nom d'une cible exécutable du `vix.toml` natif du même dépôt. |

L'analyseur refuse les champs inconnus et les types incorrects. Le manifeste du projet natif détermine les sources, les réglages du compilateur et les dépendances. `vix.package.toml` n'est pas requis pour l'extension minimale ; s'il existe, l'installateur géré exige une intégration native de paquet Vix. Les cibles natives partagées et les bibliothèques dynamiques non fournies par le système ne sont pas prises en charge dans cette voie. Ce manifeste ne comporte ni plage de versions d'extension, ni permissions, ni commandes multiples, ni champ pour un script de point d'entrée.

### Priorité des commandes

Les commandes natives comme `build` et `run` ont priorité ; les noms réservés sont refusés à l'installation. L'appel direct d'un fichier `.cpp` emprunte la [voie d'exécution directe des sources](/docs/toolchain/commands/run/) avant la recherche des extensions. Seuls les noms du catalogue géré sont reconnus. Vix ne cherche pas d'exécutables arbitraires dans `PATH` comme extensions.

Un nom existant peut être réinstallé depuis le même dépôt. Un autre dépôt ne peut pas en prendre silencieusement possession. Le nom de la cible peut différer de celui de la commande, mais doit désigner un exécutable.

## Exécuter une extension

Le CLI transmet les jetons placés après le nom de l'extension au processus enfant sans interpréter les options propres à l'extension. Celle-ci en détermine le sens. Une extension qui affiche ses arguments peut utiliser [`vix::args()`](/docs/standard/arguments/) et [`vix::print()`](/docs/standard/input-output/) :

**src/main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

int main(int argc, char** argv)
{
    const auto arguments = vix::args(argc, argv);

    for (auto argument : arguments)
    {
        if (!vix::print(argument))
        {
            return 1;
        }
    }

    return 0;
}
```

Après l'enregistrement de cette source et l'exécution de `vix plugin update hello`, la session suivante a vérifié les espaces, un argument vide, des chaînes ressemblant à des options et le séparateur littéral. L'interpréteur de commandes traite les guillemets.

```console
$ vix hello one "two words" "" --quiet -- last
one
two words

--quiet
--
last
$ vix --quiet hello --verbose
--verbose
```

Les options globales précédant le nom de l'extension sont traitées par Vix. Le `--verbose` placé après `hello` appartient à l'extension, tout comme `--quiet`, `--help` et `--` après cette frontière. Une extension peut fournir sa propre aide et son propre analyseur d'options ; Vix n'en fournit pas à son exécutable.

### Aide

`vix help <installed-name>` lit les métadonnées gérées et indique la révision installée sans exécuter l'extension. `vix <installed-name> --help` lance au contraire l'extension et lui transmet `--help`. Les auteurs d'extensions doivent implémenter leur propre aide s'ils veulent cette option.

### Flux, environnement, répertoire de travail et code de sortie

Le gestionnaire lance un processus enfant en héritant des flux standards d'entrée, de sortie et d'erreur, et lui transmet les interruptions. Il ne fournit ni environnement ni option de répertoire de travail propres à l'extension. Le processus enfant utilise le répertoire de travail et l'environnement de l'appelant selon les règles ordinaires du système d'exploitation. L'interpréteur de commandes, pas Vix, interprète `>`, `<`, `2>` et `|`.

Une extension peut lire une ligne avec [`vix::input()`](/docs/standard/input-output/), l'afficher avec `vix::print()` et utiliser stdio de C pour stderr :

**src/main.cpp**

```cpp
#include <cstdio>
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto value = vix::input();

    if (!value)
    {
        std::fputs("input failed\n", stderr);
        return 3;
    }

    return vix::print(value.value()) ? 0 : 1;
}
```

Les commandes suivantes ont été testées avec l'entrée stdin indiquée. Les appels ont renvoyé respectivement les codes `0` et `3` ; stdout et stderr ont été capturés séparément.

```console
$ printf 'sample line\n' | vix echo-value
sample line
$ vix echo-value < /dev/null
input failed
```

Le code de sortie non nul de l'extension est transmis à l'interpréteur de commandes. Son message stderr n'est pas un diagnostic Vix. Les terminaux interactifs, les redirections et les pipelines utilisent les flux hérités. Un échec de validation par Vix produit plutôt un diagnostic Vix sur stderr.

## `install`

```text
vix plugin install <git-url> [--branch <name> | --tag <name> | --commit <full-id>]
```

L'URL doit être une adresse Git sans identifiants d'authentification. Un seul sélecteur est autorisé. Sans sélecteur, Vix découvre la branche par défaut du dépôt et enregistre à la fois le sélecteur et le commit exact choisi. `--branch` suit une branche ; `--tag` sélectionne une étiquette ; `--commit` exige un identifiant de commit complet. Les branches et étiquettes peuvent désigner d'autres commits ultérieurement ; le commit enregistré identifie les octets de la source installée. Un sélecteur de commit complet reste fixe. Les liens symboliques dans la source, les manifestes invalides, les noms réservés et un ensemble de bibliothèques d'exécution non pris en charge empêchent l'activation.

L'installateur résout et installe les dépendances du projet natif de l'extension. Ces paquets peuvent nécessiter des sources configurées et accessibles. Il construit en mode Release et vérifie les bibliothèques nécessaires à l'exécution avant d'activer une génération. `vix plugin install` n'est un alias ni de [`vix add`](/docs/toolchain/commands/add/) ni de [`vix publish`](/docs/toolchain/commands/publish/).

## `list`

`vix plugin list` n'accepte aucun argument. La commande affiche un nom installé et un commit exact par ligne, classés par nom. Un catalogue vide n'affiche rien et se termine avec succès. Elle lit l'état local sans contacter Git.

## `update`

`vix plugin update <name>` exige un nom installé. La commande acquiert de nouveau le dépôt enregistré à l'aide de son sélecteur de branche, d'étiquette ou de commit, reconstruit et valide une génération candidate. La nouvelle source ne peut pas renommer l'extension ni changer son dépôt. Une mise à jour réussie d'une branche sélectionne un nouveau commit et active l'exécutable validé. Une reconstruction échouée laisse la génération précédente active. Un commit complet épinglé n'avance pas.

## `remove`

`vix plugin remove <name>` supprime l'activation et retire la génération appartenant au gestionnaire. Un appel en cours conserve un bail ; sa génération reste donc disponible jusqu'à sa fin. La suppression ne modifie ni le `vix.toml` ni le `vix.lock` d'un projet et ne peut pas annuler les actions déjà effectuées par l'extension. La suppression observée a rendu le nom indisponible :

```console
$ vix plugin remove hello
$ vix plugin list
$ vix hello
error[A0000]: unrecognized subcommand "hello"
```

Le dernier appel a renvoyé le code de sortie `1`. La sortie vide de `list` indique qu'aucune extension n'était active dans ce catalogue. Le diagnostic est [`error[A0000]`](/docs/diagnostics/A0000/).

## Stockage, compatibilité et distribution

Les installations sont propres au répertoire de données de l'utilisateur courant, et non au projet Vix courant. Sous POSIX, le gestionnaire utilise `$XDG_DATA_HOME/vix/plugins` ou `$HOME/.local/share/vix/plugins` ; sous Windows, `%LOCALAPPDATA%/vix/plugins`. Ce sont des chemins de stockage de l'implémentation, pas une API de création d'extensions. Le gestionnaire possède ses enregistrements et ses générations, utilise un verrou de modification du catalogue et un journal de récupération, puis vérifie l'empreinte de l'exécutable et l'identité de l'hôte avant de lancer la commande. Ne modifiez pas ses enregistrements manuellement.

Les enregistrements comprennent le dépôt source, le sélecteur, le commit exact, l'empreinte source, le verrou des dépendances, la cible native, la configuration Release, l'hôte, l'empreinte de l'exécutable et les bibliothèques système nécessaires à l'exécution qui ont été inspectées. Une génération active est sélectionnée par nom. L'implémentation ne propose ni plusieurs versions sélectionnables pour une commande ni ABI de SDK pour les extensions. Un exécutable peut dépendre de son système d'exploitation, de son architecture, de son SDK, de son interpréteur ou de conditions du runtime système. Une installation sur un hôte n'en certifie pas un autre.

La source publique gérée est Git. Le [Registre officiel Vix](https://registry.vixcpp.com/) et [`vix publish`](/docs/toolchain/commands/publish/) concernent les paquets, mais le CLI ne peut pas installer une extension gérée à partir d'un identifiant du Registre. Les développeurs peuvent distribuer les dépôts sources des extensions indépendamment. Même si un exécutable écrit dans un autre langage peut implémenter une commande de processus, l'installateur public exige précisément un projet Vix natif et une cible exécutable ; l'installation d'un script ou d'un binaire brut n'est pas prise en charge.

## Comportement en cas d'échec et diagnostics

Les erreurs d'arguments de gestion utilisent [`error[A0000]`](/docs/diagnostics/A0000/) ; les erreurs du gestionnaire, d'acquisition, du catalogue et de validation utilisent souvent [`error[P0000]`](/docs/diagnostics/P0000/). Les erreurs du compilateur peuvent conserver leur propre code, comme [`error[C1002]`](/docs/diagnostics/C1002/) pour un identifiant non déclaré. Ces catégories ne signifient pas que chaque échec d'extension possède un code spécialisé.

Des sélecteurs Git incompatibles produisent [`error[A0000]`](/docs/diagnostics/A0000/) ; la mise à jour d'un nom absent du catalogue géré produit [`error[P0000]`](/docs/diagnostics/P0000/). Une construction candidate échouée n'active pas le candidat ; la commande auparavant active reste donc disponible. Parmi les autres causes d'échec figurent des sources Git inaccessibles, des manifestes invalides, des noms réservés, des cibles absentes, des dépendances invalides, un ensemble de bibliothèques d'exécution non pris en charge, des métadonnées de catalogue endommagées, un hôte différent et une empreinte d'exécutable différente. Le traitement des échecs ne promet pas d'annuler tous les effets sur les caches et les fichiers temporaires.

## Code source

- [CLI.cpp: priorité des commandes intégrées et des sources directes, répartition et acheminement de l’aide](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp)
- [Managed.hpp: points d’entrée publics du gestionnaire d’extensions](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/plugins/Managed.hpp)
- [Managed.cpp: acquisition Git, validation, construction native, stockage et exécution du processus enfant](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp)

## Documentation associée

- [Extensions](/docs/toolchain/plugins/)
- [`vix.plugin.toml`](/docs/toolchain/manifests/vix-plugin-toml/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix add`](/docs/toolchain/commands/add/)
- [`vix publish`](/docs/toolchain/commands/publish/)
- [Standard](/docs/standard/)
- [Domaines](/docs/domains/)
- [Options globales de la CLI](/docs/toolchain/commands/global/)
- [Diagnostics](/docs/diagnostics/)
- [Registre officiel Vix](https://registry.vixcpp.com/)
