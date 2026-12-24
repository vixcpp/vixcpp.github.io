## Result : Garanties et limites {#guarantees-and-limitations}

`Result` rend explicite l'issue opérationnelle d'une opération terminée. Il convient lorsque l'appelant peut agir sur une ErrorIdentity Vix stable et lorsqu'une valeur peut posséder des ressources. Il n'impose pas une politique universelle de gestion d'erreur à toute interface C++.

| Contrat établi | Conséquence |
| --- | --- |
| Exactement une valeur de réussite ou une Error est construite. | Pas de construction par défaut ; examiner l'alternative active. |
| Une valeur réussie peut être consommée une fois. | `take()` et `value()` rvalue la rendent indisponible tandis que l'état reste vrai. |
| `Result<void>` représente une réussite sans donnée. | Ni `value()` ni `take()` n'existent. |
| Un accès invalide termine. | Vérifier l'état et suivre la consommation de la valeur. |
| L'affectation est supprimée. | Construire un nouveau Result au lieu de remplacer une issue. |
| Pas d'état en attente ni d'annulation. | Utiliser le modèle d'opération ou Completion adapté. |
| Pas de `map`, `and_then`, `or_else` ou macro de propagation intégrés. | Composer par vérifications explicites. |
| Restrictions sur les types vérifiées à la compilation. | Ne pas utiliser référence, type qualifié cv, tableau ou `Error` comme `T`. |

Les références de Result et les vues portées ne prolongent pas la vie de la mémoire empruntée. Mutation ou consommation concurrente exigent une synchronisation externe. Les constructeurs et déplacements peuvent hériter des exceptions et allocations de `T` ; les diagnostics Error ont leur propre politique d'allocation. Aucune stabilité ABI générale, taille fixe, absence d'allocation ou supériorité de performance sur un autre modèle C++ n'est promise.

La représentation actuelle par `std::variant` et indicateur de consommation explique le comportement observé, mais ne garantit pas une disposition publique. Un `T` déplacé suit son propre contrat ; Vix ne promet pas qu'il est vide. Aucune méthode publique ne teste la disponibilité de la valeur après consommation. Si une bibliothèque C++ possède déjà un contrat cohérent fondé sur les exceptions ou `std::expected`, adaptez à la seule frontière où l'identité et la propagation Vix sont nécessaires.

Commencez par la [présentation](/docs/standard/results/) ou consultez les références exactes [`Result<T>`](/docs/reference/standard/types/result/) et [`Result<void>`](/docs/reference/standard/types/result-void/).
