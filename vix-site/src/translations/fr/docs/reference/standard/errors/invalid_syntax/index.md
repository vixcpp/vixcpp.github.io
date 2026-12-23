# vix::input_error::invalid_syntax

**En-tête :** `<vix/Input.hpp>` · **Espace de noms :** `vix::input_error` · **Domaine :** `vix.input` · **Code :** `2`

```cpp
inline constexpr auto invalid_syntax = ErrorIdentity::define<"vix.input">(2);
```

L’élément entier ne correspondait pas au type numérique demandé. La saisie d’un entier refuse un signe plus initial, un signe moins pour un type non signé, une séquence de chiffres vide et des caractères autres que les chiffres décimaux. Pour les nombres à virgule flottante, `std::from_chars` doit consommer tout l’élément. Un nombre de syntaxe valide mais hors de la plage du type produit plutôt [`numeric_range`](/docs/reference/standard/errors/numeric_range/). L’élément a déjà été consommé lorsque l’erreur est renvoyée.

## Exemple

```cpp
auto value = vix::input<int>();
if (!value && value.error().identity() == vix::input_error::invalid_syntax)
{
    // Request a new token or report the invalid input.
}
```

Une nouvelle tentative sans autre traitement ne relit pas l’élément invalide.

## Code source

- [Input.hpp : identité publique et implémentation de la saisie](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Input.hpp#L28)

## Documentation associée

- [Identités des erreurs de saisie](/docs/reference/standard/errors/)
- [API `input()`](/docs/reference/standard/functions/input/)
- [Entrées et sorties](/docs/standard/input-output/)
