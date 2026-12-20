# Extensions exécutables

Une extension exécutable est un projet natif installé séparément avec un petit contrat `vix.plugin.toml`. Le manifeste de l’extension nomme une commande publique et une cible exécutable de son `vix.toml`. Il n’introduit pas de nouveau langage, ne remplace pas les commandes intégrées et ne modifie pas le graphe de paquets du projet qui l’utilise.

`vix plugin install <git-url>` acquiert explicitement une révision Git sélectionnée, valide l’extension et ses dépendances natives, verrouille ses paquets, construit l’exécutable nommé et publie une génération d’installation gérée. `--branch`, `--tag` et `--commit` sélectionnent une révision Git ; un identifiant de commit complet est la référence de source la plus précise. `vix plugin list`, `update <name>` et `remove <name>` permettent de consulter et de gérer les extensions installées. Si une nouvelle construction échoue, la CLI conserve une génération précédente valide plutôt que de considérer une construction partielle comme installée.

L’exécutable de l’extension reçoit les arguments selon le contrat de sa propre commande. Vix.cpp transmet les paramètres sans interpréter de script shell. L’extension s’exécute néanmoins avec vos privilèges utilisateur et peut lire ou écrire des fichiers ou accéder au réseau à ce titre. Une identité de contenu vérifiée n’établit pas la sûreté du code tiers. Examinez sa source, ses dépendances et la révision sélectionnée avant de l’installer ou de la mettre à jour. L’activation d’un espace de travail n’installe et ne met jamais à jour une extension à elle seule.

Consultez la [référence de la commande d’extension](/docs/toolchain/commands/plugin/) pour la syntaxe exacte et la [référence du manifeste](/docs/toolchain/manifests/vix-plugin-toml/) pour tous les champs acceptés. La prise en charge de la construction et de l’exécution des extensions dépend de la distribution hôte publiée et de la compatibilité du compilateur, du SDK et du système d’exploitation.

## Code source

- [Managed.hpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/plugins/Managed.hpp) déclare les points d’entrée du gestionnaire.
- [Managed.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp) implémente l’acquisition, l’activation et l’exécution.

## Documentation associée

- [`vix plugin`](/docs/toolchain/commands/plugin/)
- [`vix.plugin.toml`](/docs/toolchain/manifests/vix-plugin-toml/)
- [Système de construction natif](/docs/toolchain/build-system/)
