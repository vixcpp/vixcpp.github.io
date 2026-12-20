# R3001: Course aux données

`runtime.thread_data_race` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

ThreadSanitizer a signalé des accès concurrents incompatibles sans la synchronisation requise. Examinez les piles des deux accès et la durée de vie de l’objet partagé. La disponibilité et la fiabilité de ThreadSanitizer dépendent de l’environnement hôte.

## Éléments requis

Rapport corroboré de course aux données. Source prise en charge : ThreadSanitizer. Gravités autorisées : erreur ou avertissement.

## Cause courante

Accès concurrents incompatibles à une mémoire partagée, sans synchronisation.

## Exemple

```cpp
#include <thread>

int value = 0;

int main()
{
    std::thread a(
        []
        {
            ++value;
        });
    ++value;
    a.join();
}
```

Avec la CLI `vix 3.0.0-dev.127227c` installée sur Linux x86-64, `vix run R3001.cpp --tsan` s’est terminé avec le code 66 et a affiché :

```console
Compiling R3001...
Compiling R3001 0.69s
error[R3001]: data race
  --> R3001.cpp:12
  = related (conflicting access)
  --> R3001.cpp:10
  = related (thread creation)
  --> ../sysdeps/nptl/libc_start_call_main.h:58
```

Les temps de compilation et les emplacements du rapport de l’outil de détection peuvent varier selon la chaîne d’outils et l’exécution. Le résultat obtenu constitue un élément pour cette exécution, sans prouver que tous les défauts seront détectés.

## Points à vérifier

Pour ce compteur, incluez `<atomic>` et utilisez `std::atomic<int> value{0};` avec des incréments atomiques, ou protégez tous les accès par le même mutex. Les compteurs atomiques ne corrigent pas tous les protocoles d’état partagé.

## Limites de cette classification

L’attribution à partir d’un rapport corroboré est implémentée pour les destinations de rapport POSIX prises en charge. L’attribution des rapports sous Windows n’est pas prise en charge : la sortie brute du moteur est conservée. Un processus enfant doté des mêmes privilèges peut falsifier les artefacts ; la provenance opérationnelle ne constitue pas une authentification. L’absence de rapport, l’échec de l’initialisation de l’outil ou une sortie stdout/stderr ressemblant à un rapport ne justifient pas une identité d’exécution spécialisée. Les colonnes de la source ne sont affichées que si elles sont indiquées dans le rapport. Aucun emplacement, indicateur de position, explication ou modification corrective n’est inventé si les éléments sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise également que la disponibilité de TSan dépend de l’hôte. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L55)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L104)

<a id="related-diagnostics"></a>

## Documentation associée

- [R0000](/docs/diagnostics/R0000/)
