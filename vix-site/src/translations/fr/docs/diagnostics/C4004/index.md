# C4004 : type de membre dépendant instancié invalide

`compiler.dependent_member_type_invalid` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Un type imbriqué dépendant instancié est invalide au point de substitution ou d'instanciation signalé. Conservez le type instancié concret et la chaîne d'éléments du compilateur lors de l'enquête ; une erreur ultérieure de nom non déclaré peut constituer un résultat indépendant.

## Éléments requis

Le compilateur signale un type imbriqué invalide à un point d'instanciation ou de substitution. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Dans cet exemple, l'argument instancié ne possède pas le type imbriqué requis.

## Exemple

C++20 incorrect :

```cpp
template <class T>
struct Reader
{
    using type = typename T::value_type;
};
Reader<int>::type value;
```

## Vérifications

Exemple corrigé :

```cpp
#include <vector>

template <class T>
struct Reader
{
    using type = typename T::value_type;
};
Reader<std::vector<int>>::type value;
```

## Limites de cette classification

Le type réellement invalide et le point d'instanciation proviennent du compilateur. Vix.cpp ne déduit pas un en-tête manquant et ne masque pas les erreurs ultérieures signalées indépendamment ; certaines peuvent découler du premier échec, sans que cette relation soit affirmée faute d'éléments.

Le catalogue précise aussi qu'une erreur ultérieure de nom non déclaré peut être indépendante et reste visible. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L49)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L219)

<a id="related-diagnostics"></a>

## Documentation associée

- [C4003](/docs/diagnostics/C4003/)
