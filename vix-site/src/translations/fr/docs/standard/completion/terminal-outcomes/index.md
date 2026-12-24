## Issues terminales de Completion {#terminal-outcomes}

[`CompletionStatus`](/fr/docs/reference/standard/enums/completionstatus/) est une classification fortement typée. Un Completion contient exactement une alternative active. `Success` contient `T` avant consommation, `Failure` contient une [`Error`](/fr/docs/reference/standard/types/error/) et `Cancelled` ne contient ni l'une ni l'autre. Plusieurs appels à `status()` ne consomment aucun contenu. Ce statut n'est ni un code de sortie, ni un format de sérialisation, ni un indicateur de travail en attente.

| Statut | Signification | Accès autorisé |
| --- | --- | --- |
| `Success` | Objectif atteint | `value()` ou un `take()` sur `Completion<T>` |
| `Failure` | Échec opérationnel | `error()` |
| `Cancelled` | Arrêt selon le contrat d'annulation | Aucun |

### Échec {#terminal-outcomes--failure}

Une Error peut porter une identité, un message, des contextes et une cause. Completion possède cette Error ; il ne l'interprète ni ne l'enregistre automatiquement.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto invalid_number = vix::ErrorIdentity::define<"example.math">(1);

vix::Completion<int> divide(int numerator, int denominator)
{
    if (denominator == 0)
    {
        return vix::Error(invalid_number, "Division by zero");
    }

    return numerator / denominator;
}

int main()
{
    auto completion = divide(10, 0);

    if (completion.status() == vix::CompletionStatus::Failure)
    {
        return vix::print(completion.error().message()) ? 0 : 1;
    }

    return 1;
}
```

**Terminal**

```console
$ vix main.cpp
Division by zero
```

Cette petite fonction ne produit jamais d'annulation ; [`Result<int>`](/fr/docs/reference/standard/types/result/) conviendrait mieux si son contrat réel ne possède que deux issues. L'exemple isole la construction d'un échec. Appeler `value()` ici constituerait une violation de contrat, sans produire une nouvelle Error.

### Annulation {#terminal-outcomes--cancellation}

`cancelled()` construit une issue terminale. Il n'envoie aucune demande à un worker, thread, socket ou processus.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> calculate(bool stop)
{
    if (stop)
    {
        return vix::Completion<int>::cancelled();
    }

    return 42;
}

int main()
{
    auto completion = calculate(true);
    return vix::print(completion.status() == vix::CompletionStatus::Cancelled) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
true
```

L'annulation ne possède ni Error implicite ni champ indiquant sa raison. Elle n'implique pas l'absence d'effets. Le fournisseur doit définir ce que peut laisser l'opération interrompue.

### Traiter les trois issues {#terminal-outcomes--handle-all-three}

Contrairement à Result, Completion ne possède pas de conversion booléenne. `if (completion)` ne compile pas. Un `switch` sans `default` rend visibles les trois cas publics.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto unavailable = vix::ErrorIdentity::define<"example.operation">(1);

vix::Completion<int> finish(int mode)
{
    if (mode == 1)
    {
        return vix::Error(unavailable, "resource unavailable");
    }
    if (mode == 2)
    {
        return vix::Completion<int>::cancelled();
    }
    return 7;
}

int main()
{
    for (int mode = 0; mode < 3; ++mode)
    {
        auto completion = finish(mode);
        switch (completion.status())
        {
        case vix::CompletionStatus::Success:
            if (!vix::print("Success", completion.take()))
            {
                return 1;
            }
            break;
        case vix::CompletionStatus::Failure:
            if (!vix::print("Failure", completion.error().message()))
            {
                return 1;
            }
            break;
        case vix::CompletionStatus::Cancelled:
            if (!vix::print("Cancelled"))
            {
                return 1;
            }
            break;
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
Success 7
Failure resource unavailable
Cancelled
```

Les valeurs numériques de `CompletionStatus` ne constituent pas un format de stockage ou de transport durable. Le contrat public porte sur les alternatives nommées. [Valeurs et propriété](/fr/docs/standard/completion/#values-and-ownership) explique pourquoi la valeur d'une réussite peut ensuite devenir indisponible alors que `status()` reste `Success`.
