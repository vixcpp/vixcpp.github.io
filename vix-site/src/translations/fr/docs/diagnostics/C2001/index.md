# C2001 : erreur de syntaxe du compilateur

`compiler.syntax` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le compilateur a signalé une erreur de syntaxe reconnue près du jeton indiqué. Une syntaxe incorrecte en amont peut provoquer des erreurs d'analyse ultérieures ; corrigez d'abord le premier résultat du compilateur qui a un sens propre, puis recompilez.

## Éléments requis

Le compilateur signale une forme syntaxique prise en charge. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Une expression incomplète ou un séparateur d'instructions manquant.

## Exemple

```cpp
int main()
{
    int value = ;
}
```

## Vérifications

Initialisez `value` avec une expression valide, telle que `0`, avant de la renvoyer.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi qu'une erreur de syntaxe ultérieure peut découler de la première. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

## Exécution vérifiée avec la chaîne d'outils

L'exemple formaté ci-dessus a été testé avec le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64. La commande a renvoyé 1 et produit :

```console
$ vix build case.cpp
Compiling case 0.01s
error[C2001]: expected primary-expression before ‘;’ token
  --> case.cpp:3:17
  |
3 |     int value = ;
  |                 ^
  = help: Inspect the reported token and nearby syntax.
```

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L43)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L249)

<a id="related-diagnostics"></a>

## Documentation associée

- [C0000](/docs/diagnostics/C0000/)
- [C2002](/docs/diagnostics/C2002/)
