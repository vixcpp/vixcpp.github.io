## Result : Violations de contrat {#contract-violations}

Un échec opérationnel est représenté par un `Result` valide contenant une `Error`. Mal utiliser un Result est autre chose : le programme a violé une précondition. Dans Vix 3.0.2, les accès invalides confirmés ci-dessous appellent `std::terminate()` en Debug comme en Release. Aucune `Error` récupérable n'est retournée.

| Opération invalide | Condition requise |
| --- | --- |
| `value()` sur un échec | Résultat réussi, non consommé. |
| `take()` sur un échec | Résultat réussi, non consommé. |
| `error()` sur une réussite | Résultat échoué. |
| `value()` après `take()` ou `value()` rvalue | La valeur réussie doit rester disponible. |
| Un second `take()` | Une valeur réussie se consomme une seule fois. |
| `Result<void>::error()` sur une réussite | `Result<void>` échoué. |

```text
Échec opérationnel → Result contient Error → récupération possible
Violation de contrat → accès invalide       → terminaison du processus
```

Vérifier l'état ne protège pas à lui seul contre l'accès à une valeur déjà consommée. Organisez le code autour d'un point de transfert clair ; n'essayez pas d'attraper les violations comme des exceptions. L'API publique ne promet ni texte de diagnostic, ni signal, ni code de sortie particulier après terminaison. Les tests de Result exercent ces chemins dans des processus séparés avec un gestionnaire de terminaison propre aux tests. N'exécutez jamais un accès invalide dans le parcours ordinaire d'une application.

### Observations en processus isolés {#contract-violations--isolated-test-observations}

Le [programme de test Vix 3.0.2](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/tests/result_fault_test.cpp) installe un gestionnaire de terminaison qui sort avec le code `42`. Sa compilation avec GCC 13 sous Linux x86-64 et l'exécution séparée de chaque mode ont donné :

| Mode | Code de sortie observé |
| --- | ---: |
| `value` sur un échec | 42 |
| `error` sur une réussite | 42 |
| `taken_value` | 42 |
| `second_take` | 42 |

Le nombre `42` appartient à ce **gestionnaire de test**, pas au contrat public de Result. Un programme de production peut terminer avec un diagnostic ou un code de sortie différent.

Les arguments de template invalides et les opérations supprimées échouent plutôt **à la compilation**. Ce ne sont pas des échecs Result à l'exécution. Voir [exceptions et types acceptés](/docs/standard/results/#exceptions-and-types) et la [référence `Result<T>`](/docs/reference/standard/types/result/).
