# C5001 : avertissement de définition inutilisée

`compiler.unused_warning` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le compilateur a signalé une définition inutilisée selon la politique d'avertissements sélectionnée. Vix conserve séparément les instanciations indépendantes de templates même lorsque les avertissements désignent la même ligne source. Les options d'avertissements et le compilateur choisi peuvent modifier l'émission de ce résultat.

## Éléments requis

Le compilateur signale une définition inutilisée. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : warning.

## Cause fréquente

Une définition inutilisée signalée par le compilateur.

## Exemple

```cpp
int main()
{
    int unused = 1;
    return 0;
}
```

Avec le CLI `vix 3.0.0-dev.127227c` installé et GCC sous Linux x86-64, `vix build warning.cpp -c -Wall -Wextra` a renvoyé 0 et affiché :

```console
Compiling warning 0.06s
warning[C5001]: unused variable ‘unused’ [-Wunused-variable]
  --> warning.cpp:3:9
  |
3 |     int unused = 1;
  |         ^~~~~~
  = help: Use or remove the reported definition if appropriate.
Finished debug build in 0.11s
Output ./warning
```

Le compilateur a signalé la variable comme inutilisée. La ligne ne constitue pas une preuve d'analyse du flux de données déduite par Vix ; d'autres options de compilation peuvent supprimer ou promouvoir cet avertissement. La durée est celle d'un appel observé et peut varier.

## Vérifications

Supprimez la définition inutile ou utilisez-la si c'est le comportement voulu. Ne désactivez pas les avertissements simplement pour la masquer.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que la politique d'avertissements dépend du compilateur. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L50)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L243)

<a id="related-diagnostics"></a>

## Documentation associée

- [C0000](/docs/diagnostics/C0000/)
