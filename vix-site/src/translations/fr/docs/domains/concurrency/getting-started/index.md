## Premiers pas {#getting-started}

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

Cette sortie a été observée avec Vix 3.0.2 sous Linux x86-64. Une première exécution directe du fichier source peut également afficher la progression de la compilation. `create()` retourne un [`Result<ExecutionResource>`](/docs/reference/standard/types/result/), car la création des travailleurs peut échouer. `submit()` retourne un résultat distinct : l’acceptation ne signifie pas que l’exécution a réussi. `take_completion()` attend la publication terminale, puis transfère à l’appelant l’unique [`Completion<int>`](/docs/reference/standard/types/completion/) stocké. Vérifiez son statut avant d’en extraire la valeur.

Par défaut, la ressource a un travailleur et aucune place supplémentaire en attente. Une deuxième soumission concurrente peut donc échouer avec [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) tant que le premier travail reste admis. Pour plusieurs travaux simultanés, configurez explicitement [`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/).

`shutdown()` ferme l’admission, demande l’arrêt du travail accepté, attend sa fin et celle de ses notifications, puis attend la fin de ses threads. Appelez-le depuis un propriétaire externe. Une fonction qui ne retourne jamais peut bloquer l’arrêt indéfiniment.

### Un projet natif avec deux travailleurs {#getting-started--a-native-project-with-two-workers}

Ce projet déclare le composant SDK publié `Concurrency` dans [`[targets.sdk]`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk). Enregistrez le manifeste et la source ainsi :

```text
concurrency-sums/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "concurrency-sums"
cxx-standard = "c++20"

[[targets]]
name = "sums"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Concurrency"]
```

**src/main.cpp**

```cpp
#include <array>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    const std::array<int, 4> values{1, 2, 3, 4};
    auto created = vix::concurrency::ExecutionResource::create({2, 0});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto left = resource.submit([values]
    {
        return values[0] + values[1];
    });
    auto right = resource.submit([values]
    {
        return values[2] + values[3];
    });
    if (!left || !right)
    {
        return 2;
    }
    auto left_result = left.value().take_completion();
    auto right_result = right.value().take_completion();
    auto stopped = resource.shutdown();
    if (!left_result || !right_result || !stopped)
    {
        return 3;
    }
    if (left_result.value().status() != vix::CompletionStatus::Success ||
        right_result.value().status() != vix::CompletionStatus::Success)
    {
        return 4;
    }
    return vix::print("total:", left_result.value().take() + right_result.value().take()) ? 0 : 5;
}
```

**Terminal (Linux x86-64, Vix 3.0.2)**

```console
$ vix build
Compiling sums...
Compiling sums 2.81s
Linking sums 0.10s
Finished debug build in 2.98s
$ vix run
Compiling sums...
Compiling sums 5.08s
Linking sums 0.16s
total: 10
```

La transcription de [`vix build`](/docs/toolchain/commands/build/) et [`vix run`](/docs/toolchain/commands/run/) a été observée avec la distribution stable. Les durées et messages de compilation varient selon la machine ; `total: 10` est déterministe. Deux travailleurs permettent une exécution parallèle des sommes sans garantir qu'elles se chevauchent effectivement. Chaque fonction capture sa propre copie des quatre entiers ; le programme prend les deux résultats terminaux, vérifie leurs statuts puis arrête la ressource. Pour une cible de bibliothèque dont les consommateurs ont besoin de Concurrency, utilisez la visibilité SDK publique du manifeste plutôt que la visibilité privée de cet exécutable.

<a id="getting-started--source-code"></a><a id="getting-started--related-documentation"></a>
