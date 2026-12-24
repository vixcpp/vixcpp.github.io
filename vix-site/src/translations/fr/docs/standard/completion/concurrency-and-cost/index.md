## Concurrence et coût de Completion {#concurrency-and-cost}

Des Completion distincts peuvent être utilisés indépendamment par plusieurs threads. Un même Completion n'est pas un conteneur atomique. Plusieurs lectures d'un objet const stable peuvent convenir si `T` et Error sont eux-mêmes sûrs pour ces lectures, mais une modification, `take()`, un déplacement, une modification de l'objet contenu ou une destruction exigent une synchronisation avec les autres accès. `status()` ne crée pas de relation happens-before C++.

### Publier une valeur terminale {#concurrency-and-cost--publish-a-terminal-value}

Ce programme utilise la bibliothèque standard C++ pour transmettre un Completion d'un worker à son consommateur. Le couple `std::future`/`std::promise` fournit synchronisation et attente ; Completion fournit uniquement l'issue.

**main.cpp**

```cpp
#include <future>
#include <thread>
#include <utility>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

int main()
{
    std::promise<vix::Completion<int>> promise;
    auto future = promise.get_future();

    std::thread worker([promise = std::move(promise)]() mutable
    {
        promise.set_value(vix::Completion<int>{42});
    });

    auto completion = future.get();
    worker.join();

    if (completion.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }

    return vix::print(completion.take()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
42
```

La promise transfère la propriété et la disponibilité du future établit une transmission synchronisée. Un partage par référence sans verrou ni autre ordonnancement approprié ne le ferait pas. Deux appels simultanés à `take()` sur le même objet sont invalides ; une course ne doit pas servir à départager les consommateurs.

### Représentation et ressources {#concurrency-and-cost--representation-and-resource-usage}

L'en-tête actuel stocke l'une des alternatives `T`, `Error` ou marqueur d'annulation dans un `std::variant`, ainsi qu'un indicateur de consommation pour `Completion<T>`. `Completion<void>` utilise les alternatives réussite, Error et annulation sans cet indicateur. L'alternative active se trouve dans le Completion ; un `T` tel que `std::string` ou `std::vector` peut posséder du stockage dynamique supplémentaire. Construire ou copier une Error peut allouer pour ses messages, contextes ou causes. La taille et l'alignement du Completion dépendent de `T`, du compilateur, de l'ABI et de la bibliothèque standard.

Une construction depuis une lvalue copie la valeur ou l'erreur active ; depuis une rvalue, elle la déplace. `status()` inspecte l'alternative sans allocation. Ces faits n'établissent ni coût nul, ni absence générale d'allocations, ni taille binaire fixe, ni garantie ABI. Voir le [dossier de qualification](/fr/docs/standard/completion/#guarantees-and-limitations) pour la portée des mesures ; la conception d'une API doit considérer le coût de `T` et de l'opération entière, pas seulement son enveloppe.
