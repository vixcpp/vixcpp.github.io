# Premiers pas

Un fichier source peut créer une ressource, soumettre une fonction, consommer son résultat terminal et arrêter la ressource. Aucun exécuteur global ni manifeste de projet n’est nécessaire.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([]
    {
        return 42;
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    auto taken = handle.take_completion();
    if (!taken)
    {
        return 3;
    }
    auto completion = taken.take();
    if (completion.status() != vix::CompletionStatus::Success)
    {
        return 4;
    }
    if (!resource.shutdown())
    {
        return 5;
    }
    return vix::print(completion.take()) ? 0 : 6;
}
```

```console
$ vix main.cpp
42
```

Le transcript provient d’une exécution avec cache. Une première exécution directe du fichier source peut afficher la progression de la compilation. `create()` retourne un [`Result<ExecutionResource>`](/docs/reference/standard/types/result/), car la création des travailleurs peut échouer. `submit()` retourne un résultat distinct : l’acceptation ne signifie pas que l’exécution a réussi. `take_completion()` attend la publication terminale, puis transfère à l’appelant l’unique [`Completion<int>`](/docs/reference/standard/types/completion/) stocké. Vérifiez son statut avant d’en extraire la valeur.

Par défaut, la ressource a un travailleur et aucune place supplémentaire en attente. Une deuxième soumission concurrente peut donc échouer avec [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) tant que le premier travail reste admis. Pour plusieurs travaux simultanés, configurez explicitement [`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/).

`shutdown()` ferme l’admission, demande l’arrêt du travail accepté, attend sa fin et celle de ses notifications, puis attend la fin de ses threads. Appelez-le depuis un propriétaire externe. Une fonction qui ne retourne jamais peut bloquer l’arrêt indéfiniment.

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Présentation de Concurrency](/docs/domains/concurrency/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/)
