# B1001 : `CMakeLists.txt` introuvable

`build.missing_cmake_lists` est une identité de diagnostic de construction. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

La voie CMake sélectionnée n'a pas pu configurer le projet, car son répertoire source ne contient pas de `CMakeLists.txt`. Cette classification concerne une voie CMake externe ou de compatibilité. Un projet Vix natif est décrit par `vix.toml` ; créer un fichier CMake sans rapport n'est donc pas la correction générale.

## Éléments requis

La configuration du projet CMake signale l'absence de CMakeLists.txt. Source d'éléments prise en charge : CMake. Gravité autorisée : error.

## Cause fréquente

La racine du projet CMake externe demandée est incorrecte ou incomplète.

## Exemple

```text
CMake Error: The source directory "/example/project" does not appear to contain CMakeLists.txt.
```

Cela illustre les éléments CMake requis pour cette classification. Le chemin est illustratif, pas une sortie d'un projet actif.

## Vérifications

Sélectionnez le répertoire contenant le `CMakeLists.txt` voulu ou restaurez le fichier du projet. Les projets Vix.cpp natifs utilisent leur propre manifeste et leur orchestration de construction.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code s'applique aux voies CMake externes ou de compatibilité. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog.hpp, line 58](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L58) déclare l’identité propre à CMake.
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1545)

<a id="related-diagnostics"></a>

## Documentation associée

- [B0000](/docs/diagnostics/B0000/)
- [M1002](/docs/diagnostics/M1002/)
