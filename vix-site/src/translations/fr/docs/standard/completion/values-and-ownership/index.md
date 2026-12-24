## Valeurs et propriété de Completion {#values-and-ownership}

Un [`Completion<T>`](/fr/docs/reference/standard/types/completion/) réussi possède son `T` dans l'alternative active. Le type `T` détermine les autres éléments possédés. `Completion<int>` possède un entier ; `Completion<std::string>` possède la chaîne et ses caractères ; `Completion<std::string_view>` ne possède que la vue, dont le stockage des caractères doit rester valide indépendamment. `Completion<std::unique_ptr<int>>` possède un pointeur qui possède exclusivement un entier.

```text
Completion<std::string_view> ──possède──> vue ──emprunte──> caractères externes
Completion<std::unique_ptr<int>> ──possède──> pointeur ──possède──> int
```

La destruction du Completion détruit son alternative active. Une référence fournie par `value()` ou `error()` dépend de cette alternative et ne doit pas lui survivre. Copier un `std::string_view` ou un pointeur brut ne prolonge pas la vie de l'objet désigné. Déplacer le Completion alors qu'une autre référence est utilisée exige également de la prudence : une référence dans la source n'est pas une référence dans la destination.

### Emprunter avant de transférer {#values-and-ownership--borrow-before-transfer}

[`value() &`](/fr/docs/reference/standard/types/completion/#value) renvoie `T&` ; sa surcharge lvalue constante renvoie `const T&`. Elles exigent `Success` et une valeur non consommée. `auto value = completion.value()` effectue une copie lorsque `T` est copiable ; `auto& value = completion.value()` emprunte. Une référence mutable peut modifier la valeur stockée. Ces surcharges ne la marquent pas comme consommée.

### Transférer une fois {#values-and-ownership--transfer-once}

[`take()`](/fr/docs/reference/standard/types/completion/#take) enregistre la consommation, puis déplace `T`. Cette opération convient aux ressources non copiables.

**main.cpp**

```cpp
#include <memory>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<std::unique_ptr<int>> make_number()
{
    return std::make_unique<int>(42);
}

int main()
{
    auto completion = make_number();

    if (completion.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }

    auto number = completion.take();
    return vix::print(*number) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
42
```

```text
Avant take() : Completion → unique_ptr → int
Après take() : Completion → Success, valeur consommée
               number     → unique_ptr → int
```

Le `T` déplacé reste dans le stockage du Completion jusqu'à sa destruction. Son contenu après déplacement suit les règles de `T`. L'état de consommation interdit un nouvel accès par Completion, même si cet objet déplacé reste utilisable selon son propre contrat.

### Issue et disponibilité : deux dimensions {#values-and-ownership--outcome-and-availability-are-different-dimensions}

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::Completion<int> completion = 42;
    const bool before = completion.status() == vix::CompletionStatus::Success;
    const int number = completion.take();
    const bool after = completion.status() == vix::CompletionStatus::Success;
    return vix::print(before, number, after) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
true 42 true
```

`Success` reste l'issue terminale. La consommation est une condition distincte, sans interrogation publique ni quatrième valeur d'énumération. Vérifier à nouveau `status()` n'autorise pas un second `take()` : l'application doit connaître l'endroit où elle a transféré la valeur. Copier un Completion déjà consommé copie également cette condition.

### Accès rvalue {#values-and-ownership--rvalue-access}

`std::move(completion).value()` sélectionne `value() &&`, qui marque la valeur consommée avant de renvoyer `T&&`. Cela ne construit pas en soi un nouveau `T`. En revanche, `std::move(completion.value())` sélectionne d'abord `value() &`, puis convertit la référence empruntée `T&` en `T&&` ; l'indicateur de consommation du Completion ne change pas. Si un déplacement ultérieur modifie `T`, un nouvel accès peut observer un objet déplacé. Préférer `take()` pour un transfert unique explicite.

La surcharge rvalue peut retourner une référence vers un Completion temporaire. Ne pas la conserver après la destruction du temporaire. [`error()`](/fr/docs/reference/standard/types/completion/#error) renvoie aussi des références empruntées sur les lvalues et `Error&&` sur les rvalues, mais sans indicateur de consommation de valeur. Le déplacement d'une Error peut modifier son contenu ; l'inspecter avant transfert ou en conserver une copie si nécessaire.
