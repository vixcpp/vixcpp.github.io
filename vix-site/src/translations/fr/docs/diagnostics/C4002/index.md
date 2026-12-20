# C4002 : `typename` dépendant manquant

`compiler.dependent_typename_missing` est une identité de diagnostic du compilateur. Cette attribution numérique reste provisoire dans l’attente d’une revue par le responsable ; sa signification ne doit pas être réutilisée pour une autre situation.

## Signification

Un compilateur exige explicitement `typename` devant un nom qualifié dépendant utilisé comme type. La suggestion dépend des éléments fournis par ce compilateur et du contexte de la source ; Vix n'insère pas `typename` en se fondant seulement sur l'orthographe d'un nom.

## Éléments requis

Le compilateur exige explicitement typename devant un nom de type dépendant. Sources d'éléments prises en charge : GCC|Clang. Gravité autorisée : error.

## Cause fréquente

Le nom dépendant apparaît en position de type sans le désambiguïsateur requis dans le mode de langage choisi.

## Exemple

C++20 incorrect :

```cpp
template <class T>
void process(const T::value_type &value)
{
    (void)value;
}
```

Après ajout d'un `main()` minimal et construction de `typename.cpp` avec le CLI `vix 3.0.0-dev.127227c` installé sous Linux x86-64, la commande a renvoyé 1. Le diagnostic capturé était :

```console
$ vix build typename.cpp
Compiling typename 0.01s
error[C4002]: need ‘typename’ before ‘T::value_type’ because ‘T’ is a dependent scope
  --> typename.cpp:2:20
  |
2 | void process(const T::value_type &value)
  |                    ^
  = help: add typename at the reported dependent type name
```

GCC et Clang ont tous deux refusé cet exemple C++20 précis, mais leurs formulations et la largeur de leurs indicateurs de position diffèrent. La classification suit les éléments explicites de type dépendant fournis par chaque compilateur.

## Vérifications

Correction :

```cpp
template <class T>
void process(const typename T::value_type &value)
{
    (void)value;
}
```

## Limites de cette classification

Le mode de langage détermine où `typename` est requis. Ce code suit un diagnostic explicite du compilateur dans le mode choisi ; Vix.cpp ne déduit pas la correction de l'orthographe de la source.

Le catalogue précise aussi que ce comportement dépend du mode de langage et qu'aucune suggestion ne provient de la seule orthographe. Si les éléments sont moins précis, Vix.cpp conserve les informations d’origine du compilateur, du processus ou du paquet et utilise l’identité de repli générique appropriée.

<a id="source-at-the-documented-revision"></a>

## Code source

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L47)
- [`src/ErrorHandler.cpp`: Classification ou émission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L213)

<a id="related-diagnostics"></a>

## Documentation associée

- [C4004](/docs/diagnostics/C4004/)
