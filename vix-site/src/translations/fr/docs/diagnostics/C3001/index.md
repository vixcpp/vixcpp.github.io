# C3001 : aucune surcharge correspondante

`compiler.no_matching_overload` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Aucune surcharge disponible ne correspond à l'appel tel qu'il est écrit. Les notes sur les candidates peuvent expliquer pourquoi chacune a été écartée. Lorsqu'un échec de substitution est explicitement établi, un diagnostic de template plus précis peut s'appliquer ; un message d'absence de correspondance ne prouve pas à lui seul cette cause.

## Éléments requis

Le compilateur signale qu'aucun appel ne correspond. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Aucune surcharge viable pour le type ou le nombre d'arguments fournis.

## Exemple

```cpp
int take(int);
int take(const char *);

int main()
{
    return take();
}
```

## Vérifications

Transmettez un argument accepté par l'une des surcharges déclarées, par exemple `take(1)`.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que cette situation peut provenir de templates ou de contraintes. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

## Exécution vérifiée avec la chaîne d'outils

L'exemple formaté ci-dessus a été testé avec le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64. La commande a renvoyé 1 et produit :

```console
$ vix build case.cpp
Compiling case 0.01s
error[C3001]: no matching function for call to ‘take()’
  --> case.cpp:6:16
   |
6 |     return take();
  |                ^~
  = note: candidate: ‘int take(int)’
  --> case.cpp:1:5
  = note: candidate expects 1 argument, 0 provided
  --> case.cpp:1:5
  = note: candidate: ‘int take(const char*)’
  --> case.cpp:2:5
  = note: candidate expects 1 argument, 0 provided
  --> case.cpp:2:5
  = help: Compare the call arguments with the reported candidates.
```

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L45)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L228)

<a id="related-diagnostics"></a>

## Documentation associée

- [C2002](/docs/diagnostics/C2002/)
- [C0000](/docs/diagnostics/C0000/)
