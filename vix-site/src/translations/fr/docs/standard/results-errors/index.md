# Résultats et erreurs

Une opération peut réussir ou échouer pour une raison que l’appelant est en mesure de traiter. [`Result<T>`](/docs/reference/standard/types/result/) représente ces deux possibilités sans exiger d’exception pour un échec ordinaire de l’opération. Il contient exactement une valeur de type `T` ou une [`Error`](/docs/reference/standard/types/error/). [`Result<void>`](/docs/reference/standard/types/result-void/) utilise `success()` lorsqu’aucune valeur n’est nécessaire. Aucun des deux ne représente un travail en attente ou une annulation.

## Renvoyer et examiner un résultat

Une fonction peut renvoyer directement une valeur en cas de réussite ou une `Error` en cas d’échec. L’appelant vérifie la conversion booléenne explicite avant d’accéder à l’état actif.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

vix::Result<int> half(int value)
{
    constexpr auto odd = vix::ErrorIdentity::define<"example.number">(1);
    if (value % 2 != 0)
    {
        return vix::Error(odd, "number is odd");
    }
    return value / 2;
}

vix::Result<int> quarter(int value)
{
    auto first = half(value);
    if (!first)
    {
        return first.error();
    }
    return half(first.value());
}

int main()
{
    auto result = quarter(6);
    if (!result)
    {
        return vix::print(result.error().identity().domain(), result.error().message()) ? 0 : 1;
    }
    return vix::print(result.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
example.number number is odd
```

`quarter` propage l’erreur de l’opération sous-jacente sans la modifier. Une fonction de plus haut niveau peut aussi construire une nouvelle `Error` avec une cause si sa propre identité apporte un contexte utile. Cette API ne fournit ni macro `try`, ni `map`, ni `and_then`. Les vérifications explicites indiquent où s’effectuent la récupération ou la propagation.

`value()` et `error()` renvoient des références lorsque l’objet est une lvalue ; leurs surcharges `&&` permettent le déplacement depuis une rvalue. [`take()`](/docs/reference/standard/types/result/#take) déplace une seule fois la valeur d’un résultat réussi. Après `take()`, un résultat réussi se convertit toujours en `true`, mais sa valeur a été consommée et ne peut plus être lue. Un accès à l’état incorrect ou un second appel à `take()` termine le processus en compilation Debug comme Release. `Result<T>` refuse les charges utiles de type `void`, référence, type qualifié `cv`, tableau ou `Error` ; utilisez la spécialisation propre à `void`. La construction par copie dépend de la possibilité de copier la charge utile. L’affectation est supprimée. Un résultat peut contenir une charge utile uniquement déplaçable. Contrairement à `std::expected`, cette interface C++20 fixe le type d’échec à `vix::Error`, supprime l’affectation, ne fournit pas de fonctions de transformation et termine le processus lors d’un accès à l’état incorrect. Adaptez le code à ces sémantiques au lieu de présumer que les deux API sont interchangeables.

## Identités et contexte des erreurs

Une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) contient un domaine statique non vide et un code non nul. `define<"domain">(code)` est évalué à la compilation. Comparez le domaine et le code, ou comparez les identités ; le texte du message sert à expliquer l’erreur et peut changer. Les identités d’erreur sont des valeurs ordinaires à l’exécution, sans rapport avec les libellés de diagnostic du Toolchain tels que [`error[R0000]`](/docs/diagnostics/R0000/).

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

int main()
{
    constexpr auto invalid = vix::ErrorIdentity::define<"example.value">(1);
    const auto error = vix::Error(invalid, "invalid value").with_context({"field", "count"});
    return vix::print(error.identity().domain(), error.identity().code(), error.message(), error.contexts()[0].value) ? 0 : 1;
}
```

```console
$ vix main.cpp
example.value 1 invalid value count
```

Une `Error` possède les chaînes de son message et de son contexte. `message()` et `contexts()` sont des vues empruntées, valides tant que l’`Error` reste en vie et inchangée. `cause()` est un pointeur qui peut être nul vers une erreur imbriquée immuable ; les copies partagent cette cause. Sur une lvalue constante, `with_context()` crée une copie enrichie ; sur une rvalue, la fonction peut enrichir l’erreur déplacée. Le contexte est une paire clé-valeur explicative, sans effet sur l’identité. La copie ou l’enrichissement peuvent allouer de la mémoire ; un épuisement de mémoire lors d’une allocation contrôlée par Vix termine le processus au lieu de renvoyer une erreur partiellement construite. Les lectures simultanées d’un objet immuable sont sûres ; sa modification ou son déplacement exige une synchronisation.

## Distinguer les voies de signalement des échecs

Un `Result` en échec est une valeur que l’appelant peut examiner. Une exception C++ suit les règles de gestion des exceptions ; Vix ne convertit pas automatiquement les exceptions arbitraires en `Error`. Appeler `value()` dans le mauvais état constitue un usage invalide de l’API et termine le processus. Un processus qui renvoie `1` signale un code de sortie au shell, tandis qu’un diagnostic du Toolchain Vix décrit la construction ou l’exécution. Traitez ces situations comme des couches distinctes.

## Code source

- [Result.hpp : stockage de la valeur ou de l’erreur active](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp)
- [Error.hpp : message, contexte et cause possédés](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Error.hpp)
- [ErrorIdentity.hpp : domaine et code définis à la compilation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/ErrorIdentity.hpp)

## Documentation associée

- [API `Result<T>`](/docs/reference/standard/types/result/)
- [API `Result<void>`](/docs/reference/standard/types/result-void/)
- [API `Error`](/docs/reference/standard/types/error/)
- [Achèvement et annulation](/docs/standard/completion-cancellation/)
- [Gestion des erreurs dans Files](/docs/domains/files/error-handling/)
