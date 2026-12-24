## Result : Examiner les résultats {#inspecting-results}

Déterminez toujours l'alternative active avant d'y accéder. La conversion est explicite : `if (result)`, `if (!result)` et `static_cast<bool>(result)` examinent l'issue. Elle ne consulte **pas** une valeur booléenne portée et n'indique **pas** si une valeur réussie a déjà été consommée.

```cpp
// Fragment: assume result is a vix::Result<int>.
if (result)
{
    const int &number = result.value();
    // Use number only while the result and its stored value remain valid.
}
else
{
    const vix::Error &failure = result.error();
    // Compare failure.identity() to a known ErrorIdentity.
}
```

La surcharge lvalue de `value()` renvoie `T&` ; sur une lvalue constante, elle renvoie `const T&`. Aucune ne consomme. [`take()`](/docs/reference/standard/types/result/#take) déplace la valeur et enregistre sa consommation. [`error()`](/docs/reference/standard/types/result/#error) possède des surcharges mutable, constante et rvalue. Un `value()` sur rvalue enregistre aussi la consommation ; `error()` sur rvalue n'a pas d'indicateur comparable.

Un résultat vrai peut être consommé. Il n'existe pas de méthode publique `has_value_available()`. Rendez le parcours de propriété explicite : après `take()` ou `value()` sur rvalue, cessez d'accéder à cette valeur. [`Result<void>`](/docs/standard/results/#result-void) n'a pas d'accesseur de valeur. L'accès à la mauvaise alternative termine le processus ; voir les [violations de contrat](/docs/standard/results/#contract-violations).
