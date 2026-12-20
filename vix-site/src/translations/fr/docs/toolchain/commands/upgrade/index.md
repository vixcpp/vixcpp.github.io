# `vix upgrade`

`vix upgrade` est **expérimental**. Pour une installation gérée, la commande contrôle les métadonnées officielles de publication signées et vérifie l'artefact choisi avant de modifier l'installation. Elle ne prend pas silencieusement possession d'une copie installée par le gestionnaire de paquets du système ou extraite dans un répertoire arbitraire. Toute opération non prise en charge doit échouer avant de modifier la distribution active.

La voie de mise à niveau disponible dépend de la plateforme hôte et du mode d'installation de Vix.cpp. Lorsqu'aucune voie gérée n'est disponible, téléchargez et vérifiez une archive complète plus récente sur la page [Téléchargements](/downloads/), puis installez-la à côté de la version actuelle. Conservez la version précédente jusqu'à avoir vérifié ensemble le nouveau CLI et le SDK. Un échec de source ou de confiance ne doit pas être considéré comme une mise à niveau réussie. Les archives installées manuellement et les installations gérées de l'extérieur restent soumises à la politique de mise à jour de leur propriétaire. Republier une même version logicielle avec une séquence de distribution signée plus récente ne rend pas, à elle seule, un client expérimental capable de migrer automatiquement ; remplacez manuellement une telle archive.

L'exécutable Linux x86-64 3.0.0 publié, lancé depuis une archive extraite manuellement dans un environnement isolé avec un répertoire de données utilisateur vide, a renvoyé le code de sortie 1 avant toute modification de l'installation :

```text
warning: vix upgrade is experimental
error[T0000]: This Vix installation is not managed. Update a manually extracted distribution by replacing its archive, or use its external package manager.
```

Sous Windows, la voie de mise à niveau autonome gérée refuse actuellement l'opération avant l'activation. Cette limite n'empêche pas l'exécution directe de l'archive Windows complète. Le [diagnostic T0000](/docs/diagnostics/T0000/) décrit la solution de repli de la chaîne d'outils ; son message propre à cette occurrence précise le mode d'installation non pris en charge.

<a id="source-at-the-documented-revision"></a>

## Code source

- [src/commands/UpgradeCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/UpgradeCommand.cpp)

## Documentation associée

- [Documentation de la chaîne d’outils](/docs/toolchain/)
