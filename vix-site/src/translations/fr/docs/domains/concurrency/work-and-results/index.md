## Travail et résultats {#work-and-results}

Un appel à [`ExecutionResource::submit()`](/docs/reference/concurrency/types/executionresource/#submit) décide de l'admission. Son `Result<WorkHandle<T>>` indique si la ressource a accepté la propriété de la fonction. Il n'indique pas si celle-ci a réussi. Un travailleur l'invoque ensuite, la détruit avec ses captures, puis publie un [`Completion<T>`](/docs/reference/standard/types/completion/) unique. Le handle observe cette publication ; toutes ses copies partagent le même travail et l'achèvement à consommation unique.

### Choisir une fonction {#work-and-results--choose-a-callable}

Une fonction ne reçoit aucun argument ou accepte un [`WorkContext&`](/docs/reference/concurrency/types/workcontext/). Si les deux invocations sont valides, la forme avec contexte est retenue. Passez une lvalue pour copier la fonction lors de la préparation, ou une rvalue pour la déplacer uniquement après admission. Un refus dû à la capacité, à l'arrêt ou à une échéance expirée laisse une fonction rvalue non invoquée et non déplacée ; la préparation d'une lvalue peut déjà l'avoir copiée. Capturez une valeur pour posséder indépendamment les données, par déplacement pour une propriété exclusive, ou par référence uniquement si un propriétaire externe maintient le référent jusqu'à la publication terminale.

| Retour de la fonction | Issue publiée |
| --- | --- |
| `T` | `Completion<T>` réussi. |
| `void` | `Completion<void>` réussi. |
| [`Result<T>`](/docs/reference/standard/types/result/) ou `Result<void>` | Réussite ou échec avec la même valeur ou erreur. |
| `Completion<T>` ou `Completion<void>` | Réussite, échec ou annulation retournée par la fonction. |

La fonction doit être déplaçable et destructible sans exception. Une valeur de réussite non void doit être déplaçable sans exception. Les retours par référence, `Error` comme valeur de réussite et les charges utiles Result/Completion imbriquées sont rejetés à la compilation. Ces exigences s'appliquent même si une invocation donnée retourne une erreur. Une exception interceptable quittant la fonction devient un achèvement en échec avec [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) si les exceptions sont activées ; elle se distingue d'un refus d'admission.

### Observer avant de consommer {#work-and-results--observe-before-consuming}

[`WorkHandle<T>::valid()`](/docs/reference/concurrency/types/workhandle/#valid) distingue un handle possédant un état partagé d'un handle vide ou déplacé. [`ready()`](/docs/reference/concurrency/types/workhandle/#ready) observe la publication terminale sans prendre la valeur. [`wait()`](/docs/reference/concurrency/types/workhandle/#wait) attend cette publication et retourne un `Result<void>` concernant l'observation, pas la réussite de la fonction. Un travailleur de la même ressource ne peut pas attendre par cette API un travail inachevé : l'appel retourne [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/).

[`try_take_completion()`](/docs/reference/concurrency/types/workhandle/#try-take-completion) présente trois situations : erreur externe d'observation, optional vide tant que le travail n'est pas terminé, ou optional contenant l'achèvement transféré. [`take_completion()`](/docs/reference/concurrency/types/workhandle/#take-completion) attend et retourne un `Result<Completion<T>>` externe. Examinez ce résultat, puis le statut de l'achèvement, puis prenez la valeur réussie. Un second consommateur, même au travers d'une autre copie du handle, reçoit [`completion_already_taken`](/docs/reference/concurrency/errors/completion_already_taken/). Copier un handle ne duplique ni le travail ni le résultat.

```text
create: Result<ExecutionResource>     resource creation
submit: Result<WorkHandle<T>>         bounded admission
wait:   Result<void>                  terminal observation
consume: Result<Completion<T>>       unique transfer
         Completion<T>               callable outcome
```

Un `Completion<T>` possède sa valeur ou son erreur active. [`Completion<T>::take()`](/docs/reference/standard/types/completion/#take) transfère une valeur réussie, y compris un `std::unique_ptr<T>` ou un `std::vector<T>`. Conservez l'achèvement jusqu'à ce transfert. Si le travail retourne un pointeur ou une vue empruntés, le programme doit aussi conserver le référent. [Résultats et notifications](/docs/domains/concurrency/#results-and-notifications) explique la frontière distincte des rappels.

### Après l'arrêt {#work-and-results--after-shutdown}

Un [`shutdown()`](/docs/reference/concurrency/types/executionresource/#shutdown) réussi laisse les handles existants disponibles pour l'observation et la consommation. Un travail en attente peut être annulé ; un travail en cours peut retourner son propre résultat après avoir observé la demande. Examinez l'achèvement réel sans supposer que tous les travaux ont réussi ou ont été annulés. Les [exemples pratiques](/docs/domains/concurrency/#practical-examples) exercent ces couches avec de vrais programmes.
