# Construire à partir d’un modèle de projet natif

Un projet Vix natif décrit ses cibles et ses dépendances dans `vix.toml`. Le modèle du projet ne devrait pas être défini par le moteur qui exécute la construction. Les versions antérieures de Vix traduisaient ce modèle en entrées CMake générées. Le développeur n’avait pas à maintenir de projet CMake, mais les constructions natives passaient encore par une représentation intermédiaire destinée à ce moteur.

La planification directe a déplacé cette frontière. Un planificateur peut transformer le graphe de projet validé en tâches de compilation, d’archivage et d’édition de liens ; un moteur d’exécution ordonnance ensuite ces tâches selon leurs dépendances. Cela sépare **ce que** signifie un projet de **la façon dont** le travail est planifié. Les projets CMake externes restent un cas de compatibilité, avec leurs propres règles de configuration et de découverte des artefacts.

```text
vix.toml → validated target graph → build plan → scheduled tasks → artifacts
```

## Ce que le planificateur doit préserver

Cette traduction ne se limite pas à produire des lignes de commande pour le compilateur. Un graphe de cibles doit préserver les dépendances, l’ordre des bibliothèques, l’utilisation des chemins d’inclusion et des liens, les métadonnées du SDK, le mode de diagnostic, l’ABI cible et la configuration choisie. Un graphe de paquets ajoute une couche d’identités résolues et d’exigences de construction. Si le planificateur omet l’un de ces éléments, la voie directe peut construire un simple exécutable local tout en produisant silencieusement un résultat incorrect pour un projet plus important.

Un premier planificateur direct activable sur demande a exercé des projets Linux GCC et Clang sans paquet, les dépendances entre cibles, certaines bibliothèques, la réutilisation fondée sur les fichiers de dépendances et le nettoyage après échec. Ces résultats étaient utiles pour le graphe de tâches, mais n’établissaient pas l’équivalence pour les graphes de paquets, la compilation croisée, Windows ou macOS. L’intégration ultérieure devait relier les paquets et les métadonnées du SDK installé avant que la voie directe puisse servir les projets natifs ordinaires. Le [guide actuel de la construction native](/docs/toolchain/build-system/) décrit le flux de travail pris en charge.

La compilation incrémentale ajoute un invariant : un objet ne peut être réutilisé que si ses entrées pertinentes sont inchangées. Les fichiers de dépendances couvrent les en-têtes ; l’identité du compilateur, du SDK, des options, des paquets et de la configuration exige d’autres contrôles. La propriété de l’état de construction empêche des exécutions incompatibles de partager un état mutable. Consultez l’[état de construction](/engineering/decisions/build-state/) pour cette partie de la conception.

Le [NativeBuildPlanner](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp) expose la frontière de planification actuelle dans le code source. Un moteur de construction natif supprime la dépendance à un moteur généré pour la voie native ; il ne rend pas la compatibilité CMake inutile et ne prouve pas que tout projet externe puisse être représenté par un manifeste `vix.toml`.
