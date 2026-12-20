# Référence de l’API Standard

Cette référence répertorie les identités publiques des 14 en-têtes des composants du Standard destinés aux applications. `<vix/standard.hpp>` les inclut ensemble. Les définitions contenues dans ces en-têtes sont liées à la révision du code source examinée `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. L’exécutable installé utilisé pour les exemples annonce `vix 3.0.0-dev.127227c` ; aucune correspondance de révision n’est présumée.

Le Standard fournit des types communs pour les résultats, les erreurs, l’achèvement, l’annulation, le temps, les entrées, les sorties et les arguments utilisés par les autres Domaines. Un [`Result<T>`](/docs/reference/standard/types/result/) distingue une valeur d’une erreur d’opération ; un [`Completion<T>`](/docs/reference/standard/types/completion/) représente aussi l’annulation. Ces types ne choisissent pas à eux seuls un contexte d’exécution et ne planifient aucun travail.

- [Fonctions](/docs/reference/standard/functions/)
- [Types](/docs/reference/standard/types/)
- [Énumérations](/docs/reference/standard/enums/)
- [Identités des erreurs de saisie](/docs/reference/standard/errors/)

## Exemple

```cpp
auto line = vix::input();
if (!line)
{
    // Inspect the Error before using a value.
}
else
{
    vix::print(line.value());
}
```

Ce fragment lit une ligne depuis l’entrée standard et l’écrit sur la sortie standard. En cas de réussite, le `Result` de la saisie possède une valeur de type chaîne.

## Code source

- [standard.hpp : en-tête public commun](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/standard.hpp)

## Documentation associée

- [Modèle de programmation du Standard](/docs/standard/)
- [Référence de l’API Files](/docs/reference/files/)
