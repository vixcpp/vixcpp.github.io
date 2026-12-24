## Completion et cycle de vie d'une opération {#operation-lifecycle}

Un handle d'opération peut représenter un travail qui n'a pas commencé ou qui est encore en cours. Un Completion représente son issue **finale**. Publier cette valeur à un autre thread exige un mécanisme de transmission distinct. Construire `Completion<T>::cancelled()` ne demande aucune annulation et n'arrête aucun travail en cours.

```text
Handle d'opération → travail du fournisseur → un Completion terminal
                   ↑ demande et politique d'échéance du fournisseur
```

### Annulation coopérative {#operation-lifecycle--cooperative-cancellation}

[`CancellationSource`](/fr/docs/reference/standard/types/cancellationsource/) demande une annulation, [`CancellationToken`](/fr/docs/reference/standard/types/cancellationtoken/) permet au travail d'observer cette demande et Completion enregistre l'issue finale choisie. Cet exemple déterministe ne nécessite aucun thread.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> calculate(vix::CancellationToken token)
{
    if (token.is_cancel_requested())
    {
        return vix::Completion<int>::cancelled();
    }
    return 42;
}

int main()
{
    vix::CancellationSource source;
    (void)source.request_cancel();
    auto completion = calculate(source.token());
    return vix::print(completion.status() == vix::CompletionStatus::Cancelled) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
true
```

Une demande et une issue Cancelled sont deux faits distincts. Une opération peut atteindre Success avant d'observer la demande ; elle peut aussi avoir effectué une partie du travail avant de publier Cancelled. Le contrat du fournisseur décide comment départager réussite, échec, annulation et échéance. Completion ne peut pas modifier rétroactivement son statut.

### Échéances et API des Domains {#operation-lifecycle--deadlines-and-domain-apis}

[`Deadline`](/fr/docs/reference/standard/types/deadline/) n'est pas un membre de Completion. Selon le contrat de l'opération, un fournisseur peut rapporter une échéance atteinte comme Failure avec une Error, comme Cancelled ou publier un Success déjà terminal. Completion n'a ni statut `Timeout` ni horloge.

Dans Vix Network, [`run()`](/fr/docs/reference/network/functions/run/) retourne `Result<Completion<T>>` pour une `Operation<T>`. Le Result **externe** indique si l'exécution de l'exécuteur a réussi ; seulement ensuite l'appelant peut inspecter le Completion **interne**, issue terminale du travail réseau. Ne pas réduire ces deux couches à un unique test booléen. `Completion<Result<U>>` est différent : son Result interne constitue une valeur de réussite intentionnelle, par exemple un rapport par élément d'un lot globalement réussi.

`std::future` et `std::promise` fournissent d'autres mécanismes de livraison et d'attente. Completion n'est ni un future ni une promise. Il n'a ni callback, ni continuation, ni exécuteur, ni file de travail, ni méthode de démarrage, ni source d'annulation.
