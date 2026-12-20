# A0000 : diagnostic des arguments du CLI

`arguments.unrecognized` est une identité de diagnostic des arguments. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Vix a refusé la ligne de commande avant de pouvoir effectuer l'opération demandée. L'argument ou le contexte de commande signalé fait autorité ; ce code de repli n'implique ni le début de la compilation des sources, ni une transaction de paquet, ni une construction du projet.

## Éléments requis

Problème d'argument sans critère plus précis pris en charge. Source d'éléments prise en charge : analyseur d'arguments Vix.cpp. Gravités autorisées : error|warning|note.

## Cause fréquente

Les exemples comprennent une commande inconnue, une option non prise en charge, un argument obligatoire absent ou des arguments incompatibles. Le problème d'origine de l'analyseur et le contexte de la commande déterminent la cause.

## Exemple

`vix build --definitely-unknown` a renvoyé 2 avec le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64. La sortie stderr était :

```text
error[A0000]: Unknown build option: --definitely-unknown
  = help: Use: vix build --help
```

L'analyseur a refusé le jeton avant toute tentative de construction ; aucun emplacement dans la source n'est disponible ou nécessaire.

## Vérifications

Il n’existe pas de correction universelle. Traitez le problème observé après avoir examiné les éléments qui l’étayent. Ne modifiez pas la source ou la configuration sur la seule base de ce code de repli.

## Diagnostics associés

Aucun code d'argument précis distinct n'est proposé. Les échecs propres à un domaine conservent leur catégorie.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'implique pas un échec de construction. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog.hpp, line 42](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L42) déclare l’identité et les éléments requis.
- [`src/CLI.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp#L190)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L87)
- [`src/plugins/Managed.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp#L64)
- [`src/diagnostics/IssueAdapters.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L49)

## Documentation associée

- [Diagnostics](/docs/diagnostics/)
