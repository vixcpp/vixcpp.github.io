# Premier projet

Utilisez la chaîne d’outils native pour créer et exécuter un projet C++20 produisant un exécutable :

```terminal
$ vix new hello
$ cd hello
$ vix run
```

`vix new` écrit un fichier `vix.toml` qui déclare le projet et sa cible exécutable. La [référence du manifeste](/docs/toolchain/manifests/vix-toml/) explique les fichiers sources et les relations de cette cible. `vix build` produit les artefacts du projet, `vix run` construit si nécessaire et exécute un programme sélectionné, et `vix test` lance les tests déclarés. La construction d’un projet ne produit pas nécessairement la sortie `./main` prévue par le contrat de la commande de fichier source autonome.

Avec la CLI de développement installée sous Linux x86-64, ces commandes ont produit la sortie suivante. Les durées dépendent de l’hôte :

```console
$ vix new hello
Created native C++ project hello
Next: open the project directory and run vix run
$ cd hello
$ vix run
Compiling hello...
Compiling hello 0.79s
Linking hello 0.09s
Hello, world!
$ vix run
Hello, world!
```

Les paquets sont déclarés comme exigences et résolus dans `vix.lock`. Un paquet peut provenir de Git ou d’un Registre ; les deux sources participent au même graphe de dépendances. `vix install` matérialise le contenu verrouillé sans sélectionner de versions plus récentes ; `vix update` peut modifier les sélections. Conservez le manifeste et le fichier de verrouillage dans le dépôt lorsque vos collègues ou votre CI ont besoin des mêmes identités et révisions de paquets. Consultez la [gestion des dépendances](/docs/toolchain/dependencies/) avant d’ajouter un paquet à un projet comportant plusieurs cibles.
