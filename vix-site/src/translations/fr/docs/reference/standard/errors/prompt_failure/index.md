# vix::input_error::prompt_failure

**En-tête :** `<vix/Input.hpp>` · **Espace de noms :** `vix::input_error` · **Domaine :** `vix.input` · **Code :** `5`

```cpp
inline constexpr auto prompt_failure = ErrorIdentity::define<"vix.input">(5);
```

Une invite explicite n’a pas pu être écrite ou vidée sur la sortie standard. La sortie de l’invite est tentée avant la lecture de l’entrée ; cet échec ne signifie donc pas qu’un élément a été consommé. Les surcharges sans invite ne demandent aucune sortie d’invite. Cette identité classe un échec de sortie survenu pendant un appel de saisie, et non une entrée mal formée.

## Exemple

```cpp
auto value = vix::input<int>("Count: ");
if (!value && value.error().identity() == vix::input_error::prompt_failure)
{
    // The prompt could not be delivered; input was not attempted.
}
```

Ce fragment utilise la surcharge avec invite explicite. Examinez l’environnement de sortie avant de réessayer.

## Code source

- [Input.hpp : identité publique et implémentation de la saisie](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp#L31)

## Documentation associée

- [Identités des erreurs de saisie](/docs/reference/standard/errors/)
- [API `input()`](/docs/reference/standard/functions/input/)
- [Entrées et sorties](/docs/standard/input-output/)
