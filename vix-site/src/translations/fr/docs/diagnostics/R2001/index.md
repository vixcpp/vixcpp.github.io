# R2001: Dépassement d’entier signé

`runtime.undefined_signed_overflow` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

UndefinedBehaviorSanitizer a signalé une opération arithmétique sur entier signé dont le résultat sort de l’intervalle représentable. Vérifiez les opérandes et les bornes à l’opération indiquée. Un simple échec du processus ou un avertissement arithmétique sans rapport ne suffit pas à attribuer cette identité.

## Éléments requis

Rapport corroboré de dépassement d’entier signé. Source prise en charge : UndefinedBehaviorSanitizer. Gravité autorisée : erreur.

## Cause courante

Une opération sur entiers signés dépasse l’intervalle représentable.

## Exemple

```cpp
#include <climits>

int main()
{
    volatile int n = INT_MAX;
    return n + 1;
}
```

Avec la CLI `vix 3.0.0-dev.127227c` installée sur Linux x86-64, `vix run R2001.cpp --ubsan` s’est terminé avec le code 1 et a affiché :

```console
Compiling R2001 0.10s
error[R2001]: signed integer overflow
  --> R2001.cpp:6:16
  = note: signed overflow is undefined behavior
  = help: use wider integer types or check bounds before arithmetic
```

Les temps de compilation et les emplacements du rapport de l’outil de détection peuvent varier selon la chaîne d’outils et l’exécution. Le résultat obtenu constitue un élément pour cette exécution, sans prouver que tous les défauts seront détectés.

## Points à vérifier

Vérifiez les bornes avant l’opération, ou choisissez une représentation plus large qui convient à l’application. Dans cet exemple, rejetez `n == INT_MAX` avant l’addition.

## Limites de cette classification

L’attribution à partir d’un rapport corroboré est implémentée pour les destinations de rapport POSIX prises en charge. L’attribution des rapports sous Windows n’est pas prise en charge : la sortie brute du moteur est conservée. Un processus enfant doté des mêmes privilèges peut falsifier les artefacts ; la provenance opérationnelle ne constitue pas une authentification. L’absence de rapport, l’échec de l’initialisation de l’outil ou une sortie stdout/stderr ressemblant à un rapport ne justifient pas une identité d’exécution spécialisée. Les colonnes de la source ne sont affichées que si elles sont indiquées dans le rapport. Aucun emplacement, indicateur de position, explication ou modification corrective n’est inventé si les éléments sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise également que le transport des rapports peut être absent lorsque les modes sont combinés. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L54)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L77)

<a id="related-diagnostics"></a>

## Documentation associée

- [R0000](/docs/diagnostics/R0000/)
