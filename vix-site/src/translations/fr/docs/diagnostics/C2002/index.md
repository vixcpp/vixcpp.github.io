# C2002 : incompatibilité de types

`compiler.type_mismatch` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le compilateur a signalé des types source et destination incompatibles ou une conversion invalide. Les noms de types indiqués et les notes associées établissent l'incompatibilité ; Vix ne déduit pas si le programmeur voulait changer la valeur, la déclaration ou la surcharge sélectionnée.

## Éléments requis

Le compilateur signale une conversion invalide ou des types incompatibles. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Une valeur ne satisfait pas les exigences du type de destination.

## Exemple

```cpp
int main()
{
    int value = "text";
    return value;
}
```

## Vérifications

Choisissez un type capable de contenir la valeur voulue, comme `const char *` pour la chaîne littérale de cet exemple. Un transtypage n'est pas une correction universelle.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code ne déduit pas l'intention du programmeur. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

## Exécution vérifiée avec la chaîne d'outils

L'exemple formaté ci-dessus a été testé avec le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64. La commande a renvoyé 1 et produit :

```console
$ vix build case.cpp
Compiling case 0.01s
error[C2002]: invalid conversion from ‘const char*’ to ‘int’ [-fpermissive]
  --> case.cpp:3:17
  |
3 |     int value = "text";
  |                 ^~~~~~
  = help: Review the source and destination types reported by the compiler.
```

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L44)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L232)

<a id="related-diagnostics"></a>

## Documentation associée

- [C3001](/docs/diagnostics/C3001/)
- [C0000](/docs/diagnostics/C0000/)
