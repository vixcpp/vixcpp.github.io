# R3003: Inversion de l’ordre des verrous

`runtime.lock_order_inversion` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

ThreadSanitizer a observé des ordres d’acquisition de verrous incompatibles et a signalé un cycle pouvant entraîner un interblocage. Ce code désigne un risque lié à l’ordre des verrous, sans prouver qu’un interblocage s’est effectivement produit.

## Éléments requis

Rapport TSan corroboré d’inversion de l’ordre des verrous. Source prise en charge : ThreadSanitizer. Gravités autorisées : erreur ou avertissement.

## Cause courante

Un chemin acquiert le mutex A avant le mutex B, tandis qu’un autre acquiert B avant A. Même des chemins d’acquisition séquentiels peuvent établir cette inversion sans blocage.

## Exemple

Si un chemin verrouille `first` puis `second`, et qu’un autre les verrouille dans l’ordre inverse, TSan peut signaler un cycle potentiel après avoir observé les deux chemins. Une application qui doit posséder les deux mutex simultanément peut utiliser une opération de verrouillage coordonnée du C++ :

```cpp
std::scoped_lock lock(first, second);
```

Ce fragment suppose que `first` et `second` sont des objets `std::mutex` existants. Il illustre une façon d’éviter un ordre d’acquisition manuel incohérent ; le protocole d’état partagé environnant doit néanmoins être examiné.

## Points à vérifier

Choisissez un ordre d’acquisition et appliquez-le systématiquement. Pour posséder plusieurs mutex en même temps, utilisez une opération de verrouillage qui les coordonne sans risque. Examinez les deux emplacements signalés avant de modifier la synchronisation de l’application.

## Limites de cette classification

Le rapport désigne un interblocage potentiel, et non observé. Une application silencieuse ou bloquée ne suffit pas à établir une inversion de l’ordre des verrous. La disponibilité de ThreadSanitizer et la détection de l’ordre des verrous dépendent de l’hôte et des options d’exécution. Une sortie stderr arbitraire est insuffisante, et un processus enfant doté des mêmes privilèges peut falsifier les artefacts du rapport. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise également qu’un rapport d’interblocage potentiel ne prouve pas un interblocage réel. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L57)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L116)

<a id="related-diagnostics"></a>

## Documentation associée

- [R3001](/docs/diagnostics/R3001/)
- [R3002](/docs/diagnostics/R3002/)
- [R0000](/docs/diagnostics/R0000/)
