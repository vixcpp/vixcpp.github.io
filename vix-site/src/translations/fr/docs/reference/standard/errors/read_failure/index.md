# vix::input_error::read_failure

**En-tête :** `<vix/Input.hpp>` · **Espace de noms :** `vix::input_error` · **Domaine :** `vix.input` · **Code :** `4`

```cpp
inline constexpr auto read_failure = ErrorIdentity::define<"vix.input">(4);
```

Le flux d’entrée standard sous-jacent a signalé une erreur, ou la remise d’un délimiteur dans le flux a échoué. Cela diffère de la fin ordinaire du fichier, signalée par [`end_of_input`](/docs/reference/standard/errors/end_of_input/) lorsqu’aucune ligne ni aucun élément n’a commencé. Cette identité ne fournit pas une cause liée au système d’exploitation qui soit portable. Une nouvelle tentative n’est pas garantie de progresser.

## Exemple

```cpp
auto value = vix::input<int>();
if (!value && value.error().identity() == vix::input_error::read_failure)
{
    // Treat the input source as failed; do not use value.value().
}
```

Il revient à l’appelant de décider s’il doit arrêter la lecture ou remplacer sa source d’entrée.

## Code source

- [Input.hpp : identité publique et implémentation de la saisie](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp#L30)

## Documentation associée

- [Identités des erreurs de saisie](/docs/reference/standard/errors/)
- [API `input()`](/docs/reference/standard/functions/input/)
- [Entrées et sorties](/docs/standard/input-output/)
