# C4001 : catégorie incorrecte d'argument de template

`compiler.template_argument_kind` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Un argument de template fourni ne correspond pas à la catégorie de son paramètre déclaré : un type, une valeur ou un template était attendu à une autre position. Ce code n'est pas attribué simplement parce que le nombre d'arguments est incorrect ou qu'une expression constante ne peut pas être évaluée.

## Éléments requis

Le compilateur indique qu'un argument de template possède une catégorie type, valeur ou template incorrecte. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Dans l'exemple suivant, un type est fourni pour un paramètre qui n'est pas un type. D'autres incompatibilités de catégorie explicitement signalées sont aussi admissibles.

## Exemple

C++20 incorrect :

```cpp
template <class T, int N>
struct Buffer
{
    T data[N];
};
Buffer<int, double> buffer;
```

## Vérifications

Correction :

```cpp
template <class T, int N>
struct Buffer
{
    T data[N];
};
Buffer<int, 8> buffer;
```

## Limites de cette classification

Comparez l'argument à la catégorie du paramètre déclaré. Ce code ne couvre ni un nombre incorrect d'arguments, ni une valeur qui n'est pas une expression constante, ni une formulation du compilateur qui n'établit pas l'incompatibilité. Ces situations conservent l'identité existante ou générique appropriée.

Le catalogue précise aussi que ce code ne couvre ni le nombre d'arguments ni les échecs d'expression constante. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L46)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L208)

<a id="related-diagnostics"></a>

## Documentation associée

- [C0000](/docs/diagnostics/C0000/)
