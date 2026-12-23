# Fonctions du Standard

Les fonctions du Standard sont `print`, `input` et `args`. Chacune possède une référence consacrée à ses surcharges et à son comportement.

- [`vix::print`](/docs/reference/standard/functions/print/) : écrit les valeurs prises en charge sur la sortie standard, séparées par des espaces et suivies d’un saut de ligne. Renvoie `false` si cet appel détecte un échec d’écriture. Les appels sont sérialisés par son propre mutex et la sortie est préparée par blocs de taille bornée. Un type non pris en charge provoque une erreur de compilation ; la sortie n’est pas automatiquement vidée au retour de la fonction. Cet en-tête ne prend pas en charge Android ni WASI.
- [`vix::input`](/docs/reference/standard/functions/input/) : la surcharge sans paramètre de modèle lit une ligne. La surcharge de modèle lit un élément et le convertit vers un type chaîne, entier, `float` ou `double` pris en charge. Une invite est d’abord écrite et vidée sur la sortie standard. La fonction renvoie un résultat portant une identité d’erreur `vix.input` en cas d’échec. Cet en-tête ne prend pas en charge Android ni WASI.
- [`vix::args`](/docs/reference/standard/functions/args/) : renvoie une vue empruntée sur les arguments. La fonction ne copie pas les chaînes et n’analyse pas les options. Des métadonnées invalides provoquent la terminaison.

Ces fonctions concernent des ressources distinctes : `args()` observe le stockage des arguments du point d’entrée, `input()` lit l’entrée standard et `print()` écrit sur la sortie standard. Les deux dernières coordonnent leurs propres opérations d’invite et de sortie, mais ne synchronisent pas les accès externes arbitraires aux flux standard de C.

## Exemple

```cpp
auto value = vix::input<int>();
if (value)
{
    bool written = vix::print("value:", value.value());
    if (!written)
    {
        // Handle an output failure.
    }
}
```

Ce fragment lit un élément, puis écrit un résultat. Si les erreurs de saisie comptent, vérifiez séparément le `Result` en échec.

## Code source

- [Args.hpp : construction d’une vue sur les arguments](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Args.hpp#L136)
- [Input.hpp : surcharges de saisie des lignes et des éléments](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Input.hpp#L285)
- [Print.hpp : fonction de sortie formatée](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Print.hpp#L267)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence de l’API Standard](/docs/reference/standard/)
