# T1001 : compilateur indisponible

`toolchain.compiler_missing` est une identité de diagnostic de la chaîne d'outils. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

La découverte du compilateur n'a pas pu trouver ou appeler un compilateur compatible avec le flux sélectionné. Cela survient avant la production de diagnostics des sources C++ ; vérifiez l'exécutable sélectionné, `PATH`, les exigences de la cible et les prérequis de la plateforme.

## Éléments requis

La découverte du compilateur signale un exécutable absent. Sources d'éléments prises en charge : Vix.cpp|CMake. Gravité autorisée : error.

## Cause fréquente

Le chemin ou l'environnement du compilateur est incorrect, ou le compilateur n'est pas installé.

## Exemple

Une configuration CMake externe peut signaler l'absence de compilateur C++. Si le CLI reçoit cet élément précis par sa voie de compatibilité CMake, il peut classer le résultat comme `T1001`. Une compilation directe d'une source échouée avec un réglage `CXX` invalide n'utilise pas nécessairement cette identité ; examinez le code et le message effectivement signalés. Ce code ne décrit pas une erreur de source C++.

## Vérifications

Installez ou sélectionnez le compilateur voulu et pris en charge, puis corrigez l'environnement de construction. Ne remplacez pas silencieusement le compilateur et ne désactivez pas l'instrumentation demandée.

## Limites de cette classification

Ce code ne s’applique que lorsque l’adaptateur existant établit sa catégorie et son identité. D’autres voies peuvent conserver un code de repli de catégorie et le problème structuré d’origine. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'établit pas un échec du code source C++. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L59)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1549)

<a id="related-diagnostics"></a>

## Documentation associée

- [T0000](/docs/diagnostics/T0000/)
- [B0000](/docs/diagnostics/B0000/)
