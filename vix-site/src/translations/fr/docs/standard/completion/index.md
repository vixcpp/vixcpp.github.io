# Achèvement

[`Completion<T>`](/docs/reference/standard/types/completion/) enregistre l’issue finale d’une opération qui peut réussir, échouer ou être annulée. [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) nomme ces trois états terminaux. Un succès possède un `T`, un échec possède une [`Error`](/docs/standard/errors/) et une annulation n’a ni l’un ni l’autre. [`Completion<void>`](/docs/reference/standard/types/completion-void/) exprime un succès sans valeur.

Un achèvement n’est ni un future, ni une tâche, ni un handle d’opération, ni un mécanisme d’exécution. Il ne représente pas un travail en attente. Le fournisseur de l’opération décide quand il accepte un travail, comment il l’exécute et quel état terminal il publie. Le Standard fournit seulement la valeur finale.

## Examiner une issue terminale

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto unavailable =
    vix::ErrorIdentity::define<"example.operation">(1);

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
            if (!vix::print("Success", completion.take())) return 1;
            break;
        case vix::CompletionStatus::Failure:
            if (!vix::print("Failure", completion.error().message())) return 1;
            break;
        case vix::CompletionStatus::Cancelled:
            if (!vix::print("Cancelled")) return 1;
            break;
        }
    }
    return 0;
}
```

```console
$ vix main.cpp
Success 7
Failure resource unavailable
Cancelled
```

La fonction retourne immédiatement une valeur terminale ; elle ne démarre aucun travail asynchrone. Un véritable fournisseur peut accepter une requête, démarrer le travail, observer un [jeton d’annulation](/docs/standard/cancellation/) puis publier un achèvement plus tard. Une requête acceptée ne constitue pas encore un achèvement réussi. Si l’annulation et l’achèvement ordinaire se produisent en concurrence, le contrat du fournisseur choisit l’issue finale. Consultez [Concurrency](/docs/domains/concurrency/), [Network](/docs/domains/network/) ou [Process](/docs/domains/process/) pour leurs contrats d’opération.

## Construction et propriété

Construisez un succès à partir de `T`, un échec à partir de `Error` ou une annulation avec `Completion<T>::cancelled()`. Un [`Result<T>`](/docs/reference/standard/types/result/) se convertit en Success ou Failure, jamais en Cancelled. La conversion depuis une lvalue copie la valeur ou l’erreur active ; celle depuis une rvalue la transfère. Un résultat source réussi doit encore contenir une valeur non consommée.

Examinez `status()` avant d’appeler `value()`, `take()` ou `error()`. Les accesseurs lvalue empruntent l’objet actif ; `take()` déplace une valeur réussie une seule fois. L’état Success demeure après consommation. Un accès au mauvais état ou à une valeur consommée termine le programme. La construction par copie exige une valeur copiable ; l’affectation et la construction par défaut sont supprimées. La construction et le déplacement de `T` suivent son comportement en cas d’exception. La [référence API](/docs/reference/standard/types/completion/) donne les surcharges précises.

Pour une opération sans valeur de succès, utilisez `Completion<void>::success()`, `cancelled()` ou construisez Failure à partir de `Error`. Cette spécialisation possède `status()` et `error()`, mais ni `value()` ni `take()`. Un `Completion<Result<U>>` imbriqué peut exprimer une valeur résultat intentionnelle, mais les opérations annulables ordinaires peuvent généralement utiliser directement `Completion<U>`.
