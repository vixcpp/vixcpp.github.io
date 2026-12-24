## Completion sans valeur {#without-values}

Certaines opérations réussissent sans produire de donnée : appliquer une modification, fermer une ressource ou attendre la fin d'une action. [`Completion<void>`](/fr/docs/reference/standard/types/completion-void/) représente leurs trois issues sans inventer de valeur booléenne. `Completion<bool>` convient seulement lorsque `true` et `false` constituent de véritables valeurs de réussite.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<void> process()
{
    return vix::Completion<void>::success();
}

int main()
{
    auto completion = process();
    return vix::print(completion.status() == vix::CompletionStatus::Success) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
true
```

`success()` construit une réussite terminale. `cancelled()` construit une annulation terminale. Une construction depuis une [`Error`](/fr/docs/reference/standard/types/error/) produit Failure. Les trois issues disposent de `status()`, mais seul Failure autorise `error()`. Il n'existe ni `value()` ni `take()`. Le constructeur par défaut et les affectations sont supprimés ; les constructions par copie ou déplacement préservent l'alternative terminale selon son contenu. Le type possède une Error en cas d'échec et aucune valeur en cas de réussite.

Ne pas confondre `Completion<void>` avec `void`, qui ne retourne aucune issue à inspecter, ni avec `bool`, qui ne conserve pas l'identité d'une Error et ne distingue pas l'annulation. La conversion depuis [`Result<void>`](/fr/docs/reference/standard/types/result-void/) préserve Success ou Failure, sans créer Cancelled. Voir [Conversion depuis Result](/fr/docs/standard/completion/#result-conversion).
