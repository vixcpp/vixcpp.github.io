## Convertir Result en Completion {#result-conversion}

[`Result<T>`](/fr/docs/reference/standard/types/result/) décrit une réussite ou un échec. [`Completion<T>`](/fr/docs/reference/standard/types/completion/) peut être construit depuis l'une ou l'autre alternative : la réussite reste Success, l'échec devient Failure. Cette conversion ne produit jamais Cancelled.

```text
Result<T>::Success ───→ Completion<T>::Success
Result<T>::Failure ───→ Completion<T>::Failure
                       Aucun Cancelled créé
```

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Result<int> calculate()
{
    return 42;
}

int main()
{
    auto result = calculate();
    vix::Completion<int> completion = result;

    if (completion.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }

    return vix::print(result.value(), completion.value()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
42 42
```

Un Result lvalue est copié : le nouveau Completion possède son propre `T` ou sa propre `Error`. Cette voie exige que l'alternative active soit copiable. Un Result rvalue transfère une réussite par `result.take()` et un échec par `std::move(result).error()`. Elle accepte un `T` non copiable si sa construction dans la destination est possible. La conversion d'un Result réussi dont la valeur a déjà été consommée viole son contrat d'accès. Un Result échoué préserve identité, message, contextes et cause selon les règles de copie ou de déplacement d'Error.

`Result<void>` se convertit en [`Completion<void>`](/fr/docs/reference/standard/types/completion-void/) en préservant la réussite ou en copiant/déplaçant l'échec. Il n'existe pas de conversion inverse automatique : le traitement de Cancelled demanderait une décision explicite. L'appelant peut traiter cette issue séparément, la convertir en Error applicative ou choisir une autre API. Completion n'impose aucune de ces politiques.
