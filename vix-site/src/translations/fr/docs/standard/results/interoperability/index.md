# Result et la gestion des erreurs en C++

[`Result<T>`](/docs/reference/standard/types/result/) est une interface C++20 dont le type d’échec est fixé à [`vix::Error`](/docs/reference/standard/types/error/). Elle convient au code qui souhaite une identité domaine/code et un traitement explicite par l’appelant. Elle ne remplace ni les exceptions ni [`std::expected`](https://en.cppreference.com/cpp/utility/expected).

| Question | `Result<T>` de Vix | `std::expected<T, E>` |
| --- | --- | --- |
| Version du langage | Vix Standard cible C++20. | Standardisé en C++23. |
| Représentation de l’échec | Toujours `vix::Error`. | L’appelant choisit `E`. |
| Accès invalide à la valeur | Violation du contrat ; termine le programme. | `value()` lance `std::bad_expected_access` lorsque les exceptions sont activées. |
| Affectation et transformation | Affectation supprimée ; pas de `map` ni de `and_then` intégrés. | Affectation et opérations monadiques C++23. |
| Transfert de valeur | `take()` consomme une seule fois la valeur réussie. | L’accès suit les règles de catégorie de valeur propres à `expected`. |

Ces contrats diffèrent. Adaptez explicitement l’interface à la frontière et décidez du sort de l’identité, du message et de la cause de l’erreur. Aucune conversion automatique n’existe dans un sens ou dans l’autre. Ne capturez pas toutes les exceptions pour les étiqueter comme erreurs opérationnelles Vix sans définir l’identité et la politique d’échec correspondantes.

`Result` ne garantit pas non plus une construction sans exception de `T` ni un enrichissement de l’erreur sans allocation. Le [guide de propriété](/docs/standard/results/ownership/) explique la durée de vie de la valeur ; le [guide Error](/docs/standard/errors/) explique le stockage du diagnostic. Si une API tierce utilise déjà `std::expected` ou les exceptions de façon cohérente, vous pouvez conserver cette interface et n’adapter que les frontières où le modèle d’erreur Vix est utile.
