# R0000 : diagnostic d'exécution

`runtime.unrecognized` est une identité de diagnostic d'exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Vix a signalé un échec dans sa catégorie de diagnostics d'exécution sans identité plus précise prise en charge. Cette catégorie couvre aussi les échecs de préparation d'une commande : `vix build` l'utilise si la découverte ne trouve aucun projet ou trouve `vix.toml` et `CMakeLists.txt` à la même racine. Dans ces cas, aucun processus enfant n'a été lancé. Si l'échec provient bien d'un processus enfant géré, son code de sortie, stderr et les éléments d'assainisseur corroborés restent pertinents ; le code seul n'identifie aucun défaut de mémoire ou de concurrence.

## Éléments requis

Un échec observé présenté dans la catégorie d'exécution, sans critère plus précis pris en charge. Le catalogue nomme le processus et les rapports d'assainisseur corroborés comme sources d'éléments ; l'implémentation des commandes examinée appelle aussi directement le présentateur d'erreurs de cette catégorie pour les erreurs de préparation et de découverte. Les gravités autorisées sont error, warning et note.

## Cause fréquente

Lisez le message. Il peut indiquer une autorité de projet absente ou ambiguë, un problème de préparation de la commande ou l'échec non classé d'un processus géré. L'identité elle-même ne distingue pas ces causes.

La voie native de `vix run` peut aussi produire ce code extérieur lorsqu'un paquet verrouillé du Registre est refusé pendant la préparation, notamment après authentification d'une révocation. Le programme n'a alors pas démarré ; la raison relative au paquet indiquée dans la note est déterminante. Voir la [politique du cycle de vie du Registre](/docs/toolchain/registry/) et [`vix run`](/docs/toolchain/commands/run/).

## Exemple

```text
error[R0000]: No native vix.toml or external CMake project was discovered.
```

Ce résultat a été observé pour `vix build` dans un répertoire isolé sans fichier de projet. La commande s'est terminée avec 1 sans commencer la compilation. Un autre cas observé était `error[R0000]: Project contains both vix.toml and CMakeLists.txt; project authority is ambiguous.`

## Vérifications

Pour le premier exemple, exécutez la commande depuis un projet natif ou externe, ou sélectionnez-en un avec `--dir`. Si l'autorité est ambiguë, supprimez ou déplacez l'un des deux fichiers de projet après avoir décidé quel système de construction possède le répertoire. Les autres occurrences de `R0000` demandent l'examen de leur propre message et de leurs éléments ; il n'existe pas de correction universelle.

## Limites de cette classification

La catégorie `R` ne prouve ni que l'application construite a été exécutée, ni qu'une erreur provient de son environnement d'exécution. L'attribution corroborée des rapports d'assainisseur est implémentée pour les destinations de rapports POSIX prises en charge. Sous Windows, cette attribution reste non prise en charge : conservez la sortie brute du moteur. Un processus enfant disposant des mêmes privilèges peut falsifier des artefacts ; la provenance opérationnelle n'est pas une authentification. L'absence de rapports, l'échec d'initialisation du runtime ou une sortie stdout/stderr ressemblant à un rapport d'assainisseur ne justifient pas une identité d'exécution spécialisée. Les colonnes de la source ne sont affichées que si elles sont signalées. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n'est inventé si les éléments sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'établit aucune cause spécifique. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog.hpp : identité de diagnostic](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L35)
- [Style.hpp : catégorie de diagnostic d’exécution par défaut](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/Style.hpp#L103)
- [BuildCommand.cpp : autorité du projet ambiguë](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp#L5556)
- [BuildCommand.cpp : projet manquant](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp#L5776)
- [CLI.cpp : émission des diagnostics](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp#L493)
- [TestsCommand.cpp : échec de la commande de test](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/TestsCommand.cpp#L257)
- [RunProcess.cpp : échec du processus contrôlé](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunProcess.cpp#L194)
- [SanitizerDiagnostic.cpp : classification des rapports des outils de détection](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L63)
- [RawLogDetectors.cpp : détection des rapports bruts](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L716)
- [RuntimeRuleUtils.cpp : correspondance des règles d’exécution](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/runtime/RuntimeRuleUtils.cpp#L527)

<a id="related-diagnostics"></a>

## Documentation associée

- [R1004: Utilisation de mémoire libérée sur le tas](/docs/diagnostics/R1004/)
- [R2001: Dépassement d’entier signé](/docs/diagnostics/R2001/)
- [R3001: Course aux données](/docs/diagnostics/R3001/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Présentation des diagnostics](/docs/diagnostics/presentation/)
