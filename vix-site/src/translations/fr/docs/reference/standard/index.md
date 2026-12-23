# Référence de l’API Standard

Cette référence couvre les interfaces publiques des 14 en-têtes du Standard dans Vix 3.0.2. L’en-tête pratique `<vix/standard.hpp>` les inclut, sauf Print et Input sur Android et WASI. Les liens vers le code source désignent le tag publié de Vix 3.0.2.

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

- [standard.hpp : en-tête public commun](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/standard.hpp)

## Documentation associée

- [Modèle de programmation du Standard](/docs/standard/)
- [Référence de l’API Files](/docs/reference/files/)
