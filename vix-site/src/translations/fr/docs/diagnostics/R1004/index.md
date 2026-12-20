# R1004: Utilisation de mémoire libérée sur le tas

`runtime.address_use_after_free` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

AddressSanitizer a signalé un accès à une allocation sur le tas après sa libération, avec des éléments concordants dans son rapport. Examinez la propriété, les références conservées après la libération et les piles d’allocation et de libération indiquées. Un processus enfant doté des mêmes privilèges peut falsifier les artefacts du rapport.

## Éléments requis

Rapport corroboré d’utilisation de mémoire libérée sur le tas. Source prise en charge : AddressSanitizer. Gravité autorisée : erreur.

## Cause courante

Accès à un espace de stockage après la fin de sa durée de vie sur le tas.

## Exemple

```cpp
int main()
{
    int *value = new int(42);
    delete value;
    return *value;
}
```

Avec la CLI `vix 3.0.0-dev.127227c` installée sur Linux x86-64, `vix run R1004.cpp --asan` s’est terminé avec le code 134 et a affiché :

```console
Compiling R1004 0.12s
error[R1004]: use of freed heap memory
  --> R1004.cpp:5
  = related (deallocation)
  --> R1004.cpp:4
  = related (allocation)
  --> R1004.cpp:3
  = help: check dangling pointers and ownership
  = help: prefer smart pointers and avoid storing raw pointers/views into freed storage
```

Les temps de compilation et les emplacements du rapport de l’outil de détection peuvent varier selon la chaîne d’outils et l’exécution. Le résultat obtenu constitue un élément pour cette exécution, sans prouver que tous les défauts seront détectés.

## Points à vérifier

Lisez la valeur pendant que l’objet est vivant, conservez le résultat, puis détruisez l’objet. Examinez aussi la propriété au-delà de cet exemple minimal.

## Limites de cette classification

L’attribution à partir d’un rapport corroboré est implémentée pour les destinations de rapport POSIX prises en charge. L’attribution des rapports sous Windows n’est pas prise en charge : la sortie brute du moteur est conservée. Un processus enfant doté des mêmes privilèges peut falsifier les artefacts ; la provenance opérationnelle ne constitue pas une authentification. L’absence de rapport, l’échec de l’initialisation de l’outil ou une sortie stdout/stderr ressemblant à un rapport ne justifient pas une identité d’exécution spécialisée. Les colonnes de la source ne sont affichées que si elles sont indiquées dans le rapport. Aucun emplacement, indicateur de position, explication ou modification corrective n’est inventé si les éléments sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise également qu’un processus enfant doté des mêmes privilèges peut falsifier les artefacts du rapport. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L53)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L70)

<a id="related-diagnostics"></a>

## Documentation associée

- [R0000](/docs/diagnostics/R0000/)
