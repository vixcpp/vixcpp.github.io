# C4003 : candidat de template rejeté par substitution

`compiler.template_substitution_rejected` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

L'appel principal ne correspond à aucune surcharge et une note du compilateur associée signale explicitement un échec de substitution pour un candidat de template. D'autres candidats peuvent avoir échoué pour d'autres raisons ; ce code n'établit pas un échec de contrainte, sauf si le compilateur le signale séparément.

## Éléments requis

Erreur principale d'appel sans correspondance accompagnée d'une note du compilateur signalant explicitement un échec de substitution. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Dans cet exemple, le type fourni ne satisfait pas les exigences de substitution du candidat.

## Exemple

C++20 incorrect :

```cpp
template <class T>
auto read(const T &) -> typename T::value_type;

int main()
{
    read(42);
}
```

## Vérifications

Exemple corrigé :

```cpp
#include <vector>

template <class T>
auto read(const T &values) -> typename T::value_type
{
    return values.front();
}

int main()
{
    return read(std::vector<int>{1}) == 1 ? 0 : 1;
}
```

## Limites de cette classification

Un échec ordinaire de résolution de surcharge reste `C3001`. Un échec de contrainte ou une note générique `candidate template ignored` n'établit pas indépendamment un échec de substitution. GCC peut aussi signaler séparément un type dépendant invalide au point de substitution ; Vix.cpp conserve ce résultat.

Le catalogue précise aussi que d'autres candidats peuvent être non viables et que ce code n'implique pas un échec de contrainte. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L48)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L225)

<a id="related-diagnostics"></a>

## Documentation associée

- [C3001](/docs/diagnostics/C3001/)
- [C4004](/docs/diagnostics/C4004/)
