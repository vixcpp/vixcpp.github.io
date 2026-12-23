# vix::input_error::numeric_range

**En-tête :** `<vix/Input.hpp>` · **Espace de noms :** `vix::input_error` · **Domaine :** `vix.input` · **Code :** `3`

```cpp
inline constexpr auto numeric_range = ErrorIdentity::define<"vix.input">(3);
```

Un élément entier dépassait la plage représentable du type demandé, ou `std::from_chars` a signalé une valeur à virgule flottante hors limites. Aucune valeur réduite à la plage du type ni saturée n’est renvoyée. L’élément a été consommé lorsque le `Result` en échec est renvoyé. Un autre type numérique pris en charge peut avoir une plage différente.

## Exemple

```cpp
auto value = vix::input<unsigned short>();
if (!value && value.error().identity() == vix::input_error::numeric_range)
{
    // The token cannot be represented as unsigned short.
}
```

Choisissez un type adapté ou demandez un nouvel élément selon la politique de saisie de l’application.

## Code source

- [Input.hpp : identité publique et implémentation de la saisie](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Input.hpp#L29)

## Documentation associée

- [Identités des erreurs de saisie](/docs/reference/standard/errors/)
- [API `input()`](/docs/reference/standard/functions/input/)
- [Entrées et sorties](/docs/standard/input-output/)
