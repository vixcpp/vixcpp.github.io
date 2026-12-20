# C1001 : en-tête introuvable

`compiler.missing_header` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le compilateur n'a pas pu ouvrir un en-tête nommé par une directive d'inclusion. Le chemin absent peut résulter d'une faute de frappe, d'une dépendance absente, d'un répertoire d'inclusion incorrect ou d'un problème de configuration de la chaîne d'outils ; le diagnostic ne détermine pas laquelle de ces causes s'applique.

## Éléments requis

Le compilateur signale un en-tête inclus introuvable. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Une inclusion ne peut pas être résolue dans les chemins de recherche configurés.

## Exemple

```cpp
#include "vix_missing_example.hpp"

int main()
{
}
```

## Vérifications

Fournissez l'en-tête et le répertoire d'inclusion voulus, ou supprimez l'inclusion erronée. Ne créez pas un en-tête vide sans rapport pour masquer l'erreur.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi qu'un fichier absent n'est pas nécessairement une dépendance absente. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

## Exécution vérifiée avec la chaîne d'outils

L'exemple formaté ci-dessus a été testé avec le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64. La commande a renvoyé 1 et produit :

```console
$ vix build case.cpp
Compiling case 0.01s
error[C1001]: vix_missing_example.hpp: No such file or directory
  --> case.cpp:1:10
  |
1 | #include "vix_missing_example.hpp"
  |          ^~~~~~~~~~~~~~~~~~~~~~~~~
  = help: Check the reported header path and configured include directories.
```

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L32)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L195)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1604)

<a id="related-diagnostics"></a>

## Documentation associée

- [C0000](/docs/diagnostics/C0000/)
- [B0000](/docs/diagnostics/B0000/)
