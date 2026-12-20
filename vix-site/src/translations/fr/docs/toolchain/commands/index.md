# Commandes

[Invocation, options globales et environnement](/docs/toolchain/commands/global/) décrit le comportement commun aux commandes intégrées.

L’aide de la CLI fait autorité pour les options disponibles dans la version installée. `vix new path` crée un projet natif ; `vix init` adopte le répertoire courant. `vix build` produit les artefacts du projet ou un exécutable accessible pour un fichier source. `vix run` construit au besoin et exécute. `vix dev` surveille les modifications pendant le développement, `vix test` exécute les tests enregistrés et `vix fmt` formate les sources prises en charge ou en vérifie la présentation.

```console
$ vix main.cpp
$ vix build main.cpp -r
$ ./main
$ vix new app
$ cd app
$ vix run
```

`vix add`, `remove`, `install` et `update` gèrent les exigences des paquets et les sélections verrouillées. `vix publish` publie un paquet autorisé dans le registre. `vix plugin` gère les extensions exécutables installées explicitement ; `vix upgrade` est une commande expérimentale de mise à jour gérée. Une distribution complète extraite manuellement n’a pas besoin d’installateur et se remplace selon la méthode choisie par son propriétaire.

Les options globales `--verbose` et `--quiet` s’appliquent aux commandes intégrées. Utilisez `--` pour commencer les arguments de l’application avec Run ou Dev ; les options qui suivent cette limite appartiennent au programme. Pour un fichier source autonome, `-c` transmet des arguments au compilateur et `-l` à l’éditeur de liens. La transmission de paramètres de configuration à CMake externe est limitée à sa voie de compatibilité. Consultez `vix help build` pour la syntaxe exacte des groupes.

## Code source

- [Dispatch.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/Dispatch.cpp) enregistre les noms des commandes intégrées et leurs gestionnaires.

## Documentation associée

- [Options globales](/docs/toolchain/commands/global/)
- [Système de construction natif](/docs/toolchain/build-system/)
- [Diagnostics de la chaîne d’outils](/docs/diagnostics/)
