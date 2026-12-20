# R4001: Programme interrompu par un signal d’abandon

`runtime.program_aborted` est une identité de diagnostic d’exécution. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le processus enfant s’est terminé avec `SIGABRT`. Un appel explicite à `abort()`, une assertion non satisfaite, une bibliothèque d’exécution ou une autre cause peuvent produire ce signal. Examinez stderr et les éléments d’exécution conservés avant d’attribuer l’arrêt à une corruption de la mémoire.

## Éléments requis

Processus enfant terminé par SIGABRT. Source prise en charge : statut d’attente du processus. Gravité autorisée : erreur.

## Cause courante

L’application ou une bibliothèque d’exécution peut avoir appelé `abort`, échoué à une assertion ou terminé pour une autre raison ayant déclenché SIGABRT. Cette identité n’indique pas la cause sous-jacente.

## Exemple

```cpp
#include <cstdlib>

int main()
{
    std::abort();
}
```

Avec la CLI `vix 3.0.0-dev.127227c` installée sur Linux x86-64, `vix run R4001.cpp --diagnostics=off` s’est terminé avec le code 134 et a affiché :

```console
Compiling R4001 0.07s
error[R4001]: program terminated by signal 6
```

Les temps de compilation et les emplacements du rapport de l’outil de détection peuvent varier selon la chaîne d’outils et l’exécution. Le résultat obtenu constitue un élément pour cette exécution, sans prouver que tous les défauts seront détectés.

## Points à vérifier

Examinez stderr de l’application et tout rapport corroboré d’un outil de détection. Corrigez la situation réelle qui a provoqué l’arrêt ; il n’existe pas de modification universelle du code source.

## Limites de cette classification

SIGABRT seul n’établit ni une corruption de mémoire ni une exception non interceptée. Un outil de détection peut disposer d’éléments plus précis ; conservez la provenance et le code de sortie.

Le catalogue précise également que le signal seul ne prouve pas une corruption de mémoire. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L66)
- [`src/errors/RawLogDetectors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L773)

<a id="related-diagnostics"></a>

## Documentation associée

- [R0000](/docs/diagnostics/R0000/)
- [R4002](/docs/diagnostics/R4002/)
