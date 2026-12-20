# L1001 : symbole non résolu

`linker.unresolved_symbol` est une identité de diagnostic de l'éditeur de liens. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

L'éditeur de liens n'a pas pu résoudre un symbole référencé parmi les objets et bibliothèques fournis. Le message identifie la référence non résolue ; il ne prouve pas quelle bibliothèque ou définition était censée la fournir.

## Éléments requis

L'éditeur de liens signale une référence ou un symbole non défini. Source d'éléments prise en charge : éditeur de liens. Gravité autorisée : error.

## Cause fréquente

Une définition requise ou un objet ou une bibliothèque à lier manque, ou les déclarations et définitions diffèrent.

## Exemple

```cpp
int missing();

int main()
{
    return missing();
}
```

Avec ce fichier nommé `unresolved.cpp`, le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64 a renvoyé 1 pour `vix build unresolved.cpp` et affiché :

```console
Compiling unresolved 0.06s
error[L1001]: unresolved.cpp:(.text+0x9): undefined reference to `missing()'
```

La durée de compilation et les décalages des objets peuvent varier. L'échec survient pendant l'édition de liens, après la compilation de la déclaration.

## Vérifications

Fournissez une définition correspondante de `missing()` et liez l'objet ou la bibliothèque qui la contient.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code ne prouve pas quelle bibliothèque manque. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L34)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L542)
- [`src/errors/RawLogDetectors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L441)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1348)

<a id="related-diagnostics"></a>

## Documentation associée

- [L2001](/docs/diagnostics/L2001/)
- [L0000](/docs/diagnostics/L0000/)
