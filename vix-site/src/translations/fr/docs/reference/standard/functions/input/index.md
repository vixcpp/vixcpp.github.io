# vix::input()

**En-tête :** `<vix/Input.hpp>` · **Espace de noms :** `vix`

```cpp
inline Result<std::string> input();

inline Result<std::string> input(std::string_view prompt);

template <class T>
Result<T> input();

template <class T>
Result<T> input(std::string_view prompt);
```

La surcharge sans paramètre de modèle lit une ligne. La surcharge de modèle lit un élément et le convertit vers un type chaîne, entier, `float` ou `double` pris en charge. Une invite est d’abord écrite et vidée sur la sortie standard. La fonction renvoie un résultat portant une identité d’erreur `vix.input` en cas d’échec. Cet en-tête ne prend pas en charge Android ni WASI.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Paramètres | L’invite facultative `std::string_view` est empruntée pendant l’appel et écrite sur la sortie standard avant la lecture. `T` peut être `std::string`, un type entier signé ou non signé pris en charge, `float` ou `double`. |
| Valeur de retour | `Result<std::string>` pour les lignes ou `Result<T>` pour les éléments. Une ligne vide lue avec succès se distingue d’une fin de saisie. |
| Conversion | La lecture d’un élément ignore les espaces ASCII et exige que l’élément entier corresponde au type. Le signe `+` est refusé pour les entiers ; les erreurs de plage et de syntaxe possèdent des identités distinctes. |
| Échec | Les six [identités `vix.input`](/docs/reference/standard/errors/) couvrent la fin de saisie, la syntaxe, la plage numérique, la lecture du flux, l’écriture de l’invite et la limite de taille. Aucune valeur partielle n’est renvoyée en cas d’échec. |
| Propriété | Les chaînes renvoyées possèdent leurs octets. La vue sur l’invite n’est pas conservée. |
| Sûreté des threads | Les lectures utilisent un mutex d’entrée. Les écritures d’invite sont coordonnées avec `vix::print`, mais pas avec les opérations externes arbitraires sur les flux. |
| Plateformes | Cet en-tête refuse Android et WASI ; la saisie de nombres à virgule flottante exige une version de `std::from_chars` adaptée. |

## Exemple

Dans une fonction qui renvoie `vix::Result<int>`, l’échec de lecture d’un élément peut être propagé directement :

```cpp
vix::Result<int> read_count()
{
    auto count = vix::input<int>("Count: ");

    if (!count)
    {
        return count.error();
    }

    return count.take();
}
```

L’invite est écrite avant la lecture. Voir [Entrées et sorties](/docs/standard/input-output/) pour la différence entre la lecture d’une ligne et la conversion d’un élément.

## Code source

- [Input.hpp : déclaration et implémentation publiques](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp#L285)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Identités des erreurs de saisie](/docs/reference/standard/errors/)
