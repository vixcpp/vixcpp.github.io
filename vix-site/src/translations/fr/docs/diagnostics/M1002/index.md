# M1002 : manifeste absent

`manifest.missing` est une identité de diagnostic de manifeste. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Une opération de projet nécessitant `vix.toml` ne l'a pas trouvé dans le contexte de projet sélectionné. Les commandes sur des sources autonomes empruntent une autre voie et ne nécessitent pas toujours un manifeste.

## Éléments requis

Le projet Vix.cpp exige un `vix.toml` absent. Source d'éléments prise en charge : découverte de projet Vix.cpp. Gravité autorisée : error.

## Cause fréquente

L'installation de paquets a été appelée sans le manifeste de projet natif requis.

## Exemple

Dans un répertoire vide, le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64 a renvoyé 1 pour `vix install --offline` et affiché :

```console
error[M1002]: native project requires vix.toml
```

La commande exige un manifeste de projet natif même hors ligne. L'exécution directe d'une source C++ autonome utilise un autre flux.

## Vérifications

Sélectionnez le véritable répertoire du projet natif ou initialisez un projet valide avec le flux documenté ; ne créez pas un manifeste vide à la place.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi qu'une source autonome n'exige pas de manifeste. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L60)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L103)

<a id="related-diagnostics"></a>

## Documentation associée

- [M0000](/docs/diagnostics/M0000/)
- [B1001](/docs/diagnostics/B1001/)
