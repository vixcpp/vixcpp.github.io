# C0000 : diagnostic du compilateur

`compiler.unrecognized` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Le compilateur externe a produit un résultat que Vix ne pouvait classifier plus précisément sans faire de supposition. Le message du compilateur, sa gravité, l'emplacement dans la source et les notes associées restent les éléments probants du diagnostic. Un code générique ne rend pas le résultat sous-jacent du compilateur moins précis.

## Éléments requis

Résultat du compilateur sans critère plus précis pris en charge. Sources d'éléments prises en charge : GCC|Clang. Gravités autorisées : error|warning|note.

## Cause fréquente

Utilisez le message d'origine, le code du problème de domaine conservé et les éléments du moteur pour déterminer la cause ; le code seul ne l'identifie pas.

## Exemple

```cpp
static_assert(false, "review example");

int main()
{
    return 0;
}
```

Le CLI `vix 3.0.0-dev.127227c` installé, avec GCC sous Linux x86-64, a renvoyé 1 pour `vix build assert.cpp` et affiché :

```console
Compiling assert 0.01s
error[C0000]: static assertion failed: review example
  --> assert.cpp:1:15
  |
1 | static_assert(false, "review example");
  |               ^~~~~
```

Le compilateur fournissait un message précis concernant l'assertion. `C0000` signifie que le classificateur n'a pas attribué d'identité Vix plus précise ; le message reste l'élément utile. La durée de compilation peut varier.

## Vérifications

Il n’existe pas de correction universelle. Traitez le problème observé après avoir examiné les éléments qui l’étayent. Ne modifiez pas la source ou la configuration sur la seule base de ce code de repli.

## Limites de cette classification

La reconnaissance des messages du compilateur et de l’éditeur de liens dépend du moteur et de son libellé. Les formes capturées prises en charge proviennent principalement de GCC/Clang et des éditeurs de liens GNU/Clang reconnus ; un test d’exécution MSVC réussi ne prouve pas que la grammaire des diagnostics MSVC soit complète. Aucun emplacement dans la source, indicateur de position, explication ou modification corrective n’est inventé si les éléments disponibles sont insuffisants. Voir la [politique de présentation et des éléments probants](/docs/diagnostics/presentation/).

Le catalogue précise aussi que ce code n'identifie pas une cause C++. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L31)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L250)
- [`src/build/BuildStyle.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/build/BuildStyle.cpp#L730)
- [`src/diagnostics/CompilerRulePresentation.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/CompilerRulePresentation.cpp#L11)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1606)

<a id="related-diagnostics"></a>

## Documentation associée

- [C1001](/docs/diagnostics/C1001/)
- [C2001](/docs/diagnostics/C2001/)
- [C2002](/docs/diagnostics/C2002/)
- [C3001](/docs/diagnostics/C3001/)
- [C5001](/docs/diagnostics/C5001/)
- [C1002](/docs/diagnostics/C1002/)
