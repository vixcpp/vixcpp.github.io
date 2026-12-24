## Modèles pratiques avec Completion {#practical-patterns}

Les [premiers exemples](/fr/docs/standard/completion/#terminal-outcomes) isolent chaque issue. Dans une application, définir d'abord ce que signifie atteindre Success et ce qu'une interruption peut laisser. Choisir ensuite une valeur qui représente le résultat promis. Le travail partiel n'est pas automatiquement inclus dans Cancelled.

### Traiter une collection de façon coopérative {#practical-patterns--process-a-collection-cooperatively}

L'application consulte son token avant chaque élément. Cet exemple produit un **total retourné** seulement à la fin ; une vraie boucle pourrait néanmoins avoir créé des effets externes, qui demanderaient leur propre politique de nettoyage ou de signalement.

**main.cpp**

```cpp
#include <vector>
#include <vix/Cancellation.hpp>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> total(const std::vector<int>& values, vix::CancellationToken token)
{
    int sum = 0;
    for (int value : values)
    {
        if (token.is_cancel_requested())
        {
            return vix::Completion<int>::cancelled();
        }
        sum += value;
    }
    return sum;
}

int main()
{
    const std::vector<int> values{2, 3, 4};
    vix::CancellationSource source;
    auto finished = total(values, source.token());
    (void)source.request_cancel();
    auto stopped = total(values, source.token());

    if (finished.status() != vix::CompletionStatus::Success ||
        stopped.status() != vix::CompletionStatus::Cancelled)
    {
        return 1;
    }

    return vix::print(finished.take(), stopped.status() == vix::CompletionStatus::Cancelled) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
9 true
```

La demande arrive après la fin du premier appel. Elle ne peut pas changer `finished` de Success en Cancelled. L'addition se limite ici aux petites valeurs montrées ; une implémentation de production doit définir le traitement du dépassement d'entier et la granularité d'annulation.

### Rapports de lots {#practical-patterns--batch-reports}

Un lot peut s'achever alors que certains éléments échouent. `Completion<Result<int>>` est valide si la valeur de réussite représente intentionnellement un résultat individuel, mais pour plusieurs éléments une collection de résultats est souvent plus claire. Le Completion externe décrit l'issue du lot, les résultats internes celles des éléments. Ne pas convertir l'échec d'un élément en Failure externe sauf si le contrat du lot le rend indispensable.

**main.cpp**

```cpp
#include <vector>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto rejected_item = vix::ErrorIdentity::define<"example.batch">(1);

vix::Completion<std::vector<vix::Result<int>>> process_batch()
{
    std::vector<vix::Result<int>> items;
    items.emplace_back(10);
    items.emplace_back(vix::Error(rejected_item, "item rejected"));
    items.emplace_back(30);
    return items;
}

int main()
{
    auto batch = process_batch();
    if (batch.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }

    for (const auto& item : batch.value())
    {
        if (item)
        {
            if (!vix::print("Success", item.value()))
            {
                return 2;
            }
        }
        else
        {
            if (!vix::print("Failure", item.error().message()))
            {
                return 3;
            }
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
Success 10
Failure item rejected
Success 30
```

Le lot a atteint son objectif de produire un rapport complet ; le deuxième élément a échoué. `batch.value()` emprunte ce rapport. Chaque Result conserve son propre état de réussite ou d'échec, indépendamment du Completion externe. Si une annulation arrête un véritable lot avant la fin du rapport, décider explicitement s'il faut retourner un rapport partiel, enregistrer la progression ailleurs ou renvoyer Cancelled sans rapport.

### Ressources possédées et opérations sans valeur {#practical-patterns--owned-resources-and-no-value-operations}

Utiliser [`take()`](/fr/docs/standard/completion/#values-and-ownership) pour transférer une ressource possédée une seule fois. Utiliser [`Completion<void>`](/fr/docs/standard/completion/#without-values) lorsque la réussite ne porte aucune donnée significative. Une fermeture réussie peut avoir produit des effets avant l'annulation d'une opération ultérieure distincte.

### Frontière avec un véritable Domain {#practical-patterns--a-real-domain-boundary}

Le [programme d'introduction à Concurrency](/fr/docs/domains/concurrency/#getting-started) compile avec Vix 3.0.2 et utilise un véritable `WorkHandle<int>::take_completion()`. Création de la ressource, admission du travail et récupération de l'issue retournent chacune un Result ; seul le Completion récupéré décrit l'issue terminale de la fonction exécutée. L'exemple vérifie chaque couche et arrête la ressource. Réutiliser ce programme pour étudier le cycle de vie du fournisseur.

Dans Vix Network, [`run(provider, operation)`](/fr/docs/reference/network/functions/run/) retourne `Result<Completion<T>>`. Inspecter d'abord le Result externe : son échec concerne l'exécution via le fournisseur. Si celui-ci réussit, inspecter le `status()` du Completion interne, issue terminale de l'opération réseau. La réussite du Result externe ne garantit pas la réussite de l'E/S. Les conséquences précises des échéances, buffers et annulations relèvent de chaque [opération Network](/fr/docs/reference/network/types/operation/), pas de Completion.
