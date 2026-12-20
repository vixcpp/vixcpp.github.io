# L’état de construction a un propriétaire

Une arborescence de code source contient les entrées de référence : fichiers source, `vix.toml` ou `CMakeLists.txt`, et tout fichier de verrouillage choisi par le projet. Une construction crée aussi des objets dérivés, des fichiers de dépendances, des caches du moteur, des bases de commandes de compilation et des exécutables. Ces sorties peuvent être régénérées, mais seulement si la chaîne d’outils sait lesquelles lui appartiennent. Cette distinction détermine si le nettoyage d’une construction est sûr.

Un répertoire nommé `build/` n’appartient pas automatiquement à Vix. Un développeur ou un autre outil peut l’avoir créé. Une commande de nettoyage qui le supprime sur la seule base de son nom risque d’effacer un travail sans rapport. L’état appartenant à Vix a besoin d’un emplacement ou d’un marqueur explicite, et le nettoyage doit rester limité au contexte sélectionné. La matérialisation des paquets, un magasin global de contenu et le fichier de verrouillage du projet n’ont pas la même durée de vie que les fichiers objets jetables.

## Pourquoi les contextes ne peuvent pas partager un cache sans précaution

Un fichier objet est valide pour une combinaison particulière d’entrées. Le mode de construction, le compilateur, l’ABI cible, le SDK, l’instrumentation et les paramètres pertinents peuvent modifier son contenu ou sa compatibilité binaire. Deux constructions qui partagent un état mutable du moteur sans distinguer ces dimensions risquent de réutiliser des artefacts périmés ou d’entrer en concurrence pendant la configuration. À l’inverse, inclure le nom de la cible dans chaque clé de contexte peut dupliquer le travail lorsque plusieurs cibles appartiennent à un même graphe compatible.

```text
Project inputs ──→ selected build context ──→ objects and artifacts
                         │
                         └── configuration and toolchain identity
```

Une description lisible du contexte aide à comprendre pourquoi deux constructions partagent ou non leur travail. La clé exacte du cache et le nom des répertoires sont des détails d’implémentation, mais l’exigence de correction ne l’est pas : un résultat incrémental doit provenir d’entrées compatibles. Une configuration échouée ne doit pas faire passer une sortie périmée pour actuelle.

Les projets natifs et les projets CMake externes diffèrent par la structure de leur moteur, mais aucun n’exige l’adoption de répertoires de construction arbitraires appartenant à l’utilisateur. Une invocation autonome `vix file.cpp` n’a pas nécessairement de racine de projet : son cache requiert donc une autre règle de propriété. L’[article sur le moteur natif](/engineering/evolution/native-build-engine/) décrit l’évolution de la planification ; la [commande build](/docs/toolchain/commands/build/) actuelle définit le comportement visible par l’utilisateur.

L’[implémentation de l’état natif](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildState.cpp) fournit un exemple concret de sélection et de réinitialisation du contexte. Elle ne promet pas que tous les futurs moteurs utiliseront la même disposition sur disque.
