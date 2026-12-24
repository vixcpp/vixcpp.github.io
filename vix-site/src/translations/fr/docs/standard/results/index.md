# Résultats

Une fonction qui peut échouer pour une raison opérationnelle ordinaire doit communiquer son issue et, en cas d'échec, sa cause. Un simple `int` ne distingue pas un zéro valide d'un code d'erreur sans convention supplémentaire. Une sentinelle comme `-1` réserve une partie des valeurs ; un paramètre de sortie sépare la donnée de l'état. Ces solutions conviennent parfois à une frontière C, mais l'appelant doit connaître la convention.

`std::optional<T>` exprime la présence, pas la raison de l'absence. Les exceptions C++ conviennent lorsqu'une API définit ce mode de contrôle ; elles ne doivent pas être remplacées partout. [`std::expected<T, E>`](https://en.cppreference.com/cpp/utility/expected) de C++23 permet de choisir le type d'erreur. [`vix::Result<T>`](/docs/reference/standard/types/result/) est le type d'issue C++20 de Vix, avec un canal d'échec fixe [`vix::Error`](/docs/reference/standard/types/error/) et un transfert unique de la valeur. Le bon choix dépend du contrat de l'interface.

```text
Result<T>
├── réussite : T
└── échec : Error
```

Le résultat possède exactement une alternative. Un `Result<bool>` réussi peut contenir `false` : l'*état* du résultat et sa *valeur* répondent à deux questions différentes. Une réussite sans donnée utilise [`Result<void>`](/docs/reference/standard/types/result-void/). L'absence de valeur n'est pas automatiquement un échec.

<span id="return-a-value-or-an-error"></span>

## Première réussite

Ce programme construit un résultat entier réussi, vérifie son état, puis emprunte sa valeur. Aucune identité d'erreur n'est nécessaire puisqu'il ne construit aucun échec.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

int main()
{
    vix::Result<int> count = 42;
    if (!count)
    {
        return 1;
    }
    return vix::print(count.value()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
42
```

La conversion dans `if (!count)` vérifie l'issue. [`value()`](/docs/reference/standard/types/result/#value) renvoie une référence vers l'`int` contenu, sans le consommer. `vix::print()` retourne `bool` ; l'exemple vérifie donc aussi l'affichage. Voir la [commande](/docs/toolchain/commands/run/) et la [référence Print](/docs/reference/standard/functions/print/).

<span id="observe-the-active-state"></span>

## Choisir la bonne représentation

| Besoin | Représentation utile |
| --- | --- |
| Une valeur sans échec dans le contrat | `T` |
| Présence ou absence sans motif d'échec | `std::optional<T>` |
| Échec récupérable avec une identité Vix | `Result<T>` ou `Result<void>` |
| Contrat de bibliothèque fondé sur les exceptions | Exceptions |
| Type d'erreur générique dans une API C++23 | `std::expected<T, E>` |

Un `Result` décrit déjà une issue terminale : il n'a pas d'état en attente ni d'annulation. Pour une issue d'annulation distincte, voir [Completion](/docs/standard/completion/). Poursuivez avec [réussite et échec](/docs/standard/results/success-and-failure/) ; la [référence API](/docs/reference/standard/types/result/) donne les déclarations exactes.
